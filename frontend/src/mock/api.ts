import type { Document, Chunk, ChatMessage } from '../types';

// Sample text chunks for mock responses
const SAMPLE_CHUNKS = [
  "Machine learning is a subset of artificial intelligence that enables systems to learn and improve from experience without being explicitly programmed.",
  "Neural networks are computing systems inspired by biological neural networks that constitute animal brains.",
  "Deep learning is part of a broader family of machine learning methods based on artificial neural networks with representation learning.",
  "Natural language processing (NLP) is a subfield of linguistics, computer science, and artificial intelligence.",
  "Transformers are a type of deep learning model that has revolutionized NLP tasks since their introduction in 2017.",
  "Retrieval-augmented generation combines the power of large language models with external knowledge retrieval.",
  "Vector databases store embeddings that represent semantic meaning of text for efficient similarity search.",
  "Semantic search goes beyond keyword matching to understand the intent and contextual meaning of queries.",
  "Large language models are trained on massive amounts of text data to generate human-like responses.",
  "Fine-tuning allows you to adapt pre-trained models to specific domains or tasks with smaller datasets.",
];

const SAMPLE_RESPONSES = [
  "Based on the documents in your knowledge base, I can provide you with relevant information about this topic.",
  "According to the indexed documents, here's what I found:",
  "The documents you've provided contain helpful information on this subject. Let me summarize:",
  "From analyzing your knowledge base, I've gathered the following insights:",
  "Your documents discuss this topic in detail. Here's an overview:",
];

// Helper to generate random delay
const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const randomDelay = (min: number, max: number) => 
  delay(Math.random() * (max - min) + min);

// Generate unique ID
export const generateId = () => Math.random().toString(36).substr(2, 9);

// Mock embedding a document
export const mockEmbedDocument = async (
  _document: Document,
  onProgress?: (status: Document['status']) => void
): Promise<boolean> => {
  onProgress?.('embedding');
  
  // Random delay between 1-3 seconds
  await randomDelay(1000, 3000);
  
  // 10% chance of failure
  if (Math.random() < 0.1) {
    onProgress?.('error');
    return false;
  }
  
  onProgress?.('embedded');
  return true;
};

// Mock embedding multiple documents
export const mockEmbedAllDocuments = async (
  documents: Document[],
  onDocumentProgress: (id: string, status: Document['status']) => void,
  onOverallProgress: (current: number, total: number) => void
): Promise<void> => {
  const notEmbedded = documents.filter((d) => d.status !== 'embedded');
  
  for (let i = 0; i < notEmbedded.length; i++) {
    const doc = notEmbedded[i];
    onOverallProgress(i + 1, notEmbedded.length);
    onDocumentProgress(doc.id, 'embedding');
    
    await randomDelay(1000, 3000);
    
    // 10% chance of failure
    const success = Math.random() >= 0.1;
    onDocumentProgress(doc.id, success ? 'embedded' : 'error');
  }
};

// Mock searching documents
export const mockSearchDocuments = async (
  query: string,
  documents: Document[]
): Promise<Chunk[]> => {
  await randomDelay(300, 800);
  
  const embeddedDocs = documents.filter((d) => d.status === 'embedded');
  
  if (embeddedDocs.length === 0 || !query.trim()) {
    return [];
  }
  
  // Generate 3-5 fake chunks
  const numChunks = Math.floor(Math.random() * 3) + 3;
  const chunks: Chunk[] = [];
  
  for (let i = 0; i < Math.min(numChunks, embeddedDocs.length * 2); i++) {
    const randomDoc = embeddedDocs[Math.floor(Math.random() * embeddedDocs.length)];
    const randomText = SAMPLE_CHUNKS[Math.floor(Math.random() * SAMPLE_CHUNKS.length)];
    
    chunks.push({
      id: generateId(),
      text: randomText,
      source: randomDoc.name,
      score: Math.round((0.95 - i * 0.08 + Math.random() * 0.05) * 100) / 100,
    });
  }
  
  // Sort by score descending
  return chunks.sort((a, b) => b.score - a.score);
};

// Mock chat response
export const mockChatResponse = async (
  userMessage: string,
  documents: Document[]
): Promise<ChatMessage> => {
  await randomDelay(1000, 2500);
  
  const embeddedDocs = documents.filter((d) => d.status === 'embedded');
  const hasKnowledgeBase = embeddedDocs.length > 0;
  
  let content: string;
  let sources: { file: string; score: number }[] | undefined;
  
  if (!hasKnowledgeBase) {
    content = `I don't have access to any documents in your knowledge base yet. My response is based on my general knowledge.\n\n${generateGenericResponse(userMessage)}`;
  } else {
    const intro = SAMPLE_RESPONSES[Math.floor(Math.random() * SAMPLE_RESPONSES.length)];
    const details = generateDetailedResponse(userMessage, embeddedDocs);
    content = `${intro}\n\n${details}`;
    
    // Generate sources from embedded documents
    const numSources = Math.min(Math.floor(Math.random() * 3) + 1, embeddedDocs.length);
    sources = [];
    const usedDocs = new Set<string>();
    
    for (let i = 0; i < numSources; i++) {
      let doc = embeddedDocs[Math.floor(Math.random() * embeddedDocs.length)];
      while (usedDocs.has(doc.id) && usedDocs.size < embeddedDocs.length) {
        doc = embeddedDocs[Math.floor(Math.random() * embeddedDocs.length)];
      }
      usedDocs.add(doc.id);
      
      sources.push({
        file: doc.name,
        score: Math.round((0.92 - i * 0.1 + Math.random() * 0.08) * 100) / 100,
      });
    }
  }
  
  return {
    id: generateId(),
    role: 'assistant',
    content,
    sources,
    timestamp: new Date(),
  };
};

// Helper to generate generic response
const generateGenericResponse = (query: string): string => {
  const lowercaseQuery = query.toLowerCase();
  
  if (lowercaseQuery.includes('machine learning') || lowercaseQuery.includes('ml')) {
    return "Machine learning is a branch of artificial intelligence that focuses on building systems that can learn from data and improve their performance over time without being explicitly programmed for every task.";
  }
  
  if (lowercaseQuery.includes('ai') || lowercaseQuery.includes('artificial intelligence')) {
    return "Artificial intelligence encompasses a wide range of technologies that enable machines to perceive, understand, learn, and act. It includes machine learning, natural language processing, computer vision, and more.";
  }
  
  if (lowercaseQuery.includes('rag') || lowercaseQuery.includes('retrieval')) {
    return "Retrieval-Augmented Generation (RAG) is an AI framework that enhances large language models by retrieving relevant information from external knowledge sources before generating responses.";
  }
  
  return "I'd be happy to help you with that question. To provide more accurate and relevant information, consider adding documents to your knowledge base that relate to your topic of interest.";
};

// Helper to generate detailed response with document references
const generateDetailedResponse = (_query: string, docs: Document[]): string => {
  const docNames = docs.slice(0, 3).map((d) => d.name).join(', ');
  
  return `Based on my analysis of your documents (including ${docNames}), here are the key points:\n\n` +
    `1. **Key Insight**: The documents provide comprehensive coverage of the topic you're asking about.\n\n` +
    `2. **Supporting Details**: Multiple sources in your knowledge base corroborate this information, providing a solid foundation for understanding.\n\n` +
    `3. **Recommendations**: For a deeper dive, I'd suggest reviewing the specific sections in your documents that discuss this topic in detail.\n\n` +
    `Would you like me to elaborate on any specific aspect of this topic?`;
};
