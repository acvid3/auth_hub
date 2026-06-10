from datetime import datetime
from typing import Optional, Dict, Any, List
from motor.motor_asyncio import AsyncIOMotorCollection
from app.database import get_database

class SessionRepository:
    def __init__(self):
        self.collection: AsyncIOMotorCollection = None

    async def _get_collection(self) -> AsyncIOMotorCollection:
        if self.collection is None:
            db = await get_database()
            self.collection = db["sessions"]
        return self.collection

    async def create_session(self, session_data: Dict[str, Any]) -> Dict[str, Any]:
        collection = await self._get_collection()
        result = await collection.insert_one(session_data)
        session = await collection.find_one({"_id": result.inserted_id})
        if not session:
            raise ValueError("Failed to create session")
        return session

    async def get_session(self, session_id: str) -> Optional[Dict[str, Any]]:
        collection = await self._get_collection()
        from bson.objectid import ObjectId
        return await collection.find_one({"_id": ObjectId(session_id)})

    async def get_user_sessions(self, user_id: str) -> List[Dict[str, Any]]:
        collection = await self._get_collection()
        cursor = collection.find({"user_id": user_id, "is_active": True})
        return await cursor.to_list(length=None)

    async def deactivate_session(self, session_id: str) -> bool:
        collection = await self._get_collection()
        from bson.objectid import ObjectId
        result = await collection.update_one(
            {"_id": ObjectId(session_id)},
            {"$set": {"is_active": False}}
        )
        return result.modified_count > 0

    async def deactivate_all_user_sessions(self, user_id: str) -> bool:
        collection = await self._get_collection()
        result = await collection.update_many(
            {"user_id": user_id, "is_active": True},
            {"$set": {"is_active": False}}
        )
        return result.modified_count > 0

    async def update_last_activity(self, session_id: str) -> bool:
        collection = await self._get_collection()
        from bson.objectid import ObjectId
        result = await collection.update_one(
            {"_id": ObjectId(session_id)},
            {"$set": {"last_activity": datetime.utcnow()}}
        )
        return result.modified_count > 0

    async def delete_session(self, session_id: str) -> bool:
        collection = await self._get_collection()
        from bson.objectid import ObjectId
        result = await collection.delete_one({"_id": ObjectId(session_id)})
        return result.deleted_count > 0

    async def get_session_by_refresh_token(self, refresh_token: str) -> Optional[Dict[str, Any]]:
        collection = await self._get_collection()
        return await collection.find_one({"refresh_token": refresh_token, "is_active": True})
