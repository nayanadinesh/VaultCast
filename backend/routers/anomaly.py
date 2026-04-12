"""Anomaly detection router — flag unexpected data points."""

from fastapi import APIRouter, HTTPException
from models.schemas import AnomalyRequest
from services.anomaly_service import detect_anomalies

router = APIRouter(prefix="/api", tags=["anomaly"])


@router.post("/anomalies")
async def anomalies(request: AnomalyRequest):
    """Detect anomalies in historical data using residual analysis."""
    try:
        result = detect_anomalies(
            session_id=request.session_id,
            column=request.column,
            sensitivity=request.sensitivity,
        )
        return result
    except ValueError as e:
        raise HTTPException(status_code=422, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Anomaly detection error: {str(e)}")
