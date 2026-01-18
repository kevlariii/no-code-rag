"""FastAPI main application."""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from api.routes import embeddings, generation, documents, rag
from api.schemas import HealthResponse
import logging

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s",
)

logger = logging.getLogger(__name__)

# Create FastAPI app
app = FastAPI(
    title="LocalRAG API",
    description="Backend API for LocalRAG - A local-first RAG application",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(embeddings.router, prefix="/api", tags=["Embeddings"])
app.include_router(generation.router, prefix="/api", tags=["Generation"])
app.include_router(documents.router, prefix="/api", tags=["Documents"])
app.include_router(rag.router, prefix="/api", tags=["RAG"])


@app.get("/", response_model=HealthResponse, tags=["Health"])
async def root() -> HealthResponse:
    """Health check endpoint."""
    return HealthResponse(status="ok", version="1.0.0")


@app.get("/health", response_model=HealthResponse, tags=["Health"])
async def health_check() -> HealthResponse:
    """Health check endpoint."""
    return HealthResponse(status="ok", version="1.0.0")


@app.get("/api/models", tags=["Models"])
async def get_recommended_models():
    """Get list of recommended models for the HF Inference API."""
    from services.hf_client import RECOMMENDED_CHAT_MODELS, RECOMMENDED_EMBEDDING_MODELS
    return {
        "chat_models": RECOMMENDED_CHAT_MODELS,
        "embedding_models": RECOMMENDED_EMBEDDING_MODELS,
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
