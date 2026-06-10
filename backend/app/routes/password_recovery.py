from fastapi import APIRouter, Depends, HTTPException, status
from app.schemas import ForgotPasswordRequest, PasswordResetRequest
from app.services.auth_service import AuthService
from app.dependencies import get_auth_service

router = APIRouter()

@router.post("/forgot-password")
async def forgot_password(
    reset_data: ForgotPasswordRequest,
    auth_service: AuthService = Depends(get_auth_service)
):
    try:
        await auth_service.forgot_password(reset_data.email)
        return {"message": "Password reset email sent"}
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )

@router.post("/reset-password")
async def reset_password(
    reset_data: PasswordResetRequest,
    auth_service: AuthService = Depends(get_auth_service)
):
    try:
        await auth_service.reset_password(reset_data.email, reset_data.code, reset_data.new_password)
        return {"message": "Password reset successful"}
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
