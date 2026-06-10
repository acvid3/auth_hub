from datetime import datetime, timedelta
from typing import Optional, Dict, Any
from app.config import settings
from app.repositories.session_repository import SessionRepository

class SessionService:
    def __init__(self):
        self.session_repository = SessionRepository()

    async def create_session(
        self,
        user_id: str,
        refresh_token: str
    ) -> Optional[Dict[str, Any]]:
        session_data = {
            "user_id": user_id,
            "refresh_token": refresh_token,
            "created_at": datetime.utcnow(),
            "expires_at": datetime.utcnow() + timedelta(
                days=settings.SESSION_EXPIRY_DAYS
            ),
            "is_active": True,
            "last_activity": datetime.utcnow()
        }
        session = await self.session_repository.create_session(session_data)
        return session

    async def get_session(self, session_id: str) -> Optional[Dict[str, Any]]:
        return await self.session_repository.get_session(session_id)

    async def get_user_sessions(self, user_id: str) -> list:
        return await self.session_repository.get_user_sessions(user_id)

    async def deactivate_session(self, session_id: str) -> bool:
        return await self.session_repository.deactivate_session(session_id)

    async def deactivate_all_user_sessions(self, user_id: str) -> bool:
        return await self.session_repository.deactivate_all_user_sessions(user_id)

    async def update_session_activity(self, session_id: str) -> bool:
        return await self.session_repository.update_last_activity(session_id)

    async def is_session_valid(self, session_id: str) -> bool:
        session = await self.session_repository.get_session(session_id)
        if not session:
            return False
        if not session.get("is_active"):
            return False
        if session.get("expires_at") and session["expires_at"] < datetime.utcnow():
            await self.deactivate_session(session_id)
            return False
        return True
