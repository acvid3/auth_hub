from pydantic import BaseModel
from typing import Optional

class RegisterRequest(BaseModel):
    email: str
    password: str
    terms_accepted: bool = True

class LoginRequest(BaseModel):
    email: str
    password: str

class VerificationCodeRequest(BaseModel):
    email: str
    code: str
    purpose: str

class ForgotPasswordRequest(BaseModel):
    email: str

class PasswordResetRequest(BaseModel):
    email: str
    code: str
    new_password: str

class TokenResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"

class UserResponse(BaseModel):
    id: str
    email: str
    username: str
    email_verified: bool

class UserUpdate(BaseModel):
    username: Optional[str] = None
    email: Optional[str] = None

class MessageResponse(BaseModel):
    message: str
