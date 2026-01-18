"""Core configuration for the backend."""

from pydantic import BaseModel
from typing import Optional


class Settings(BaseModel):
    """Application settings."""
    
    # Default models
    default_embedding_model: str = "sentence-transformers/all-MiniLM-L6-v2"
    default_generation_model: str = "meta-llama/Llama-3.1-8B-Instruct"
    
    # Generation defaults
    default_temperature: float = 0.7
    default_max_new_tokens: int = 512
    
    # RAG defaults
    default_top_k: int = 4
    
    # API settings
    api_prefix: str = "/api"


settings = Settings()
