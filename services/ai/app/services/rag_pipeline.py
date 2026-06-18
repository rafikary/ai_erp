"""
RAG Pipeline — Document ingestion and retrieval.
Parses PDF, DOCX, XLSX → chunks → embeds → stores in ChromaDB.
"""
import os
import re
from typing import List, Tuple, Optional
from app.services.vector_store import vector_store


class RAGPipeline:
    CHUNK_SIZE = 500      # characters
    CHUNK_OVERLAP = 50    # overlap between chunks

    def ingest(self, doc_id: str, file_path: str, filename: str, metadata: Optional[dict] = None) -> int:
        """Parse file → chunk → embed → store. Returns chunk count."""
        ext = os.path.splitext(filename)[1].lower()
        try:
            text = self._parse(file_path, ext)
        except Exception as e:
            raise RuntimeError(f"Failed to parse {filename}: {e}")

        chunks = self._chunk(text)
        if not chunks:
            return 0

        metas = [{"doc_id": doc_id, "filename": filename, "chunk_index": i, **(metadata or {})} for i in range(len(chunks))]
        vector_store.add_chunks(doc_id, chunks, metas)
        return len(chunks)

    def retrieve(self, query: str, n_results: int = 3, doc_id_filter: Optional[str] = None) -> List[dict]:
        """Query vector store and return top-k chunks."""
        where = {"doc_id": doc_id_filter} if doc_id_filter else None
        return vector_store.query(query, n_results=n_results, where=where)

    def delete(self, doc_id: str):
        vector_store.delete_document(doc_id)

    # ── Parsers ────────────────────────────────────────────────────────────────
    def _parse(self, file_path: str, ext: str) -> str:
        if ext == ".pdf":
            return self._parse_pdf(file_path)
        if ext == ".docx":
            return self._parse_docx(file_path)
        if ext in (".xlsx", ".xls"):
            return self._parse_excel(file_path)
        if ext == ".txt":
            with open(file_path, encoding="utf-8", errors="ignore") as f:
                return f.read()
        raise ValueError(f"Unsupported file type: {ext}")

    def _parse_pdf(self, path: str) -> str:
        try:
            from PyPDF2 import PdfReader
            reader = PdfReader(path)
            return "\n\n".join(page.extract_text() or "" for page in reader.pages)
        except ImportError:
            return f"[PDF parsing requires PyPDF2. Run: pip install pypdf2] File: {path}"

    def _parse_docx(self, path: str) -> str:
        try:
            from docx import Document
            doc = Document(path)
            return "\n".join(p.text for p in doc.paragraphs if p.text.strip())
        except ImportError:
            return f"[DOCX parsing requires python-docx. Run: pip install python-docx] File: {path}"

    def _parse_excel(self, path: str) -> str:
        try:
            import openpyxl
            wb = openpyxl.load_workbook(path, read_only=True, data_only=True)
            parts = []
            for sheet in wb.worksheets:
                parts.append(f"=== Sheet: {sheet.title} ===")
                for row in sheet.iter_rows(values_only=True):
                    cells = [str(c) for c in row if c is not None]
                    if cells:
                        parts.append(" | ".join(cells))
            return "\n".join(parts)
        except ImportError:
            return f"[Excel parsing requires openpyxl. Run: pip install openpyxl] File: {path}"

    # ── Chunker ────────────────────────────────────────────────────────────────
    def _chunk(self, text: str) -> List[str]:
        """Split text into overlapping chunks, respecting sentence boundaries."""
        text = re.sub(r"\s+", " ", text).strip()
        if not text:
            return []
        chunks = []
        start = 0
        while start < len(text):
            end = min(start + self.CHUNK_SIZE, len(text))
            # Try to end at sentence boundary
            if end < len(text):
                for sep in [". ", ".\n", "? ", "! ", "\n\n"]:
                    idx = text.rfind(sep, start, end)
                    if idx > start + 100:
                        end = idx + len(sep)
                        break
            chunk = text[start:end].strip()
            if chunk:
                chunks.append(chunk)
            start = end - self.CHUNK_OVERLAP
        return chunks


# Singleton
rag_pipeline = RAGPipeline()
