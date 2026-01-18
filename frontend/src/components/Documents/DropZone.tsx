import React, { useCallback } from 'react';
import { Upload, FileText, Folder } from 'lucide-react';
import { useStore } from '../../state/store';
import { generateId, readFileContent, needsBinaryUpload } from '../../api';
import type { Document } from '../../types';

export const DropZone: React.FC = () => {
  const { addDocuments } = useStore();
  const [isDragging, setIsDragging] = React.useState(false);

  const processFiles = useCallback(
    async (files: FileList | File[]) => {
      const fileArray = Array.from(files);
      const newDocs: Document[] = [];
      
      for (const file of fileArray) {
        const parts = file.name.split('.');
        const extension = parts.length > 1 ? parts.pop()!.toLowerCase() : '';
        
        // For binary files (PDF, DOCX), store the File object
        // For text files, read the content
        const isBinary = needsBinaryUpload(extension);
        
        let content = '';
        if (!isBinary) {
          try {
            content = await readFileContent(file);
          } catch (error) {
            console.error(`Failed to read file ${file.name}:`, error);
            continue;
          }
        }

        newDocs.push({
          id: generateId(),
          name: file.name,
          extension,
          size: file.size,
          content: isBinary ? undefined : content,
          file: isBinary ? file : undefined,
          status: 'not_embedded',
        });
      }

      if (newDocs.length > 0) {
        addDocuments(newDocs);
      }
    },
    [addDocuments]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);

      const items = e.dataTransfer.items;
      const files: File[] = [];

      const processEntry = async (entry: FileSystemEntry) => {
        if (entry.isFile) {
          const fileEntry = entry as FileSystemFileEntry;
          return new Promise<File>((resolve) => {
            fileEntry.file((file) => resolve(file));
          });
        }
        return null;
      };

      const processItems = async () => {
        for (let i = 0; i < items.length; i++) {
          const item = items[i];
          const entry = item.webkitGetAsEntry();
          if (entry) {
            if (entry.isFile) {
              const file = await processEntry(entry);
              if (file) files.push(file);
            } else if (entry.isDirectory) {
              // For directories, we'll just get the dropped files
              const file = item.getAsFile();
              if (file) files.push(file);
            }
          } else {
            const file = item.getAsFile();
            if (file) files.push(file);
          }
        }
        if (files.length > 0) {
          processFiles(files);
        }
      };

      processItems();
    },
    [processFiles]
  );

  const handleFileInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files && e.target.files.length > 0) {
        processFiles(e.target.files);
        e.target.value = '';
      }
    },
    [processFiles]
  );

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
      className={`
        relative border-2 border-dashed rounded-xl p-8 text-center
        transition-all duration-200 cursor-pointer
        ${
          isDragging
            ? 'border-gray-400 bg-gray-50 scale-[1.01]'
            : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50/50'
        }
      `}
    >
      <input
        type="file"
        multiple
        onChange={handleFileInput}
        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        accept=".pdf,.txt,.md,.csv,.doc,.docx,.json"
      />

      <div className="flex flex-col items-center gap-3">
        <div
          className={`
          p-3 rounded-xl transition-colors
          ${isDragging ? 'bg-gray-200' : 'bg-gray-100'}
        `}
        >
          <Upload
            size={24}
            className={`${isDragging ? 'text-gray-600' : 'text-gray-400'}`}
          />
        </div>

        <div>
          <p className="font-medium text-gray-700">
            Drop files or folders here
          </p>
          <p className="text-sm text-gray-400 mt-1">
            or click to browse your computer
          </p>
        </div>

        <div className="flex items-center gap-4 mt-2 text-xs text-gray-400">
          <span className="flex items-center gap-1">
            <FileText size={14} />
            PDF, TXT, MD, CSV
          </span>
          <span className="flex items-center gap-1">
            <Folder size={14} />
            Folders supported
          </span>
        </div>
      </div>
    </div>
  );
};
