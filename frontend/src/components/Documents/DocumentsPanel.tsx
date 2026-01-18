import React from 'react';
import { Database } from 'lucide-react';
import { DropZone } from './DropZone';
import { DocumentList } from './DocumentList';
import { BulkActions } from './BulkActions';
import { DocumentSearch } from './DocumentSearch';

export const DocumentsPanel: React.FC = () => {
  return (
    <div className="h-full flex flex-col bg-white border-r border-gray-100">
      {/* Header */}
      <div className="p-6 border-b border-gray-100">
        <div className="flex items-center gap-3 mb-1">
          <div className="p-2 bg-gray-100 rounded-lg">
            <Database size={20} className="text-gray-600" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-gray-900">
              Knowledge Base
            </h2>
            <p className="text-sm text-gray-500">
              Add documents to enhance AI responses
            </p>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-6">
        {/* Drop zone */}
        <DropZone />

        {/* Document list */}
        <div className="mt-6">
          <DocumentList />
        </div>

        {/* Bulk actions */}
        <BulkActions />

        {/* Search */}
        <DocumentSearch />
      </div>
    </div>
  );
};
