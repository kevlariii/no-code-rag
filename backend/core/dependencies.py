"""Dependency injection for FastAPI."""

from typing import Generator
from services.vectorstore import VectorStore

# Global in-memory vector store instance
_vector_store: VectorStore | None = None


def get_vector_store() -> VectorStore:
    """Get or create the global vector store instance."""
    global _vector_store
    if _vector_store is None:
        _vector_store = VectorStore()
    return _vector_store


def reset_vector_store() -> None:
    """Reset the vector store (clear all documents)."""
    global _vector_store
    _vector_store = VectorStore()
