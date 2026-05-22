from fastapi import WebSocket
from typing import List, Dict, Any
import json
import logging

logger = logging.getLogger("AlertService")

class WebSocketAlertManager:
    """Manages real-time WebSocket channels for threat dashboard streaming."""
    def __init__(self):
        self.active_connections: List[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)
        logger.info(f"WebSocket connected. Total active listening clients: {len(self.active_connections)}")

    def disconnect(self, websocket: WebSocket):
        if websocket in self.active_connections:
            self.active_connections.remove(websocket)
            logger.info(f"WebSocket disconnected. Active listening clients remaining: {len(self.active_connections)}")

    async def send_personal_message(self, message: Dict[str, Any], websocket: WebSocket):
        await websocket.send_text(json.dumps(message))

    async def broadcast_threat_alert(self, alert_payload: Dict[str, Any]):
        """Broadcasts a high-priority threat alert to all active dashboard streams."""
        if not self.active_connections:
            return
            
        payload_str = json.dumps(alert_payload)
        disconnected_clients = []
        
        for connection in self.active_connections:
            try:
                await connection.send_text(payload_str)
            except Exception as e:
                logger.warning(f"Failed to stream websocket event to active client: {e}")
                disconnected_clients.append(connection)
                
        # Clean up stale connections
        for client in disconnected_clients:
            self.disconnect(client)

# Global Instance
alert_manager = WebSocketAlertManager()
