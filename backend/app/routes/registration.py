from fastapi import APIRouter, Depends, HTTPException, status
from app.dependencies import get_user_service, get_verification_service
from app.services.user_service import UserService
from app.services.verification_service import VerificationService
from app.email_service import send_email
from app.utils import generate_email_template
from app.schemas import RegisterRequest, MessageResponse

router = APIRouter()

@router.post("/register", response_model=MessageResponse)
async def register(
    request: RegisterRequest,
    user_service: UserService = Depends(get_user_service),
    verification_service: VerificationService = Depends(get_verification_service)
):
    user = await user_service.create_user(request.email, request.email.split('@')[0], request.password)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Failed to create user"
        )
    code = await verification_service.create_verification_code(request.email, "email_verification")
    if not code:
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="Too many verification requests. Please try again later."
        )
    html = generate_email_template("verification", {"code": code, "username": request.email.split("@")[0]})
    await send_email(request.email, "Verify your email", html)
    return MessageResponse(message="Registration successful. Please check your email for verification code.")
