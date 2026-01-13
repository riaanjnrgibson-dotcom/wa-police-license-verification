import { Pool, PoolClient, QueryResult } from 'pg';

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  database: process.env.DB_NAME || 'wa_police_licenses',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD,
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

pool.on('error', (err) => {
  console.error('Unexpected error on idle client', err);
  process.exit(-1);
});

export interface License {
  id: number;
  license_number?: string;
  full_name: string;
  license_type: string;
  organization_name?: string;
  is_active: boolean;
  source_pdf: string;
  created_at: Date;
  updated_at: Date;
  last_verified_at: Date;
}

export interface SearchResult {
  licenses: License[];
  total: number;
  query_time_ms: number;
}

export interface DataUpdate {
  id: number;
  update_started_at: Date;
  update_completed_at?: Date;
  status: string;
  pdfs_processed: number;
  records_added: number;
  records_updated: number;
  records_removed: number;
  errors_count: number;
  error_details?: string;
  notes?: string;
}

export const query = async (text: string, params?: any[]): Promise<QueryResult> => {
  const start = Date.now();
  const res = await pool.query(text, params);
  const duration = Date.now() - start;
  
  if (process.env.LOG_LEVEL === 'debug') {
    console.log('Executed query', { text, duration, rows: res.rowCount });
  }
  
  return res;
};

export const getClient = async (): Promise<PoolClient> => {
  return await pool.connect();
};

export const searchLicenses = async (
  searchQuery: string,
  licenseType?: string,
  limit: number = 50,
  offset: number = 0
): Promise<SearchResult> => {
  const startTime = Date.now();
  
  let queryText = `
    SELECT 
      id, license_number, full_name, license_type, 
      organization_name, is_active, source_pdf,
      created_at, updated_at, last_verified_at
    FROM licenses
    WHERE is_active = true
  `;
  
  const params: any[] = [];
  let paramCount = 1;
  
  if (searchQuery && searchQuery.trim()) {
    queryText += ` AND (
      full_name ILIKE $${paramCount} 
      OR license_number ILIKE $${paramCount}
      OR organization_name ILIKE $${paramCount}
    )`;
    params.push(`%${searchQuery.trim()}%`);
    paramCount++;
  }
  
  if (licenseType) {
    queryText += ` AND license_type = $${paramCount}`;
    params.push(licenseType);
    paramCount++;
  }
  
  queryText += ` ORDER BY full_name ASC LIMIT $${paramCount} OFFSET $${paramCount + 1}`;
  params.push(limit, offset);
  
  const countQuery = queryText.replace(/SELECT.*FROM/, 'SELECT COUNT(*) FROM').split('ORDER BY')[0];
  
  const [dataResult, countResult] = await Promise.all([
    query(queryText, params),
    query(countQuery, params.slice(0, -2))
  ]);
  
  const queryTime = Date.now() - startTime;
  
  return {
    licenses: dataResult.rows,
    total: parseInt(countResult.rows[0].count),
    query_time_ms: queryTime
  };
};

export const getLicenseById = async (id: number): Promise<License | null> => {
  const result = await query(
    'SELECT * FROM licenses WHERE id = $1 AND is_active = true',
    [id]
  );
  return result.rows[0] || null;
};

export const getLastDataUpdate = async (): Promise<DataUpdate | null> => {
  const result = await query(
    'SELECT * FROM data_updates ORDER BY update_started_at DESC LIMIT 1'
  );
  return result.rows[0] || null;
};

export const logSearch = async (
  searchQuery: string,
  searchType: string,
  resultsCount: number,
  responseTimeMs: number,
  userIp?: string,
  userAgent?: string
): Promise<void> => {
  await query(
    `INSERT INTO search_logs 
     (search_query, search_type, results_count, response_time_ms, user_ip, user_agent)
     VALUES ($1, $2, $3, $4, $5, $6)`,
    [searchQuery, searchType, resultsCount, responseTimeMs, userIp, userAgent]
  );
};

export const getSystemSetting = async (key: string): Promise<string | null> => {
  const result = await query(
    'SELECT value FROM system_settings WHERE key = $1',
    [key]
  );
  return result.rows[0]?.value || null;
};

export const updateSystemSetting = async (key: string, value: string): Promise<void> => {
  await query(
    `INSERT INTO system_settings (key, value, updated_at)
     VALUES ($1, $2, CURRENT_TIMESTAMP)
     ON CONFLICT (key) DO UPDATE SET value = $2, updated_at = CURRENT_TIMESTAMP`,
    [key, value]
  );
};

export const getLicenseStatistics = async () => {
  const result = await query('SELECT * FROM license_statistics ORDER BY license_type');
  return result.rows;
};

export default {
  query,
  getClient,
  searchLicenses,
  getLicenseById,
  getLastDataUpdate,
  logSearch,
  getSystemSetting,
  updateSystemSetting,
  getLicenseStatistics,
  pool
};
