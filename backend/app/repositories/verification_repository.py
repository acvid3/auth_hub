import secrets
from datetime import datetime
from typing import Optional, Dict, Any, List
from motor.motor_asyncio import AsyncIOMotorCollection
from app.database import get_database

class VerificationRepository:
    def __init__(self):
        self.collection: AsyncIOMotorCollection = None

    async def _get_collection(self) -> AsyncIOMotorCollection:
        if self.collection is None:
            db = await get_database()
            self.collection = db["verification_codes"]
        return self.collection

    async def create_verification_code(
        self,
        email: str,
        purpose: str,
        expires_at: datetime
    ) -> str:
        collection = await self._get_collection()
        code = str(secrets.randbelow(900000) + 100000)
        code_data = {
            "email": email,
            "code": code,
            "purpose": purpose,
            "created_at": datetime.utcnow(),
            "expires_at": expires_at,
            "is_used": False,
            "attempts": 0
        }
        await collection.insert_one(code_data)
        return code

    async def get_verification_code(
        self,
        email: str,
        code: str,
        purpose: str
    ) -> Optional[Dict[str, Any]]:
        collection = await self._get_collection()
        return await collection.find_one({
            "email": email,
            "code": code,
            "purpose": purpose,
            "is_used": False
        })

    async def mark_code_as_used(self, code_id: str) -> bool:
        collection = await self._get_collection()
        from bson.objectid import ObjectId
        result = await collection.update_one(
            {"_id": ObjectId(code_id)},
            {"$set": {"is_used": True}}
        )
        return result.modified_count > 0

    async def delete_verification_code(self, code_id: str) -> bool:
        collection = await self._get_collection()
        from bson.objectid import ObjectId
        result = await collection.delete_one({"_id": ObjectId(code_id)})
        return result.deleted_count > 0

    async def get_recent_codes(
        self,
        email: str,
        time_window: datetime
    ) -> List[Dict[str, Any]]:
        collection = await self._get_collection()
        cursor = collection.find({
            "email": email,
            "created_at": {"$gte": time_window}
        })
        return await cursor.to_list(length=None)

    async def increment_attempts(self, code_id: str) -> bool:
        collection = await self._get_collection()
        from bson.objectid import ObjectId
        result = await collection.update_one(
            {"_id": ObjectId(code_id)},
            {"$inc": {"attempts": 1}}
        )
        return result.modified_count > 0

    async def get_code_attempts(self, code_id: str) -> int:
        collection = await self._get_collection()
        from bson.objectid import ObjectId
        code = await collection.find_one(
            {"_id": ObjectId(code_id)},
            {"attempts": 1}
        )
        return code.get("attempts", 0) if code else 0
