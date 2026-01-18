import React, { useState, useCallback, useRef, useEffect } from 'react';
import { Search, FileText, Loader2 } from 'lucide-react';
import { useStore } from '../../state/store';
import { searchDocuments } from '../../api';

export const DocumentSearch: React.FC = () => {
  const { documents, searchResults, setSearchResults, isSearching, setIsSearching, apiSettings } =
    useStore();
  const [query, setQuery] = useState('');
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const embeddedDocs = documents.filter((d) => d.status === 'embedded');
  const hasEmbeddedDocs = embeddedDocs.length > 0;

  const handleSearch = useCallback(
    async (searchQuery: string) => {
      if (!searchQuery.trim() || !hasEmbeddedDocs || !apiSettings.apiKey) {
        setSearchResults([]);
        return;
      }

      setIsSearching(true);
      try {
        const results = await searchDocuments(
          searchQuery,
          apiSettings.apiKey,
          apiSettings.embeddingModel,
          5
        );
        setSearchResults(results);
      } catch (error) {
        console.error('Search error:', error);
        setSearchResults([]);
      }
      setIsSearching(false);
    },
    [hasEmbeddedDocs, apiSettings.apiKey, apiSettings.embeddingModel, setSearchResults, setIsSearching]
  );

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setQuery(value);

    // Debounce search
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }
    debounceRef.current = setTimeout(() => {
      handleSearch(value);
    }, 500);
  };
  
  // Cleanup debounce on unmount
  useEffect(() => {
    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, []);

  return (
    <div className="mt-6 pt-6 border-t border-gray-100">
      <h3 className="text-sm font-semibold text-gray-700 mb-3">
        Search Indexed Documents
      </h3>

      {/* Search input */}
      <div className="relative">
        <Search
          size={18}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
        />
        <input
          type="text"
          value={query}
          onChange={handleInputChange}
          placeholder={
            hasEmbeddedDocs
              ? 'Search for relevant content...'
              : 'Index documents first to search'
          }
          disabled={!hasEmbeddedDocs}
          className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-200 focus:border-gray-300 focus:bg-white disabled:opacity-50 disabled:cursor-not-allowed transition-all"
        />
        {isSearching && (
          <Loader2
            size={16}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 animate-spin"
          />
        )}
      </div>

      {/* Search results */}
      {searchResults.length > 0 && (
        <div className="mt-4 space-y-2">
          <p className="text-xs text-gray-500 mb-2">
            Top {searchResults.length} matching chunks
          </p>
          <div className="space-y-2 max-h-[200px] overflow-y-auto">
            {searchResults.map((chunk) => (
              <div
                key={chunk.id}
                className="p-3 bg-gray-50 rounded-lg border border-gray-100"
              >
                <p className="text-sm text-gray-700 line-clamp-2">
                  {chunk.text}
                </p>
                <div className="flex items-center justify-between mt-2">
                  <span className="flex items-center gap-1 text-xs text-gray-500">
                    <FileText size={12} />
                    {chunk.source}
                  </span>
                  <span className="text-xs font-medium text-emerald-600">
                    {(chunk.score * 100).toFixed(0)}% match
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Empty state */}
      {query && !isSearching && searchResults.length === 0 && hasEmbeddedDocs && (
        <p className="text-sm text-gray-400 text-center py-4">
          No matching content found
        </p>
      )}

      {!hasEmbeddedDocs && (
        <p className="text-xs text-gray-400 mt-2">
          Index at least one document to enable search
        </p>
      )}
    </div>
  );
};
