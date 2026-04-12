"""Scenario comparison router — What-If analysis engine."""

from fastapi import APIRouter, HTTPException
from models.schemas import ScenarioRequest
from services.scenario_service import run_scenarios

router = APIRouter(prefix="/api", tags=["scenario"])


@router.post("/scenario")
async def scenario(request: ScenarioRequest):
    """Run what-if scenario comparison against baseline forecast."""
    if len(request.scenarios) > 3:
        raise HTTPException(status_code=422, detail="Maximum of 3 scenarios allowed per request.")
    if len(request.scenarios) == 0:
        raise HTTPException(status_code=422, detail="At least 1 scenario is required.")

    try:
        result = run_scenarios(
            session_id=request.session_id,
            column=request.column,
            periods=request.periods,
            scenarios=[s.model_dump() for s in request.scenarios],
        )
        return result
    except ValueError as e:
        raise HTTPException(status_code=422, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Scenario error: {str(e)}")
