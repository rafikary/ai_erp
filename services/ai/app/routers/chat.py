from fastapi import APIRouter
from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime, timezone
from app.services.llm import llm_service
from app.services.rag_pipeline import rag_pipeline

router = APIRouter(prefix="/chat", tags=["AI Chat"])


class ChatMessage(BaseModel):
    role: str   # user | assistant | system
    content: str


class ChatRequest(BaseModel):
    messages: List[ChatMessage]
    # ERP context injected by frontend
    active_module: Optional[str] = None
    metadata_context: Optional[list] = None   # entity definitions
    rules_context: Optional[list] = None      # active rules
    knowledge_context: Optional[list] = None  # relevant KB chunks (deprecated in favor of auto RAG)
    include_knowledge: Optional[bool] = True  # whether to query RAG automatically
    safe_sql_mode: bool = True
    max_tokens: int = 1024


class ChatResponse(BaseModel):
    reply: str
    model: str
    sql_generated: Optional[str] = None
    entities_used: List[str] = []
    rules_triggered: List[str] = []
    documents_referenced: List[str] = []
    tokens_used: int
    execution_ms: int
    timestamp: str


@router.post("", response_model=ChatResponse, summary="Context-aware ERP chat")
async def chat(request: ChatRequest):
    """
    Main ERP AI chat endpoint.
    Injects metadata, rules, and KB context into the LLM prompt.
    """
    import time
    start = time.time()

    last_message = request.messages[-1].content if request.messages else ""

    # Build rich system prompt with ERP context
    system_parts = [
        "You are an AI assistant for an Enterprise Resource Planning (ERP) system.",
        "You have access to the company's ERP data, business rules, and company documents.",
        "Please respond in Indonesian (Bahasa Indonesia) as requested by the user interface."
    ]

    entities_used = []
    rules_triggered = []
    docs_referenced = []
    sql_generated = None

    # 1. Detailed Metadata & Relationships & Field Validation Rules
    if request.metadata_context:
        metadata_desc = [
            "\n=== ERP DATABASE BLUEPRINT (METADATA DEFINITIONS) ===",
            "Use this schema to understand tables, data types, validation rules, and relationships for writing queries or analysis."
        ]
        entity_names = []
        for entity in request.metadata_context:
            entity_name = entity.get("name", "")
            if not entity_name:
                continue
            entity_names.append(entity_name)
            table_name = entity.get("table_name", entity.get("tableName", ""))
            desc = entity.get("description", "")
            module = entity.get("module", "")
            
            metadata_desc.append(f"\nEntity: {entity_name} (Tabel: {table_name}) [Modul: {module}]")
            if desc:
                metadata_desc.append(f"  Deskripsi: {desc}")
            
            # Fields
            fields = entity.get("fields", [])
            if fields:
                metadata_desc.append("  Fields (Kolom):")
                for f in fields:
                    f_name = f.get("name", "")
                    f_label = f.get("label", "")
                    f_type = f.get("type", "string")
                    f_req = "Required" if f.get("required") else "Optional"
                    f_val = f.get("validation_rule", f.get("validationRule", ""))
                    f_default = f.get("defaultValue", f.get("default_value", ""))
                    
                    val_str = f" | Validasi: {f_val}" if f_val else ""
                    def_str = f" | Default: {f_default}" if f_default else ""
                    metadata_desc.append(f"    - {f_name} ({f_type}, {f_req}{val_str}{def_str}) -> Label: {f_label}")
            
            # Relationships
            relationships = entity.get("relationships", [])
            if relationships:
                metadata_desc.append("  Relationships (Relasi antar tabel):")
                for r in relationships:
                    r_type = r.get("type", "")
                    r_to = r.get("toEntity", r.get("to_entity", ""))
                    r_field = r.get("fieldName", r.get("field_name", ""))
                    r_desc = r.get("description", "")
                    metadata_desc.append(f"    - Relasi {r_type} ke {r_to} melalui field '{r_field}' ({r_desc})")
        
        entities_used = entity_names[:5]
        system_parts.append("\n".join(metadata_desc))

    # 2. Detailed Business Rules (IF-THEN validation logic)
    if request.rules_context:
        rules_desc = [
            "\n=== ACTIVE BUSINESS RULES (IF-THEN LOGIC) ===",
            "Evaluate transactions and operations against these validation rules. Inform the user if an action triggers/violates a rule."
        ]
        rules_loaded = []
        for rule in request.rules_context:
            if not rule.get("enabled", True):
                continue
            r_name = rule.get("name", "")
            r_desc = rule.get("description", "")
            r_module = rule.get("module", "")
            r_priority = rule.get("priority", 1)
            rules_loaded.append(r_name)
            
            conditions = rule.get("conditions", [])
            cond_str_list = []
            for c in conditions:
                cond_str_list.append(f"({c.get('entity')}.{c.get('field')} {c.get('operator')} {c.get('value')})")
            logic = rule.get("conditionLogic", rule.get("condition_logic", "AND"))
            cond_joined = f" {logic} ".join(cond_str_list)
            
            actions = rule.get("actions", [])
            act_str_list = []
            for a in actions:
                params_str = ", ".join(f"{k}={v}" for k, v in a.get("params", {}).items())
                act_str_list.append(f"AKSI: {a.get('type')}({params_str})")
            
            rules_desc.append(f"\nAturan: '{r_name}' [Prioritas {r_priority}, Modul: {r_module}]")
            if r_desc:
                rules_desc.append(f"  Deskripsi: {r_desc}")
            rules_desc.append(f"  LOGIKA: JIKA {cond_joined or 'Benar/Selalu'} MAKA {', '.join(act_str_list or ['Tidak ada aksi'])}")
            
        system_parts.append("\n".join(rules_desc))
        
        # Simple local heuristics to see if rule is triggered by user prompt (for response metadata)
        for rule in request.rules_context:
            if not rule.get("enabled", True):
                continue
            # If prompt mentions something related to the rule name or parameters, mark as potentially evaluated/triggered
            if any(keyword in last_message.lower() for keyword in rule.get("name", "").lower().split()):
                rules_triggered.append(rule.get("name"))

    # 3. Dynamic RAG Query
    if request.include_knowledge and last_message:
        try:
            chunks = rag_pipeline.retrieve(last_message, n_results=3)
            if chunks:
                kb_desc = [
                    "\n=== RELEVANT KNOWLEDGE BASE (DOCUMENT CONTEXT) ===",
                    "Use the following excerpts from uploaded company documents/SOPs to answer the user's query."
                ]
                referenced_files = []
                for c in chunks:
                    doc_name = c["metadata"].get("filename", "Dokumen")
                    referenced_files.append(doc_name)
                    kb_desc.append(f"\nSumber Dokumen: {doc_name}")
                    kb_desc.append(f"Kutipan: {c['text']}")
                
                system_parts.append("\n".join(kb_desc))
                docs_referenced = list(set(referenced_files))
        except Exception as e:
            print(f"RAG Auto-retrieval failed inside chat: {e}")

    if request.active_module:
        system_parts.append(f"\nModul aktif saat ini: {request.active_module}")

    if request.safe_sql_mode:
        system_parts.append("\nSQL Mode: READ-ONLY (SELECT saja). Jangan pernah buat statement INSERT, UPDATE, DELETE, atau DDL.")

    system_prompt = "\n".join(system_parts)

    # Get LLM response
    reply = await llm_service.complete(
        system=system_prompt,
        user=last_message,
        max_tokens=request.max_tokens,
    )

    # Detect if SQL was generated
    if "SELECT" in reply.upper() and request.safe_sql_mode:
        import re
        sql_match = re.search(r"(SELECT[\s\S]+?;)", reply, re.IGNORECASE)
        if sql_match:
            sql_generated = sql_match.group(1)

    elapsed = int((time.time() - start) * 1000)

    return ChatResponse(
        reply=reply,
        model=f"eos-ai-{llm_service.provider}",
        sql_generated=sql_generated,
        entities_used=entities_used,
        rules_triggered=rules_triggered,
        documents_referenced=docs_referenced,
        tokens_used=len(reply.split()),
        execution_ms=elapsed,
        timestamp=datetime.now(timezone.utc).isoformat(),
    )
