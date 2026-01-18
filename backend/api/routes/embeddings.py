"""Embeddings API routes."""

from fastapi import APIRouter, HTTPException
from api.schemas import EmbeddingsRequest, EmbeddingsResponse, ErrorResponse
from services.hf_client import HFClientWrapper
import logging

logger = logging.getLogger(__name__)
router = APIRouter()


@router.post(
    "/embeddings",
    response_model=EmbeddingsResponse,
    responses={400: {"model": ErrorResponse}, 500: {"model": ErrorResponse}},
)
async def create_embeddings(request: EmbeddingsRequest) -> EmbeddingsResponse:
    """Generate embeddings for a list of texts.
    
    Uses Hugging Face Inference API for embedding generation.
    """
    if not request.texts:
        raise HTTPException(status_code=400, detail="No texts provided")
    
    if not request.hf_token:
        raise HTTPException(status_code=400, detail="Hugging Face API token is required")
    
    try:
        client = HFClientWrapper(request.hf_token)
        embeddings = client.get_embeddings(
            texts=request.texts,
            model=request.model,
        )
        
        return EmbeddingsResponse(embeddings=embeddings)
    
    except Exception as e:
        logger.error(f"Embedding error: {e}")
        raise HTTPException(
            status_code=500,
            detail=f"Failed to generate embeddings: {str(e)}"
        )
