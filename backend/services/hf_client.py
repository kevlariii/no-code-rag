"""Hugging Face Inference Client wrapper."""

from huggingface_hub import InferenceClient
from typing import List, Optional
import logging

logger = logging.getLogger(__name__)

# Models that work well with the free HF Inference API
RECOMMENDED_CHAT_MODELS = [
    "mistralai/Mistral-7B-Instruct-v0.3",
    "microsoft/Phi-3-mini-4k-instruct",
    "HuggingFaceH4/zephyr-7b-beta",
    "google/gemma-2-2b-it",
    "Qwen/Qwen2.5-1.5B-Instruct",
]

RECOMMENDED_EMBEDDING_MODELS = [
    "sentence-transformers/all-MiniLM-L6-v2",
    "BAAI/bge-small-en-v1.5",
    "sentence-transformers/all-mpnet-base-v2",
]


class HFClientWrapper:
    """Wrapper around Hugging Face InferenceClient for embeddings and generation."""
    
    def __init__(self, hf_token: str):
        """Initialize the client with a Hugging Face token.
        
        Args:
            hf_token: Hugging Face API token
        """
        # Use the standard client without specifying provider for broader compatibility
        self.client = InferenceClient(token=hf_token)
        self._token = hf_token
    
    def get_embeddings(
        self,
        texts: List[str],
        model: str = "sentence-transformers/all-MiniLM-L6-v2",
        batch_size: int = 32,
    ) -> List[List[float]]:
        """Generate embeddings for a list of texts.
        
        Args:
            texts: List of texts to embed
            model: Model name for embeddings
            batch_size: Number of texts to embed at once
            
        Returns:
            List of embedding vectors
        """
        all_embeddings: List[List[float]] = []
        
        # Process in batches
        for i in range(0, len(texts), batch_size):
            batch = texts[i:i + batch_size]
            try:
                # feature_extraction returns embeddings
                embeddings = self.client.feature_extraction(
                    text=batch,
                    model=model,
                )
                # Convert to list of lists if needed
                if hasattr(embeddings, 'tolist'):
                    embeddings = embeddings.tolist()
                
                # Handle different response formats
                if isinstance(embeddings, list):
                    if len(batch) == 1 and isinstance(embeddings[0], (int, float)):
                        # Single text, single embedding returned flat
                        all_embeddings.append(embeddings)
                    else:
                        all_embeddings.extend(embeddings)
                else:
                    all_embeddings.append(list(embeddings))
                    
            except Exception as e:
                logger.error(f"Error getting embeddings: {e}")
                raise RuntimeError(f"Failed to get embeddings from Hugging Face: {str(e)}")
        
        return all_embeddings
    
    def generate_text(
        self,
        prompt: str,
        model: str = "mistralai/Mistral-7B-Instruct-v0.3",
        max_new_tokens: int = 512,
        temperature: float = 0.7,
        stop_sequences: Optional[List[str]] = None,
    ) -> str:
        """Generate text using the specified model.
        
        Args:
            prompt: The prompt to generate from
            model: Model name for generation
            max_new_tokens: Maximum number of tokens to generate
            temperature: Sampling temperature
            stop_sequences: Optional list of stop sequences
            
        Returns:
            Generated text
        """
        try:
            # Try chat completion first (works better for instruct models)
            try:
                messages = [{"role": "user", "content": prompt}]
                response = self.client.chat_completion(
                    messages=messages,
                    model=model,
                    max_tokens=max_new_tokens,
                    temperature=temperature,
                    stop=stop_sequences,
                )
                return response.choices[0].message.content
            except Exception as chat_error:
                logger.warning(f"Chat completion failed, trying text generation: {chat_error}")
                # Fallback to text generation for non-chat models
                response = self.client.text_generation(
                    prompt=prompt,
                    model=model,
                    max_new_tokens=max_new_tokens,
                    temperature=temperature,
                    stop_sequences=stop_sequences,
                )
                return response
        except Exception as e:
            logger.error(f"Error generating text: {e}")
            raise RuntimeError(f"Failed to generate text from Hugging Face: {str(e)}")
    
    def validate_token(self) -> bool:
        """Validate that the HF token is valid.
        
        Returns:
            True if token is valid
        """
        try:
            # Try a simple embedding to validate
            self.client.feature_extraction(
                text=["test"],
                model="sentence-transformers/all-MiniLM-L6-v2",
            )
            return True
        except Exception as e:
            logger.warning(f"Token validation failed: {e}")
            return False
