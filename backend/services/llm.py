"""LangChain LLM wrapper for Hugging Face Inference API."""

from typing import Any, List, Optional, Mapping
from langchain_core.language_models.llms import LLM
from langchain_core.callbacks.manager import CallbackManagerForLLMRun
from services.hf_client import HFClientWrapper


class HFInferenceLLM(LLM):
    """LangChain LLM implementation using HF Inference API."""
    
    hf_token: str
    model: str = "meta-llama/Llama-3.1-8B-Instruct"
    temperature: float = 0.7
    max_new_tokens: int = 512
    stop_sequences: Optional[List[str]] = None
    
    _client: Optional[HFClientWrapper] = None
    
    class Config:
        arbitrary_types_allowed = True
    
    @property
    def _llm_type(self) -> str:
        """Return type of LLM."""
        return "hf_inference"
    
    @property
    def _identifying_params(self) -> Mapping[str, Any]:
        """Get identifying parameters."""
        return {
            "model": self.model,
            "temperature": self.temperature,
            "max_new_tokens": self.max_new_tokens,
        }
    
    def _get_client(self) -> HFClientWrapper:
        """Get or create the HF client."""
        if self._client is None:
            self._client = HFClientWrapper(self.hf_token)
        return self._client
    
    def _call(
        self,
        prompt: str,
        stop: Optional[List[str]] = None,
        run_manager: Optional[CallbackManagerForLLMRun] = None,
        **kwargs: Any,
    ) -> str:
        """Run the LLM on the given prompt.
        
        Args:
            prompt: The prompt to generate from
            stop: Optional stop sequences
            run_manager: Callback manager
            **kwargs: Additional arguments
            
        Returns:
            Generated text
        """
        client = self._get_client()
        
        # Merge stop sequences
        stop_seqs = stop or self.stop_sequences
        
        return client.generate_text(
            prompt=prompt,
            model=self.model,
            max_new_tokens=self.max_new_tokens,
            temperature=self.temperature,
            stop_sequences=stop_seqs,
        )
