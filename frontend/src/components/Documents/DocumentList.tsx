import React from 'react';
import { FileStack, Loader2 } from 'lucide-react';
import { DocumentRow } from './DocumentRow';
import { useStore } from '../../state/store';

export const DocumentList: React.FC = () => {
  const { documents, embeddingProgress } = useStore();

  if (documents.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <div className="p-4 bg-gray-100 rounded-2xl mb-4">
          <FileStack size={32} className="text-gray-400" />
        </div>
        <p className="text-gray-600 font-medium">No documents yet</p>
        <p className="text-sm text-gray-400 mt-1">
          Drop files above to get started
        </p>
      </div>
    );
  }

  const embeddedCount = documents.filter((d) => d.status === 'embedded').length;

  return (
    <div>
      {/* Header with count */}
      <div className="flex items-center justify-between mb-3 px-1">
        <span className="text-sm text-gray-500">
          {documents.length} document{documents.length !== 1 ? 's' : ''}
        </span>
        <span className="text-xs text-gray-400">
          {embeddedCount} indexed
        </span>
      </div>

      {/* Progress bar during bulk embedding */}
      {embeddingProgress && (
        <div className="mb-4 px-1">
          <div className="flex items-center justify-between text-xs text-gray-500 mb-1.5">
            <span className="flex items-center gap-1.5">
              <Loader2 size={12} className="animate-spin" />
              Indexing documents...
            </span>
            <span>
              {embeddingProgress.current} / {embeddingProgress.total}
            </span>
          </div>
          <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-gray-800 rounded-full transition-all duration-300"
              style={{
                width: `${(embeddingProgress.current / embeddingProgress.total) * 100}%`,
              }}
            />
          </div>
        </div>
      )}

      {/* Document list */}
      <div className="space-y-1 max-h-[300px] overflow-y-auto">
        {documents.map((doc) => (
          <DocumentRow key={doc.id} document={doc} />
        ))}
      </div>
    </div>
  );
};
