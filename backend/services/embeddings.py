"""LangChain Embeddings wrapper for Hugging Face Inference API."""

from typing import List
from langchain_core.embeddings import Embeddings
from services.hf_client import HFClientWrapper


class HFInferenceEmbeddings(Embeddings):
    """LangChain Embeddings implementation using HF Inference API."""
    
    def __init__(
        self,
        hf_token: str,
        model: str = "sentence-transformers/all-MiniLM-L6-v2",
        batch_size: int = 32,
    ):
        """Initialize embeddings.
        
        Args:
            hf_token: Hugging Face API token
            model: Embedding model name
            batch_size: Batch size for processing
        """
        self.client = HFClientWrapper(hf_token)
        self.model = model
        self.batch_size = batch_size
    
    def embed_documents(self, texts: List[str]) -> List[List[float]]:
        """Embed a list of documents.
        
        Args:
            texts: List of texts to embed
            
        Returns:
            List of embedding vectors
        """
        if not texts:
            return []
        return self.client.get_embeddings(
            texts=texts,
            model=self.model,
            batch_size=self.batch_size,
        )
    
    def embed_query(self, text: str) -> List[float]:
        """Embed a single query text.
        
        Args:
            text: Query text to embed
            
        Returns:
            Embedding vector
        """
        embeddings = self.client.get_embeddings(
            texts=[text],
            model=self.model,
        )
        return embeddings[0] if embeddings else []
