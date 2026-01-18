/**
 * Real API service for connecting to the FastAPI backend.
 */

import type { Document, Chunk, ChatMessage } from '../types';
import { API_BASE_URL } from '../types';

// Generate unique ID
export const generateId = () => Math.random().toString(36).substr(2, 9);

// ============ Types for API requests/responses ============

interface EmbedDocumentsRequest {
  documents: {
    id: string;
    name: string;
    content: string;
    extension: string;
  }[];
  model: string;
  hf_token: string;
}

interface SearchDocumentsRequest {
  query: string;
  model: string;
  hf_token: string;
  top_k: number;
}

interface RAGQueryRequest {
  query: string;
  model: string;
  embedding_model: string;
  hf_token: string;
  top_k: number;
  temperature: number;
  max_new_tokens: number;
}

interface RAGQueryResponse {
  answer: string;
  sources: { file: string; score: number }[];
  model: string;
}

// ============ API Functions ============

/**
 * Embed a single document
 */
export const embedDocument = async (
  document: Document,
  hfToken: string,
  embeddingModel: string,
  onProgress?: (status: Document['status']) => void
): Promise<{ success: boolean; chunkCount?: number }> => {
  // Check if this is a binary file that needs file upload
  if (document.file) {
    const result = await uploadAndEmbedFile(
      document.file,
      hfToken,
      embeddingModel,
      onProgress
    );
    return { success: result.success, chunkCount: result.chunkCount };
  }
  
  // Text-based document
  if (!document.content) {
    onProgress?.('error');
    return { success: false };
  }

  onProgress?.('embedding');

  try {
    const response = await fetch(`${API_BASE_URL}/documents`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        documents: [
          {
            id: document.id,
            name: document.name,
            content: document.content,
            extension: document.extension,
          },
        ],
        model: embeddingModel,
        hf_token: hfToken,
      } as EmbedDocumentsRequest),
    });

    if (!response.ok) {
      const error = await response.json();
      console.error('Embed error:', error);
      onProgress?.('error');
      return { success: false };
    }

    onProgress?.('embedded');
    return { success: true, chunkCount: 1 };
  } catch (error) {
    console.error('Embed error:', error);
    onProgress?.('error');
    return { success: false };
  }
};

/**
 * Embed multiple documents
 */
export const embedAllDocuments = async (
  documents: Document[],
  hfToken: string,
  embeddingModel: string,
  onDocumentProgress: (id: string, status: Document['status']) => void,
  onOverallProgress: (current: number, total: number) => void
): Promise<void> => {
  const notEmbedded = documents.filter(
    (d) => d.status !== 'embedded' && (d.content || d.file)
  );

  // Process one by one for progress updates
  for (let i = 0; i < notEmbedded.length; i++) {
    const doc = notEmbedded[i];
    onOverallProgress(i + 1, notEmbedded.length);
    
    await embedDocument(
      doc,
      hfToken,
      embeddingModel,
      (status) => onDocumentProgress(doc.id, status)
    );
  }
};

/**
 * Search indexed documents
 */
export const searchDocuments = async (
  query: string,
  hfToken: string,
  embeddingModel: string,
  topK: number = 5
): Promise<Chunk[]> => {
  if (!query.trim()) {
    return [];
  }

  try {
    const response = await fetch(`${API_BASE_URL}/documents/search`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        query,
        model: embeddingModel,
        hf_token: hfToken,
        top_k: topK,
      } as SearchDocumentsRequest),
    });

    if (!response.ok) {
      console.error('Search error:', await response.json());
      return [];
    }

    const data = await response.json();
    return data.results.map((r: { id: string; text: string; source: string; score: number }) => ({
      id: r.id,
      text: r.text,
      source: r.source,
      score: r.score,
    }));
  } catch (error) {
    console.error('Search error:', error);
    return [];
  }
};

/**
 * Chat with RAG
 */
export const chatWithRAG = async (
  userMessage: string,
  hfToken: string,
  model: string,
  embeddingModel: string,
  options: {
    topK?: number;
    temperature?: number;
    maxNewTokens?: number;
  } = {}
): Promise<ChatMessage> => {
  const { topK = 4, temperature = 0.7, maxNewTokens = 512 } = options;

  try {
    const response = await fetch(`${API_BASE_URL}/rag/query`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        query: userMessage,
        model,
        embedding_model: embeddingModel,
        hf_token: hfToken,
        top_k: topK,
        temperature,
        max_new_tokens: maxNewTokens,
      } as RAGQueryRequest),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || 'Failed to get response');
    }

    const data: RAGQueryResponse = await response.json();

    return {
      id: generateId(),
      role: 'assistant',
      content: data.answer,
      sources: data.sources,
      timestamp: new Date(),
    };
  } catch (error) {
    console.error('RAG error:', error);
    return {
      id: generateId(),
      role: 'assistant',
      content: `Sorry, I encountered an error: ${error instanceof Error ? error.message : 'Unknown error'}. Please check your API key and try again.`,
      timestamp: new Date(),
    };
  }
};

/**
 * Clear all documents from the backend
 */
export const clearAllDocuments = async (): Promise<boolean> => {
  try {
    const response = await fetch(`${API_BASE_URL}/documents`, {
      method: 'DELETE',
    });
    return response.ok;
  } catch (error) {
    console.error('Clear documents error:', error);
    return false;
  }
};

/**
 * Check backend health
 */
export const checkHealth = async (): Promise<boolean> => {
  try {
    const response = await fetch('http://localhost:8000/health');
    return response.ok;
  } catch {
    return false;
  }
};

/**
 * Read file content as text
 */
export const readFileContent = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result;
      if (typeof content === 'string') {
        resolve(content);
      } else {
        reject(new Error('Failed to read file'));
      }
    };
    reader.onerror = () => reject(reader.error);
    reader.readAsText(file);
  });
};

/**
 * Upload and embed a file using the file upload endpoint (for PDF, DOCX, etc.)
 */
export const uploadAndEmbedFile = async (
  file: File,
  hfToken: string,
  embeddingModel: string,
  onProgress?: (status: 'embedding' | 'embedded' | 'error') => void
): Promise<{ success: boolean; docId?: string; chunkCount?: number }> => {
  onProgress?.('embedding');

  try {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('hf_token', hfToken);
    formData.append('model', embeddingModel);
    formData.append('chunk_size', '1000');

    const response = await fetch(`${API_BASE_URL}/documents/upload`, {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      const error = await response.json();
      console.error('Upload error:', error);
      onProgress?.('error');
      return { success: false };
    }

    const data = await response.json();
    onProgress?.('embedded');
    
    return { 
      success: true, 
      docId: data.documents?.[0]?.id,
      chunkCount: data.documents?.[0]?.chunk_count,
    };
  } catch (error) {
    console.error('Upload error:', error);
    onProgress?.('error');
    return { success: false };
  }
};

/**
 * Check if file type needs binary upload (PDF, DOCX, etc.)
 */
export const needsBinaryUpload = (extension: string): boolean => {
  const binaryTypes = ['pdf', 'docx', 'doc', 'xlsx', 'xls', 'pptx', 'ppt'];
  return binaryTypes.includes(extension.toLowerCase());
};
