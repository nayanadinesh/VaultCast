from fastapi import APIRouter
from fastapi.responses import Response
from pydantic import BaseModel
from typing import Optional, Union
from services.pdf_service import generate_pdf

class AISummary(BaseModel):
    forecast: Optional[Union[str, dict]] = None
    anomaly: Optional[Union[str, dict]] = None
    scenario: Optional[Union[str, dict]] = None

class ExportRequest(BaseModel):
    dataset_name: Optional[str] = "VaultCast Dataset"
    forecast_image: Optional[str] = None
    anomaly_image: Optional[str] = None
    scenario_image: Optional[str] = None
    ai_summary: Optional[AISummary] = None
    forecast_data: Optional[dict] = None
    anomaly_data: Optional[dict] = None
    scenario_data: Optional[dict] = None

router = APIRouter(prefix="/api", tags=["export"])

@router.post("/export-pdf")
async def export_pdf(req: ExportRequest):
    pdf_bytes = generate_pdf(req)
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={
            "Content-Disposition": "attachment; filename=VaultCast_Report.pdf"
        }
    )
