import logging
import asyncio
from typing import Dict, List, Any, Optional
from datetime import datetime
import uuid

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("Database")

try:
    from motor.motor_asyncio import AsyncIOMotorClient
    MOTOR_AVAILABLE = True
except ImportError:
    MOTOR_AVAILABLE = False

from app.config import settings

# ----------------------------------------------------
# 1. IN-MEMORY FALLBACK DATABASE IMPLEMENTATION
# ----------------------------------------------------

class InMemoryCollection:
    """Mock MongoDB collection wrapper providing async CRUD capabilities."""
    def __init__(self, name: str):
        self.name = name
        self.data: List[Dict[str, Any]] = []

    async def insert_one(self, document: Dict[str, Any]):
        doc = document.copy()
        if "_id" not in doc:
            doc["_id"] = str(uuid.uuid4())
        self.data.append(doc)
        class InsertResult:
            def __init__(self, inserted_id):
                self.inserted_id = inserted_id
        return InsertResult(doc["_id"])

    async def find_one(self, query: Dict[str, Any]) -> Optional[Dict[str, Any]]:
        for doc in self.data:
            match = True
            for k, v in query.items():
                if doc.get(k) != v:
                    match = False
                    break
            if match:
                return doc
        return None

    def find(self, query: Dict[str, Any] = None) -> "InMemoryCursor":
        query = query or {}
        results = []
        for doc in self.data:
            match = True
            for k, v in query.items():
                if doc.get(k) != v:
                    match = False
                    break
            if match:
                results.append(doc)
        return InMemoryCursor(results)

    async def update_one(self, query: Dict[str, Any], update: Dict[str, Any]) -> Any:
        doc = await self.find_one(query)
        if doc and "$set" in update:
            for k, v in update["$set"].items():
                doc[k] = v
            class UpdateResult:
                modified_count = 1
            return UpdateResult()
        class UpdateResult:
            modified_count = 0
        return UpdateResult()

    async def count_documents(self, query: Dict[str, Any]) -> int:
        count = 0
        for doc in self.data:
            match = True
            for k, v in query.items():
                if doc.get(k) != v:
                    match = False
                    break
            if match:
                count += 1
        return count


class InMemoryCursor:
    """Mock MongoDB Cursor allowing chained calls like sort, limit, to_list."""
    def __init__(self, data: List[Dict[str, Any]]):
        self._data = data
        self._limit: Optional[int] = None
        self._sort_key: Optional[str] = None
        self._sort_descending: bool = False

    def sort(self, key: str, direction: int = -1) -> "InMemoryCursor":
        self._sort_key = key
        self._sort_descending = (direction == -1)
        return self

    def limit(self, count: int) -> "InMemoryCursor":
        self._limit = count
        return self

    async def to_list(self, length: Optional[int] = None) -> List[Dict[str, Any]]:
        data = self._data.copy()
        if self._sort_key:
            data.sort(
                key=lambda x: x.get(self._sort_key, datetime.min) if isinstance(x.get(self._sort_key), datetime) else x.get(self._sort_key, ""),
                reverse=self._sort_descending
            )
        limit_val = length or self._limit
        if limit_val:
            data = data[:limit_val]
        return data


class InMemoryDatabase:
    """Mock Database layer containing the key collections."""
    def __init__(self):
        self.collections: Dict[str, InMemoryCollection] = {}

    def __getitem__(self, name: str) -> InMemoryCollection:
        if name not in self.collections:
            self.collections[name] = InMemoryCollection(name)
        return self.collections[name]

# Global Fallback Instance
in_memory_db = InMemoryDatabase()

# Seed default admin user in InMemory fallback
async def seed_fallback_admin():
    from passlib.context import CryptContext
    pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
    admin_user = {
        "_id": "admin_default_id",
        "username": settings.DEFAULT_ADMIN_USER,
        "email": settings.DEFAULT_ADMIN_EMAIL,
        "password_hash": pwd_context.hash(settings.DEFAULT_ADMIN_PASSWORD),
        "role": "admin",
        "created_at": datetime.utcnow()
    }
    await in_memory_db["users"].insert_one(admin_user)
    logger.info("Seeded default administrator account into InMemoryFallbackDB.")

# Run the seed task in the background
asyncio.ensure_future(seed_fallback_admin())

# ----------------------------------------------------
# 2. REAL MONGO CONNECTION ENGINE
# ----------------------------------------------------

class DatabaseConnectionManager:
    def __init__(self):
        self.client: Optional[AsyncIOMotorClient] = None
        self.db: Any = None
        self.is_fallback: bool = False

    async def connect(self):
        if not MOTOR_AVAILABLE:
            self._use_fallback("motor package not installed")
            return
            
        try:
            # Short connection timeout (2 seconds) so local runs don't hang if Mongo isn't running
            self.client = AsyncIOMotorClient(
                settings.MONGODB_URI,
                serverSelectionTimeoutMS=2000
            )
            # Try a quick ping command to assert live connection
            await self.client.admin.command('ping')
            self.db = self.client[settings.DATABASE_NAME]
            self.is_fallback = False
            logger.info("Successfully connected to live production MongoDB cluster.")
        except Exception as e:
            self._use_fallback(str(e))

    def _use_fallback(self, reason: str):
        self.db = in_memory_db
        self.is_fallback = True
        logger.warning(
            f"[WARNING] MongoDB connection failed ({reason}). "
            "Bootstrapping automatic InMemoryFallbackDB layer. App remains fully functional."
        )

    def get_db(self):
        return self.db

db_manager = DatabaseConnectionManager()
