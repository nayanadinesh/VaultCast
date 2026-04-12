"""Pydantic models for request/response schemas across all endpoints."""

from pydantic import BaseModel, Field
from typing import Optional
from enum import Enum


# ─── Upload Schemas ───────────────────────────────────────────────

class ColumnStats(BaseModel):
    mean: float
    min: float
    max: float
    std: float
    median: float


class DateRange(BaseModel):
    start: str
    end: str


class UploadResponse(BaseModel):
    status: str
    columns: list[str]
    date_column: str
    value_columns: list[str]
    frequency: str
    date_range: DateRange
    row_count: int
    missing_values: dict[str, int]
    summary_stats: dict[str, ColumnStats]
    data_preview: list[dict]
    session_id: str


# ─── Forecast Schemas ─────────────────────────────────────────────

class ForecastRequest(BaseModel):
    session_id: str
    column: str
    periods: int = Field(default=28, ge=7, le=56, description="Forecast horizon in data-frequency units")
    include_baseline: bool = True


class ForecastPoint(BaseModel):
    date: str
    yhat: float
    yhat_lower: float
    yhat_upper: float


class BaselinePoint(BaseModel):
    date: str
    naive: float
    sma: float


class ComponentData(BaseModel):
    date: str
    value: float


class ModelMetrics(BaseModel):
    mae: float
    mape: float
    rmse: float
    baseline_mae: float
    improvement_vs_baseline: str


class ForecastResponse(BaseModel):
    status: str
    forecast: list[ForecastPoint]
    historical: list[dict]
    baseline: list[BaselinePoint]
    components: dict[str, list[ComponentData]]
    model_metrics: ModelMetrics
    backtest: Optional[list[dict]] = None


# ─── Anomaly Schemas ──────────────────────────────────────────────

class AnomalyRequest(BaseModel):
    session_id: str
    column: str
    sensitivity: float = Field(default=2.5, ge=1.5, le=4.0, description="Z-score threshold")


class AnomalyContext(BaseModel):
    prev_7_days_avg: float
    prev_7_days_values: list[float]
    day_of_week: str
    is_month_end: bool
    is_month_start: bool
    direction: str  # "spike" or "dip"


class AnomalyPoint(BaseModel):
    date: str
    actual: float
    expected: float
    deviation: str
    deviation_pct: float
    severity: str  # "high", "medium", "low"
    z_score: float
    context: AnomalyContext


class AnomalySummary(BaseModel):
    total_anomalies: int
    high_severity: int
    medium_severity: int
    low_severity: int


class AnomalyResponse(BaseModel):
    status: str
    anomalies: list[AnomalyPoint]
    summary: AnomalySummary
    chart_data: list[dict]


# ─── Scenario Schemas ─────────────────────────────────────────────

class SeasonalPattern(str, Enum):
    keep_current = "keep_current"
    flat = "flat"
    amplified = "amplified"


class ScenarioConfig(BaseModel):
    name: str = "Scenario"
    growth_adjustment: float = Field(default=0.0, ge=-0.5, le=0.5)
    remove_outliers: bool = False
    seasonal_pattern: SeasonalPattern = SeasonalPattern.keep_current


class ScenarioRequest(BaseModel):
    session_id: str
    column: str
    periods: int = Field(default=28, ge=7, le=56)
    scenarios: list[ScenarioConfig]


class ScenarioForecast(BaseModel):
    name: str
    forecast: list[ForecastPoint]
    total: float
    average: float
    min_val: float
    max_val: float
    range_width: float
    delta_vs_baseline: float
    delta_pct: str


class ScenarioResponse(BaseModel):
    status: str
    baseline: ScenarioForecast
    scenarios: list[ScenarioForecast]
    historical: list[dict]


# ─── Explain (Gemini) Schemas ─────────────────────────────────────

class ExplainType(str, Enum):
    forecast = "forecast"
    anomaly = "anomaly"
    scenario = "scenario"


class ExplainRequest(BaseModel):
    type: ExplainType
    context: dict


class ExplainResponse(BaseModel):
    status: str
    explanation: str
    cached: bool = False
