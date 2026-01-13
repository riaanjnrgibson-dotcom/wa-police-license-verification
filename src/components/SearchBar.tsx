import { Search } from 'lucide-react';
import { LICENSE_TYPES } from '@/lib/utils';

interface SearchBarProps {
  onSearch: (query: string, type: string) => void;
  loading: boolean;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  licenseType: string;
  setLicenseType: (type: string) => void;
}

export default function SearchBar({
  onSearch,
  loading,
  searchQuery,
  setSearchQuery,
  licenseType,
  setLicenseType,
}: SearchBarProps) {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(searchQuery, licenseType);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="flex flex-col md:flex-row gap-4">
        <div className="flex-1">
          <label htmlFor="search" className="block text-sm font-medium text-gray-700 mb-2">
            Search by Name
          </label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              id="search"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Enter full name or partial name..."
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white text-gray-900"
              disabled={loading}
            />
          </div>
        </div>

        <div className="md:w-64">
          <label htmlFor="licenseType" className="block text-sm font-medium text-gray-700 mb-2">
            License Type (Optional)
          </label>
          <select
            id="licenseType"
            value={licenseType}
            onChange={(e) => setLicenseType(e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white text-gray-900"
            disabled={loading}
          >
            <option value="">All Types</option>
            {LICENSE_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full md:w-auto px-8 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 focus:ring-4 focus:ring-blue-300 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        {loading ? 'Searching...' : 'Search Licenses'}
      </button>
    </form>
  );
}
