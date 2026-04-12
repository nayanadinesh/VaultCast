"use client";

import { ScenarioConfig } from "@/lib/types";

interface ScenarioPanelProps {
  scenarios: ScenarioConfig[];
  onScenariosChange: (scenarios: ScenarioConfig[]) => void;
  periods: number;
  onPeriodsChange: (v: number) => void;
}

export default function ScenarioPanel({
  scenarios,
  onScenariosChange,
  periods,
  onPeriodsChange,
}: ScenarioPanelProps) {
  const updateScenario = (idx: number, updates: Partial<ScenarioConfig>) => {
    const newScenarios = scenarios.map((s, i) => (i === idx ? { ...s, ...updates } : s));
    onScenariosChange(newScenarios);
  };

  const addScenario = () => {
    if (scenarios.length >= 3) return;
    onScenariosChange([
      ...scenarios,
      { name: `Scenario ${scenarios.length + 1}`, growth_adjustment: 0, remove_outliers: false, seasonal_pattern: "keep_current" },
    ]);
  };

  const removeScenario = (idx: number) => {
    onScenariosChange(scenarios.filter((_, i) => i !== idx));
  };

  const weeksLabel = Math.round(periods / 7);

  return (
    <>
      {/* Forecast horizon */}
      <div className="glass-card">
        <div className="card-title" style={{ marginBottom: 16 }}> Forecast Period</div>
        <div className="control-group">
          <label className="control-label">
            Horizon: <span className="range-value">{weeksLabel} weeks</span>
          </label>
          <input
            type="range"
            className="range-control"
            min="7"
            max="56"
            step="7"
            value={periods}
            onChange={(e) => onPeriodsChange(parseInt(e.target.value))}
          />
        </div>
      </div>

      {/* Scenario configs */}
      <div className="glass-card">
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
          <div className="card-title"> Scenarios</div>
          {scenarios.length < 3 && (
            <button className="btn btn-secondary btn-sm" onClick={addScenario} id="btn-add-scenario">
              + Add
            </button>
          )}
        </div>

        <div className="scenario-list">
          {scenarios.map((sc, idx) => (
            <div key={idx} className="scenario-item">
              <div className="scenario-header">
                <input
                  className="input-control"
                  style={{ width: 140, padding: "6px 10px", fontSize: "0.8rem" }}
                  value={sc.name}
                  onChange={(e) => updateScenario(idx, { name: e.target.value })}
                  placeholder="Scenario name"
                />
                <button
                  className="btn btn-danger btn-sm btn-icon"
                  onClick={() => removeScenario(idx)}
                  title="Remove scenario"
                >
                  ✕
                </button>
              </div>

              {/* Growth adjustment */}
              <div className="control-group">
                <label className="control-label">
                  Growth: <span className="range-value">
                    {sc.growth_adjustment >= 0 ? "+" : ""}{(sc.growth_adjustment * 100).toFixed(0)}%
                  </span>
                </label>
                <input
                  type="range"
                  className="range-control"
                  min="-0.3"
                  max="0.5"
                  step="0.05"
                  value={sc.growth_adjustment}
                  onChange={(e) => updateScenario(idx, { growth_adjustment: parseFloat(e.target.value) })}
                />
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.65rem", color: "var(--text-tertiary)", marginTop: 2 }}>
                  <span>−30%</span>
                  <span>+50%</span>
                </div>
              </div>

              {/* Remove outliers */}
              <div className="control-group">
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <label className="control-label" style={{ marginBottom: 0, fontSize: "0.72rem" }}>
                    Remove Outliers
                  </label>
                  <label className="toggle-control">
                    <input
                      type="checkbox"
                      checked={sc.remove_outliers}
                      onChange={(e) => updateScenario(idx, { remove_outliers: e.target.checked })}
                    />
                    <span className="toggle-slider" />
                  </label>
                </div>
              </div>

              {/* Seasonal pattern */}
              <div className="control-group" style={{ marginBottom: 0 }}>
                <label className="control-label" style={{ fontSize: "0.72rem" }}>Seasonal Pattern</label>
                <select
                  className="select-control"
                  style={{ fontSize: "0.8rem", padding: "6px 10px" }}
                  value={sc.seasonal_pattern}
                  onChange={(e) => updateScenario(idx, { seasonal_pattern: e.target.value as ScenarioConfig["seasonal_pattern"] })}
                >
                  <option value="keep_current">Keep Current</option>
                  <option value="flat">Flat (No Seasonality)</option>
                  <option value="amplified">Amplified (+50%)</option>
                </select>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
