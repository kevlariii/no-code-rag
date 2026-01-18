import React from 'react';
import type { Document } from '../../types';

interface BadgeProps {
  status: Document['status'];
}

export const StatusBadge: React.FC<BadgeProps> = ({ status }) => {
  const styles = {
    not_embedded: 'bg-gray-100 text-gray-600 border-gray-200',
    embedding: 'bg-amber-50 text-amber-600 border-amber-200',
    embedded: 'bg-emerald-50 text-emerald-600 border-emerald-200',
    error: 'bg-red-50 text-red-600 border-red-200',
  };

  const labels = {
    not_embedded: 'Not indexed',
    embedding: 'Indexing...',
    embedded: 'Indexed',
    error: 'Error',
  };

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 text-xs font-medium rounded-md border ${styles[status]}`}
    >
      {status === 'embedding' && (
        <span className="w-1.5 h-1.5 mr-1.5 bg-amber-500 rounded-full animate-pulse" />
      )}
      {labels[status]}
    </span>
  );
};

interface ExtBadgeProps {
  extension: string;
}

export const ExtensionBadge: React.FC<ExtBadgeProps> = ({ extension }) => {
  return (
    <span className="inline-flex items-center px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-gray-500 bg-gray-100 rounded">
      {extension}
    </span>
  );
};
