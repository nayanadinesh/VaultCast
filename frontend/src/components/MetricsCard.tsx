"use client";

import { ModelMetrics, ForecastMetrics } from "@/lib/types";
import { formatNumber } from "@/lib/helpers";

interface MetricsCardProps {
  metrics?: ModelMetrics;
  multiMetrics?: Record<string, ForecastMetrics>;
}

export default function MetricsCard({ metrics, multiMetrics }: MetricsCardProps) {
  if (multiMetrics) {
    const models = Object.entries(multiMetrics);
    const bestModelName = models.reduce((best, current) => current[1].rmse < best[1].rmse ? current : best)[0];

    return (
      <div style={{ marginTop: 20 }}>
        <div style={{ fontSize: "0.8rem", color: "var(--text-tertiary)", marginBottom: 8 }}>
           RMSE and MAE are absolute errors based on data scale
        </div>
        <div className="stats-grid">
          {models.map(([name, m], i) => {
            const isBest = name === bestModelName;
            return (
              <div key={name} className={`stat-card animate-in stagger-${(i % 4) + 1}`} style={isBest ? { border: "1px solid var(--accent)", background: "rgba(99, 102, 241, 0.05)" } : {}}>
                <div className="stat-label" style={{ textTransform: "capitalize", marginBottom: 12, display: "flex", justifyContent: "space-between" }}>
                  <span>{name} Model {isBest && ""}</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                  <div>
                    <div style={{ fontSize: "0.75rem", color: isBest ? "var(--accent)" : "var(--text-tertiary)", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 2 }}>RMSE</div>
                    <div className="stat-value" style={{ fontSize: "1.4rem", color: isBest ? "var(--text-primary)" : undefined }}>{formatNumber(m.rmse)}</div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontSize: "0.75rem", color: "var(--text-tertiary)", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 2 }}>MAPE</div>
                    <div className="stat-value" style={{ fontSize: "1.2rem", color: "var(--text-secondary)" }}>{m.mape.toFixed(1)}%</div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (!metrics) return null;

  const improvementValue = parseFloat(metrics.improvement_vs_baseline.replace("%", ""));
  const isImproved = improvementValue > 0;

  return (
    <div style={{ marginTop: 20 }}>
      <div style={{ fontSize: "0.8rem", color: "var(--text-tertiary)", marginBottom: 8 }}>
         RMSE and MAE are absolute errors based on data scale
      </div>
      <div className="stats-grid">
        <div className="stat-card animate-in stagger-1">
          <div className="stat-label">Model Accuracy (MAPE)</div>
          <div className="stat-value">{metrics.mape}%</div>
          <div className="stat-meta">Mean Absolute Percentage Error</div>
        </div>
        <div className="stat-card animate-in stagger-2">
          <div className="stat-label">MAE</div>
          <div className="stat-value">{formatNumber(metrics.mae)}</div>
          <div className="stat-meta">Mean Absolute Error</div>
        </div>
        <div className="stat-card animate-in stagger-3">
          <div className="stat-label">RMSE</div>
          <div className="stat-value">{formatNumber(metrics.rmse)}</div>
          <div className="stat-meta">Root Mean Square Error</div>
        </div>
        <div className="stat-card animate-in stagger-4">
          <div className="stat-label">vs Baseline</div>
          <div className={`stat-value ${isImproved ? "stat-positive" : "stat-negative"}`}>
            {isImproved ? "↑" : "↓"} {metrics.improvement_vs_baseline}
          </div>
          <div className="stat-meta">
            Baseline MAE: {formatNumber(metrics.baseline_mae)}
          </div>
        </div>
      </div>
    </div>
  );
}
