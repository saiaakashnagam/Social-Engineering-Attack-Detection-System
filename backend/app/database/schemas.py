from pydantic import BaseModel, Field, EmailStr
from typing import List, Dict, Any, Optional
from datetime import datetime

# ----------------------------------------------------
# 1. USER & AUTHENTICATION SCHEMAS
# ----------------------------------------------------

class UserRegister(BaseModel):
    username: str = Field(..., min_length=3, max_length=50)
    email: EmailStr
    password: str = Field(..., min_length=6, max_length=100)

class UserLogin(BaseModel):
    email: str  # Can accept email or username
    password: str

class UserResponse(BaseModel):
    id: str
    username: str
    email: str
    role: str
    created_at: datetime

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse

# ----------------------------------------------------
# 2. ANALYSIS REQUEST SCHEMAS
# ----------------------------------------------------

class EmailAnalysisRequest(BaseModel):
    email_text: str = Field(..., min_length=10)

class UrlAnalysisRequest(BaseModel):
    url: str = Field(..., min_length=4)

class MessageAnalysisRequest(BaseModel):
    message_text: str = Field(..., min_length=5)

# ----------------------------------------------------
# 3. ANALYSIS RESPONSE SCHEMAS
# ----------------------------------------------------

class ThreatFeatures(BaseModel):
    length: int
    lexical_heuristics: Dict[str, Any]
    nlp_tokens: Optional[List[str]] = None

class AnalysisResponse(BaseModel):
    id: str
    type: str  # "email", "url", "message"
    input_content: str
    result: str  # "safe", "suspicious", "malicious"
    confidence_score: float
    threats_detected: List[str]
    model_used: str
    timestamp: datetime
    features_extracted: Dict[str, Any]

# ----------------------------------------------------
# 4. ALERTS & LOGS SCHEMAS
# ----------------------------------------------------

class AlertResponse(BaseModel):
    id: str
    detection_id: str
    severity: str  # "low", "medium", "high", "critical"
    message: str
    resolved: bool
    created_at: datetime

class AuditLogResponse(BaseModel):
    id: str
    user_id: Optional[str] = None
    action: str
    ip_address: str
    status: str
    details: str
    timestamp: datetime

# ----------------------------------------------------
# 5. DASHBOARD STATS SCHEMAS
# ----------------------------------------------------

class SecurityOverview(BaseModel):
    total_attacks_blocked: int
    overall_scans_conducted: int
    current_system_risk: str  # "LOW", "MEDIUM", "HIGH"
    detection_accuracy: float
    role: str
