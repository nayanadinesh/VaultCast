"use client";

interface ForecastControlsProps {
  periods: number;
  onPeriodsChange: (v: number) => void;
  showBaseline: boolean;
  onShowBaselineChange: (v: boolean) => void;
  showBands: boolean;
  onShowBandsChange: (v: boolean) => void;
  visibleModels?: Record<string, boolean>;
  onToggleModel?: (model: string, visible: boolean) => void;
}

export default function ForecastControls({
  periods,
  onPeriodsChange,
  showBaseline,
  onShowBaselineChange,
  showBands,
  onShowBandsChange,
  visibleModels,
  onToggleModel,
}: ForecastControlsProps) {
  const weeksLabel = Math.round(periods / 7);

  return (
    <div className="glass-card">
      <div className="card-title" style={{ marginBottom: 20 }}> Forecast Controls</div>

      {/* Horizon slider */}
      <div className="control-group">
        <label className="control-label">
          Forecast Horizon: <span className="range-value">{weeksLabel} weeks ({periods} days)</span>
        </label>
        <input
          type="range"
          className="range-control"
          min="7"
          max="56"
          step="7"
          value={periods}
          onChange={(e) => onPeriodsChange(parseInt(e.target.value))}
          id="horizon-slider"
        />
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.7rem", color: "var(--text-tertiary)", marginTop: 4 }}>
          <span>1 week</span>
          <span>8 weeks</span>
        </div>
      </div>

      {/* Model toggles */}
      {visibleModels && onToggleModel && (
        <div className="control-group">
          <label className="control-label" style={{ marginBottom: 8, display: "block" }}>Compare Models</label>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {Object.entries(visibleModels).map(([mName, isVis]) => (
              <label key={mName} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: "0.85rem", cursor: "pointer", textTransform: "capitalize", color: "var(--text-secondary)" }}>
                <input 
                  type="checkbox" 
                  checked={isVis} 
                  onChange={(e) => onToggleModel(mName, e.target.checked)} 
                  className="checkbox-control"
                />
                {mName}
              </label>
            ))}
          </div>
        </div>
      )}

      {/* Show baseline toggle */}
      <div className="control-group">
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <label className="control-label" style={{ marginBottom: 0 }}>Show Baseline</label>
          <label className="toggle-control">
            <input
              type="checkbox"
              checked={showBaseline}
              onChange={(e) => onShowBaselineChange(e.target.checked)}
              id="toggle-baseline"
            />
            <span className="toggle-slider" />
          </label>
        </div>
        <div style={{ fontSize: "0.72rem", color: "var(--text-tertiary)", marginTop: 4 }}>
          Naive + SMA comparison lines
        </div>
      </div>

      {/* Show confidence bands toggle */}
      <div className="control-group">
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <label className="control-label" style={{ marginBottom: 0 }}>Confidence Bands</label>
          <label className="toggle-control">
            <input
              type="checkbox"
              checked={showBands}
              onChange={(e) => onShowBandsChange(e.target.checked)}
              id="toggle-bands"
            />
            <span className="toggle-slider" />
          </label>
        </div>
        <div style={{ fontSize: "0.72rem", color: "var(--text-tertiary)", marginTop: 4 }}>
          80% prediction interval (low / high range)
        </div>
      </div>
    </div>
  );
}
