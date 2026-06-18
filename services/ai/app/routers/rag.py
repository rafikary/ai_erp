from fastapi import APIRouter, UploadFile, File, Form, HTTPException
from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime, timezone
import os, shutil, uuid
from app.services.rag_pipeline import rag_pipeline
from app.services.llm import llm_service

router = APIRouter(prefix="/rag", tags=["RAG"])

UPLOAD_DIR = os.path.join(os.path.dirname(__file__), "../../uploads")
os.makedirs(UPLOAD_DIR, exist_ok=True)

_documents: dict = {}  # In-memory registry (replace with DB)

ALLOWED_EXTS = {".pdf", ".docx", ".xlsx", ".txt"}


class QueryRequest(BaseModel):
    query: str
    top_k: int = 3
    generate_answer: bool = True


@router.post("/ingest", summary="Ingest document into knowledge base")
async def ingest_document(
    file: UploadFile = File(...),
    description: Optional[str] = Form(default=None),
    tags: Optional[str] = Form(default=None),
):
    ext = os.path.splitext(file.filename or "")[1].lower()
    if ext not in ALLOWED_EXTS:
        raise HTTPException(400, f"Unsupported file type: {ext}")

    doc_id = str(uuid.uuid4())
    file_path = os.path.join(UPLOAD_DIR, f"{doc_id}{ext}")

    with open(file_path, "wb") as f:
        shutil.copyfileobj(file.file, f)

    file_size_mb = round(os.path.getsize(file_path) / 1024 / 1024, 2)

    # Ingest into vector store
    try:
        chunk_count = rag_pipeline.ingest(
            doc_id=doc_id,
            file_path=file_path,
            filename=file.filename or f"doc{ext}",
            metadata={"doc_id": doc_id, "tags": tags or ""},
        )
        status = "ready"
    except Exception as e:
        chunk_count = 0
        status = "error"

    doc = {
        "id": doc_id,
        "filename": file.filename,
        "type": ext.lstrip("."),
        "size_mb": file_size_mb,
        "status": status,
        "chunk_count": chunk_count,
        "description": description,
        "tags": [t.strip() for t in (tags or "").split(",") if t.strip()],
        "uploaded_at": datetime.now(timezone.utc).isoformat(),
    }
    _documents[doc_id] = doc
    return doc


@router.get("/documents", summary="List ingested documents")
async def list_documents():
    return {"data": list(_documents.values()), "total": len(_documents)}


@router.delete("/documents/{doc_id}", summary="Remove document from knowledge base")
async def remove_document(doc_id: str):
    if doc_id not in _documents:
        raise HTTPException(404, "Document not found")
    rag_pipeline.delete(doc_id)
    del _documents[doc_id]
    return {"message": "Document removed"}


@router.post("/query", summary="RAG query — retrieve and answer")
async def query(payload: QueryRequest):
    """
    1. Embed the query
    2. Retrieve top-k relevant chunks from ChromaDB
    3. Feed chunks to LLM for answer synthesis
    """
    chunks = rag_pipeline.retrieve(payload.query, n_results=payload.top_k)

    sources = [
        {
            "document_id": c["metadata"].get("doc_id", ""),
            "filename": c["metadata"].get("filename", ""),
            "excerpt": c["text"][:300],
            "score": round(c.get("score", 0), 3),
        }
        for c in chunks
    ]

    answer = ""
    if payload.generate_answer:
        if chunks:
            context = "\n\n".join(c["text"] for c in chunks)
            system = (
                "You are an ERP knowledge assistant. Answer the question using ONLY the provided context. "
                "Be precise and cite the source if possible."
            )
            user = f"Context:\n{context}\n\nQuestion: {payload.query}"
        else:
            system = "You are an ERP knowledge assistant."
            user = payload.query

        answer = await llm_service.complete(system=system, user=user, max_tokens=512)

    return {
        "query": payload.query,
        "answer": answer or "No answer generated (no chunks retrieved).",
        "sources": sources,
        "chunks_retrieved": len(chunks),
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }
