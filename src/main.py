"""Cadly v2 — FastAPI application entry point."""

import logging

from fastapi import FastAPI, WebSocket, WebSocketDisconnect

from src.config import APP_HOST, APP_PORT, LOG_LEVEL
from src.api.routes import router
from src.api.middleware import setup_middleware
from src.api.websocket import manager

# Logging
logging.basicConfig(
    level=getattr(logging, LOG_LEVEL, logging.INFO),
    format="%(asctime)s [%(name)s] %(levelname)s: %(message)s",
    datefmt="%H:%M:%S",
)
logger = logging.getLogger(__name__)

# App
app = FastAPI(
    title="Cadly v2",
    version="2.0.0",
    description="AI-Powered DFM Analysis for Fusion 360",
    docs_url="/docs",
    redoc_url="/redoc",
)

# Middleware
setup_middleware(app)

# API routes
app.include_router(router)


# Root endpoint
@app.get("/")
async def root():
    """API root endpoint."""
    return {
        "name": "Cadly v2 API",
        "version": "2.0.0",
        "description": "AI-Powered DFM Analysis for Fusion 360",
        "docs": "/docs",
        "frontend": "http://localhost:8080 (Next.js app in /frontend)",
    }


# WebSocket endpoint
@app.websocket("/ws")
async def websocket_endpoint(ws: WebSocket):
    """WebSocket for real-time status updates."""
    await manager.connect(ws)
    try:
        while True:
            # Keep connection alive, handle incoming messages if needed
            data = await ws.receive_text()
            # Client can send ping/pong
            if data == "ping":
                await ws.send_text("pong")
    except WebSocketDisconnect:
        manager.disconnect(ws)


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host=APP_HOST, port=APP_PORT)
