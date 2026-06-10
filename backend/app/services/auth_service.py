from typing import Optional
from app.repositories import UserRepository, SessionRepository
from app.services.verification_service import VerificationService
from app.services.session_service import SessionService
from app.utils import validate_email, generate_email_template
from app.email_service import send_email
from app.security import hash_password, verify_password, create_access_token, create_refresh_token, decode_token

class AuthService:
    def __init__(self):
        self.user_repo = UserRepository()
        self.session_repo = SessionRepository()
        self.verification_service = VerificationService()
        self.session_service = SessionService()

    async def verify_credentials(self, email: str, password: str) -> Optional[dict]:
        if not validate_email(email):
            return None
        user = await self.user_repo.get_user_by_email(email)
        if not user:
            return None
        if not verify_password(password, user.get("password_hash", "")):
            return None
        return user

    async def issue_tokens(self, email: str) -> Optional[dict]:
        user = await self.user_repo.get_user_by_email(email)
        if not user:
            return None
        access_token = create_access_token({"sub": str(user["_id"])})
        refresh_token = create_refresh_token({"sub": str(user["_id"])})
        return {"access_token": access_token, "refresh_token": refresh_token, "user_id": str(user["_id"])}

    async def validate_access_token(self, token: str) -> Optional[dict]:
        payload = decode_token(token)
        if not payload:
            return None
        user_id = payload.get("sub")
        if not user_id:
            return None
        user = await self.user_repo.get_user_by_id(user_id)
        if not user:
            return None
        return {"id": str(user["_id"]), "email": user.get("email"), "username": user.get("username")}

    async def register(self, email: str, password: str, username: str) -> Optional[dict]:
        if not validate_email(email):
            return None
        existing_user = await self.user_repo.get_user_by_email(email)
        if existing_user:
            return None
        hashed = hash_password(password)
        user_data = {"email": email, "username": username, "password_hash": hashed, "is_verified": False}
        created = await self.user_repo.create_user(user_data)
        if not created:
            return None
        code = await self.verification_service.create_verification_code(email, "registration")
        if code:
            html = generate_email_template("verification", {"code": code})
            await send_email(email, "Verify your email", html)
        return {"user_id": str(created["_id"]), "email": email}

    async def login(self, email: str, password: str) -> Optional[dict]:
        if not validate_email(email):
            return None
        user = await self.user_repo.get_user_by_email(email)
        if not user:
            return None
        if not verify_password(password, user.get("password_hash", "")):
            return None
        access_token = create_access_token({"sub": str(user["_id"])})
        refresh_token = create_refresh_token({"sub": str(user["_id"])})
        session = await self.session_service.create_session(str(user["_id"]), refresh_token)
        session_id = str(session["_id"]) if session else None
        return {"access_token": access_token, "refresh_token": refresh_token, "session_id": session_id, "user_id": str(user["_id"])}

    async def verify_login(self, email: str, code: str) -> Optional[dict]:
        valid = await self.verification_service.verify_code(email, code, "login")
        if not valid:
            return None
        user = await self.user_repo.get_user_by_email(email)
        if not user:
            return None
        access_token = create_access_token({"sub": str(user["_id"])})
        refresh_token = create_refresh_token({"sub": str(user["_id"])})
        return {"access_token": access_token, "refresh_token": refresh_token, "user_id": str(user["_id"])}

    async def refresh_token(self, token: str) -> Optional[dict]:
        payload = decode_token(token)
        if not payload:
            return None
        user_id = payload.get("sub")
        if not user_id:
            return None
        access_token = create_access_token({"sub": user_id})
        refresh_token = create_refresh_token({"sub": user_id})
        return {"access_token": access_token, "refresh_token": refresh_token}

    async def forgot_password(self, email: str) -> bool:
        if not validate_email(email):
            return False
        user = await self.user_repo.get_user_by_email(email)
        if not user:
            return False
        code = await self.verification_service.create_verification_code(email, "password_reset")
        if code:
            html = generate_email_template("password_reset", {"code": code, "username": user.get("username", "User")})
            await send_email(email, "Password reset code", html)
        return True

    async def reset_password(self, email: str, code: str, new_password: str) -> bool:
        valid = await self.verification_service.verify_code(email, code, "password_reset")
        if not valid:
            return False
        hashed = hash_password(new_password)
        user = await self.user_repo.get_user_by_email(email)
        if not user:
            return False
        return await self.user_repo.update_user(str(user["_id"]), {"password_hash": hashed})

    async def logout(self, user_id: str) -> bool:
        return await self.session_service.deactivate_all_user_sessions(user_id)
