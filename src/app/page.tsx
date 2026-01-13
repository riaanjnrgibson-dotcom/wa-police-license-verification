'use client';

import { useState, useEffect } from 'react';
import { Search, Shield, AlertCircle, CheckCircle, Clock, FileText } from 'lucide-react';
import SearchBar from '@/components/SearchBar';
import SearchResults from '@/components/SearchResults';
import Disclaimer from '@/components/Disclaimer';
import Statistics from '@/components/Statistics';

interface License {
  id: number;
  license_number?: string;
  full_name: string;
  license_type: string;
  organization_name?: string;
  is_active: boolean;
  updated_at: string;
}

interface SearchResult {
  licenses: License[];
  total: number;
  query_time_ms: number;
}

export default function Home() {
  const [searchQuery, setSearchQuery] = useState('');
  const [licenseType, setLicenseType] = useState('');
  const [results, setResults] = useState<SearchResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = async (query: string, type: string) => {
    if (!query.trim() && !type) {
      setError('Please enter a name or select a license type');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams();
      if (query.trim()) params.append('q', query.trim());
      if (type) params.append('type', type);

      const response = await fetch(`/api/search?${params.toString()}`);
      const data = await response.json();

      if (data.success) {
        setResults({
          licenses: data.data,
          total: data.total,
          query_time_ms: data.query_time_ms
        });
      } else {
        setError(data.error || 'Search failed');
      }
    } catch (err) {
      setError('Failed to connect to server');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-50">
      <header className="bg-blue-900 text-white shadow-lg">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center gap-3">
            <Shield className="w-10 h-10" />
            <div>
              <h1 className="text-2xl md:text-3xl font-bold">
                WA Police Security License Verification
              </h1>
              <p className="text-blue-200 text-sm md:text-base">
                Verify security licenses issued by Western Australia Police Force
              </p>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-6xl">
        <Disclaimer />

        <div className="bg-white rounded-lg shadow-lg p-6 md:p-8 mb-8">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-2 flex items-center gap-2">
              <Search className="w-6 h-6" />
              Search License Database
            </h2>
            <p className="text-gray-600">
              Search by name or filter by license type to verify security licenses
            </p>
          </div>

          <SearchBar
            onSearch={handleSearch}
            loading={loading}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            licenseType={licenseType}
            setLicenseType={setLicenseType}
          />

          {error && (
            <div className="mt-4 bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-red-800 font-medium">Error</p>
                <p className="text-red-700 text-sm">{error}</p>
              </div>
            </div>
          )}

          {loading && (
            <div className="mt-8 text-center">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
              <p className="mt-4 text-gray-600">Searching database...</p>
            </div>
          )}

          {!loading && results && (
            <SearchResults results={results} />
          )}
        </div>

        <Statistics />

        <div className="bg-white rounded-lg shadow-lg p-6 md:p-8 mb-8">
          <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
            <FileText className="w-5 h-5" />
            About This Service
          </h2>
          <div className="prose prose-blue max-w-none text-gray-700 space-y-3">
            <p>
              This free verification tool provides instant access to publicly available security
              license information published by WA Police Force. The database is updated daily
              to ensure accuracy.
            </p>
            <div className="grid md:grid-cols-3 gap-4 mt-6">
              <div className="bg-blue-50 rounded-lg p-4">
                <CheckCircle className="w-8 h-8 text-blue-600 mb-2" />
                <h3 className="font-semibold text-gray-900 mb-1">Instant Results</h3>
                <p className="text-sm text-gray-600">
                  Search results in under 1 second
                </p>
              </div>
              <div className="bg-green-50 rounded-lg p-4">
                <Clock className="w-8 h-8 text-green-600 mb-2" />
                <h3 className="font-semibold text-gray-900 mb-1">24/7 Access</h3>
                <p className="text-sm text-gray-600">
                  Available anytime, anywhere
                </p>
              </div>
              <div className="bg-purple-50 rounded-lg p-4">
                <Shield className="w-8 h-8 text-purple-600 mb-2" />
                <h3 className="font-semibold text-gray-900 mb-1">Always Free</h3>
                <p className="text-sm text-gray-600">
                  No cost, no registration required
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>

      <footer className="bg-gray-900 text-gray-300 py-8 mt-12">
        <div className="container mx-auto px-4 text-center">
          <p className="mb-2">
            Data sourced from{' '}
            <a
              href="https://www.police.wa.gov.au/Your-Safety/Security-and-Related-Activities/Security-Licensing"
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-400 hover:text-blue-300 underline"
            >
              WA Police Force
            </a>
          </p>
          <p className="text-sm text-gray-400">
            For official verification, contact WA Police Licensing Services: 1300 171 011
          </p>
          <p className="text-xs text-gray-500 mt-4">
            © 2026 WA Police Security License Verification | Version 1.0
          </p>
        </div>
      </footer>
    </div>
  );
}
