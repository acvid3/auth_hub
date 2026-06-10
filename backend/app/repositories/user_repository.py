from typing import Optional, Dict, Any
from motor.motor_asyncio import AsyncIOMotorCollection
from app.database import get_database

class UserRepository:
    def __init__(self):
        self.collection: AsyncIOMotorCollection = None

    async def _get_collection(self) -> AsyncIOMotorCollection:
        if self.collection is None:
            db = await get_database()
            self.collection = db["users"]
        return self.collection

    async def create_user(self, user_data: Dict[str, Any]) -> Dict[str, Any]:
        collection = await self._get_collection()
        result = await collection.insert_one(user_data)
        user = await collection.find_one({"_id": result.inserted_id})
        if not user:
            raise ValueError("Failed to create user")
        return user

    async def get_user_by_id(self, user_id: str) -> Optional[Dict[str, Any]]:
        collection = await self._get_collection()
        from bson.objectid import ObjectId
        return await collection.find_one({"_id": ObjectId(user_id)})

    async def get_user_by_email(self, email: str) -> Optional[Dict[str, Any]]:
        collection = await self._get_collection()
        return await collection.find_one({"email": email})

    async def get_user_by_username(self, username: str) -> Optional[Dict[str, Any]]:
        collection = await self._get_collection()
        return await collection.find_one({"username": username})

    async def update_user(self, user_id: str, update_data: Dict[str, Any]) -> bool:
        collection = await self._get_collection()
        from bson.objectid import ObjectId
        result = await collection.update_one(
            {"_id": ObjectId(user_id)},
            {"$set": update_data}
        )
        return result.modified_count > 0

    async def delete_user(self, user_id: str) -> bool:
        collection = await self._get_collection()
        from bson.objectid import ObjectId
        result = await collection.delete_one({"_id": ObjectId(user_id)})
        return result.deleted_count > 0

    async def activate_user(self, user_id: str) -> bool:
        return await self.update_user(user_id, {"is_active": True})

    async def deactivate_user(self, user_id: str) -> bool:
        return await self.update_user(user_id, {"is_active": False})

    async def set_password_hash(self, user_id: str, password_hash: str) -> bool:
        return await self.update_user(user_id, {"password_hash": password_hash})

    async def user_exists_by_email(self, email: str) -> bool:
        user = await self.get_user_by_email(email)
        return user is not None

    async def user_exists_by_username(self, username: str) -> bool:
        user = await self.get_user_by_username(username)
        return user is not None
