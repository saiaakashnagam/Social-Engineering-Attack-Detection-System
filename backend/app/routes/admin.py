from fastapi import APIRouter, Depends, HTTPException, status
from typing import List, Dict, Any
from datetime import datetime
import uuid

# Local imports
from app.database.connection import db_manager
from app.auth.dependencies import require_admin

router = APIRouter(prefix="/admin", tags=["System Administration"], dependencies=[Depends(require_admin)])

@router.get("/detections")
async def list_all_detections(limit: int = 50):
    """Lists all historical threat scans completed across the enterprise network."""
    db = db_manager.get_db()
    detections = await db["detections"].find().sort("timestamp", -1).limit(limit).to_list()
    return detections

@router.get("/users")
async def list_registered_users():
    """Lists all registered cybersecurity operators and their access roles."""
    db = db_manager.get_db()
    users = await db["users"].find().to_list()
    # Sanitize password hashes from response
    for u in users:
        u.pop("password_hash", None)
    return users

@router.get("/alerts")
async def list_active_alerts():
    """Exposes all high-priority active system threat alerts."""
    db = db_manager.get_db()
    alerts = await db["alerts"].find().sort("created_at", -1).to_list()
    return alerts

@router.post("/alerts/{alert_id}/resolve")
async def resolve_system_alert(alert_id: str, current_user: dict = Depends(require_admin)):
    """Resolves/Dismisses an active security threat alarm."""
    db = db_manager.get_db()
    
    result = await db["alerts"].update_one(
        {"_id": alert_id},
        {"$set": {"resolved": True}}
    )
    
    if result.modified_count == 0:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Alert not found or already marked as resolved."
        )
        
    # Write audit log
    audit_id = str(uuid.uuid4())
    audit_log = {
        "_id": audit_id,
        "user_id": current_user["_id"],
        "action": "RESOLVE_ALERT",
        "ip_address": "127.0.0.1",
        "status": "success",
        "details": f"Operator dismissed security alert ID: {alert_id}.",
        "timestamp": datetime.utcnow()
    }
    await db["logs"].insert_one(audit_log)
    
    return {"message": f"Successfully resolved threat alert: {alert_id}"}

@router.get("/audit-logs")
async def list_audit_logs(limit: int = 100):
    """Exposes complete user action trail and security operations logs."""
    db = db_manager.get_db()
    logs = await db["logs"].find().sort("timestamp", -1).limit(limit).to_list()
    return logs
