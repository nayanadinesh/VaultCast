"""Explain router — Gemini AI natural language explanations."""

from fastapi import APIRouter, HTTPException
from models.schemas import ExplainRequest
from services.gemini_service import explain_forecast, explain_anomalies, explain_scenarios

router = APIRouter(prefix="/api", tags=["explain"])


@router.post("/explain")
async def explain(request: ExplainRequest):
    """Generate AI-powered explanation for forecast, anomaly, or scenario data."""
    try:
        if request.type == "forecast":
            result = explain_forecast(request.context)
        elif request.type == "anomaly":
            result = explain_anomalies(request.context)
        elif request.type == "scenario":
            result = explain_scenarios(request.context)
        else:
            raise ValueError(f"Unknown explanation type: {request.type}")
        
        return result
    except Exception as e:
        # Always return a response, even on error — AI is supplementary
        return {
            "status": "error",
            "explanation": "AI summary temporarily unavailable. Review the charts above for insights.",
            "cached": False,
        }
