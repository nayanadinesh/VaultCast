"""Utility helpers for date parsing, frequency detection, and data cleaning."""

import pandas as pd
import numpy as np
from typing import Optional


def detect_date_column(df: pd.DataFrame) -> Optional[str]:
    """Auto-detect the date/time column in a DataFrame."""
    # First check column names for common date patterns
    date_keywords = ['date', 'time', 'timestamp', 'datetime', 'dt', 'day', 'month', 'year', 'period']
    
    for col in df.columns:
        if col.lower().strip() in date_keywords or any(kw in col.lower() for kw in date_keywords):
            try:
                pd.to_datetime(df[col])
                return col
            except (ValueError, TypeError):
                continue
    
    # Fallback: try parsing each column as dates
    for col in df.columns:
        if df[col].dtype == 'object' or 'datetime' in str(df[col].dtype):
            try:
                parsed = pd.to_datetime(df[col], format='mixed')
                # If more than 80% parsed successfully, it's a date column
                if parsed.notna().mean() > 0.8:
                    return col
            except (ValueError, TypeError):
                continue
    
    return None


def detect_value_columns(df: pd.DataFrame, date_col: str) -> list[str]:
    """Detect numeric value columns (excluding the date column)."""
    value_cols = []
    for col in df.columns:
        if col == date_col:
            continue
        if pd.api.types.is_numeric_dtype(df[col]):
            value_cols.append(col)
        else:
            # Try converting to numeric
            try:
                numeric = pd.to_numeric(df[col].str.replace(',', '').str.replace('$', '').str.replace('%', ''), errors='coerce')
                if numeric.notna().mean() > 0.7:
                    value_cols.append(col)
            except (AttributeError, TypeError):
                continue
    return value_cols


def detect_frequency(dates: pd.Series) -> str:
    """Detect the time frequency of a datetime series."""
    dates = pd.to_datetime(dates).sort_values().dropna()
    
    if len(dates) < 3:
        return "unknown"
    
    diffs = dates.diff().dropna()
    median_diff = diffs.median()
    
    days = median_diff.days
    
    if days <= 1:
        return "daily"
    elif 5 <= days <= 9:
        return "weekly"
    elif 13 <= days <= 16:
        return "biweekly"
    elif 27 <= days <= 32:
        return "monthly"
    elif 85 <= days <= 95:
        return "quarterly"
    elif 360 <= days <= 370:
        return "yearly"
    else:
        return "irregular"


def freq_to_prophet(freq: str) -> str:
    """Convert detected frequency string to Prophet-compatible frequency."""
    mapping = {
        "daily": "D",
        "weekly": "W",
        "biweekly": "2W",
        "monthly": "MS",
        "quarterly": "QS",
        "yearly": "YS",
    }
    return mapping.get(freq, "D")


def clean_dataframe(df: pd.DataFrame, date_col: str, value_cols: list[str]) -> pd.DataFrame:
    """Clean and prepare DataFrame for forecasting."""
    df = df.copy()
    
    # Parse dates
    df[date_col] = pd.to_datetime(df[date_col], format='mixed')
    
    # Sort by date
    df = df.sort_values(date_col).reset_index(drop=True)
    
    # Remove duplicate dates
    df = df.drop_duplicates(subset=[date_col], keep='last')
    
    # Clean numeric columns
    for col in value_cols:
        if not pd.api.types.is_numeric_dtype(df[col]):
            df[col] = pd.to_numeric(
                df[col].astype(str).str.replace(',', '').str.replace('$', '').str.replace('%', ''),
                errors='coerce'
            )
        # Fill missing values with forward fill then backward fill
        df[col] = df[col].ffill().bfill()
    
    return df


def compute_summary_stats(df: pd.DataFrame, value_cols: list[str]) -> dict:
    """Compute summary statistics for value columns."""
    stats = {}
    for col in value_cols:
        series = df[col].dropna()
        stats[col] = {
            "mean": round(float(series.mean()), 2),
            "min": round(float(series.min()), 2),
            "max": round(float(series.max()), 2),
            "std": round(float(series.std()), 2),
            "median": round(float(series.median()), 2),
        }
    return stats


def get_missing_values(df: pd.DataFrame, value_cols: list[str]) -> dict:
    """Count missing values per column."""
    return {col: int(df[col].isna().sum()) for col in value_cols}
