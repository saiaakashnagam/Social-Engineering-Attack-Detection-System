from fastapi import APIRouter, HTTPException, Depends, status
from typing import Dict, Any, Optional
from datetime import datetime
import uuid
import logging

# Local imports
from app.database.schemas import EmailAnalysisRequest, UrlAnalysisRequest, MessageAnalysisRequest, AnalysisResponse
from app.database.connection import db_manager
from app.services.ml_service import ml_service
from app.services.alert_service import alert_manager
from app.auth.dependencies import get_current_user

router = APIRouter(prefix="/analyze", tags=["Threat Analysis"])
logger = logging.getLogger("ThreatRouter")

async def process_and_log_threat(
    user_id: Optional[str],
    analysis_type: str,
    content: str,
    result: str,
    confidence: float,
    threats: list,
    features: dict
) -> Dict[str, Any]:
    """
    Core utility to log threat scans, write security alerts for malicious items,
    and broadcast alerts to operator clients via WebSocket in real-time.
    """
    db = db_manager.get_db()
    detection_id = str(uuid.uuid4())
    
    # 1. Log Detection Record
    detection_record = {
        "_id": detection_id,
        "user_id": user_id,
        "type": analysis_type,
        "input_content": content,
        "result": result,
        "confidence_score": confidence,
        "threats_detected": threats,
        "features_extracted": features,
        "model_used": "TFIDF + Multinomial Naive Bayes" if analysis_type != "url" else "Lexical RF Classifier",
        "timestamp": datetime.utcnow()
    }
    await db["detections"].insert_one(detection_record)
    
    # 2. Handle Alarm Triggering for Detections (Suspicious / Malicious)
    if result in ["suspicious", "malicious"]:
        alert_id = str(uuid.uuid4())
        severity = "critical" if result == "malicious" else "high"
        if confidence > 0.85:
            severity = "critical"
            
        alert_record = {
            "_id": alert_id,
            "detection_id": detection_id,
            "severity": severity,
            "message": f"Social engineering attempt flagged: [{analysis_type.upper()}] with {confidence * 100:.1f}% confidence.",
            "resolved": False,
            "created_at": datetime.utcnow()
        }
        await db["alerts"].insert_one(alert_record)
        
        # 3. Stream Live WS telemetries
        ws_alert_payload = {
            "event_type": "THREAT_ALERT",
            "alert": {
                "id": alert_id,
                "detection_id": detection_id,
                "type": analysis_type,
                "severity": severity,
                "message": alert_record["message"],
                "content_preview": content[:120] + "..." if len(content) > 120 else content,
                "confidence_score": confidence,
                "threats": threats,
                "timestamp": alert_record["created_at"].isoformat()
            }
        }
        await alert_manager.broadcast_threat_alert(ws_alert_payload)
        logger.info(f"Broadcasted live WebSocket threat alarm: {alert_id}")
        
    # Log Audit Event
    audit_id = str(uuid.uuid4())
    audit_log = {
        "_id": audit_id,
        "user_id": user_id,
        "action": f"THREAT_SCAN_{analysis_type.upper()}",
        "ip_address": "127.0.0.1",
        "status": "success",
        "details": f"Conducted scan for {analysis_type}. Identified threat rating: {result} ({confidence:.2f} confidence).",
        "timestamp": datetime.utcnow()
    }
    await db["logs"].insert_one(audit_log)
    
    return detection_record

# ----------------------------------------------------
# Route Controllers
# ----------------------------------------------------

@router.post("/email", response_model=AnalysisResponse)
async def analyze_email_route(
    payload: EmailAnalysisRequest,
    current_user: Optional[dict] = Depends(get_current_user)
):
    """
    Scans a raw email payload for phishing traits.
    Applies custom NLP preprocessing + TF-IDF Multinomial Naive Bayes classifier.
    """
    user_id = current_user["_id"] if current_user else None
    
    result, confidence, threats, features = ml_service.analyze_email(payload.email_text)
    
    record = await process_and_log_threat(
        user_id=user_id,
        analysis_type="email",
        content=payload.email_text,
        result=result,
        confidence=confidence,
        threats=threats,
        features=features
    )
    
    return AnalysisResponse(
        id=record["_id"],
        type=record["type"],
        input_content=record["input_content"],
        result=record["result"],
        confidence_score=record["confidence_score"],
        threats_detected=record["threats_detected"],
        model_used=record["model_used"],
        timestamp=record["timestamp"],
        features_extracted=record["features_extracted"]
    )

@router.post("/url", response_model=AnalysisResponse)
async def analyze_url_route(
    payload: UrlAnalysisRequest,
    current_user: Optional[dict] = Depends(get_current_user)
):
    """
    Scans a URL domain structure for security vulnerabilities.
    Extracts lexical attributes and feeds to Random Forest URL model.
    """
    user_id = current_user["_id"] if current_user else None
    
    result, confidence, threats, features = ml_service.analyze_url(payload.url)
    
    record = await process_and_log_threat(
        user_id=user_id,
        analysis_type="url",
        content=payload.url,
        result=result,
        confidence=confidence,
        threats=threats,
        features=features
    )
    
    return AnalysisResponse(
        id=record["_id"],
        type=record["type"],
        input_content=record["input_content"],
        result=record["result"],
        confidence_score=record["confidence_score"],
        threats_detected=record["threats_detected"],
        model_used=record["model_used"],
        timestamp=record["timestamp"],
        features_extracted=record["features_extracted"]
    )

@router.post("/message", response_model=AnalysisResponse)
async def analyze_message_route(
    payload: MessageAnalysisRequest,
    current_user: Optional[dict] = Depends(get_current_user)
):
    """
    Scans mobile SMS/Chat messages for spam or spear phishing vectors.
    Preprocesses SMS text and applies Naive Bayes classifier.
    """
    user_id = current_user["_id"] if current_user else None
    
    result, confidence, threats, features = ml_service.analyze_message(payload.message_text)
    
    record = await process_and_log_threat(
        user_id=user_id,
        analysis_type="message",
        content=payload.message_text,
        result=result,
        confidence=confidence,
        threats=threats,
        features=features
    )
    
    return AnalysisResponse(
        id=record["_id"],
        type=record["type"],
        input_content=record["input_content"],
        result=record["result"],
        confidence_score=record["confidence_score"],
        threats_detected=record["threats_detected"],
        model_used=record["model_used"],
        timestamp=record["timestamp"],
        features_extracted=record["features_extracted"]
    )
