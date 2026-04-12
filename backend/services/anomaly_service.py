"""Anomaly detection service — residual-based Z-score + IQR methods."""

import pandas as pd
import numpy as np
from prophet import Prophet
from services.data_service import get_session
from utils.helpers import freq_to_prophet
import logging

logging.getLogger('prophet').setLevel(logging.WARNING)
logging.getLogger('cmdstanpy').setLevel(logging.WARNING)


def detect_anomalies(session_id: str, column: str, sensitivity: float = 2.5) -> dict:
    """
    Detect anomalies by fitting Prophet and analyzing residuals.
    
    Args:
        session_id: Active data session
        column: Target column to analyze
        sensitivity: Z-score threshold for flagging (default 2.5)
    
    Returns:
        Dict with anomalies list, summary, and chart data
    """
    session = get_session(session_id)
    if session is None:
        raise ValueError("Session not found. Please upload data first.")
    
    df = session['df']
    date_col = session['date_col']
    frequency = session['frequency']
    
    if column not in session['value_cols']:
        raise ValueError(f"Column '{column}' not found.")
    
    # Prepare Prophet data
    prophet_df = df[[date_col, column]].copy()
    prophet_df.columns = ['ds', 'y']
    prophet_df['ds'] = pd.to_datetime(prophet_df['ds'])
    prophet_df = prophet_df.dropna(subset=['y']).reset_index(drop=True)
    
    if len(prophet_df) < 15:
        raise ValueError("Need at least 15 data points for anomaly detection.")
    
    # Use cached model if available
    if (session.get('prophet_model') and session.get('last_forecast_column') == column):
        model = session['prophet_model']
    else:
        freq_str = freq_to_prophet(frequency)
        model = Prophet(
            changepoint_prior_scale=0.05,
            seasonality_prior_scale=10,
            yearly_seasonality='auto',
            weekly_seasonality='auto' if frequency == 'daily' else False,
            daily_seasonality=False,
            interval_width=0.80,
        )
        model.fit(prophet_df)
        session['prophet_model'] = model
        session['prophet_df'] = prophet_df
        session['last_forecast_column'] = column
    
    # Generate fitted values
    fitted = model.predict(prophet_df[['ds']])
    
    # Calculate residuals
    actuals = prophet_df['y'].values
    predicted = fitted['yhat'].values
    residuals = actuals - predicted
    
    # Z-score method
    mean_r = np.mean(residuals)
    std_r = np.std(residuals)
    z_scores = (residuals - mean_r) / (std_r + 1e-10)
    
    # IQR method
    q1 = np.percentile(residuals, 25)
    q3 = np.percentile(residuals, 75)
    iqr = q3 - q1
    iqr_lower = q1 - 1.5 * iqr
    iqr_upper = q3 + 1.5 * iqr
    
    anomalies = []
    
    for i in range(len(prophet_df)):
        abs_z = abs(z_scores[i])
        is_iqr_anomaly = residuals[i] < iqr_lower or residuals[i] > iqr_upper
        
        if abs_z > sensitivity or is_iqr_anomaly:
            date = prophet_df.iloc[i]['ds']
            actual = float(actuals[i])
            expected = float(predicted[i])
            deviation_pct = round(((actual - expected) / (expected + 1e-10)) * 100, 1)
            direction = "spike" if actual > expected else "dip"
            
            # Severity classification
            if abs_z > 3.5:
                severity = "high"
            elif abs_z > 2.5:
                severity = "medium"
            else:
                severity = "low"
            
            # Context gathering
            start_idx = max(0, i - 7)
            prev_values = [round(float(v), 2) for v in actuals[start_idx:i]]
            prev_avg = round(float(np.mean(prev_values)) if prev_values else actual, 2)
            
            anomalies.append({
                "date": str(date.date()),
                "actual": round(actual, 2),
                "expected": round(expected, 2),
                "deviation": f"{'+' if deviation_pct > 0 else ''}{deviation_pct}%",
                "deviation_pct": deviation_pct,
                "severity": severity,
                "z_score": round(float(abs_z), 2),
                "context": {
                    "prev_7_days_avg": prev_avg,
                    "prev_7_days_values": prev_values,
                    "day_of_week": date.strftime('%A'),
                    "is_month_end": date.day >= 28,
                    "is_month_start": date.day <= 3,
                    "direction": direction,
                },
            })
    
    # Sort by severity, then z_score
    severity_order = {"high": 0, "medium": 1, "low": 2}
    anomalies.sort(key=lambda a: (severity_order.get(a['severity'], 3), -a['z_score']))
    
    # Summary
    high = sum(1 for a in anomalies if a['severity'] == 'high')
    medium = sum(1 for a in anomalies if a['severity'] == 'medium')
    low = sum(1 for a in anomalies if a['severity'] == 'low')
    
    # Chart data (historical with fitted + anomaly markers)
    anomaly_dates = set(a['date'] for a in anomalies)
    chart_data = [
        {
            "date": str(prophet_df.iloc[i]['ds'].date()),
            "actual": round(float(actuals[i]), 2),
            "expected": round(float(predicted[i]), 2),
            "upper_band": round(float(fitted.iloc[i]['yhat_upper']), 2),
            "lower_band": round(float(fitted.iloc[i]['yhat_lower']), 2),
            "is_anomaly": str(prophet_df.iloc[i]['ds'].date()) in anomaly_dates,
        }
        for i in range(len(prophet_df))
    ]
    
    return {
        "status": "success",
        "anomalies": anomalies,
        "summary": {
            "total_anomalies": len(anomalies),
            "high_severity": high,
            "medium_severity": medium,
            "low_severity": low,
        },
        "chart_data": chart_data,
    }
