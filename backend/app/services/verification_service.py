from datetime import datetime, timedelta
from typing import Optional
from app.config import settings
from app.repositories.verification_repository import VerificationRepository
from app.repositories.user_repository import UserRepository
from app.utils.validators import validate_email

class VerificationService:
    def __init__(self):
        self.verification_repository = VerificationRepository()
        self.user_repository = UserRepository()

    async def check_rate_limits(self, email: str) -> bool:
        if not validate_email(email):
            return False
        recent_codes = await self.verification_repository.get_recent_codes(
            email,
            datetime.utcnow() - timedelta(minutes=settings.VERIFICATION_RATE_LIMIT_MINUTES)
        )
        return len(recent_codes) < settings.VERIFICATION_RATE_LIMIT_MAX

    async def create_verification_code(
        self,
        email: str,
        purpose: str
    ) -> Optional[str]:
        if not validate_email(email):
            return None
        if not await self.check_rate_limits(email):
            return None
        code = await self.verification_repository.create_verification_code(
            email=email,
            purpose=purpose,
            expires_at=datetime.utcnow() + timedelta(
                minutes=settings.VERIFICATION_CODE_EXPIRY_MINUTES
            )
        )
        return code

    async def verify_code(
        self,
        email: str,
        code: str,
        purpose: str
    ) -> bool:
        if not validate_email(email):
            return False
        stored_code = await self.verification_repository.get_verification_code(
            email=email,
            code=code,
            purpose=purpose
        )
        if not stored_code:
            return False
        if stored_code.get("expires_at") and stored_code["expires_at"] < datetime.utcnow():
            await self.verification_repository.delete_verification_code(str(stored_code["_id"]))
            return False
        await self.verification_repository.delete_verification_code(str(stored_code["_id"]))
        return True
