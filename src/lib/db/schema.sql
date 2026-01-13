-- WA Police Security License Verification Database Schema
-- Version: 1.0
-- Date: January 13, 2026

-- Enable extensions
CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE EXTENSION IF NOT EXISTS btree_gin;

-- License Types Enum
CREATE TYPE license_type AS ENUM (
    'Security Officer',
    'Crowd Controller',
    'Security Monitoring Officer',
    'Organisation',
    'Security Consultant',
    'Security Installer',
    'Security Agent',
    'Investigator',
    'Security Bodyguard',
    'Crowd Control Agent',
    'Inquiry Agent'
);

-- Main licenses table
CREATE TABLE licenses (
    id SERIAL PRIMARY KEY,
    license_number VARCHAR(50),
    full_name VARCHAR(255) NOT NULL,
    license_type license_type NOT NULL,
    organization_name VARCHAR(255),
    is_active BOOLEAN DEFAULT true,
    source_pdf VARCHAR(100) NOT NULL,
    data_hash VARCHAR(64),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_verified_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for fast searching
CREATE INDEX idx_licenses_full_name ON licenses USING gin(full_name gin_trgm_ops);
CREATE INDEX idx_licenses_license_number ON licenses(license_number);
CREATE INDEX idx_licenses_license_type ON licenses(license_type);
CREATE INDEX idx_licenses_organization ON licenses USING gin(organization_name gin_trgm_ops);
CREATE INDEX idx_licenses_is_active ON licenses(is_active);
CREATE INDEX idx_licenses_updated_at ON licenses(updated_at DESC);

-- Full text search index
CREATE INDEX idx_licenses_fulltext ON licenses USING gin(
    to_tsvector('english', 
        COALESCE(full_name, '') || ' ' || 
        COALESCE(license_number, '') || ' ' || 
        COALESCE(organization_name, '')
    )
);

-- Data update logs table
CREATE TABLE data_updates (
    id SERIAL PRIMARY KEY,
    update_started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    update_completed_at TIMESTAMP,
    status VARCHAR(20) DEFAULT 'in_progress',
    pdfs_processed INTEGER DEFAULT 0,
    records_added INTEGER DEFAULT 0,
    records_updated INTEGER DEFAULT 0,
    records_removed INTEGER DEFAULT 0,
    errors_count INTEGER DEFAULT 0,
    error_details TEXT,
    notes TEXT
);

-- Search logs table (for analytics)
CREATE TABLE search_logs (
    id SERIAL PRIMARY KEY,
    search_query VARCHAR(500),
    search_type VARCHAR(50),
    results_count INTEGER,
    response_time_ms INTEGER,
    user_ip VARCHAR(45),
    user_agent TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Admin users table
CREATE TABLE admin_users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(255),
    role VARCHAR(50) DEFAULT 'admin',
    is_active BOOLEAN DEFAULT true,
    last_login_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- API keys table (for future API access)
CREATE TABLE api_keys (
    id SERIAL PRIMARY KEY,
    key_hash VARCHAR(255) UNIQUE NOT NULL,
    organization_name VARCHAR(255) NOT NULL,
    contact_email VARCHAR(255) NOT NULL,
    is_active BOOLEAN DEFAULT true,
    rate_limit INTEGER DEFAULT 1000,
    requests_count INTEGER DEFAULT 0,
    last_used_at TIMESTAMP,
    expires_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- System settings table
CREATE TABLE system_settings (
    key VARCHAR(100) PRIMARY KEY,
    value TEXT,
    description TEXT,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert default system settings
INSERT INTO system_settings (key, value, description) VALUES
    ('last_data_update', NULL, 'Timestamp of last successful data update'),
    ('maintenance_mode', 'false', 'Enable/disable maintenance mode'),
    ('disclaimer_text', 'This license verification tool uses publicly available data published by WA Police Force. While we strive for accuracy, this information should not be considered authoritative. Always verify licenses directly with WA Police Licensing Services for official confirmation.', 'Disclaimer text displayed on all pages'),
    ('data_source_url', 'https://www.police.wa.gov.au/Your-Safety/Security-and-Related-Activities/Security-Licensing', 'WA Police data source URL');

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers for updated_at
CREATE TRIGGER update_licenses_updated_at BEFORE UPDATE ON licenses
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_admin_users_updated_at BEFORE UPDATE ON admin_users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- View for license statistics
CREATE VIEW license_statistics AS
SELECT 
    license_type,
    COUNT(*) as total_count,
    COUNT(*) FILTER (WHERE is_active = true) as active_count,
    MAX(updated_at) as last_update
FROM licenses
GROUP BY license_type;

-- View for recent searches
CREATE VIEW recent_searches AS
SELECT 
    search_query,
    COUNT(*) as search_count,
    AVG(response_time_ms) as avg_response_time,
    MAX(created_at) as last_searched
FROM search_logs
WHERE created_at > CURRENT_TIMESTAMP - INTERVAL '7 days'
GROUP BY search_query
ORDER BY search_count DESC
LIMIT 100;
