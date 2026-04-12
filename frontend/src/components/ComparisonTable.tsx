"use client";

import { ScenarioResponse, ForecastMetrics } from "@/lib/types";

interface ComparisonTableProps {
  data?: ScenarioResponse;
  metrics?: Record<string, ForecastMetrics>;
}

export default function ComparisonTable({ data, metrics }: ComparisonTableProps) {
  if (metrics) {
    const models = Object.entries(metrics);
    // Find best RMSE
    const bestRmse = Math.min(...models.map(([, m]) => m.rmse));

    return (
      <div className="table-container">
        <table className="comparison-table">
          <thead>
            <tr>
              <th>Model</th>
              <th>MAE</th>
              <th>RMSE</th>
              <th>MAPE</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {models.map(([modelName, metricVals]) => {
              const isBest = metricVals.rmse === bestRmse;
              return (
                <tr key={modelName} className={isBest ? "best-model-row" : ""}>
                  <td style={{ textTransform: "capitalize", fontWeight: isBest ? 600 : 400 }}>{modelName}</td>
                  <td>{metricVals.mae.toFixed(2)}</td>
                  <td>{metricVals.rmse.toFixed(2)}</td>
                  <td>{metricVals.mape.toFixed(2)}%</td>
                  <td>
                    {isBest ? (
                      <span className="badge badge-success"> Best Fit</span>
                    ) : (
                      <span className="badge badge-neutral">Alternative</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    );
  }

  if (!data) return null;

  const rows = [
    { label: "Total Forecast", key: "total" },
    { label: "Average",        key: "average" },
    { label: "Min Value",      key: "min_val" },
    { label: "Max Value",      key: "max_val" },
    { label: "Range Width",    key: "range_width" },
  ];

  const allSeries = [data.baseline, ...data.scenarios];

  return (
    <div className="table-container">
      <table className="comparison-table">
        <thead>
          <tr>
            <th>Metric</th>
            {allSeries.map((s) => (
              <th key={s.name}>{s.name}</th>
            ))}
            {data.scenarios.map((s) => (
              <th key={`${s.name}-delta`}>Δ {s.name}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.key}>
              <td style={{ fontFamily: "var(--font-sans)", fontWeight: 500 }}>{row.label}</td>
              {allSeries.map((s) => (
                <td key={s.name}>
                  {(s[row.key as keyof typeof s] as number).toLocaleString(undefined, { maximumFractionDigits: 0 })}
                </td>
              ))}
              {data.scenarios.map((s) => {
                const baseVal = data.baseline[row.key as keyof typeof data.baseline] as number;
                const scVal = s[row.key as keyof typeof s] as number;
                const delta = scVal - baseVal;
                const isPositive = delta >= 0;
                return (
                  <td key={`${s.name}-delta`} className={isPositive ? "delta-positive" : "delta-negative"}>
                    {isPositive ? "+" : ""}{delta.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                  </td>
                );
              })}
            </tr>
          ))}
          {/* Delta percentage row */}
          <tr>
            <td style={{ fontFamily: "var(--font-sans)", fontWeight: 500 }}>Change vs Baseline</td>
            <td>—</td>
            {data.scenarios.map((s) => (
              <td key={s.name}>{s.delta_pct}</td>
            ))}
            {data.scenarios.map((s) => (
              <td key={`${s.name}-delta`} className={s.delta_vs_baseline >= 0 ? "delta-positive" : "delta-negative"}>
                {s.delta_vs_baseline >= 0 ? "+" : ""}{s.delta_vs_baseline.toLocaleString(undefined, { maximumFractionDigits: 0 })}
              </td>
            ))}
          </tr>
        </tbody>
      </table>
    </div>
  );
}
