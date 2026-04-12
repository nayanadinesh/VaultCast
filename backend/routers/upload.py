"""Upload router — CSV file ingestion and validation."""

from fastapi import APIRouter, UploadFile, File, HTTPException

from services.data_service import process_upload, get_sample_data

router = APIRouter(prefix="/api", tags=["upload"])


@router.post("/upload")
async def upload_csv(file: UploadFile = File(...)):
    """Upload and validate a CSV file for forecasting."""
    if not file.filename.endswith('.csv'):
        raise HTTPException(status_code=400, detail="Only CSV files are accepted.")
    
    content = await file.read()
    
    if len(content) == 0:
        raise HTTPException(status_code=400, detail="The uploaded file is empty.")
    
    if len(content) > 10 * 1024 * 1024:  # 10MB limit
        raise HTTPException(status_code=400, detail="File too large. Maximum size is 10MB.")
    
    try:
        result = process_upload(content, file.filename)
        return result
    except ValueError as e:
        raise HTTPException(status_code=422, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Internal error: {str(e)}")


@router.get("/sample")
async def load_sample():
    """Load the bundled sample dataset."""
    try:
        result = get_sample_data()
        return result
    except FileNotFoundError:
        raise HTTPException(status_code=404, detail="Sample dataset not found.")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error loading sample data: {str(e)}")
