from typing import Optional
from app.repositories import UserRepository
from app.utils import validate_email, validate_object_id

class UserService:
    def __init__(self):
        self.user_repo = UserRepository()

    async def get_by_email(self, email: str) -> Optional[dict]:
        return await self.user_repo.get_user_by_email(email)

    async def create_user(self, email: str, username: str, password: str) -> Optional[dict]:
        from app.security import hash_password
        existing = await self.user_repo.get_user_by_email(email)
        if existing:
            if existing.get("is_verified"):
                return None
            await self.user_repo.delete_user(str(existing["_id"]))
        hashed = hash_password(password)
        user_data = {"email": email, "username": username, "password_hash": hashed, "is_verified": False}
        return await self.user_repo.create_user(user_data)

    async def get_user_profile(self, user_id: str) -> Optional[dict]:
        if not validate_object_id(user_id):
            return None
        user = await self.user_repo.get_user_by_id(user_id)
        if user:
            return {
                "id": str(user["_id"]),
                "email": user.get("email"),
                "username": user.get("username"),
                "emailVerified": user.get("is_verified", False),
                "createdAt": user.get("created_at")
            }
        return None

    async def update_profile(self, user_id: str, update_data) -> bool:
        if not validate_object_id(user_id):
            return False
        data = update_data if isinstance(update_data, dict) else update_data.model_dump(exclude_none=True)
        allowed_fields = ["username", "phone", "bio"]
        filtered_data = {k: v for k, v in data.items() if k in allowed_fields}
        return await self.user_repo.update_user(user_id, filtered_data)

    async def delete_account(self, user_id: str) -> bool:
        if not validate_object_id(user_id):
            return False
        return await self.user_repo.delete_user(user_id)
