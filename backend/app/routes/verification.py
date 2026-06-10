from fastapi import APIRouter, Depends, HTTPException, status, Response
from app.schemas import VerificationCodeRequest
from app.services.verification_service import VerificationService
from app.services.user_service import UserService
from app.services.auth_service import AuthService
from app.dependencies import get_verification_service, get_user_service, get_auth_service
from app.config import settings

router = APIRouter()

@router.post("/send-verification-code")
async def send_verification_code(
    request: VerificationCodeRequest,
    verification_service: VerificationService = Depends(get_verification_service)
):
    try:
        code = await verification_service.create_verification_code(
            request.email,
            request.purpose
        )
        return {"message": "Verification code sent successfully", "code": code}
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )

@router.post("/verify-code")
async def verify_code(
    request: VerificationCodeRequest,
    response: Response,
    verification_service: VerificationService = Depends(get_verification_service),
    user_service: UserService = Depends(get_user_service),
    auth_service: AuthService = Depends(get_auth_service)
):
    try:
        is_valid = await verification_service.verify_code(
            request.email,
            request.code,
            request.purpose
        )
        if not is_valid:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid or expired verification code"
            )
        if request.purpose == "email_verification":
            user = await user_service.get_by_email(request.email)
            if user:
                await user_service.user_repo.update_user(str(user["_id"]), {"is_verified": True})
            return {"message": "Email verified successfully"}
        if request.purpose == "login":
            tokens = await auth_service.issue_tokens(request.email)
            if not tokens:
                raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User not found")
            response.set_cookie(
                key="refresh_token",
                value=tokens["refresh_token"],
                httponly=True,
                secure=True,
                samesite="none",
                max_age=settings.REFRESH_TOKEN_EXPIRE_DAYS * 86400,
                path="/"
            )
            return {"access_token": tokens["access_token"], "refresh_token": tokens["refresh_token"], "user_id": tokens["user_id"]}
        return {"message": "Code verified successfully"}
    except HTTPException:
        raise
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
