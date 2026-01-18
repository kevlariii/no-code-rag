import React from 'react';
import { PlayCircle, Trash2 } from 'lucide-react';
import { Button } from '../UI';
import { useStore } from '../../state/store';
import { embedAllDocuments, clearAllDocuments } from '../../api';

export const BulkActions: React.FC = () => {
  const {
    documents,
    updateDocumentStatus,
    clearDocuments,
    setEmbeddingProgress,
    embeddingProgress,
    apiSettings,
  } = useStore();

  const hasDocuments = documents.length > 0;
  const hasUnembedded = documents.some((d) => d.status !== 'embedded' && (d.content || d.file));
  const isEmbedding = embeddingProgress !== null;

  const handleEmbedAll = async () => {
    if (isEmbedding || !hasUnembedded) return;
    
    if (!apiSettings.apiKey) {
      alert('Please set your Hugging Face API token in Settings first.');
      return;
    }

    await embedAllDocuments(
      documents,
      apiSettings.apiKey,
      apiSettings.embeddingModel,
      (id, status) => updateDocumentStatus(id, status),
      (current, total) => setEmbeddingProgress({ current, total })
    );

    setEmbeddingProgress(null);
  };

  const handleClear = async () => {
    if (window.confirm('Are you sure you want to remove all documents?')) {
      await clearAllDocuments();
      clearDocuments();
    }
  };

  if (!hasDocuments) return null;

  return (
    <div className="flex items-center gap-2 pt-4 border-t border-gray-100">
      <Button
        variant="primary"
        size="sm"
        onClick={handleEmbedAll}
        disabled={!hasUnembedded || isEmbedding}
        className="flex-1"
      >
        <PlayCircle size={16} />
        Index All Documents
      </Button>
      <Button
        variant="danger"
        size="sm"
        onClick={handleClear}
        disabled={isEmbedding}
      >
        <Trash2 size={16} />
        Clear
      </Button>
    </div>
  );
};
