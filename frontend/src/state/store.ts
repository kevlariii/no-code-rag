import { create } from 'zustand';
import type { Document, ChatMessage, APISettings, Chunk } from '../types';

interface AppState {
  // Documents
  documents: Document[];
  addDocument: (doc: Document) => void;
  addDocuments: (docs: Document[]) => void;
  removeDocument: (id: string) => void;
  updateDocumentStatus: (id: string, status: Document['status']) => void;
  clearDocuments: () => void;

  // Chat
  messages: ChatMessage[];
  addMessage: (message: ChatMessage) => void;
  updateMessage: (id: string, updates: Partial<ChatMessage>) => void;
  clearMessages: () => void;
  isTyping: boolean;
  setIsTyping: (typing: boolean) => void;

  // Search results
  searchResults: Chunk[];
  setSearchResults: (results: Chunk[]) => void;
  isSearching: boolean;
  setIsSearching: (searching: boolean) => void;

  // API Settings
  apiSettings: APISettings;
  setApiSettings: (settings: Partial<APISettings>) => void;

  // Settings modal
  isSettingsOpen: boolean;
  setSettingsOpen: (open: boolean) => void;

  // Embedding progress
  embeddingProgress: { current: number; total: number } | null;
  setEmbeddingProgress: (progress: { current: number; total: number } | null) => void;
}

// Load settings from localStorage
const loadSettings = (): APISettings => {
  try {
    const saved = localStorage.getItem('rag-api-settings');
    if (saved) {
      const parsed = JSON.parse(saved);
      // Ensure embeddingModel exists
      if (!parsed.embeddingModel) {
        parsed.embeddingModel = 'sentence-transformers/all-MiniLM-L6-v2';
      }
      // Ensure provider is huggingface
      parsed.provider = 'huggingface';
      return parsed;
    }
  } catch (e) {
    console.error('Failed to load settings:', e);
  }
  return {
    provider: 'huggingface',
    apiKey: '',
    model: 'mistralai/Mistral-7B-Instruct-v0.3',
    embeddingModel: 'sentence-transformers/all-MiniLM-L6-v2',
  };
};

export const useStore = create<AppState>((set) => ({
  // Documents
  documents: [],
  addDocument: (doc) =>
    set((state) => ({
      documents: [...state.documents, doc],
    })),
  addDocuments: (docs) =>
    set((state) => ({
      documents: [...state.documents, ...docs],
    })),
  removeDocument: (id) =>
    set((state) => ({
      documents: state.documents.filter((d) => d.id !== id),
    })),
  updateDocumentStatus: (id, status) =>
    set((state) => ({
      documents: state.documents.map((d) =>
        d.id === id ? { ...d, status } : d
      ),
    })),
  clearDocuments: () => set({ documents: [] }),

  // Chat
  messages: [],
  addMessage: (message) =>
    set((state) => ({
      messages: [...state.messages, message],
    })),
  updateMessage: (id, updates) =>
    set((state) => ({
      messages: state.messages.map((m) =>
        m.id === id ? { ...m, ...updates } : m
      ),
    })),
  clearMessages: () => set({ messages: [] }),
  isTyping: false,
  setIsTyping: (typing) => set({ isTyping: typing }),

  // Search results
  searchResults: [],
  setSearchResults: (results) => set({ searchResults: results }),
  isSearching: false,
  setIsSearching: (searching) => set({ isSearching: searching }),

  // API Settings
  apiSettings: loadSettings(),
  setApiSettings: (settings) =>
    set((state) => {
      const newSettings = { ...state.apiSettings, ...settings };
      localStorage.setItem('rag-api-settings', JSON.stringify(newSettings));
      return { apiSettings: newSettings };
    }),

  // Settings modal
  isSettingsOpen: false,
  setSettingsOpen: (open) => set({ isSettingsOpen: open }),

  // Embedding progress
  embeddingProgress: null,
  setEmbeddingProgress: (progress) => set({ embeddingProgress: progress }),
}));
