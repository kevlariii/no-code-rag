"""Pydantic schemas for API requests and responses."""

from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
from enum import Enum


# ============ Embeddings ============

class EmbeddingsRequest(BaseModel):
    """Request for generating embeddings."""
    texts: List[str] = Field(..., description="List of texts to embed")
    model: str = Field(
        default="sentence-transformers/all-MiniLM-L6-v2",
        description="Embedding model name"
    )
    hf_token: str = Field(..., description="Hugging Face API token")


class EmbeddingsResponse(BaseModel):
    """Response containing embeddings."""
    embeddings: List[List[float]] = Field(..., description="List of embedding vectors")


# ============ Generation ============

class GenerateRequest(BaseModel):
    """Request for text generation."""
    prompt: str = Field(..., description="Prompt for generation")
    model: str = Field(
        default="meta-llama/Llama-3.1-8B-Instruct",
        description="Generation model name"
    )
    hf_token: str = Field(..., description="Hugging Face API token")
    temperature: float = Field(default=0.7, ge=0.0, le=2.0, description="Sampling temperature")
    max_new_tokens: int = Field(default=512, ge=1, le=4096, description="Max tokens to generate")


class GenerateResponse(BaseModel):
    """Response containing generated text."""
    text: str = Field(..., description="Generated text")
    model: str = Field(..., description="Model used")


# ============ Documents ============

class DocumentStatus(str, Enum):
    """Document embedding status."""
    NOT_EMBEDDED = "not_embedded"
    EMBEDDING = "embedding"
    EMBEDDED = "embedded"
    ERROR = "error"


class DocumentInput(BaseModel):
    """Input for a single document."""
    id: str = Field(..., description="Document ID")
    name: str = Field(..., description="Document name")
    content: str = Field(..., description="Document text content")
    extension: str = Field(default="txt", description="File extension")


class DocumentUploadRequest(BaseModel):
    """Request to upload and embed documents."""
    documents: List[DocumentInput] = Field(..., description="Documents to upload")
    model: str = Field(
        default="sentence-transformers/all-MiniLM-L6-v2",
        description="Embedding model"
    )
    hf_token: str = Field(..., description="Hugging Face API token")


class DocumentInfo(BaseModel):
    """Information about an indexed document."""
    id: str
    name: str
    extension: str
    status: DocumentStatus
    chunk_count: int = 1


class DocumentUploadResponse(BaseModel):
    """Response after uploading documents."""
    success: bool
    documents: List[DocumentInfo]
    total_indexed: int


class DocumentSearchRequest(BaseModel):
    """Request to search documents."""
    query: str = Field(..., description="Search query")
    model: str = Field(
        default="sentence-transformers/all-MiniLM-L6-v2",
        description="Embedding model"
    )
    hf_token: str = Field(..., description="Hugging Face API token")
    top_k: int = Field(default=5, ge=1, le=20, description="Number of results")


class ChunkResult(BaseModel):
    """A chunk result from search."""
    id: str
    text: str
    source: str
    score: float


class DocumentSearchResponse(BaseModel):
    """Response containing search results."""
    results: List[ChunkResult]
    query: str


# ============ RAG ============

class RAGQueryRequest(BaseModel):
    """Request for RAG query."""
    query: str = Field(..., description="User question")
    model: str = Field(
        default="meta-llama/Llama-3.1-8B-Instruct",
        description="Generation model"
    )
    embedding_model: str = Field(
        default="sentence-transformers/all-MiniLM-L6-v2",
        description="Embedding model"
    )
    hf_token: str = Field(..., description="Hugging Face API token")
    top_k: int = Field(default=4, ge=1, le=10, description="Number of documents to retrieve")
    temperature: float = Field(default=0.7, ge=0.0, le=2.0, description="Sampling temperature")
    max_new_tokens: int = Field(default=512, ge=1, le=4096, description="Max tokens to generate")


class SourceInfo(BaseModel):
    """Source document information."""
    file: str
    score: float


class RAGQueryResponse(BaseModel):
    """Response from RAG query."""
    answer: str
    sources: List[SourceInfo]
    model: str


# ============ General ============

class HealthResponse(BaseModel):
    """Health check response."""
    status: str
    version: str


class ErrorResponse(BaseModel):
    """Error response."""
    error: str
    detail: Optional[str] = None


class StatusResponse(BaseModel):
    """General status response."""
    success: bool
    message: str
    data: Optional[Dict[str, Any]] = None
