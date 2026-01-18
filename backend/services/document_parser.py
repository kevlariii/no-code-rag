"""Document parsing utilities for different file types."""

import io
import logging
from typing import Optional

logger = logging.getLogger(__name__)


def parse_pdf(content: bytes) -> str:
    """Extract text from PDF bytes.
    
    Args:
        content: PDF file content as bytes
        
    Returns:
        Extracted text
    """
    try:
        from PyPDF2 import PdfReader
        
        pdf_file = io.BytesIO(content)
        reader = PdfReader(pdf_file)
        
        text_parts = []
        for page in reader.pages:
            text = page.extract_text()
            if text:
                text_parts.append(text)
        
        full_text = "\n\n".join(text_parts)
        logger.info(f"Extracted {len(full_text)} characters from PDF ({len(reader.pages)} pages)")
        return full_text
    except Exception as e:
        logger.error(f"Failed to parse PDF: {e}")
        raise ValueError(f"Failed to parse PDF: {str(e)}")


def parse_docx(content: bytes) -> str:
    """Extract text from DOCX bytes.
    
    Args:
        content: DOCX file content as bytes
        
    Returns:
        Extracted text
    """
    try:
        from docx import Document
        
        docx_file = io.BytesIO(content)
        doc = Document(docx_file)
        
        text_parts = []
        for para in doc.paragraphs:
            if para.text.strip():
                text_parts.append(para.text)
        
        full_text = "\n\n".join(text_parts)
        logger.info(f"Extracted {len(full_text)} characters from DOCX")
        return full_text
    except Exception as e:
        logger.error(f"Failed to parse DOCX: {e}")
        raise ValueError(f"Failed to parse DOCX: {str(e)}")


def parse_text(content: bytes, encoding: str = 'utf-8') -> str:
    """Decode text file bytes.
    
    Args:
        content: Text file content as bytes
        encoding: Text encoding
        
    Returns:
        Decoded text
    """
    try:
        return content.decode(encoding)
    except UnicodeDecodeError:
        # Try common encodings
        for enc in ['latin-1', 'cp1252', 'utf-16']:
            try:
                return content.decode(enc)
            except UnicodeDecodeError:
                continue
        raise ValueError("Unable to decode text file")


def parse_document(content: bytes, extension: str) -> str:
    """Parse document content based on file extension.
    
    Args:
        content: File content as bytes
        extension: File extension (without dot)
        
    Returns:
        Extracted text
    """
    extension = extension.lower().strip('.')
    
    if extension == 'pdf':
        return parse_pdf(content)
    elif extension in ('docx', 'doc'):
        if extension == 'doc':
            raise ValueError("Old .doc format not supported. Please convert to .docx")
        return parse_docx(content)
    elif extension in ('txt', 'md', 'markdown', 'json', 'csv', 'xml', 'html', 'htm', 'py', 'js', 'ts', 'jsx', 'tsx', 'java', 'cpp', 'c', 'h', 'css', 'scss', 'yaml', 'yml', 'toml', 'ini', 'cfg', 'conf', 'sh', 'bash', 'zsh', 'sql', 'r', 'rs', 'go', 'rb', 'php', 'swift', 'kt', 'scala', 'vue', 'svelte'):
        return parse_text(content)
    else:
        # Try to parse as text
        try:
            return parse_text(content)
        except ValueError:
            raise ValueError(f"Unsupported file type: .{extension}")


def chunk_text(text: str, chunk_size: int = 1000, overlap: int = 200) -> list[str]:
    """Split text into overlapping chunks.
    
    Args:
        text: Text to chunk
        chunk_size: Maximum characters per chunk
        overlap: Number of overlapping characters between chunks
        
    Returns:
        List of text chunks
    """
    if len(text) <= chunk_size:
        return [text]
    
    chunks = []
    start = 0
    
    while start < len(text):
        end = start + chunk_size
        
        # Try to break at a sentence or paragraph
        if end < len(text):
            # Look for paragraph break
            para_break = text.rfind('\n\n', start, end)
            if para_break > start + chunk_size // 2:
                end = para_break + 2
            else:
                # Look for sentence break
                for sep in ['. ', '.\n', '? ', '?\n', '! ', '!\n']:
                    sent_break = text.rfind(sep, start, end)
                    if sent_break > start + chunk_size // 2:
                        end = sent_break + len(sep)
                        break
        
        chunk = text[start:end].strip()
        if chunk:
            chunks.append(chunk)
        
        start = end - overlap
        if start >= len(text) - overlap:
            break
    
    logger.info(f"Split text into {len(chunks)} chunks")
    return chunks
