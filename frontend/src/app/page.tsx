"use client";

import { useState, useCallback } from "react";
import {
  Upload as UploadIcon,
  Download,
  TrendingUp,
  Search,
  Scale,
  Play,
  AlertTriangle,
  FileDown,
  Loader2
} from "lucide-react";
import {
  UploadResponse,
  ForecastResponse,
  AnomalyResponse,
  ScenarioResponse,
  ExplainResponse,
  AISummaryData,
  ActiveTab,
  ScenarioConfig,
} from "@/lib/types";
import {
  uploadCSV,
  loadSampleData,
  runForecast,
  detectAnomalies,
  runScenarios,
  getExplanation,
  exportToPDF,
} from "@/lib/api";
import FileUpload from "@/components/FileUpload";
import DataPreview from "@/components/DataPreview";
import ForecastChart from "@/components/ForecastChart";
import ForecastControls from "@/components/ForecastControls";
import DecompositionChart from "@/components/DecompositionChart";
import AnomalyChart from "@/components/AnomalyChart";
import AnomalyList from "@/components/AnomalyList";
import ScenarioPanel from "@/components/ScenarioPanel";
import ScenarioChart from "@/components/ScenarioChart";
import ComparisonTable from "@/components/ComparisonTable";
import AISummary from "@/components/AISummary";
import MetricsCard from "@/components/MetricsCard";
import DatasetGuidelines from "@/components/DatasetGuidelines";

export default function Home() {
  /* ─── State ──────────────────────────── */
  const [uploadData, setUploadData] = useState<UploadResponse | null>(null);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [selectedColumn, setSelectedColumn] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<ActiveTab>("plan");
  const [isLoading, setIsLoading] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Forecast state
  const [forecastData, setForecastData] = useState<ForecastResponse | null>(null);
  const [forecastPeriods, setForecastPeriods] = useState(28);
  const [showBaseline, setShowBaseline] = useState(true);
  const [showBands, setShowBands] = useState(true);
  const [visibleModels, setVisibleModels] = useState<Record<string, boolean>>({
    prophet: true,
    ensemble: true,
    sarima: true,
    xgboost: true,
  });

  const handleToggleModel = useCallback((model: string, visible: boolean) => {
    setVisibleModels((prev) => ({ ...prev, [model]: visible }));
  }, []);

  // Anomaly state
  const [anomalyData, setAnomalyData] = useState<AnomalyResponse | null>(null);
  const [sensitivity, setSensitivity] = useState(2.5);
  const [selectedAnomaly, setSelectedAnomaly] = useState<number | null>(null);

  // Scenario state
  const [scenarioData, setScenarioData] = useState<ScenarioResponse | null>(null);
  const [scenarios, setScenarios] = useState<ScenarioConfig[]>([
    { name: "Optimistic", growth_adjustment: 0.1, remove_outliers: false, seasonal_pattern: "keep_current" },
    { name: "Pessimistic", growth_adjustment: -0.05, remove_outliers: false, seasonal_pattern: "keep_current" },
  ]);

  // AI explanation state
  const [forecastExplanation, setForecastExplanation] = useState<string | AISummaryData | null>(null);
  const [anomalyExplanation, setAnomalyExplanation] = useState<string | AISummaryData | null>(null);
  const [scenarioExplanation, setScenarioExplanation] = useState<string | AISummaryData | null>(null);
  const [aiLoading, setAiLoading] = useState(false);

  /* ─── Handlers ──────────────────────── */

  const handleUpload = useCallback(async (file: File) => {
    setIsLoading(true);
    setError(null);
    try {
      const data = (await uploadCSV(file)) as UploadResponse;
      setUploadData(data);
      setSessionId(data.session_id);
      setSelectedColumn(data.value_columns[0] || null);
      // Reset analysis states
      setForecastData(null);
      setAnomalyData(null);
      setScenarioData(null);
      setForecastExplanation(null);
      setAnomalyExplanation(null);
      setScenarioExplanation(null);
    } catch (err) {
      const errMessage = err instanceof Error ? err.message : "Upload failed";
      setError(`${errMessage}. Please review the Dataset Guidelines above to ensure your CSV is formatted correctly.`);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleLoadSample = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = (await loadSampleData()) as UploadResponse;
      setUploadData(data);
      setSessionId(data.session_id);
      setSelectedColumn(data.value_columns[0] || null);
      setForecastData(null);
      setAnomalyData(null);
      setScenarioData(null);
      setForecastExplanation(null);
      setAnomalyExplanation(null);
      setScenarioExplanation(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load sample data");
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleRunForecast = useCallback(async () => {
    if (!sessionId || !selectedColumn) return;
    setIsLoading(true);
    setError(null);
    setForecastExplanation(null);
    try {
      const data = (await runForecast(sessionId, selectedColumn, forecastPeriods)) as ForecastResponse;
      setForecastData(data);

      // Request AI explanation
      setAiLoading(true);
      try {
        const explanation = (await getExplanation("forecast", {
          metric_name: selectedColumn,
          date_range: uploadData?.date_range ? `${uploadData.date_range.start} to ${uploadData.date_range.end}` : "",
          forecast: data.forecast,
          mape: data.model_metrics.mape,
          improvement: data.model_metrics.improvement_vs_baseline,
          metrics: data.metrics, // pass new metrics array
        })) as ExplainResponse;
        setForecastExplanation(explanation.summary || explanation.explanation);
      } catch {
        setForecastExplanation(null);
      }
      setAiLoading(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Forecast failed");
    } finally {
      setIsLoading(false);
    }
  }, [sessionId, selectedColumn, forecastPeriods, uploadData]);

  const handleDetectAnomalies = useCallback(async () => {
    if (!sessionId || !selectedColumn) return;
    setIsLoading(true);
    setError(null);
    setAnomalyExplanation(null);
    try {
      const data = (await detectAnomalies(sessionId, selectedColumn, sensitivity)) as AnomalyResponse;
      setAnomalyData(data);

      // Request AI explanation
      setAiLoading(true);
      try {
        const explanation = (await getExplanation("anomaly", {
          metric_name: selectedColumn,
          anomalies: data.anomalies,
        })) as ExplainResponse;
        setAnomalyExplanation(explanation.summary || explanation.explanation);
      } catch {
        setAnomalyExplanation(null);
      }
      setAiLoading(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Anomaly detection failed");
    } finally {
      setIsLoading(false);
    }
  }, [sessionId, selectedColumn, sensitivity]);

  const handleRunScenarios = useCallback(async () => {
    if (!sessionId || !selectedColumn) return;
    setIsLoading(true);
    setError(null);
    setScenarioExplanation(null);
    try {
      const data = (await runScenarios(sessionId, selectedColumn, forecastPeriods, scenarios)) as ScenarioResponse;
      setScenarioData(data);

      // Request AI explanation
      setAiLoading(true);
      try {
        const explanation = (await getExplanation("scenario", {
          baseline: data.baseline,
          scenarios: data.scenarios,
        })) as ExplainResponse;
        setScenarioExplanation(explanation.summary || explanation.explanation);
      } catch {
        setScenarioExplanation(null);
      }
      setAiLoading(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Scenario analysis failed");
    } finally {
      setIsLoading(false);
    }
  }, [sessionId, selectedColumn, forecastPeriods, scenarios]);

  const handleExportPDF = useCallback(async () => {
    setIsExporting(true);
    try {
      const html2canvas = (await import("html2canvas")).default;

      const capture = async (id: string) => {
        const el = document.getElementById(id);
        if (!el) return null;
        const canvas = await html2canvas(el, { backgroundColor: "#0b0c10", scale: 1.5 });
        return canvas.toDataURL("image/png");
      };

      const [forecast_image, anomaly_image, scenario_image] = await Promise.all([
        capture("capture-forecast"),
        capture("capture-anomaly"),
        capture("capture-scenario"),
      ]);

      await exportToPDF({
        dataset_name: selectedColumn || "VaultCast Dataset",
        forecast_image,
        anomaly_image,
        scenario_image,
        ai_summary: {
          forecast: forecastExplanation || undefined,
          anomaly: anomalyExplanation || undefined,
          scenario: scenarioExplanation || undefined,
        },
        forecast_data: forecastData,
        anomaly_data: anomalyData,
        scenario_data: scenarioData,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "PDF export failed");
    } finally {
      setIsExporting(false);
    }
  }, [selectedColumn, forecastExplanation, anomalyExplanation, scenarioExplanation]);

  /* ─── Render ─────────────────────────── */

  // Show upload screen if no data
  if (!uploadData) {
    return (
      <div className="app-container" style={{ paddingTop: "20px" }}>
        <main style={{ maxWidth: 1000, margin: "0 auto", padding: "40px 20px" }}>
          <FileUpload onUpload={handleUpload} onLoadSample={handleLoadSample} isLoading={isLoading} />
          
          <div style={{ marginTop: 32 }}>
            <DatasetGuidelines onLoadSample={handleLoadSample} isLoading={isLoading} />
          </div>

          {error && (
            <div className="error-message animate-fade" style={{ marginTop: 16 }}>
              <AlertTriangle size={20} className="error-icon" />
              {error}
            </div>
          )}
        </main>
      </div>
    );
  }

  return (
    <div className="app-container">
      {/* ─── Header Actions ─── */}
      <div className="header-actions" style={{ padding: "20px 0", justifyContent: "flex-end", width: "100%" }}>
          <select
            className="select-control"
            style={{ width: 180 }}
            value={selectedColumn || ""}
            onChange={(e) => {
              setSelectedColumn(e.target.value);
              setForecastData(null);
              setAnomalyData(null);
              setScenarioData(null);
            }}
            id="column-selector"
          >
            {uploadData.value_columns.map((col) => (
              <option key={col} value={col}>{col}</option>
            ))}
          </select>
          <button
            className="btn btn-secondary btn-sm"
            onClick={() => {
              setUploadData(null);
              setSessionId(null);
              setSelectedColumn(null);
              setForecastData(null);
              setAnomalyData(null);
              setScenarioData(null);
            }}
            id="btn-new-upload"
          >
             <UploadIcon size={16} style={{ display: "inline", marginRight: "8px" }} /> New Upload
          </button>
          <button
            className="btn btn-primary btn-sm"
            onClick={handleExportPDF}
            disabled={isExporting}
            id="btn-export-pdf"
          >
            {isExporting ? <><Loader2 size={16} className="animate-spin" style={{ display: "inline", marginRight: "8px" }} /> Exporting...</> : <><FileDown size={16} style={{ display: "inline", marginRight: "8px" }} /> Download PDF</>}
          </button>
        </div>

      {/* ─── Data Summary ─── */}
      <div className="stats-grid animate-in">
        <div className="stat-card">
          <div className="stat-label">Data Points</div>
          <div className="stat-value">{uploadData.row_count.toLocaleString()}</div>
          <div className="stat-meta">{uploadData.frequency} frequency</div>
        </div>
        <div className="stat-card stagger-1">
          <div className="stat-label">Date Range</div>
          <div className="stat-value" style={{ fontSize: "1rem" }}>{uploadData.date_range.start}</div>
          <div className="stat-meta">to {uploadData.date_range.end}</div>
        </div>
        {selectedColumn && uploadData.summary_stats[selectedColumn] && (
          <>
            <div className="stat-card stagger-2">
              <div className="stat-label">Average ({selectedColumn})</div>
              <div className="stat-value">
                {uploadData.summary_stats[selectedColumn].mean.toLocaleString(undefined, { maximumFractionDigits: 0 })}
              </div>
              <div className="stat-meta">
                std: {uploadData.summary_stats[selectedColumn].std.toLocaleString(undefined, { maximumFractionDigits: 0 })}
              </div>
            </div>
            <div className="stat-card stagger-3">
              <div className="stat-label">Range</div>
              <div className="stat-value">
                {uploadData.summary_stats[selectedColumn].min.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                {" — "}
                {uploadData.summary_stats[selectedColumn].max.toLocaleString(undefined, { maximumFractionDigits: 0 })}
              </div>
              <div className="stat-meta">min — max</div>
            </div>
          </>
        )}
      </div>

      {/* ─── Tabs ─── */}
      <nav className="tabs-container animate-in stagger-2">
        <button
          className={`tab-button ${activeTab === "plan" ? "active" : ""}`}
          onClick={() => setActiveTab("plan")}
          id="tab-plan"
        >
          <TrendingUp size={18} className="tab-icon" /> Plan Ahead
        </button>
        <button
          className={`tab-button ${activeTab === "trouble" ? "active" : ""}`}
          onClick={() => setActiveTab("trouble")}
          id="tab-trouble"
        >
          <Search size={18} className="tab-icon" /> Spot Trouble
        </button>
        <button
          className={`tab-button ${activeTab === "compare" ? "active" : ""}`}
          onClick={() => setActiveTab("compare")}
          id="tab-compare"
        >
          <Scale size={18} className="tab-icon" /> Compare Plans
        </button>
      </nav>

      {/* ─── Error ─── */}
      {error && (
        <div className="error-message animate-fade" style={{ marginBottom: 16 }}>
          <AlertTriangle size={20} className="error-icon" />
          {error}
          <button className="btn btn-sm btn-secondary" onClick={() => setError(null)} style={{ marginLeft: "auto" }}>
            Dismiss
          </button>
        </div>
      )}

      {/* ════════════ TAB: Plan Ahead ════════════ */}
      {activeTab === "plan" && (
        <div className="animate-in">
          <div className="dashboard-grid with-sidebar">
            <div className="main-panel">
              {/* Forecast Chart */}
              <div className="glass-card" id="capture-forecast">
                <div className="card-header">
                  <div>
                    <div className="card-title" style={{ display: "flex", alignItems: "center", gap: "8px" }}><TrendingUp size={20} /> Forecast</div>
                    <div className="card-subtitle">
                      {forecastData
                        ? `${selectedColumn} — ${forecastPeriods} periods ahead`
                        : "Run forecast to see predictions"}
                    </div>
                  </div>
                  <button
                    className="btn btn-primary"
                    onClick={handleRunForecast}
                    disabled={isLoading}
                    id="btn-run-forecast"
                  >
                    {isLoading ? "Running..." : <><Play size={16} style={{ display: "inline", marginRight: "8px" }} /> Run Forecast</>}
                  </button>
                </div>

                {isLoading && !forecastData ? (
                  <div className="loading-overlay">
                    <div className="spinner" />
                    <div className="loading-text">Fitting models...</div>
                  </div>
                ) : forecastData ? (
                  <ForecastChart
                    data={forecastData}
                    showBaseline={showBaseline}
                    showBands={showBands}
                    visibleModels={visibleModels}
                  />
                ) : (
                  <div className="empty-state" style={{ padding: "40px 20px" }}>
                    <TrendingUp size={48} className="empty-icon" style={{ opacity: 0.5 }} />
                    <div className="empty-title">Ready to Forecast</div>
                    <div className="empty-subtitle">
                      Adjust the controls on the right and press &quot;Run Forecast&quot; to generate predictions.
                    </div>
                  </div>
                )}
              </div>

              {/* Metrics cards */}
              {forecastData && (
                <MetricsCard 
                  metrics={forecastData.model_metrics} 
                  multiMetrics={forecastData.metrics && Object.fromEntries(Object.entries(forecastData.metrics).filter(([k]) => visibleModels[k]))} 
                />
              )}
              
              {/* Comparison Table */}
              {forecastData && forecastData.metrics && (
                <div className="glass-card" style={{ marginTop: 20 }}>
                  <div className="card-title" style={{ marginBottom: 16 }}> Model Comparison</div>
                  <ComparisonTable metrics={Object.fromEntries(Object.entries(forecastData.metrics).filter(([k]) => visibleModels[k]))} />
                </div>
              )}

              {/* AI Summary */}
              {forecastData && (
                <div className="glass-card" style={{ marginTop: 20 }}>
                  <div className="card-title" style={{ marginBottom: 16 }}> AI Insights</div>
                  <AISummary
                    summary={forecastExplanation}
                    isLoading={aiLoading && activeTab === "plan"}
                    onRetry={handleRunForecast}
                  />
                </div>
              )}

              {/* Decomposition */}
              {forecastData && forecastData.components && (
                <div className="glass-card" style={{ marginTop: 20 }}>
                  <div className="card-header">
                    <div className="card-title"> Pattern Decomposition</div>
                  </div>
                  <DecompositionChart components={forecastData.components} />
                </div>
              )}
            </div>

            {/* Sidebar Controls */}
            <div className="side-panel">
              <ForecastControls
                periods={forecastPeriods}
                onPeriodsChange={setForecastPeriods}
                showBaseline={showBaseline}
                onShowBaselineChange={setShowBaseline}
                showBands={showBands}
                onShowBandsChange={setShowBands}
                visibleModels={visibleModels}
                onToggleModel={handleToggleModel}
              />

              {/* Data Preview */}
              <DataPreview data={uploadData} />
            </div>
          </div>
        </div>
      )}

      {/* ════════════ TAB: Spot Trouble ════════════ */}
      {activeTab === "trouble" && (
        <div className="animate-in">
          <div className="dashboard-grid with-sidebar">
            <div className="main-panel">
              <div className="glass-card" id="capture-anomaly">
                <div className="card-header">
                  <div>
                    <div className="card-title"> Anomaly Detection</div>
                    <div className="card-subtitle">
                      {anomalyData
                        ? `${anomalyData.summary.total_anomalies} anomalies found in ${selectedColumn}`
                        : "Detect unusual patterns in your data"}
                    </div>
                  </div>
                  <button
                    className="btn btn-primary"
                    onClick={handleDetectAnomalies}
                    disabled={isLoading}
                    id="btn-detect-anomalies"
                  >
                    {isLoading ? "Detecting..." : " Detect Anomalies"}
                  </button>
                </div>

                {isLoading && !anomalyData ? (
                  <div className="loading-overlay">
                    <div className="spinner" />
                    <div className="loading-text">Analyzing residuals...</div>
                  </div>
                ) : anomalyData ? (
                  <AnomalyChart
                    data={anomalyData.chart_data}
                    anomalies={anomalyData.anomalies}
                    selectedAnomaly={selectedAnomaly}
                  />
                ) : (
                  <div className="empty-state" style={{ padding: "40px 20px" }}>
                    <div className="empty-icon"></div>
                    <div className="empty-title">Ready to Scan</div>
                    <div className="empty-subtitle">
                      Press &quot;Detect Anomalies&quot; to find unusual patterns and outliers in your data.
                    </div>
                  </div>
                )}

<AISummary
                  summary={anomalyExplanation}
                  isLoading={aiLoading && activeTab === "trouble"}
                  onRetry={handleDetectAnomalies}
                />
              </div>

              {/* Anomaly summary stats */}
              {anomalyData && (
                <div className="stats-grid" style={{ marginTop: 20 }}>
                  <div className="stat-card">
                    <div className="stat-label">Total Anomalies</div>
                    <div className="stat-value">{anomalyData.summary.total_anomalies}</div>
                  </div>
                  <div className="stat-card">
                    <div className="stat-label">High Severity</div>
                    <div className="stat-value stat-negative">{anomalyData.summary.high_severity}</div>
                  </div>
                  <div className="stat-card">
                    <div className="stat-label">Medium Severity</div>
                    <div className="stat-value" style={{ color: "var(--warning)" }}>{anomalyData.summary.medium_severity}</div>
                  </div>
                  <div className="stat-card">
                    <div className="stat-label">Low Severity</div>
                    <div className="stat-value" style={{ color: "var(--info)" }}>{anomalyData.summary.low_severity}</div>
                  </div>
                </div>
              )}
            </div>

            <div className="side-panel">
              {/* Sensitivity control */}
              <div className="glass-card">
                <div className="card-title" style={{ marginBottom: 16 }}> Detection Settings</div>
                <div className="control-group">
                  <label className="control-label">
                    Sensitivity: <span className="range-value">{sensitivity.toFixed(1)}</span>
                  </label>
                  <input
                    type="range"
                    className="range-control"
                    min="1.5"
                    max="4.0"
                    step="0.1"
                    value={sensitivity}
                    onChange={(e) => setSensitivity(parseFloat(e.target.value))}
                    id="sensitivity-slider"
                  />
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.7rem", color: "var(--text-tertiary)", marginTop: 4 }}>
                    <span>More sensitive</span>
                    <span>Less sensitive</span>
                  </div>
                </div>
              </div>

              {/* Anomaly List */}
              {anomalyData && anomalyData.anomalies.length > 0 && (
                <div className="glass-card">
                  <div className="card-title" style={{ marginBottom: 16 }}> Anomaly List</div>
                  <AnomalyList
                    anomalies={anomalyData.anomalies}
                    selectedIndex={selectedAnomaly}
                    onSelect={setSelectedAnomaly}
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ════════════ TAB: Compare Plans ════════════ */}
      {activeTab === "compare" && (
        <div className="animate-in">
          <div className="dashboard-grid with-sidebar">
            <div className="main-panel">
              <div className="glass-card" id="capture-scenario">
                <div className="card-header">
                  <div>
                    <div className="card-title"> Scenario Comparison</div>
                    <div className="card-subtitle">
                      {scenarioData
                        ? `Baseline vs ${scenarioData.scenarios.length} scenarios`
                        : "Configure scenarios and run comparison"}
                    </div>
                  </div>
                  <button
                    className="btn btn-primary"
                    onClick={handleRunScenarios}
                    disabled={isLoading}
                    id="btn-run-scenarios"
                  >
                    {isLoading ? "Computing..." : " Run Comparison"}
                  </button>
                </div>

                {isLoading && !scenarioData ? (
                  <div className="loading-overlay">
                    <div className="spinner" />
                    <div className="loading-text">Running scenario models...</div>
                  </div>
                ) : scenarioData ? (
                  <ScenarioChart data={scenarioData} />
                ) : (
                  <div className="empty-state" style={{ padding: "40px 20px" }}>
                    <div className="empty-icon"></div>
                    <div className="empty-title">Ready to Compare</div>
                    <div className="empty-subtitle">
                      Configure scenarios on the right and press &quot;Run Comparison&quot; to see how different assumptions affect your forecast.
                    </div>
                  </div>
                )}

<AISummary
                  summary={scenarioExplanation}
                  isLoading={aiLoading && activeTab === "compare"}
                  onRetry={handleRunScenarios}
                />
              </div>

              {scenarioData && (
                <div className="glass-card" style={{ marginTop: 20 }}>
                  <div className="card-title" style={{ marginBottom: 16 }}> Comparison Summary</div>
                  <ComparisonTable data={scenarioData} />
                </div>
              )}
            </div>

            <div className="side-panel">
              <ScenarioPanel
                scenarios={scenarios}
                onScenariosChange={setScenarios}
                periods={forecastPeriods}
                onPeriodsChange={setForecastPeriods}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
