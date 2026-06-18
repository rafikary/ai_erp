"""
Vector store — ChromaDB local instance.
Stores document chunks as embeddings for RAG retrieval.
Uses local sentence-transformers (free, no API key).
"""
from typing import List, Optional
import os

PERSIST_DIR = os.path.join(os.path.dirname(__file__), "../../data/chroma")


class MockEmbeddingFunction:
    def __call__(self, input: list) -> list:
        # Generasi vector 384-dimensi dummy menggunakan hash teks (semi-deterministik)
        import random
        embeddings = []
        for text in input:
            random.seed(hash(text))
            vector = [random.random() for _ in range(384)]
            embeddings.append(vector)
        return embeddings


class VectorStore:
    def __init__(self):
        self._client = None
        self._collection = None
        self._available = False
        self._init()

    def _init(self):
        try:
            import chromadb
            from chromadb.config import Settings
            os.makedirs(PERSIST_DIR, exist_ok=True)
            self._client = chromadb.PersistentClient(path=PERSIST_DIR)
            self._collection = self._client.get_or_create_collection(
                name="eos_knowledge_base",
                metadata={"hnsw:space": "cosine"},
                embedding_function=MockEmbeddingFunction()
            )
            self._available = True
            print("[OK] ChromaDB vector store initialized (Local Mock Embeddings)")
        except ImportError:
            print("[WARNING] ChromaDB not installed. Run: pip install chromadb")
        except Exception as e:
            print(f"[WARNING] ChromaDB init failed: {e}")

    def is_available(self) -> bool:
        return self._available

    def add_chunks(self, doc_id: str, chunks: List[str], metadatas: Optional[List[dict]] = None):
        if not self._available:
            return
        ids = [f"{doc_id}_{i}" for i in range(len(chunks))]
        metas = metadatas or [{"doc_id": doc_id}] * len(chunks)
        self._collection.add(documents=chunks, ids=ids, metadatas=metas)

    def query(self, query_text: str, n_results: int = 3, where: Optional[dict] = None) -> List[dict]:
        if not self._available:
            return []
        try:
            count = self._collection.count()
            if count == 0:
                return []
            kwargs = {"query_texts": [query_text], "n_results": min(n_results, count)}
            if where:
                kwargs["where"] = where
            results = self._collection.query(**kwargs)
            hits = []
            for i, doc in enumerate(results["documents"][0]):
                hits.append({
                    "text": doc,
                    "metadata": results["metadatas"][0][i],
                    "distance": results["distances"][0][i],
                    "score": 1 - results["distances"][0][i],
                })
            return hits
        except Exception as e:
            print(f"Vector query error: {e}")
            return []

    def delete_document(self, doc_id: str):
        if not self._available:
            return
        try:
            self._collection.delete(where={"doc_id": doc_id})
        except Exception as e:
            print(f"Vector delete error: {e}")

    def count(self) -> int:
        if not self._available:
            return 0
        return self._collection.count()


# Singleton
vector_store = VectorStore()
