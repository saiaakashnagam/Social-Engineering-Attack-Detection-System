import time
import psutil
from fastapi import FastAPI, Request, Response, WebSocket, WebSocketDisconnect, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from typing import Dict, Tuple
from collections import defaultdict
import logging

# Local imports
from app.config import settings
from app.database.connection import db_manager
from app.services.alert_service import alert_manager
from app.routes import auth, analyze, analytics, admin

# Setup Logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s"
)
logger = logging.getLogger("API-Gateway")

app = FastAPI(
    title="AI-Powered Social Engineering Attack Detection API Gateway",
    description="Enterprise API suite for Phishing Email, Malicious URL, and SMS Threat Detection.",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc"
)

# ----------------------------------------------------
# 1. CORE GATEWAY SECURITY: CORS & RATE LIMITING
# ----------------------------------------------------

# Configure CORS Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # Allow development environments
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Custom sliding-window Rate Limiting data structure
# Structure: { ip_address: [timestamp1, timestamp2, ...] }
rate_limit_records: Dict[str, list] = defaultdict(list)

@app.middleware("http")
async def security_gateway_middleware(request: Request, call_next):
    """
    Gateway Middleware implementing:
    1. IP Sliding Window Rate Limiting (XSS/DDoS Shield).
    2. API Performance latency tracing.
    3. Secure Response Headers (X-Frame-Options, X-XSS-Protection, Content-Security-Policy).
    """
    client_ip = request.client.host if request.client else "unknown"
    
    # Bypass local documentation rendering
    if request.url.path in ["/docs", "/redoc", "/openapi.json", "/metrics"]:
        return await call_next(request)
        
    # Sliding Window Rate Limiting Logic
    current_time = time.time()
    window_start = current_time - settings.DEFAULT_RATE_LIMIT_WINDOW_SECS
    
    # Filter out requests older than the sliding window
    rate_limit_records[client_ip] = [
        t for t in rate_limit_records[client_ip] if t > window_start
    ]
    
    if len(rate_limit_records[client_ip]) >= settings.DEFAULT_RATE_LIMIT_BURST:
        logger.warning(f"Rate limit breached for IP: {client_ip}. Requests: {len(rate_limit_records[client_ip])}")
        return Response(
            content='{"detail": "Too many requests. Secure Gateway Rate Limit exceeded."}',
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            media_type="application/json"
        )
        
    rate_limit_records[client_ip].append(current_time)
    
    # Latency tracking
    start_time = time.time()
    response: Response = await call_next(request)
    duration = time.time() - start_time
    
    # Inject enterprise security headers
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-XSS-Protection"] = "1; mode=block"
    response.headers["Content-Security-Policy"] = "default-src 'self'; frame-ancestors 'none';"
    response.headers["Server-Latency-Secs"] = f"{duration:.4f}"
    
    return response

# ----------------------------------------------------
# 2. STARTUP & SHUTDOWN LIFECYCLES
# ----------------------------------------------------

@app.on_event("startup")
async def startup_event():
    """Initializes async MongoDB connections and imports static models."""
    logger.info("Initializing SecOps Gateway processes...")
    await db_manager.connect()

# ----------------------------------------------------
# 3. REAL-TIME WEBSOCKET ALERT ENDPOINT
# ----------------------------------------------------

@app.websocket("/api/ws/alerts")
async def websocket_threat_stream(websocket: WebSocket):
    """
    Secure WebSocket connection endpoint.
    Streams high-priority phishing and social engineering alert cards in real-time.
    """
    await alert_manager.connect(websocket)
    try:
        while True:
            # Maintain active heartbeat; discard incoming client packets to prevent resource exhaustion
            data = await websocket.receive_text()
            # Echo heartbeats
            await websocket.send_text('{"event_type": "HEARTBEAT"}')
    except WebSocketDisconnect:
        alert_manager.disconnect(websocket)
    except Exception as e:
        logger.error(f"WebSocket execution exception: {e}")
        alert_manager.disconnect(websocket)

# ----------------------------------------------------
# 4. MONITORING: PROMETHEUS METRICS ENDPOINT
# ----------------------------------------------------

@app.get("/metrics", tags=["Operations & Monitoring"])
async def prometheus_metrics():
    """
    Exposes raw system health telemetry and performance indices.
    Formated for direct ingestion by Prometheus scrapers.
    """
    # CPU & Memory usages
    cpu_percent = psutil.cpu_percent()
    mem_info = psutil.virtual_memory()
    
    # Custom API Statistics
    db = db_manager.get_db()
    total_scans = await db["detections"].count_documents({})
    total_attacks = await db["detections"].count_documents({"result": {"$in": ["malicious", "suspicious"]}})
    
    metrics = [
        f"# HELP system_cpu_usage_percent CPU utilization percentage.",
        f"# TYPE system_cpu_usage_percent gauge",
        f"system_cpu_usage_percent {cpu_percent}",
        f"# HELP system_memory_usage_bytes Virtual memory utilization.",
        f"# TYPE system_memory_usage_bytes gauge",
        f"system_memory_usage_bytes {mem_info.used}",
        f"# HELP system_memory_total_bytes Total system virtual memory.",
        f"# TYPE system_memory_total_bytes gauge",
        f"system_memory_total_bytes {mem_info.total}",
        f"# HELP secops_overall_scans_conducted Cumulative total threat scans.",
        f"# TYPE secops_overall_scans_conducted counter",
        f"secops_overall_scans_conducted_total {total_scans}",
        f"# HELP secops_threat_attacks_blocked Cumulative total attacks blocked.",
        f"# TYPE secops_threat_attacks_blocked counter",
        f"secops_threat_attacks_blocked_total {total_attacks}"
    ]
    
    return Response(
        content="\n".join(metrics) + "\n",
        media_type="text/plain"
    )

# ----------------------------------------------------
# 5. REGISTER API ROUTERS
# ----------------------------------------------------

app.include_router(auth.router, prefix="/api")
app.include_router(analyze.router, prefix="/api")
app.include_router(analytics.router, prefix="/api")
app.include_router(admin.router, prefix="/api")

@app.get("/", tags=["Operations & Monitoring"])
async def root():
    return {
        "status": "online",
        "system": "AI-Powered Social Engineering Attack Detection System Gateway",
        "api_docs": "/docs",
        "timestamp": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())
    }
