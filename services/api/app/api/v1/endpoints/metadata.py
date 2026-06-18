from fastapi import APIRouter, HTTPException, status
from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime, timezone

router = APIRouter(prefix="/metadata", tags=["Metadata Engine"])

# ── In-memory store (replace with DB) ─────────────────────────────────────────
_entities: dict = {}


# ── Schemas ────────────────────────────────────────────────────────────────────
class FieldSchema(BaseModel):
    id: str
    name: str
    label: str
    type: str
    required: bool = False
    default_value: Optional[str] = None
    validation_rule: Optional[str] = None
    enum_values: Optional[List[str]] = None
    related_entity: Optional[str] = None
    description: Optional[str] = None


class RelationshipSchema(BaseModel):
    id: str
    type: str  # one-to-one | one-to-many | many-to-many
    from_entity: str
    to_entity: str
    field_name: str
    description: Optional[str] = None


class EntityCreate(BaseModel):
    name: str
    label: str
    table_name: str
    description: Optional[str] = ""
    module: Optional[str] = None


class EntityUpdate(BaseModel):
    name: Optional[str] = None
    label: Optional[str] = None
    table_name: Optional[str] = None
    description: Optional[str] = None
    module: Optional[str] = None
    fields: Optional[List[FieldSchema]] = None
    relationships: Optional[List[RelationshipSchema]] = None


class FieldCreate(BaseModel):
    name: str
    label: str
    type: str
    required: bool = False
    default_value: Optional[str] = None
    validation_rule: Optional[str] = None
    enum_values: Optional[List[str]] = None
    related_entity: Optional[str] = None


# ── Endpoints ─────────────────────────────────────────────────────────────────
@router.get("/entities", summary="List all metadata entities")
async def list_entities():
    return {"data": list(_entities.values()), "total": len(_entities)}


@router.post("/entities", status_code=status.HTTP_201_CREATED, summary="Create metadata entity")
async def create_entity(payload: EntityCreate):
    entity_id = payload.name.lower().replace(" ", "_")
    if entity_id in _entities:
        raise HTTPException(status_code=409, detail=f"Entity '{payload.name}' already exists")
    entity = {
        "id": entity_id,
        "name": payload.name,
        "label": payload.label,
        "table_name": payload.table_name,
        "description": payload.description,
        "module": payload.module,
        "fields": [],
        "relationships": [],
        "created_at": datetime.now(timezone.utc).isoformat(),
        "updated_at": datetime.now(timezone.utc).isoformat(),
    }
    _entities[entity_id] = entity
    return entity


@router.get("/entities/{entity_id}", summary="Get entity by ID")
async def get_entity(entity_id: str):
    entity = _entities.get(entity_id)
    if not entity:
        raise HTTPException(status_code=404, detail="Entity not found")
    return entity


@router.put("/entities/{entity_id}", summary="Update entity")
async def update_entity(entity_id: str, payload: EntityUpdate):
    entity = _entities.get(entity_id)
    if not entity:
        raise HTTPException(status_code=404, detail="Entity not found")
    if payload.name is not None:
        entity["name"] = payload.name
    if payload.label is not None:
        entity["label"] = payload.label
    if payload.table_name is not None:
        entity["table_name"] = payload.table_name
    if payload.description is not None:
        entity["description"] = payload.description
    if payload.module is not None:
        entity["module"] = payload.module
    if payload.fields is not None:
        entity["fields"] = [f.model_dump() for f in payload.fields]
    if payload.relationships is not None:
        entity["relationships"] = [r.model_dump() for r in payload.relationships]
    entity["updated_at"] = datetime.now(timezone.utc).isoformat()
    return entity


@router.delete("/entities/{entity_id}", status_code=status.HTTP_204_NO_CONTENT, summary="Delete entity")
async def delete_entity(entity_id: str):
    if entity_id not in _entities:
        raise HTTPException(status_code=404, detail="Entity not found")
    del _entities[entity_id]


@router.post("/entities/{entity_id}/fields", summary="Add field to entity")
async def add_field(entity_id: str, payload: FieldCreate):
    entity = _entities.get(entity_id)
    if not entity:
        raise HTTPException(status_code=404, detail="Entity not found")
    import uuid
    field = {
        "id": str(uuid.uuid4()),
        **payload.model_dump(),
    }
    entity["fields"].append(field)
    entity["updated_at"] = datetime.now(timezone.utc).isoformat()
    return field


@router.delete("/entities/{entity_id}/fields/{field_id}", status_code=status.HTTP_204_NO_CONTENT, summary="Remove field")
async def remove_field(entity_id: str, field_id: str):
    entity = _entities.get(entity_id)
    if not entity:
        raise HTTPException(status_code=404, detail="Entity not found")
    entity["fields"] = [f for f in entity["fields"] if f["id"] != field_id]
    entity["updated_at"] = datetime.now(timezone.utc).isoformat()


@router.get("/entities/{entity_id}/sql", summary="Generate DDL SQL from entity metadata")
async def generate_sql(entity_id: str):
    entity = _entities.get(entity_id)
    if not entity:
        raise HTTPException(status_code=404, detail="Entity not found")

    type_map = {
        "string": "VARCHAR(255)", "number": "NUMERIC(15,4)", "boolean": "BOOLEAN",
        "date": "DATE", "datetime": "TIMESTAMPTZ", "text": "TEXT", "email": "VARCHAR(320)",
        "phone": "VARCHAR(30)", "url": "TEXT", "currency": "NUMERIC(20,2)",
        "enum": "VARCHAR(50)", "relation": "UUID",
    }
    cols = ["  id UUID PRIMARY KEY DEFAULT gen_random_uuid()"]
    for f in entity["fields"]:
        pg_type = type_map.get(f["type"], "TEXT")
        nullable = " NOT NULL" if f.get("required") else ""
        default = f" DEFAULT '{f['default_value']}'" if f.get("default_value") else ""
        check = f" CHECK ({f['name']} IN ({', '.join(repr(v) for v in f['enum_values'])}))" if f.get("enum_values") and f["type"] == "enum" else ""
        cols.append(f"  {f['name']} {pg_type}{check}{nullable}{default}")
    cols += ["  created_at TIMESTAMPTZ DEFAULT NOW()", "  updated_at TIMESTAMPTZ DEFAULT NOW()"]

    sql = f"-- Generated by Enterprise OPS Metadata Engine\nCREATE TABLE {entity['table_name']} (\n{chr(10).join(f + ',' for f in cols[:-1])}\n{cols[-1]}\n);"
    return {"entity_id": entity_id, "table_name": entity["table_name"], "sql": sql}
