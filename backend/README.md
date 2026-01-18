# Backend for LocalRAG

This is the FastAPI backend for the LocalRAG application.

## Setup

```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
```

## Running the server

```bash
uvicorn main:app --reload --port 8000
```

## API Endpoints

- `POST /api/embeddings` - Generate embeddings for texts
- `POST /api/generate` - Generate text using LLM
- `POST /api/documents` - Upload and embed documents
- `POST /api/documents/search` - Search indexed documents
- `POST /api/rag/query` - RAG query with retrieval and generation
- `DELETE /api/documents` - Clear all documents

## Architecture

- Uses LangChain for orchestration
- Uses Hugging Face Inference API (no local models)
- In-memory vector store (NumPy-based simple implementation)
