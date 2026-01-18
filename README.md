# 📚 LocalRAG - Local-First RAG Application

A production-quality Retrieval-Augmented Generation (RAG) application that lets you chat with your documents using Hugging Face models. Upload PDFs, text files, and more — then ask questions and get AI-powered answers with source citations.

![App Screenshot](./screenshots/app-overview.png)

## ✨ Features

- **📄 Document Upload** - Drag & drop PDFs, DOCX, TXT, Markdown, and more
- **🔍 Smart Chunking** - Automatically splits documents into searchable chunks
- **🧠 RAG Pipeline** - Retrieves relevant context before generating answers
- **💬 Chat Interface** - Natural conversation with source citations
- **🔎 Document Search** - Search your knowledge base directly
- **⚡ Fast & Local** - In-memory vector store for quick responses
- **🎨 Modern UI** - Beautiful React interface with Tailwind CSS

## 🛠️ Tech Stack

### Backend
- **FastAPI** - Modern Python web framework
- **LangChain** - LLM application framework
- **Hugging Face Inference API** - Cloud-based model inference
- **PyPDF2 & python-docx** - Document parsing
- **NumPy** - Vector similarity search

### Frontend
- **React 18** - UI framework
- **Vite** - Build tool
- **Tailwind CSS** - Styling
- **Zustand** - State management
- **Lucide Icons** - Beautiful icons

## 🚀 Quick Start

### Prerequisites

- **Python 3.11+**
- **Node.js 18+**
- **Hugging Face Account** - [Get your API token](https://huggingface.co/settings/tokens)

### 1. Clone the Repository

```bash
git clone https://github.com/yourusername/no-code-rag.git
cd no-code-rag
```

### 2. Set Up the Backend

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Start the server
uvicorn main:app --reload --port 8000
```

The API will be available at `http://localhost:8000`

### 3. Set Up the Frontend

```bash
cd frontend

# Install dependencies
npm install

# Start the dev server
npm run dev
```

The app will be available at `http://localhost:5173`

### 4. Configure the App

1. Open `http://localhost:5173` in your browser
2. Click the **Settings** icon (⚙️)
3. Enter your **Hugging Face API token**
4. Select your preferred models:
   - **Generation**: `mistralai/Mistral-7B-Instruct-v0.3` (recommended)
   - **Embeddings**: `sentence-transformers/all-MiniLM-L6-v2` (recommended)
5. Click **Save Settings**

## 📖 Usage

### Uploading Documents

![Upload Screenshot](./screenshots/upload.png)

1. Drag and drop files into the upload zone, or click to browse
2. Supported formats: PDF, DOCX, TXT, MD, CSV, JSON, and code files
3. Click **"Index All Documents"** to embed them into the knowledge base

### Chatting with Your Documents

![Chat Screenshot](./screenshots/chat.png)

1. Type your question in the chat input
2. The AI will search your documents for relevant context
3. Get answers with source citations showing which documents were used

### Searching Documents

![Search Screenshot](./screenshots/search.png)

1. Use the search bar to find specific content
2. Results show matching text chunks with relevance scores
3. Click on results to see the source document

## 🔧 API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/health` | GET | Health check |
| `/api/documents/upload` | POST | Upload and embed a file |
| `/api/documents` | POST | Upload documents (JSON) |
| `/api/documents` | DELETE | Clear all documents |
| `/api/documents/status` | GET | Get document count |
| `/api/documents/search` | POST | Search documents |
| `/api/rag/query` | POST | RAG query (chat) |
| `/api/embeddings` | POST | Generate embeddings |
| `/api/generate` | POST | Text generation |
| `/api/models` | GET | List recommended models |

## 📁 Project Structure

```
no-code-rag/
├── backend/
│   ├── api/
│   │   ├── routes/          # API endpoints
│   │   └── schemas.py       # Pydantic models
│   ├── services/
│   │   ├── hf_client.py     # Hugging Face client
│   │   ├── vectorstore.py   # In-memory vector store
│   │   ├── rag_chain.py     # RAG pipeline
│   │   └── document_parser.py  # PDF/DOCX parsing
│   ├── core/
│   │   └── dependencies.py  # Dependency injection
│   ├── main.py              # FastAPI app
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/      # React components
│   │   ├── api/             # API client
│   │   ├── state/           # Zustand store
│   │   └── types/           # TypeScript types
│   ├── package.json
│   └── vite.config.ts
├── screenshots/             # App screenshots
└── README.md
```

## 🎯 Recommended Models

### Generation Models (Chat)
| Model | Description |
|-------|-------------|
| `mistralai/Mistral-7B-Instruct-v0.3` | Fast, high-quality responses |
| `microsoft/Phi-3-mini-4k-instruct` | Compact and efficient |
| `HuggingFaceH4/zephyr-7b-beta` | Great for conversations |
| `google/gemma-2-2b-it` | Lightweight option |

### Embedding Models
| Model | Description |
|-------|-------------|
| `sentence-transformers/all-MiniLM-L6-v2` | Fast, good quality |
| `BAAI/bge-small-en-v1.5` | High quality embeddings |
| `sentence-transformers/all-mpnet-base-v2` | Best quality, slower |

## ⚠️ Limitations

- **In-memory storage**: Documents are lost when the server restarts
- **No authentication**: Designed for local use
- **Rate limits**: Subject to Hugging Face API rate limits

## 🛣️ Roadmap

- [ ] Persistent vector database (ChromaDB/Pinecone)
- [ ] User authentication
- [ ] Multiple chat sessions
- [ ] Document preview
- [ ] Export chat history
- [ ] Docker deployment

## 📄 License

MIT License - feel free to use this project for learning and building!

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

---

Built with ❤️ using FastAPI, React, and Hugging Face
