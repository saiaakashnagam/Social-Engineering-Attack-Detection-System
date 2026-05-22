from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from typing import Dict, Any, List
from app.auth.security import decode_access_token
from app.database.connection import db_manager

# Extracts OAuth2 Bearer token from the 'Authorization' header
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/auth/login")

async def get_current_user(token: str = Depends(oauth2_scheme)) -> Dict[str, Any]:
    """
    FastAPI dependency injection to authenticate users.
    Decodes the JWT token and verifies existence in the database.
    """
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials, authorization failed.",
        headers={"WWW-Authenticate": "Bearer"},
    )
    
    payload = decode_access_token(token)
    if payload is None:
        raise credentials_exception
        
    user_id = payload.get("sub")
    if user_id is None:
        raise credentials_exception
        
    # Query Database Client (Motor/InMemoryFallback)
    db = db_manager.get_db()
    user = await db["users"].find_one({"_id": user_id})
    if user is None:
        # Check if query was by username or email as fallback
        user = await db["users"].find_one({"email": user_id})
        if user is None:
            raise credentials_exception
            
    return user

class RoleChecker:
    """RBAC dependency to restrict access to high-privileged actions."""
    def __init__(self, allowed_roles: List[str]):
        self.allowed_roles = allowed_roles
        
    def __call__(self, current_user: Dict[str, Any] = Depends(get_current_user)) -> Dict[str, Any]:
        user_role = current_user.get("role", "user")
        if user_role not in self.allowed_roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Access Denied: Action requires privileges of {self.allowed_roles}"
            )
        return current_user

# Predefined Roles
require_admin = RoleChecker(["admin"])
require_operator = RoleChecker(["admin", "operator"])
