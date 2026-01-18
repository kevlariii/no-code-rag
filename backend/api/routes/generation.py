"""Text generation API routes."""

from fastapi import APIRouter, HTTPException
from api.schemas import GenerateRequest, GenerateResponse, ErrorResponse
from services.hf_client import HFClientWrapper
import logging

logger = logging.getLogger(__name__)
router = APIRouter()


@router.post(
    "/generate",
    response_model=GenerateResponse,
    responses={400: {"model": ErrorResponse}, 500: {"model": ErrorResponse}},
)
async def generate_text(request: GenerateRequest) -> GenerateResponse:
    """Generate text using a language model.
    
    Uses Hugging Face Inference API for text generation.
    """
    if not request.prompt:
        raise HTTPException(status_code=400, detail="No prompt provided")
    
    if not request.hf_token:
        raise HTTPException(status_code=400, detail="Hugging Face API token is required")
    
    try:
        client = HFClientWrapper(request.hf_token)
        text = client.generate_text(
            prompt=request.prompt,
            model=request.model,
            max_new_tokens=request.max_new_tokens,
            temperature=request.temperature,
        )
        
        return GenerateResponse(text=text, model=request.model)
    
    except Exception as e:
        logger.error(f"Generation error: {e}")
        raise HTTPException(
            status_code=500,
            detail=f"Failed to generate text: {str(e)}"
        )
