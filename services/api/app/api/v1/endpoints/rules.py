from fastapi import APIRouter, HTTPException, status
from pydantic import BaseModel
from typing import List, Optional, Any
from datetime import datetime, timezone
import uuid

router = APIRouter(prefix="/rules", tags=["Rule Engine"])

_rules: dict = {}


# ── Schemas ────────────────────────────────────────────────────────────────────
class RuleCondition(BaseModel):
    entity: str
    field: str
    operator: str   # eq | neq | gt | gte | lt | lte | contains
    value: Any


class RuleAction(BaseModel):
    type: str       # require_approval | send_alert | auto_approve | block_transaction | send_email
    params: dict


class RuleCreate(BaseModel):
    name: str
    description: Optional[str] = ""
    module: str
    enabled: bool = True
    conditions: List[RuleCondition]
    condition_logic: str = "AND"
    actions: List[RuleAction]
    priority: int = 5


class RuleUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    enabled: Optional[bool] = None
    priority: Optional[int] = None


class EvaluateRequest(BaseModel):
    entity: str
    data: dict
    module: Optional[str] = None


# ── Endpoints ─────────────────────────────────────────────────────────────────
@router.get("", summary="List all rules")
async def list_rules(module: Optional[str] = None, enabled: Optional[bool] = None):
    rules = list(_rules.values())
    if module:
        rules = [r for r in rules if r["module"] == module]
    if enabled is not None:
        rules = [r for r in rules if r["enabled"] == enabled]
    return {"data": sorted(rules, key=lambda r: r["priority"]), "total": len(rules)}


@router.post("", status_code=status.HTTP_201_CREATED, summary="Create rule")
async def create_rule(payload: RuleCreate):
    rule_id = str(uuid.uuid4())
    rule = {
        "id": rule_id,
        **payload.model_dump(),
        "created_at": datetime.now(timezone.utc).isoformat(),
        "updated_at": datetime.now(timezone.utc).isoformat(),
    }
    _rules[rule_id] = rule
    return rule


@router.get("/{rule_id}", summary="Get rule by ID")
async def get_rule(rule_id: str):
    rule = _rules.get(rule_id)
    if not rule:
        raise HTTPException(status_code=404, detail="Rule not found")
    return rule


@router.put("/{rule_id}", summary="Update rule")
async def update_rule(rule_id: str, payload: RuleUpdate):
    rule = _rules.get(rule_id)
    if not rule:
        raise HTTPException(status_code=404, detail="Rule not found")
    for field, val in payload.model_dump(exclude_none=True).items():
        rule[field] = val
    rule["updated_at"] = datetime.now(timezone.utc).isoformat()
    return rule


@router.delete("/{rule_id}", status_code=status.HTTP_204_NO_CONTENT, summary="Delete rule")
async def delete_rule(rule_id: str):
    if rule_id not in _rules:
        raise HTTPException(status_code=404, detail="Rule not found")
    del _rules[rule_id]


@router.post("/{rule_id}/test", summary="Test a rule against sample data")
async def test_rule(rule_id: str, data: dict):
    rule = _rules.get(rule_id)
    if not rule:
        raise HTTPException(status_code=404, detail="Rule not found")
    triggered = _evaluate_rule(rule, data)
    return {
        "rule_id": rule_id,
        "triggered": triggered,
        "actions": rule["actions"] if triggered else [],
        "evaluated_at": datetime.now(timezone.utc).isoformat(),
    }


@router.post("/evaluate", summary="Evaluate all active rules against a transaction")
async def evaluate_all(payload: EvaluateRequest):
    active_rules = [r for r in _rules.values() if r["enabled"] and (not payload.module or r["module"] == payload.module)]
    active_rules.sort(key=lambda r: r["priority"])
    results = []
    for rule in active_rules:
        triggered = _evaluate_rule(rule, payload.data)
        if triggered:
            results.append({"rule_id": rule["id"], "rule_name": rule["name"], "actions": rule["actions"]})
    return {
        "entity": payload.entity,
        "rules_evaluated": len(active_rules),
        "rules_triggered": len(results),
        "triggered_rules": results,
        "evaluated_at": datetime.now(timezone.utc).isoformat(),
    }


def _evaluate_rule(rule: dict, data: dict) -> bool:
    """Simple rule evaluator — checks conditions against data dict."""
    results = []
    for cond in rule.get("conditions", []):
        field_val = data.get(cond["field"])
        cond_val = cond["value"]
        op = cond["operator"]
        try:
            if op == "eq":      results.append(field_val == cond_val)
            elif op == "neq":   results.append(field_val != cond_val)
            elif op == "gt":    results.append(float(field_val) > float(cond_val))
            elif op == "gte":   results.append(float(field_val) >= float(cond_val))
            elif op == "lt":    results.append(float(field_val) < float(cond_val))
            elif op == "lte":   results.append(float(field_val) <= float(cond_val))
            elif op == "contains": results.append(str(cond_val) in str(field_val))
            else: results.append(False)
        except (TypeError, ValueError):
            results.append(False)

    if not results:
        return False
    logic = rule.get("condition_logic", "AND")
    return all(results) if logic == "AND" else any(results)
