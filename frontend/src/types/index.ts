// Document types
export interface Document {
  id: string;
  name: string;
  extension: string;
  size?: number;
  content?: string; // Added for backend integration
  file?: File; // Original file for binary uploads (PDF, DOCX)
  status: 'not_embedded' | 'embedding' | 'embedded' | 'error';
  chunkCount?: number; // Number of chunks created
}

// Chunk type for search results
export interface Chunk {
  id: string;
  text: string;
  source: string;
  score: number;
}

// Chat message type
export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  sources?: { file: string; score: number }[];
  timestamp: Date;
}

// API Provider types - Only Hugging Face is supported for now
export type APIProvider = 'huggingface';

export interface APISettings {
  provider: APIProvider;
  apiKey: string;
  model: string;
  embeddingModel: string;
}

// Provider models mapping - Only Hugging Face
// These models work reliably with the free HF Inference API
export const PROVIDER_MODELS: Record<APIProvider, string[]> = {
  huggingface: [
    'mistralai/Mistral-7B-Instruct-v0.3',
    'microsoft/Phi-3-mini-4k-instruct',
    'HuggingFaceH4/zephyr-7b-beta',
    'google/gemma-2-2b-it',
    'Qwen/Qwen2.5-1.5B-Instruct',
  ],
};

export const EMBEDDING_MODELS: string[] = [
  'sentence-transformers/all-MiniLM-L6-v2',
  'BAAI/bge-small-en-v1.5',
  'sentence-transformers/all-mpnet-base-v2',
];

export const PROVIDER_NAMES: Record<APIProvider, string> = {
  huggingface: 'Hugging Face',
};

// API base URL
export const API_BASE_URL = 'http://localhost:8000/api';
