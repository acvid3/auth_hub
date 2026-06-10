from pydantic import BaseModel
from fastapi import APIRouter, Depends, HTTPException, status, Request, Response
from app.dependencies import get_auth_service, get_current_user
from app.services.auth_service import AuthService
from app.schemas import UserResponse

class RefreshRequest(BaseModel):
    refresh_token: str

router = APIRouter()

@router.post("/refresh")
async def refresh_token(
    body: RefreshRequest = None,
    request: Request = None,
    response: Response = None,
    auth_service: AuthService = Depends(get_auth_service)
):
    token = body.refresh_token if body else None
    if not token and request:
        token = request.cookies.get("refresh_token")
    if not token:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="No refresh token")
    tokens = await auth_service.refresh_token(token)
    if not tokens:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid refresh token")
    return {"access_token": tokens["access_token"]}

@router.get("/me", response_model=UserResponse)
async def get_current_user_info(
    current_user: dict = Depends(get_current_user)
):
    return UserResponse(
        id=current_user["id"],
        email=current_user["email"],
        username=current_user["username"],
        email_verified=current_user.get("email_verified", False)
    )
