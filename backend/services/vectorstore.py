"""In-memory vector store implementation."""

import numpy as np
from typing import List, Optional, Tuple
from dataclasses import dataclass, field
import uuid
import logging

logger = logging.getLogger(__name__)


@dataclass
class Document:
    """A document with its content and metadata."""
    id: str
    content: str
    metadata: dict = field(default_factory=dict)
    embedding: Optional[List[float]] = None


@dataclass
class SearchResult:
    """A search result with document and score."""
    document: Document
    score: float


class VectorStore:
    """Simple in-memory vector store using NumPy for similarity search."""
    
    def __init__(self):
        """Initialize empty vector store."""
        self.documents: List[Document] = []
        self._embeddings_matrix: Optional[np.ndarray] = None
    
    def add_documents(
        self,
        contents: List[str],
        embeddings: List[List[float]],
        metadatas: Optional[List[dict]] = None,
        ids: Optional[List[str]] = None,
    ) -> List[str]:
        """Add documents with their embeddings.
        
        Args:
            contents: List of document contents
            embeddings: List of embedding vectors
            metadatas: Optional list of metadata dicts
            ids: Optional list of document IDs
            
        Returns:
            List of document IDs
        """
        if len(contents) != len(embeddings):
            raise ValueError("Contents and embeddings must have same length")
        
        metadatas = metadatas or [{} for _ in contents]
        ids = ids or [str(uuid.uuid4()) for _ in contents]
        
        new_docs = []
        for content, embedding, metadata, doc_id in zip(contents, embeddings, metadatas, ids):
            doc = Document(
                id=doc_id,
                content=content,
                metadata=metadata,
                embedding=embedding,
            )
            new_docs.append(doc)
        
        self.documents.extend(new_docs)
        
        # Rebuild embeddings matrix
        self._rebuild_matrix()
        
        logger.info(f"Added {len(new_docs)} documents. Total: {len(self.documents)}")
        return ids
    
    def _rebuild_matrix(self) -> None:
        """Rebuild the embeddings matrix for efficient similarity search."""
        if not self.documents:
            self._embeddings_matrix = None
            return
        
        embeddings = [doc.embedding for doc in self.documents if doc.embedding]
        if embeddings:
            self._embeddings_matrix = np.array(embeddings)
            # Normalize for cosine similarity
            norms = np.linalg.norm(self._embeddings_matrix, axis=1, keepdims=True)
            norms[norms == 0] = 1  # Avoid division by zero
            self._embeddings_matrix = self._embeddings_matrix / norms
        else:
            self._embeddings_matrix = None
    
    def search(
        self,
        query_embedding: List[float],
        top_k: int = 4,
    ) -> List[SearchResult]:
        """Search for similar documents.
        
        Args:
            query_embedding: Query embedding vector
            top_k: Number of results to return
            
        Returns:
            List of search results with scores
        """
        if self._embeddings_matrix is None or len(self.documents) == 0:
            return []
        
        # Normalize query
        query = np.array(query_embedding)
        query_norm = np.linalg.norm(query)
        if query_norm > 0:
            query = query / query_norm
        
        # Compute cosine similarities
        similarities = np.dot(self._embeddings_matrix, query)
        
        # Get top-k indices
        top_k = min(top_k, len(self.documents))
        top_indices = np.argsort(similarities)[-top_k:][::-1]
        
        results = []
        for idx in top_indices:
            results.append(SearchResult(
                document=self.documents[idx],
                score=float(similarities[idx]),
            ))
        
        return results
    
    def get_all_documents(self) -> List[Document]:
        """Get all documents in the store."""
        return self.documents
    
    def get_document(self, doc_id: str) -> Optional[Document]:
        """Get a document by ID."""
        for doc in self.documents:
            if doc.id == doc_id:
                return doc
        return None
    
    def delete_document(self, doc_id: str) -> bool:
        """Delete a document by ID."""
        for i, doc in enumerate(self.documents):
            if doc.id == doc_id:
                self.documents.pop(i)
                self._rebuild_matrix()
                return True
        return False
    
    def clear(self) -> None:
        """Clear all documents."""
        self.documents = []
        self._embeddings_matrix = None
        logger.info("Vector store cleared")
    
    def count(self) -> int:
        """Get number of documents."""
        return len(self.documents)
