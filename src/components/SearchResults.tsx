import { CheckCircle, Building2, Clock } from 'lucide-react';
import { formatRelativeTime } from '@/lib/utils';

interface License {
  id: number;
  license_number?: string;
  full_name: string;
  license_type: string;
  organization_name?: string;
  is_active: boolean;
  updated_at: string;
}

interface SearchResultsProps {
  results: {
    licenses: License[];
    total: number;
    query_time_ms: number;
  };
}

export default function SearchResults({ results }: SearchResultsProps) {
  const { licenses, total, query_time_ms } = results;

  if (total === 0) {
    return (
      <div className="mt-8 text-center py-12 bg-gray-50 rounded-lg">
        <p className="text-gray-600 text-lg">No licenses found matching your search criteria.</p>
        <p className="text-gray-500 text-sm mt-2">Try adjusting your search terms or filters.</p>
      </div>
    );
  }

  return (
    <div className="mt-8">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900">
          Found {total} license{total !== 1 ? 's' : ''}
        </h3>
        <p className="text-sm text-gray-500">
          Search completed in {query_time_ms}ms
        </p>
      </div>

      <div className="space-y-3">
        {licenses.map((license) => (
          <div
            key={license.id}
            className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
                  <h4 className="text-lg font-semibold text-gray-900">
                    {license.full_name}
                  </h4>
                </div>

                <div className="space-y-1 ml-7">
                  <p className="text-sm text-gray-700">
                    <span className="font-medium">License Type:</span>{' '}
                    <span className="inline-block bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs font-medium">
                      {license.license_type}
                    </span>
                  </p>

                  {license.organization_name && (
                    <p className="text-sm text-gray-700 flex items-center gap-1">
                      <Building2 className="w-4 h-4" />
                      <span className="font-medium">Organisation:</span> {license.organization_name}
                    </p>
                  )}

                  {license.license_number && (
                    <p className="text-sm text-gray-700">
                      <span className="font-medium">License Number:</span> {license.license_number}
                    </p>
                  )}

                  <p className="text-xs text-gray-500 flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    Last verified: {formatRelativeTime(license.updated_at)}
                  </p>
                </div>
              </div>

              <div className="ml-4">
                <span className="inline-block bg-green-100 text-green-800 px-3 py-1 rounded-full text-xs font-semibold">
                  Active
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {total > licenses.length && (
        <div className="mt-4 text-center">
          <p className="text-sm text-gray-600">
            Showing {licenses.length} of {total} results
          </p>
        </div>
      )}
    </div>
  );
}
