from fastapi import APIRouter, HTTPException, status, Depends
from datetime import datetime, timedelta
import uuid

# Local imports
from app.database.schemas import UserRegister, UserLogin, TokenResponse, UserResponse
from app.database.connection import db_manager
from app.auth.security import hash_password, verify_password, create_access_token
from app.auth.dependencies import get_current_user

router = APIRouter(prefix="/auth", tags=["Authentication"])

@router.post("/register", response_model=TokenResponse, status_code=status.HTTP_201_CREATED)
async def register(payload: UserRegister):
    """
    Registers a new cybersecurity analyst or operator.
    Validates unique email and username. Encrypts password.
    """
    db = db_manager.get_db()
    
    # 1. Check if user already exists
    existing_email = await db["users"].find_one({"email": payload.email.lower()})
    if existing_email:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email address already registered in SecOps database."
        )
        
    existing_user = await db["users"].find_one({"username": payload.username.lower()})
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Username already taken."
        )
        
    # 2. Construct User Record
    user_id = str(uuid.uuid4())
    hashed_pwd = hash_password(payload.password)
    
    new_user = {
        "_id": user_id,
        "username": payload.username.lower(),
        "email": payload.email.lower(),
        "password_hash": hashed_pwd,
        "role": "user",  # Default standard role
        "created_at": datetime.utcnow()
    }
    
    await db["users"].insert_one(new_user)
    
    # 3. Create Session Token
    access_token = create_access_token(data={"sub": user_id, "role": new_user["role"], "email": new_user["email"]})
    
    # Create audit logs
    audit_log = {
        "_id": str(uuid.uuid4()),
        "user_id": user_id,
        "action": "USER_REGISTER",
        "ip_address": "127.0.0.1",
        "status": "success",
        "details": f"User {payload.username} registered successfully.",
        "timestamp": datetime.utcnow()
    }
    await db["logs"].insert_one(audit_log)
    
    user_res = UserResponse(
        id=user_id,
        username=new_user["username"],
        email=new_user["email"],
        role=new_user["role"],
        created_at=new_user["created_at"]
    )
    
    return TokenResponse(access_token=access_token, user=user_res)

@router.post("/login", response_model=TokenResponse)
async def login(payload: UserLogin):
    """
    Logs in an operator.
    Checks password context and returns active JWT token.
    """
    db = db_manager.get_db()
    
    # 1. Find user by email or username
    user = await db["users"].find_one({"email": payload.email.lower()})
    if not user:
        user = await db["users"].find_one({"username": payload.email.lower()})
        
    if not user or not verify_password(payload.password, user["password_hash"]):
        # Log failure
        audit_log = {
            "_id": str(uuid.uuid4()),
            "user_id": None,
            "action": "USER_LOGIN_FAILED",
            "ip_address": "127.0.0.1",
            "status": "failed",
            "details": f"Failed login attempt for identifier: {payload.email}",
            "timestamp": datetime.utcnow()
        }
        await db["logs"].insert_one(audit_log)
        
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username/email or password."
        )
        
    # 2. Sign JWT
    access_token = create_access_token(data={"sub": user["_id"], "role": user["role"], "email": user["email"]})
    
    # Log success
    audit_log = {
        "_id": str(uuid.uuid4()),
        "user_id": user["_id"],
        "action": "USER_LOGIN",
        "ip_address": "127.0.0.1",
        "status": "success",
        "details": f"User {user['username']} logged in successfully.",
        "timestamp": datetime.utcnow()
    }
    await db["logs"].insert_one(audit_log)
    
    user_res = UserResponse(
        id=user["_id"],
        username=user["username"],
        email=user["email"],
        role=user["role"],
        created_at=user["created_at"]
    )
    
    return TokenResponse(access_token=access_token, user=user_res)

@router.get("/profile", response_model=UserResponse)
async def profile(current_user: dict = Depends(get_current_user)):
    """Retrieves authenticated user profile details from injected JWT context."""
    return UserResponse(
        id=current_user["_id"],
        username=current_user["username"],
        email=current_user["email"],
        role=current_user["role"],
        created_at=current_user["created_at"]
    )
