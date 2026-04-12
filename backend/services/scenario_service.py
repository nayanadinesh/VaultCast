"""Scenario comparison service — What-If engine with parameter tweaks."""

import pandas as pd
import numpy as np
from prophet import Prophet
from services.data_service import get_session
from utils.helpers import freq_to_prophet
import logging

logging.getLogger('prophet').setLevel(logging.WARNING)
logging.getLogger('cmdstanpy').setLevel(logging.WARNING)


def run_scenarios(session_id: str, column: str, periods: int, scenarios: list[dict]) -> dict:
    """
    Run what-if scenario analysis.
    
    Each scenario can adjust:
    - growth_adjustment: scale trend component by (1 + rate)
    - remove_outliers: re-fit without detected anomaly dates
    - seasonal_pattern: 'keep_current', 'flat', or 'amplified'
    """
    session = get_session(session_id)
    if session is None:
        raise ValueError("Session not found. Please upload data first.")
    
    df = session['df']
    date_col = session['date_col']
    frequency = session['frequency']
    freq_str = freq_to_prophet(frequency)
    
    if column not in session['value_cols']:
        raise ValueError(f"Column '{column}' not found.")
    
    # Prepare base data
    prophet_df = df[[date_col, column]].copy()
    prophet_df.columns = ['ds', 'y']
    prophet_df['ds'] = pd.to_datetime(prophet_df['ds'])
    prophet_df = prophet_df.dropna(subset=['y']).reset_index(drop=True)
    
    if len(prophet_df) < 10:
        raise ValueError("Need at least 10 data points for scenario analysis.")
    
    # ── Baseline Forecast ──
    baseline_model = Prophet(
        changepoint_prior_scale=0.05,
        seasonality_prior_scale=10,
        yearly_seasonality='auto',
        weekly_seasonality='auto' if frequency == 'daily' else False,
        daily_seasonality=False,
        interval_width=0.80,
    )
    baseline_model.fit(prophet_df)
    baseline_future = baseline_model.make_future_dataframe(periods=periods, freq=freq_str)
    baseline_pred = baseline_model.predict(baseline_future)
    
    # Extract baseline forecast portion
    baseline_forecast_rows = baseline_pred.tail(periods)
    baseline_forecast = _extract_forecast(baseline_forecast_rows)
    baseline_stats = _compute_stats("Baseline", baseline_forecast)
    
    # Historical data
    historical = [
        {"date": str(row['ds'].date()), "value": round(float(row['y']), 2)}
        for _, row in prophet_df.iterrows()
    ]
    
    # ── Run Each Scenario ──
    scenario_results = []
    
    for sc in scenarios:
        name = sc.get('name', 'Scenario')
        growth_adj = sc.get('growth_adjustment', 0.0)
        remove_outliers = sc.get('remove_outliers', False)
        seasonal_pattern = sc.get('seasonal_pattern', 'keep_current')
        
        # Start with base forecast, then modify components
        scenario_pred = baseline_pred.tail(periods).copy()
        
        # 1. Growth adjustment — scale trend component
        if growth_adj != 0:
            trend_range = scenario_pred['trend'].max() - scenario_pred['trend'].min()
            # Apply growth adjustment as a multiplier on the trend
            base_trend = scenario_pred['trend'].values
            adjusted_trend = base_trend * (1 + growth_adj)
            trend_delta = adjusted_trend - base_trend
            
            scenario_pred['yhat'] = scenario_pred['yhat'] + trend_delta
            scenario_pred['yhat_lower'] = scenario_pred['yhat_lower'] + trend_delta
            scenario_pred['yhat_upper'] = scenario_pred['yhat_upper'] + trend_delta
        
        # 2. Remove outliers — re-fit without anomalous points
        if remove_outliers:
            # Simple outlier removal: remove points > 2.5 std from mean
            y_mean = prophet_df['y'].mean()
            y_std = prophet_df['y'].std()
            clean_df = prophet_df[
                (prophet_df['y'] >= y_mean - 2.5 * y_std) &
                (prophet_df['y'] <= y_mean + 2.5 * y_std)
            ].copy()
            
            if len(clean_df) >= 10:
                clean_model = Prophet(
                    changepoint_prior_scale=0.05,
                    seasonality_prior_scale=10,
                    yearly_seasonality='auto',
                    weekly_seasonality='auto' if frequency == 'daily' else False,
                    daily_seasonality=False,
                    interval_width=0.80,
                )
                clean_model.fit(clean_df)
                clean_future = clean_model.make_future_dataframe(periods=periods, freq=freq_str)
                clean_pred = clean_model.predict(clean_future)
                scenario_pred = clean_pred.tail(periods).copy()
                
                # Reapply growth adjustment if needed
                if growth_adj != 0:
                    base_trend = scenario_pred['trend'].values
                    adjusted_trend = base_trend * (1 + growth_adj)
                    trend_delta = adjusted_trend - base_trend
                    scenario_pred['yhat'] = scenario_pred['yhat'] + trend_delta
                    scenario_pred['yhat_lower'] = scenario_pred['yhat_lower'] + trend_delta
                    scenario_pred['yhat_upper'] = scenario_pred['yhat_upper'] + trend_delta
        
        # 3. Seasonal pattern adjustment
        if seasonal_pattern == 'flat':
            # Remove all seasonal components
            seasonal_cols = [c for c in scenario_pred.columns if c in ['weekly', 'yearly', 'daily']]
            for col in seasonal_cols:
                scenario_pred['yhat'] = scenario_pred['yhat'] - scenario_pred[col]
                scenario_pred['yhat_lower'] = scenario_pred['yhat_lower'] - scenario_pred[col]
                scenario_pred['yhat_upper'] = scenario_pred['yhat_upper'] - scenario_pred[col]
        
        elif seasonal_pattern == 'amplified':
            seasonal_cols = [c for c in scenario_pred.columns if c in ['weekly', 'yearly', 'daily']]
            for col in seasonal_cols:
                extra = scenario_pred[col] * 0.5  # Amplify by 50%
                scenario_pred['yhat'] = scenario_pred['yhat'] + extra
                scenario_pred['yhat_lower'] = scenario_pred['yhat_lower'] + extra
                scenario_pred['yhat_upper'] = scenario_pred['yhat_upper'] + extra
        
        # Extract scenario forecast
        sc_forecast = _extract_forecast(scenario_pred)
        sc_stats = _compute_stats(name, sc_forecast, baseline_stats['total'])
        scenario_results.append(sc_stats)
    
    return {
        "status": "success",
        "baseline": baseline_stats,
        "scenarios": scenario_results,
        "historical": historical,
    }


def _extract_forecast(pred_df: pd.DataFrame) -> list[dict]:
    """Extract forecast points from a Prophet prediction DataFrame."""
    return [
        {
            "date": str(row['ds'].date()),
            "yhat": round(float(row['yhat']), 2),
            "yhat_lower": round(float(row['yhat_lower']), 2),
            "yhat_upper": round(float(row['yhat_upper']), 2),
        }
        for _, row in pred_df.iterrows()
    ]


def _compute_stats(name: str, forecast: list[dict], baseline_total: float = None) -> dict:
    """Compute summary statistics for a forecast scenario."""
    yhats = [f['yhat'] for f in forecast]
    total = sum(yhats)
    avg = np.mean(yhats)
    min_val = min(yhats)
    max_val = max(yhats)
    range_width = max_val - min_val
    
    delta = 0.0
    delta_pct = "0%"
    if baseline_total is not None and baseline_total != 0:
        delta = total - baseline_total
        delta_pct = f"{'+' if delta >= 0 else ''}{round((delta / baseline_total) * 100, 1)}%"
    
    return {
        "name": name,
        "forecast": forecast,
        "total": round(total, 2),
        "average": round(float(avg), 2),
        "min_val": round(min_val, 2),
        "max_val": round(max_val, 2),
        "range_width": round(range_width, 2),
        "delta_vs_baseline": round(delta, 2),
        "delta_pct": delta_pct,
    }
