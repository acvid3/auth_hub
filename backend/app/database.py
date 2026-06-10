from motor.motor_asyncio import AsyncIOMotorClient
from app.config import settings

client = None
database = None

async def get_database():
    global client, database
    if database is None:
        client = AsyncIOMotorClient(settings.MONGODB_URI)
        database = client[settings.MONGODB_DATABASE]
    return database

async def close_database():
    global client, database
    if client:
        client.close()
        client = None
        database = None
