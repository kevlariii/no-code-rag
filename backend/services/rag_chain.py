"""RAG chain implementation using LangChain."""

from typing import List, Optional
from dataclasses import dataclass
from services.embeddings import HFInferenceEmbeddings
from services.llm import HFInferenceLLM
from services.vectorstore import VectorStore, SearchResult


@dataclass
class RAGResponse:
    """Response from RAG query."""
    answer: str
    sources: List[dict]


RAG_PROMPT_TEMPLATE = """You are a helpful assistant that answers questions based on the provided context.

Context:
{context}

Question: {question}

Instructions:
- Answer based ONLY on the provided context
- If the context doesn't contain enough information, say so
- Be concise and accurate
- Do not make up information

Answer:"""


class RAGChain:
    """RAG chain for question answering over documents."""
    
    def __init__(
        self,
        hf_token: str,
        embedding_model: str = "sentence-transformers/all-MiniLM-L6-v2",
        generation_model: str = "meta-llama/Llama-3.1-8B-Instruct",
        temperature: float = 0.7,
        max_new_tokens: int = 512,
    ):
        """Initialize RAG chain.
        
        Args:
            hf_token: Hugging Face API token
            embedding_model: Model for embeddings
            generation_model: Model for text generation
            temperature: Sampling temperature
            max_new_tokens: Max tokens to generate
        """
        self.embeddings = HFInferenceEmbeddings(
            hf_token=hf_token,
            model=embedding_model,
        )
        self.llm = HFInferenceLLM(
            hf_token=hf_token,
            model=generation_model,
            temperature=temperature,
            max_new_tokens=max_new_tokens,
        )
    
    def query(
        self,
        question: str,
        vector_store: VectorStore,
        top_k: int = 4,
    ) -> RAGResponse:
        """Run RAG query.
        
        Args:
            question: User question
            vector_store: Vector store with documents
            top_k: Number of documents to retrieve
            
        Returns:
            RAG response with answer and sources
        """
        # Embed the query
        query_embedding = self.embeddings.embed_query(question)
        
        # Retrieve relevant documents
        results: List[SearchResult] = vector_store.search(
            query_embedding=query_embedding,
            top_k=top_k,
        )
        
        if not results:
            return RAGResponse(
                answer="I don't have any documents to reference. Please upload some documents first.",
                sources=[],
            )
        
        # Build context from retrieved documents
        context_parts = []
        sources = []
        for i, result in enumerate(results, 1):
            context_parts.append(f"[Document {i}]: {result.document.content}")
            sources.append({
                "id": result.document.id,
                "content": result.document.content[:200] + "..." if len(result.document.content) > 200 else result.document.content,
                "score": round(result.score, 4),
                "metadata": result.document.metadata,
            })
        
        context = "\n\n".join(context_parts)
        
        # Build prompt
        prompt = RAG_PROMPT_TEMPLATE.format(
            context=context,
            question=question,
        )
        
        # Generate answer
        answer = self.llm._call(prompt)
        
        return RAGResponse(
            answer=answer.strip(),
            sources=sources,
        )
