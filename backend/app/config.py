import os

class Settings:
    # Core Security Keys
    SECRET_KEY: str = os.getenv("JWT_SECRET_KEY", "CYBER_SECURITY_SECRET_GATEWAY_KEY_2026")
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "1440")) # 24 hours
    
    # MongoDB Config
    MONGODB_URI: str = os.getenv("MONGODB_URI", "mongodb://localhost:27017")
    DATABASE_NAME: str = os.getenv("DATABASE_NAME", "social_engineering_detection")
    
    # Static fallback settings if DB is down
    IN_MEMORY_FALLBACK: bool = True
    
    # Rate Limiting Settings
    DEFAULT_RATE_LIMIT_BURST: int = 100  # max requests in window
    DEFAULT_RATE_LIMIT_WINDOW_SECS: int = 60 # window time
    
    # Default Admin Seed Details
    DEFAULT_ADMIN_USER: str = os.getenv("DEFAULT_ADMIN_USER", "admin")
    DEFAULT_ADMIN_EMAIL: str = os.getenv("DEFAULT_ADMIN_EMAIL", "admin@secops.io")
    DEFAULT_ADMIN_PASSWORD: str = os.getenv("DEFAULT_ADMIN_PASSWORD", "SecOpsAdmin2026!")

settings = Settings()
