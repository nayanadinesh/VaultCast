"""Forecast router — Prophet main model + baseline comparison."""

from fastapi import APIRouter, HTTPException
from models.schemas import ForecastRequest
from services.forecast_service import run_forecast

router = APIRouter(prefix="/api", tags=["forecast"])


@router.post("/forecast")
async def forecast(request: ForecastRequest):
    """Generate forecast with confidence intervals and baseline comparison."""
    try:
        result = run_forecast(
            session_id=request.session_id,
            column=request.column,
            periods=request.periods,
            include_baseline=request.include_baseline,
        )
        return {
            "forecasts": result["forecasts"],
            "metrics": result["metrics"],
            # Backward compatibility fields
            "status": result["status"],
            "forecast": result["forecast"],
            "model_metrics": result["model_metrics"],
            "historical": result["historical"],
            "baseline": result["baseline"],
            "components": result["components"],
            "backtest": result["backtest"]
        }
    except ValueError as e:
        raise HTTPException(status_code=422, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Forecast error: {str(e)}")
