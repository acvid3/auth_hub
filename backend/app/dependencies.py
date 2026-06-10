from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from app.services.auth_service import AuthService
from app.services.user_service import UserService
from app.services.verification_service import VerificationService
from app.services.session_service import SessionService
security = HTTPBearer()

async def get_auth_service():
    return AuthService()

async def get_user_service():
    return UserService()

async def get_verification_service():
    return VerificationService()

async def get_session_service():
    return SessionService()

async def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    auth_service: AuthService = Depends(get_auth_service)
):
    token = credentials.credentials
    user = await auth_service.validate_access_token(token)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token"
        )
    return user
