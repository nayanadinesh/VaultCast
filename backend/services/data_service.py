"""Data ingestion, validation, and EDA service."""

import pandas as pd
import uuid
import io
from typing import Optional
from utils.helpers import (
    detect_date_column,
    detect_value_columns,
    detect_frequency,
    clean_dataframe,
    compute_summary_stats,
    get_missing_values,
)

# In-memory session store (for hackathon; use Redis/DB in production)
_sessions: dict[str, dict] = {}


def get_session(session_id: str) -> Optional[dict]:
    """Retrieve session data by ID."""
    return _sessions.get(session_id)


def process_upload(file_content: bytes, filename: str) -> dict:
    """
    Process an uploaded CSV file:
    1. Parse CSV
    2. Auto-detect date + value columns
    3. Detect frequency
    4. Clean data
    5. Store in session
    6. Return structured metadata
    """
    # Parse CSV
    try:
        df = pd.read_csv(io.BytesIO(file_content))
    except Exception as e:
        raise ValueError(f"Failed to parse CSV: {str(e)}")
    
    if df.empty:
        raise ValueError("The uploaded CSV file is empty.")
    
    if len(df.columns) < 2:
        raise ValueError("CSV must have at least 2 columns (a date column and a value column).")
    
    # Detect date column
    date_col = detect_date_column(df)
    if date_col is None:
        raise ValueError(
            "Could not auto-detect a date column. "
            "Please ensure one column contains dates (e.g., '2025-01-01') "
            "and is named something like 'date', 'time', or 'timestamp'."
        )
    
    # Detect value columns
    value_cols = detect_value_columns(df, date_col)
    if not value_cols:
        raise ValueError(
            "Could not find any numeric value columns. "
            "Please ensure at least one column contains numeric data."
        )
    
    # Get missing values before cleaning
    missing = get_missing_values(df, value_cols)
    
    # Clean data
    df_clean = clean_dataframe(df, date_col, value_cols)
    
    # Detect frequency
    frequency = detect_frequency(df_clean[date_col])
    
    # Summary stats
    stats = compute_summary_stats(df_clean, value_cols)
    
    # Date range
    date_range = {
        "start": str(df_clean[date_col].min().date()),
        "end": str(df_clean[date_col].max().date()),
    }
    
    # Create session
    session_id = str(uuid.uuid4())[:8]
    _sessions[session_id] = {
        "df": df_clean,
        "date_col": date_col,
        "value_cols": value_cols,
        "frequency": frequency,
        "filename": filename,
    }
    
    # Data preview (first 10 rows)
    preview_df = df_clean.head(10).copy()
    preview_df[date_col] = preview_df[date_col].astype(str)
    preview = preview_df.to_dict(orient='records')
    
    return {
        "status": "success",
        "columns": list(df_clean.columns),
        "date_column": date_col,
        "value_columns": value_cols,
        "frequency": frequency,
        "date_range": date_range,
        "row_count": len(df_clean),
        "missing_values": missing,
        "summary_stats": stats,
        "data_preview": preview,
        "session_id": session_id,
    }


def get_sample_data() -> dict:
    """Load and process the bundled sample dataset."""
    import os
    sample_path = os.path.join(os.path.dirname(__file__), '..', 'data', 'sample_sales.csv')
    
    if not os.path.exists(sample_path):
        raise FileNotFoundError("Sample dataset not found.")
    
    with open(sample_path, 'rb') as f:
        content = f.read()
    
    return process_upload(content, "sample_sales.csv")
