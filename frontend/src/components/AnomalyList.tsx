"use client";

import { AnomalyPoint } from "@/lib/types";

interface AnomalyListProps {
  anomalies: AnomalyPoint[];
  selectedIndex: number | null;
  onSelect: (index: number | null) => void;
}

export default function AnomalyList({ anomalies, selectedIndex, onSelect }: AnomalyListProps) {
  if (anomalies.length === 0) {
    return (
      <div style={{ padding: 20, textAlign: "center", color: "var(--text-tertiary)", fontSize: "0.85rem" }}>
         No anomalies detected — all values within expected range
      </div>
    );
  }

  return (
    <div className="anomaly-list">
      {anomalies.map((anomaly, idx) => (
        <div
          key={anomaly.date}
          className={`anomaly-card ${selectedIndex === idx ? "selected" : ""}`}
          onClick={() => onSelect(selectedIndex === idx ? null : idx)}
        >
          <div className={`severity-dot severity-${anomaly.severity}`} />
          <div className="anomaly-info">
            <div className="anomaly-date">
              {new Date(anomaly.date).toLocaleDateString("en-US", {
                weekday: "short",
                month: "short",
                day: "numeric",
                year: "numeric",
              })}
            </div>
            <div className="anomaly-detail">
              Actual: {anomaly.actual.toLocaleString()} vs Expected: {anomaly.expected.toLocaleString()}
            </div>
            <div style={{ marginTop: 4 }}>
              <span className={`badge badge-${anomaly.severity === "high" ? "danger" : anomaly.severity === "medium" ? "warning" : "info"}`}>
                {anomaly.severity}
              </span>
              <span style={{ fontSize: "0.7rem", color: "var(--text-tertiary)", marginLeft: 8 }}>
                z={anomaly.z_score}
              </span>
            </div>
          </div>
          <div className={`anomaly-deviation ${anomaly.context.direction}`}>
            {anomaly.deviation}
          </div>
        </div>
      ))}
    </div>
  );
}
