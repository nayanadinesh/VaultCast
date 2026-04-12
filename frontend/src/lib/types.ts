/* ────── API Response Types ────── */

export interface DateRange {
  start: string;
  end: string;
}

export interface ColumnStats {
  mean: number;
  min: number;
  max: number;
  std: number;
  median: number;
}

export interface UploadResponse {
  status: string;
  columns: string[];
  date_column: string;
  value_columns: string[];
  frequency: string;
  date_range: DateRange;
  row_count: number;
  missing_values: Record<string, number>;
  summary_stats: Record<string, ColumnStats>;
  data_preview: Record<string, unknown>[];
  session_id: string;
}

export type ModelName = "prophet" | "sarima" | "xgboost" | "ensemble";

export interface ForecastPoint {
  date: string;
  yhat: number;
  yhat_lower?: number;
  yhat_upper?: number;
}

export interface ForecastMetrics {
  mae: number;
  rmse: number;
  mape: number;
}

export interface ForecastModelResult {
  model?: ModelName;
  forecast: ForecastPoint[];
  lower?: number[];
  upper?: number[];
}

export interface BaselinePoint {
  date: string;
  naive: number;
  sma: number;
}

export interface ComponentData {
  date: string;
  value: number;
}

export interface ModelMetrics {
  mae: number;
  mape: number;
  rmse: number;
  baseline_mae: number;
  improvement_vs_baseline: string;
}

export interface BacktestPoint {
  date: string;
  actual: number;
  predicted: number;
}

export interface ForecastResponse {
  status: string;
  forecast: ForecastPoint[];
  forecasts?: Record<string, ForecastModelResult | ForecastPoint[]>;
  metrics?: Record<string, ForecastMetrics>;
  historical: { date: string; value: number }[];
  baseline: BaselinePoint[];
  components: Record<string, ComponentData[]>;
  model_metrics: ModelMetrics;
  backtest: BacktestPoint[];
}

export interface AnomalyContext {
  prev_7_days_avg: number;
  prev_7_days_values: number[];
  day_of_week: string;
  is_month_end: boolean;
  is_month_start: boolean;
  direction: string;
}

export interface AnomalyPoint {
  date: string;
  actual: number;
  expected: number;
  deviation: string;
  deviation_pct: number;
  severity: string;
  z_score: number;
  context: AnomalyContext;
}

export interface AnomalySummary {
  total_anomalies: number;
  high_severity: number;
  medium_severity: number;
  low_severity: number;
}

export interface AnomalyChartDataPoint {
  date: string;
  actual: number;
  expected: number;
  upper_band: number;
  lower_band: number;
  is_anomaly: boolean;
}

export interface AnomalyResponse {
  status: string;
  anomalies: AnomalyPoint[];
  summary: AnomalySummary;
  chart_data: AnomalyChartDataPoint[];
}

export interface ScenarioConfig {
  name: string;
  growth_adjustment: number;
  remove_outliers: boolean;
  seasonal_pattern: 'keep_current' | 'flat' | 'amplified';
}

export interface ScenarioForecast {
  name: string;
  forecast: ForecastPoint[];
  total: number;
  average: number;
  min_val: number;
  max_val: number;
  range_width: number;
  delta_vs_baseline: number;
  delta_pct: string;
}

export interface ScenarioResponse {
  status: string;
  baseline: ScenarioForecast;
  scenarios: ScenarioForecast[];
  historical: { date: string; value: number }[];
}

export interface AISummaryData {
  trend?: string;
  range?: string;
  explanation?: string;
  planning?: string;
  metrics?: Record<string, string>;
}

export interface ExplainResponse {
  status: string;
  explanation: string;
  summary?: AISummaryData;
  cached: boolean;
}

/* ────── App State Types ────── */

export type ActiveTab = 'plan' | 'trouble' | 'compare';

export interface AppState {
  sessionId: string | null;
  uploadData: UploadResponse | null;
  selectedColumn: string | null;
  activeTab: ActiveTab;
  isLoading: boolean;
}
