"""RAG API routes."""

from fastapi import APIRouter, HTTPException, Depends
from api.schemas import (
    RAGQueryRequest,
    RAGQueryResponse,
    SourceInfo,
    ErrorResponse,
)
from services.rag_chain import RAGChain
from services.vectorstore import VectorStore
from core.dependencies import get_vector_store
import logging

logger = logging.getLogger(__name__)
router = APIRouter()


@router.post(
    "/rag/query",
    response_model=RAGQueryResponse,
    responses={400: {"model": ErrorResponse}, 500: {"model": ErrorResponse}},
)
async def rag_query(
    request: RAGQueryRequest,
    vector_store: VectorStore = Depends(get_vector_store),
) -> RAGQueryResponse:
    """Perform RAG query.
    
    1. Embeds the query
    2. Retrieves relevant documents
    3. Generates an answer using the LLM with context
    """
    if not request.query:
        raise HTTPException(status_code=400, detail="No query provided")
    
    if not request.hf_token:
        raise HTTPException(status_code=400, detail="Hugging Face API token is required")
    
    if vector_store.count() == 0:
        return RAGQueryResponse(
            answer="I don't have any documents to reference. Please upload and index some documents first.",
            sources=[],
            model=request.model,
        )
    
    try:
        # Create RAG chain
        rag_chain = RAGChain(
            hf_token=request.hf_token,
            embedding_model=request.embedding_model,
            generation_model=request.model,
            temperature=request.temperature,
            max_new_tokens=request.max_new_tokens,
        )
        
        # Run query
        response = rag_chain.query(
            question=request.query,
            vector_store=vector_store,
            top_k=request.top_k,
        )
        
        # Format sources
        sources = [
            SourceInfo(
                file=src.get("metadata", {}).get("name", f"Document {i+1}"),
                score=src["score"],
            )
            for i, src in enumerate(response.sources)
        ]
        
        return RAGQueryResponse(
            answer=response.answer,
            sources=sources,
            model=request.model,
        )
    
    except Exception as e:
        logger.error(f"RAG query error: {e}")
        raise HTTPException(
            status_code=500,
            detail=f"Failed to process RAG query: {str(e)}"
        )
