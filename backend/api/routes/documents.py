"""Documents API routes."""

from fastapi import APIRouter, HTTPException, Depends, File, UploadFile, Form
from api.schemas import (
    DocumentUploadRequest,
    DocumentUploadResponse,
    DocumentSearchRequest,
    DocumentSearchResponse,
    DocumentInfo,
    DocumentStatus,
    ChunkResult,
    StatusResponse,
)
from services.hf_client import HFClientWrapper
from services.vectorstore import VectorStore
from services.document_parser import parse_document, chunk_text
from core.dependencies import get_vector_store, reset_vector_store
from typing import List
import logging
import uuid

logger = logging.getLogger(__name__)
router = APIRouter()


@router.post(
    "/documents/upload",
    response_model=DocumentUploadResponse,
)
async def upload_file(
    file: UploadFile = File(...),
    hf_token: str = Form(...),
    model: str = Form(default="sentence-transformers/all-MiniLM-L6-v2"),
    chunk_size: int = Form(default=1000),
    vector_store: VectorStore = Depends(get_vector_store),
) -> DocumentUploadResponse:
    """Upload and embed a file with proper parsing for PDF, DOCX, etc."""
    if not hf_token:
        raise HTTPException(status_code=400, detail="Hugging Face API token is required")
    
    try:
        # Read file content
        content_bytes = await file.read()
        
        # Get extension
        filename = file.filename or "unknown"
        parts = filename.split('.')
        extension = parts[-1] if len(parts) > 1 else 'txt'
        
        # Parse document
        try:
            text_content = parse_document(content_bytes, extension)
        except ValueError as e:
            raise HTTPException(status_code=400, detail=str(e))
        
        if not text_content.strip():
            raise HTTPException(status_code=400, detail="Document appears to be empty")
        
        # Chunk the document
        chunks = chunk_text(text_content, chunk_size=chunk_size)
        
        # Generate embeddings
        client = HFClientWrapper(hf_token)
        logger.info(f"Generating embeddings for {len(chunks)} chunks from {filename}")
        embeddings = client.get_embeddings(texts=chunks, model=model)
        
        # Store chunks with metadata
        doc_id = str(uuid.uuid4())
        chunk_ids = [f"{doc_id}_chunk_{i}" for i in range(len(chunks))]
        metadatas = [
            {"name": filename, "extension": extension, "chunk_index": i, "doc_id": doc_id}
            for i in range(len(chunks))
        ]
        
        vector_store.add_documents(
            contents=chunks,
            embeddings=embeddings,
            metadatas=metadatas,
            ids=chunk_ids,
        )
        
        return DocumentUploadResponse(
            success=True,
            documents=[
                DocumentInfo(
                    id=doc_id,
                    name=filename,
                    extension=extension,
                    status=DocumentStatus.EMBEDDED,
                    chunk_count=len(chunks),
                )
            ],
            total_indexed=vector_store.count(),
        )
    
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"File upload error: {e}")
        raise HTTPException(
            status_code=500,
            detail=f"Failed to process file: {str(e)}"
        )


@router.post(
    "/documents",
    response_model=DocumentUploadResponse,
)
async def upload_documents(
    request: DocumentUploadRequest,
    vector_store: VectorStore = Depends(get_vector_store),
) -> DocumentUploadResponse:
    """Upload and embed documents.
    
    Accepts documents, generates embeddings, and stores them in the vector store.
    """
    if not request.documents:
        raise HTTPException(status_code=400, detail="No documents provided")
    
    if not request.hf_token:
        raise HTTPException(status_code=400, detail="Hugging Face API token is required")
    
    try:
        client = HFClientWrapper(request.hf_token)
        
        # Prepare document data
        contents = [doc.content for doc in request.documents]
        ids = [doc.id for doc in request.documents]
        metadatas = [
            {"name": doc.name, "extension": doc.extension}
            for doc in request.documents
        ]
        
        # Generate embeddings
        logger.info(f"Generating embeddings for {len(contents)} documents")
        embeddings = client.get_embeddings(
            texts=contents,
            model=request.model,
        )
        
        # Store in vector store
        vector_store.add_documents(
            contents=contents,
            embeddings=embeddings,
            metadatas=metadatas,
            ids=ids,
        )
        
        # Build response
        doc_infos = [
            DocumentInfo(
                id=doc.id,
                name=doc.name,
                extension=doc.extension,
                status=DocumentStatus.EMBEDDED,
                chunk_count=1,
            )
            for doc in request.documents
        ]
        
        return DocumentUploadResponse(
            success=True,
            documents=doc_infos,
            total_indexed=vector_store.count(),
        )
    
    except Exception as e:
        logger.error(f"Document upload error: {e}")
        raise HTTPException(
            status_code=500,
            detail=f"Failed to process documents: {str(e)}"
        )


@router.post(
    "/documents/search",
    response_model=DocumentSearchResponse,
)
async def search_documents(
    request: DocumentSearchRequest,
    vector_store: VectorStore = Depends(get_vector_store),
) -> DocumentSearchResponse:
    """Search indexed documents.
    
    Embeds the query and returns the most similar document chunks.
    """
    if not request.query:
        raise HTTPException(status_code=400, detail="No query provided")
    
    if not request.hf_token:
        raise HTTPException(status_code=400, detail="Hugging Face API token is required")
    
    if vector_store.count() == 0:
        return DocumentSearchResponse(results=[], query=request.query)
    
    try:
        client = HFClientWrapper(request.hf_token)
        
        # Embed query
        query_embeddings = client.get_embeddings(
            texts=[request.query],
            model=request.model,
        )
        query_embedding = query_embeddings[0]
        
        # Search
        results = vector_store.search(
            query_embedding=query_embedding,
            top_k=request.top_k,
        )
        
        # Build response
        chunk_results = [
            ChunkResult(
                id=result.document.id,
                text=result.document.content[:500] + "..." if len(result.document.content) > 500 else result.document.content,
                source=result.document.metadata.get("name", "Unknown"),
                score=round(result.score, 4),
            )
            for result in results
        ]
        
        return DocumentSearchResponse(
            results=chunk_results,
            query=request.query,
        )
    
    except Exception as e:
        logger.error(f"Search error: {e}")
        raise HTTPException(
            status_code=500,
            detail=f"Failed to search documents: {str(e)}"
        )


@router.delete(
    "/documents",
    response_model=StatusResponse,
)
async def clear_documents() -> StatusResponse:
    """Clear all documents from the vector store."""
    reset_vector_store()
    return StatusResponse(
        success=True,
        message="All documents cleared",
    )


@router.get(
    "/documents/status",
    response_model=StatusResponse,
)
async def get_documents_status(
    vector_store: VectorStore = Depends(get_vector_store),
) -> StatusResponse:
    """Get the status of the document store."""
    count = vector_store.count()
    return StatusResponse(
        success=True,
        message=f"{count} documents indexed",
        data={"count": count},
    )
