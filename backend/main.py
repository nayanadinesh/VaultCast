"""VaultCast — AI Predictive Forecasting API."""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

load_dotenv()

app = FastAPI(
    title="VaultCast API",
    description="AI-powered predictive forecasting with anomaly detection and scenario analysis",
    version="1.0.0",
)

# CORS — allow frontend dev server and Vercel deployments
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://localhost:3001",
        "http://127.0.0.1:3000",
        
    ],
    allow_origin_regex=r"https://.*\.vercel\.app",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

from routers import upload, forecast, anomaly, scenario, explain, export

app.include_router(upload.router)
app.include_router(forecast.router)
app.include_router(anomaly.router)
app.include_router(scenario.router)
app.include_router(explain.router)
app.include_router(export.router)


@app.get("/")
async def root():
    return {
        "app": "VaultCast API",
        "version": "1.0.0",
        "status": "running",
        "endpoints": [
            "POST /api/upload",
            "GET  /api/sample",
            "POST /api/forecast",
            "POST /api/anomalies",
            "POST /api/scenario",
            "POST /api/explain",
            "POST /api/export-pdf",
        ],
    }


@app.get("/health")
async def health():
    return {"status": "healthy"}
