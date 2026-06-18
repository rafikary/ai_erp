from fastapi import APIRouter, HTTPException, UploadFile, File, Form, status
from pydantic import BaseModel
from typing import Optional, List
import httpx
from app.core.config import settings

router = APIRouter(prefix="/knowledge", tags=["Knowledge Base"])


# ── Schemas ────────────────────────────────────────────────────────────────────
class KBQueryRequest(BaseModel):
    query: str
    top_k: int = 3
    module_filter: Optional[str] = None


class KBQuerySource(BaseModel):
    document_id: str
    filename: str
    excerpt: str
    score: float
    page: Optional[int] = None


class KBQueryResponse(BaseModel):
    answer: str
    sources: List[KBQuerySource]
    tokens_used: int
    query_time_ms: int


# ── Endpoints ─────────────────────────────────────────────────────────────────
@router.post("/upload", status_code=status.HTTP_201_CREATED, summary="Upload document to KB")
async def upload_document(
    file: UploadFile = File(...),
    description: Optional[str] = Form(default=None),
    tags: Optional[str] = Form(default=None),
):
    async with httpx.AsyncClient() as client:
        try:
            content = await file.read()
            files = {"file": (file.filename or "file", content, file.content_type)}
            data = {}
            if description:
                data["description"] = description
            if tags:
                data["tags"] = tags

            response = await client.post(
                f"{settings.AI_SERVICE_URL}/v1/rag/ingest",
                files=files,
                data=data,
                timeout=60.0,
            )
            if response.status_code != 200:
                raise HTTPException(
                    status_code=response.status_code,
                    detail=f"AI Service error: {response.text}",
                )
            return response.json()
        except httpx.RequestError as exc:
            raise HTTPException(
                status_code=502,
                detail=f"Failed to communicate with AI Service: {exc}",
            )


@router.get("/documents", summary="List all KB documents")
async def list_documents():
    async with httpx.AsyncClient() as client:
        try:
            response = await client.get(
                f"{settings.AI_SERVICE_URL}/v1/rag/documents",
                timeout=15.0,
            )
            if response.status_code != 200:
                raise HTTPException(
                    status_code=response.status_code,
                    detail=f"AI Service error: {response.text}",
                )
            return response.json()
        except httpx.RequestError as exc:
            raise HTTPException(
                status_code=502,
                detail=f"Failed to communicate with AI Service: {exc}",
            )


@router.get("/documents/{doc_id}", summary="Get document by ID")
async def get_document(doc_id: str):
    # Retrieve the document list and find it
    async with httpx.AsyncClient() as client:
        try:
            response = await client.get(
                f"{settings.AI_SERVICE_URL}/v1/rag/documents",
                timeout=15.0,
            )
            if response.status_code != 200:
                raise HTTPException(
                    status_code=response.status_code,
                    detail=f"AI Service error: {response.text}",
                )
            docs = response.json().get("data", [])
            doc = next((d for d in docs if d["id"] == doc_id), None)
            if not doc:
                raise HTTPException(status_code=404, detail="Document not found")
            return doc
        except httpx.RequestError as exc:
            raise HTTPException(
                status_code=502,
                detail=f"Failed to communicate with AI Service: {exc}",
            )


@router.delete("/documents/{doc_id}", status_code=status.HTTP_204_NO_CONTENT, summary="Delete document")
async def delete_document(doc_id: str):
    async with httpx.AsyncClient() as client:
        try:
            response = await client.delete(
                f"{settings.AI_SERVICE_URL}/v1/rag/documents/{doc_id}",
                timeout=15.0,
            )
            if response.status_code == 404:
                raise HTTPException(status_code=404, detail="Document not found")
            elif response.status_code != 200:
                raise HTTPException(
                    status_code=response.status_code,
                    detail=f"AI Service error: {response.text}",
                )
            return
        except httpx.RequestError as exc:
            raise HTTPException(
                status_code=502,
                detail=f"Failed to communicate with AI Service: {exc}",
            )


@router.post("/query", response_model=KBQueryResponse, summary="RAG query — ask your documents")
async def query_knowledge(payload: KBQueryRequest):
    import time
    start = time.time()
    async with httpx.AsyncClient() as client:
        try:
            ai_payload = {
                "query": payload.query,
                "top_k": payload.top_k,
                "generate_answer": True,
            }
            response = await client.post(
                f"{settings.AI_SERVICE_URL}/v1/rag/query",
                json=ai_payload,
                timeout=60.0,
            )
            if response.status_code != 200:
                raise HTTPException(
                    status_code=response.status_code,
                    detail=f"AI Service error: {response.text}",
                )

            result = response.json()
            sources = [
                KBQuerySource(
                    document_id=s.get("document_id", ""),
                    filename=s.get("filename", ""),
                    excerpt=s.get("excerpt", ""),
                    score=s.get("score", 0.0),
                    page=s.get("page"),
                )
                for s in result.get("sources", [])
            ]
            answer = result.get("answer", "")
            elapsed = int((time.time() - start) * 1000)

            return KBQueryResponse(
                answer=answer,
                sources=sources,
                tokens_used=len(answer.split()) * 2,
                query_time_ms=elapsed,
            )
        except httpx.RequestError as exc:
            raise HTTPException(
                status_code=502,
                detail=f"Failed to communicate with AI Service: {exc}",
            )
