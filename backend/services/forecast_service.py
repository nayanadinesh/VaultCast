"""Forecasting service — Prophet main model + Naive/SMA baselines."""

import pandas as pd
import numpy as np
from prophet import Prophet
from typing import Optional
from services.data_service import get_session
from utils.helpers import freq_to_prophet
from statsmodels.tsa.statespace.sarimax import SARIMAX
from xgboost import XGBRegressor
from utils.metrics import calculate_mae, calculate_rmse, calculate_mape
import logging

logging.getLogger('prophet').setLevel(logging.WARNING)
logging.getLogger('cmdstanpy').setLevel(logging.WARNING)

def run_sarima_forecast(dataframe: pd.DataFrame, forecast_dates: list[str]) -> dict:
    periods = len(forecast_dates)
    df = dataframe.copy()
    # Handle empty/small df
    if len(df) < 5:
        return {"model": "sarima", "forecast": [{"date": d, "yhat": 0.0} for d in forecast_dates], "lower": [0.0]*periods, "upper": [0.0]*periods}
        
    model = SARIMAX(df['y'].values, order=(1,1,1), seasonal_order=(1,1,1,7))
    fitted = model.fit(disp=False)
    forecast_values = fitted.get_forecast(steps=periods)
    pred_mean = forecast_values.predicted_mean
    pred_ci = forecast_values.conf_int(alpha=0.2)
    
    forecast = []
    lower = []
    upper = []
    for i in range(periods):
        m = float(pred_mean[i])
        l = float(pred_ci[i][0])
        u = float(pred_ci[i][1])
        forecast.append({"date": forecast_dates[i], "yhat": round(m, 2)})
        lower.append(round(l, 2))
        upper.append(round(u, 2))
        
    return {
        "model": "sarima",
        "forecast": forecast,
        "lower": lower,
        "upper": upper
    }

def run_xgboost_forecast(dataframe: pd.DataFrame, forecast_dates: list[str]) -> dict:
    periods = len(forecast_dates)
    df = dataframe.copy()
    df['lag_1'] = df['y'].shift(1)
    df['lag_2'] = df['y'].shift(2)
    df['lag_7'] = df['y'].shift(7)
    df['rolling_mean_3'] = df['y'].shift(1).rolling(window=3).mean()
    df = df.dropna()
    
    if len(df) < 5:
        return {"model": "xgboost", "forecast": [{"date": d, "yhat": 0.0} for d in forecast_dates]}
    
    X = df[['lag_1', 'lag_2', 'lag_7', 'rolling_mean_3']]
    y = df['y']
    
    model = XGBRegressor(n_estimators=100, random_state=42)
    model.fit(X, y)
    
    last_values = dataframe['y'].values.tolist()
    
    predictions = []
    for _ in range(periods):
        lag_1 = last_values[-1]
        lag_2 = last_values[-2] if len(last_values) > 1 else lag_1
        lag_7 = last_values[-7] if len(last_values) > 6 else lag_1
        rolling_mean_3 = np.mean(last_values[-3:]) if len(last_values) >= 3 else lag_1
        
        # XGBRegressor requires feature names to match or dataframe input
        pred_df = pd.DataFrame([[lag_1, lag_2, lag_7, rolling_mean_3]], columns=['lag_1', 'lag_2', 'lag_7', 'rolling_mean_3'])
        pred = model.predict(pred_df)[0]
        predictions.append(float(pred))
        last_values.append(float(pred))

    forecast = []
    for i in range(periods):
        forecast.append({"date": forecast_dates[i], "yhat": round(predictions[i], 2)})
        
    return {
        "model": "xgboost",
        "forecast": forecast
    }

def combine_forecasts(prophet_fcst: list[dict], sarima_fcst: dict, xgboost_fcst: dict) -> dict:
    final = []
    for p, s, x in zip(prophet_fcst, sarima_fcst['forecast'], xgboost_fcst['forecast']):
        val = 0.5 * p.get('yhat', 0) + 0.3 * s.get('yhat', 0) + 0.2 * x.get('yhat', 0)
        final.append({"date": p['date'], "yhat": round(val, 2)})
        
    return {
        "model": "ensemble",
        "forecast": final
    }

def _prepare_prophet_df(df: pd.DataFrame, date_col: str, value_col: str) -> pd.DataFrame:
    """Prepare DataFrame in Prophet format (ds, y)."""
    prophet_df = df[[date_col, value_col]].copy()
    prophet_df.columns = ['ds', 'y']
    prophet_df['ds'] = pd.to_datetime(prophet_df['ds'])
    prophet_df = prophet_df.dropna(subset=['y'])
    return prophet_df


def _naive_forecast(last_value: float, periods: int, dates: pd.DatetimeIndex) -> list[dict]:
    """Naive forecast: repeat last known value."""
    return [{"date": str(d.date()), "naive": round(last_value, 2), "sma": 0.0} for d in dates]


def _sma_forecast(historical_values: pd.Series, periods: int, dates: pd.DatetimeIndex, window: int = 7) -> list[float]:
    """Simple Moving Average forecast."""
    sma_val = float(historical_values.tail(window).mean())
    return [round(sma_val, 2)] * periods


def run_forecast(session_id: str, column: str, periods: int = 28, include_baseline: bool = True) -> dict:
    """
    Run Prophet forecast + baseline models.
    Returns forecast, historical, baseline, components, and metrics.
    """
    session = get_session(session_id)
    if session is None:
        raise ValueError("Session not found. Please upload data first.")
    
    df = session['df']
    date_col = session['date_col']
    frequency = session['frequency']
    
    if column not in session['value_cols']:
        raise ValueError(f"Column '{column}' not found. Available: {session['value_cols']}")
    
    # Prepare data
    prophet_df = _prepare_prophet_df(df, date_col, column)
    
    if len(prophet_df) < 10:
        raise ValueError("Need at least 10 data points for forecasting.")
    
    # ── Hold-out validation (last 10%) ──
    split_idx = int(len(prophet_df) * 0.9)
    train_df = prophet_df.iloc[:split_idx]
    test_df = prophet_df.iloc[split_idx:]
    
    # ── Fit Prophet on training data ──
    freq_str = freq_to_prophet(frequency)
    
    model = Prophet(
        changepoint_prior_scale=0.05,
        seasonality_prior_scale=10,
        yearly_seasonality='auto',
        weekly_seasonality='auto' if frequency == 'daily' else False,
        daily_seasonality=False,
        interval_width=0.80,
    )
    model.fit(train_df)
    
    # ── Backtest on test set ──
    backtest_future = model.make_future_dataframe(periods=len(test_df), freq=freq_str)
    backtest_pred = model.predict(backtest_future)
    
    # Compute metrics on test set
    test_preds = backtest_pred.tail(len(test_df))
    actuals = test_df['y'].values
    prophet_predicted = test_preds['yhat'].values[:len(actuals)]
    
    test_dates = [str(test_df.iloc[i]['ds'].date()) for i in range(len(test_df))]
    
    # Run test forecasts for metrics
    sarima_test = run_sarima_forecast(train_df, test_dates)
    xgboost_test = run_xgboost_forecast(train_df, test_dates)
    prophet_test_fcst = [{"date": d, "yhat": float(y)} for d, y in zip(test_dates, prophet_predicted)]
    ensemble_test = combine_forecasts(prophet_test_fcst, sarima_test, xgboost_test)
    
    def get_eval(y_true, y_pred):
        return {
            "mae": round(calculate_mae(y_true, y_pred), 2),
            "rmse": round(calculate_rmse(y_true, y_pred), 2),
            "mape": round(calculate_mape(y_true, y_pred), 1)
        }
        
    metrics = {
        "prophet": get_eval(actuals, prophet_predicted),
        "sarima": get_eval(actuals, [f['yhat'] for f in sarima_test['forecast']]),
        "xgboost": get_eval(actuals, [f['yhat'] for f in xgboost_test['forecast']]),
        "ensemble": get_eval(actuals, [f['yhat'] for f in ensemble_test['forecast']])
    }

    
    # ── Refit Prophet on ALL data for final forecast ──
    model_full = Prophet(
        changepoint_prior_scale=0.05,
        seasonality_prior_scale=10,
        yearly_seasonality='auto',
        weekly_seasonality='auto' if frequency == 'daily' else False,
        daily_seasonality=False,
        interval_width=0.80,
    )
    model_full.fit(prophet_df)
    
    future = model_full.make_future_dataframe(periods=periods, freq=freq_str)
    prediction = model_full.predict(future)
    
    # ── Extract forecast (future only) ──
    forecast_rows = prediction.tail(periods)
    forecast = [
        {
            "date": str(row['ds'].date()),
            "yhat": round(float(row['yhat']), 2),
            "yhat_lower": round(float(row['yhat_lower']), 2),
            "yhat_upper": round(float(row['yhat_upper']), 2),
        }
        for _, row in forecast_rows.iterrows()
    ]
    
    # ── Historical data ──
    historical = [
        {"date": str(row['ds'].date()), "value": round(float(row['y']), 2)}
        for _, row in prophet_df.iterrows()
    ]
    
    # ── Backtest data ──
    backtest = [
        {
            "date": str(test_df.iloc[i]['ds'].date()),
            "actual": round(float(actuals[i]), 2),
            "predicted": round(float(prophet_predicted[i]), 2),
        }
        for i in range(len(actuals))
    ]
    
    # ── Baseline forecast ──
    baseline = []
    naive_val = float(train_df['y'].iloc[-1])
    if include_baseline:
        forecast_dates_dt = pd.to_datetime([f['date'] for f in forecast])
        sma_values = _sma_forecast(prophet_df['y'], periods, forecast_dates_dt)
        baseline = [
            {
                "date": str(forecast_dates_dt[i].date()),
                "naive": round(naive_val, 2),
                "sma": sma_values[i],
            }
            for i in range(periods)
        ]
        
    # ── Generate SARIMA and XGBoost forecasts ──
    forecast_dates_str = [f['date'] for f in forecast]
    sarima_result = run_sarima_forecast(prophet_df, forecast_dates_str)
    xgboost_result = run_xgboost_forecast(prophet_df, forecast_dates_str)
    ensemble_result = combine_forecasts(forecast, sarima_result, xgboost_result)
    
    # ── Components (trend + seasonality) ──
    fitted = model_full.predict(model_full.make_future_dataframe(periods=0, freq=freq_str))
    components = {
        "trend": [
            {"date": str(row['ds'].date()), "value": round(float(row['trend']), 2)}
            for _, row in fitted.iterrows()
        ],
    }
    if 'weekly' in fitted.columns:
        components['weekly_seasonality'] = [
            {"date": str(row['ds'].date()), "value": round(float(row['weekly']), 2)}
            for _, row in fitted.iterrows()
        ]
    if 'yearly' in fitted.columns:
        components['yearly_seasonality'] = [
            {"date": str(row['ds'].date()), "value": round(float(row['yearly']), 2)}
            for _, row in fitted.iterrows()
        ]
    
    # Store fitted model in session for anomaly/scenario use
    session['prophet_model'] = model_full
    session['prophet_df'] = prophet_df
    session['last_forecast_column'] = column
    
    # Baseline metrics backward compatibility
    naive_val = float(train_df['y'].iloc[-1])
    baseline_mae = float(np.mean(np.abs(actuals - naive_val)))
    improvement = round((1 - metrics['prophet']['mae'] / (baseline_mae + 1e-10)) * 100, 1)

    return {
        "status": "success",
        "forecast": forecast,  # backward compatibility
        "model_metrics": {     # backward compatibility
            "mae": metrics['prophet']['mae'],
            "mape": metrics['prophet']['mape'],
            "rmse": metrics['prophet']['rmse'],
            "baseline_mae": round(baseline_mae, 2),
            "improvement_vs_baseline": f"{improvement}%",
        },
        "forecasts": {
            "prophet": forecast,
            "sarima": sarima_result,
            "xgboost": xgboost_result,
            "ensemble": ensemble_result
        },
        "metrics": metrics,
        "historical": historical,
        "baseline": baseline,
        "components": components,
        "backtest": backtest,
    }
