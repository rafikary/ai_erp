from fastapi import APIRouter, HTTPException, status
from pydantic import BaseModel, EmailStr
from app.core.security import create_access_token, verify_password, get_password_hash

router = APIRouter(prefix="/auth", tags=["Auth"])

# ── Mock user store (replace with DB) ─────────────────────────────────────────
MOCK_USERS = {
    "admin@eos.dev": {
        "id": "1",
        "name": "Admin User",
        "email": "admin@eos.dev",
        "role": "admin",
        "hashed_password": get_password_hash("admin123"),
    },
    "manager@eos.dev": {
        "id": "2",
        "name": "Manager User",
        "email": "manager@eos.dev",
        "role": "manager",
        "hashed_password": get_password_hash("mgr123"),
    },
    "operator@eos.dev": {
        "id": "3",
        "name": "Operator User",
        "email": "operator@eos.dev",
        "role": "operator",
        "hashed_password": get_password_hash("ops123"),
    },
}


# ── Schemas ────────────────────────────────────────────────────────────────────
class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: dict


# ── Endpoints ─────────────────────────────────────────────────────────────────
@router.post("/login", response_model=TokenResponse, summary="User login")
async def login(payload: LoginRequest):
    user = MOCK_USERS.get(payload.email)
    if not user or not verify_password(payload.password, user["hashed_password"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
        )
    token = create_access_token({"sub": user["id"], "email": user["email"], "role": user["role"]})
    user_out = {k: v for k, v in user.items() if k != "hashed_password"}
    return TokenResponse(access_token=token, user=user_out)
