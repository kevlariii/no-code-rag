import React from 'react';
import {
  FileText,
  FileCode,
  FileSpreadsheet,
  File,
  Plus,
  Trash2,
  Loader2,
} from 'lucide-react';
import { StatusBadge, ExtensionBadge } from '../UI';
import { useStore } from '../../state/store';
import { embedDocument } from '../../api';
import type { Document } from '../../types';

interface DocumentRowProps {
  document: Document;
}

const getFileIcon = (extension: string) => {
  const iconClass = 'text-gray-400';
  switch (extension.toLowerCase()) {
    case 'pdf':
      return <FileText size={20} className="text-red-400" />;
    case 'md':
    case 'markdown':
      return <FileCode size={20} className="text-purple-400" />;
    case 'csv':
    case 'xlsx':
    case 'xls':
      return <FileSpreadsheet size={20} className="text-green-400" />;
    case 'txt':
      return <FileText size={20} className={iconClass} />;
    case 'json':
      return <FileCode size={20} className="text-amber-400" />;
    default:
      return <File size={20} className={iconClass} />;
  }
};

export const DocumentRow: React.FC<DocumentRowProps> = ({ document }) => {
  const { removeDocument, updateDocumentStatus, apiSettings } = useStore();
  const [isEmbedding, setIsEmbedding] = React.useState(false);

  const handleEmbed = async () => {
    if (document.status === 'embedded' || isEmbedding) return;
    
    if (!apiSettings.apiKey) {
      alert('Please set your Hugging Face API token in Settings first.');
      return;
    }

    setIsEmbedding(true);
    await embedDocument(
      document,
      apiSettings.apiKey,
      apiSettings.embeddingModel,
      (status) => {
        updateDocumentStatus(document.id, status);
      }
    );
    setIsEmbedding(false);
  };

  const handleRemove = () => {
    removeDocument(document.id);
  };

  return (
    <div className="group flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-gray-50 transition-colors">
      {/* File icon */}
      <div className="flex-shrink-0">{getFileIcon(document.extension)}</div>

      {/* File info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-gray-700 truncate">
            {document.name}
          </span>
          <ExtensionBadge extension={document.extension} />
        </div>
        {document.size && (
          <span className="text-xs text-gray-400">
            {(document.size / 1024).toFixed(1)} KB
          </span>
        )}
      </div>

      {/* Status */}
      <StatusBadge status={document.status} />

      {/* Actions */}
      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        {document.status !== 'embedded' && (
          <button
            onClick={handleEmbed}
            disabled={isEmbedding}
            className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-md transition-colors disabled:opacity-50"
            title="Index this document"
          >
            {isEmbedding ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <Plus size={16} />
            )}
          </button>
        )}
        <button
          onClick={handleRemove}
          className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-md transition-colors"
          title="Remove document"
        >
          <Trash2 size={16} />
        </button>
      </div>
    </div>
  );
};
