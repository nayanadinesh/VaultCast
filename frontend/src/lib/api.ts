import { ForecastResponse } from './types';

/**
 * API client for VaultCast backend.
 */

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const url = `${API_BASE}${endpoint}`;
  const res = await fetch(url, {
    ...options,
    headers: {
      ...(options.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
      ...options.headers,
    },
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(errorData.detail || `API error: ${res.status}`);
  }

  return res.json();
}

/* ─── Upload ─── */
export async function uploadCSV(file: File) {
  const formData = new FormData();
  formData.append('file', file);
  return request('/api/upload', { method: 'POST', body: formData });
}

export async function loadSampleData() {
  return request('/api/sample');
}

/* ─── Forecast ─── */
export async function runForecast(sessionId: string, column: string, periods: number = 28): Promise<ForecastResponse> {
  const res = await request<ForecastResponse>('/api/forecast', {
    method: 'POST',
    body: JSON.stringify({
      session_id: sessionId,
      column,
      periods,
      include_baseline: true,
    }),
  });

  // Normalize forecasts dictionary for UI if missing
  if (!res.forecasts) {
    res.forecasts = {
      prophet: { model: 'prophet', forecast: res.forecast }
    };
  } else {
    // If backend returned prophet as raw array, normalize it
    if (Array.isArray(res.forecasts.prophet)) {
      res.forecasts.prophet = { model: 'prophet', forecast: res.forecasts.prophet as any };
    }
  }

  // Normalize metrics
  if (!res.metrics) {
    res.metrics = {
      prophet: { 
        mae: res.model_metrics.mae, 
        rmse: res.model_metrics.rmse, 
        mape: res.model_metrics.mape 
      }
    };
  }

  return res;
}

/* ─── Anomalies ─── */
export async function detectAnomalies(sessionId: string, column: string, sensitivity: number = 2.5) {
  return request('/api/anomalies', {
    method: 'POST',
    body: JSON.stringify({
      session_id: sessionId,
      column,
      sensitivity,
    }),
  });
}

/* ─── Scenarios ─── */
export async function runScenarios(
  sessionId: string,
  column: string,
  periods: number,
  scenarios: Array<{
    name: string;
    growth_adjustment: number;
    remove_outliers: boolean;
    seasonal_pattern: string;
  }>
) {
  return request('/api/scenario', {
    method: 'POST',
    body: JSON.stringify({
      session_id: sessionId,
      column,
      periods,
      scenarios,
    }),
  });
}

/* ─── Explain ─── */
export async function getExplanation(type: 'forecast' | 'anomaly' | 'scenario', context: Record<string, unknown>) {
  return request('/api/explain', {
    method: 'POST',
    body: JSON.stringify({ type, context }),
  });
}

/* ─── Export PDF ─── */
export async function exportToPDF(payload: Record<string, unknown>) {
  const res = await fetch(`${API_BASE}/api/export-pdf`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(errorData.detail || `PDF Export failed: ${res.status}`);
  }

  const blob = await res.blob();
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'VaultCast_Report.pdf';
  a.click();
  window.URL.revokeObjectURL(url);
}
