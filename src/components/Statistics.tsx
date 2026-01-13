'use client';

import { useEffect, useState } from 'react';
import { BarChart3, Database, Clock } from 'lucide-react';
import { formatRelativeTime } from '@/lib/utils';

interface Stats {
  total_licenses: number;
  by_type: Array<{
    license_type: string;
    total_count: string;
    active_count: string;
  }>;
  last_data_update: string | null;
}

export default function Statistics() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await fetch('/api/stats');
        const data = await response.json();
        if (data.success) {
          setStats(data.data);
        }
      } catch (error) {
        console.error('Failed to fetch statistics:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-lg p-6 md:p-8 mb-8">
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="space-y-3">
            <div className="h-4 bg-gray-200 rounded"></div>
            <div className="h-4 bg-gray-200 rounded"></div>
            <div className="h-4 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!stats) {
    return null;
  }

  return (
    <div className="bg-white rounded-lg shadow-lg p-6 md:p-8 mb-8">
      <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
        <BarChart3 className="w-5 h-5" />
        Database Statistics
      </h2>

      <div className="grid md:grid-cols-2 gap-6">
        <div>
          <div className="flex items-center gap-2 mb-3">
            <Database className="w-5 h-5 text-blue-600" />
            <h3 className="font-semibold text-gray-900">Total Licenses</h3>
          </div>
          <p className="text-3xl font-bold text-blue-600 mb-4">{stats.total_licenses.toLocaleString()}</p>

          {stats.last_data_update && (
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <Clock className="w-4 h-4" />
              <span>Last updated: {formatRelativeTime(stats.last_data_update)}</span>
            </div>
          )}
        </div>

        <div>
          <h3 className="font-semibold text-gray-900 mb-3">Licenses by Type</h3>
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {stats.by_type.map((type) => (
              <div key={type.license_type} className="flex justify-between items-center text-sm">
                <span className="text-gray-700">{type.license_type}</span>
                <span className="font-semibold text-gray-900">{parseInt(type.active_count).toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
