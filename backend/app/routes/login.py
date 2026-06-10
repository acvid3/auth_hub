from fastapi import APIRouter, Depends, HTTPException, status
from app.schemas import LoginRequest, VerificationCodeRequest
from app.services.auth_service import AuthService
from app.services.verification_service import VerificationService
from app.dependencies import get_auth_service, get_verification_service
from app.email_service import send_email
from app.utils import generate_email_template

router = APIRouter()

@router.post("/login")
async def login(
    login_data: LoginRequest,
    auth_service: AuthService = Depends(get_auth_service),
    verification_service: VerificationService = Depends(get_verification_service)
):
    try:
        user = await auth_service.verify_credentials(login_data.email, login_data.password)
        if not user:
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid email or password")
        code = await verification_service.create_verification_code(login_data.email, "login")
        if code:
            html = generate_email_template("verification", {"code": code, "username": login_data.email.split("@")[0]})
            await send_email(login_data.email, "Login verification code", html)
        return {"message": "Verification code sent to your email", "email": login_data.email}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid email or password")

@router.post("/verify-login")
async def verify_login(
    verification_data: VerificationCodeRequest,
    auth_service: AuthService = Depends(get_auth_service)
):
    try:
        result = await auth_service.verify_login(verification_data.email, verification_data.code)
        return result
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
