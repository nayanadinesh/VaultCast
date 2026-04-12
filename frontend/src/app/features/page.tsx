import React from "react";
import { Sparkles, CheckCircle2 } from "lucide-react";

export default function FeaturesPage() {
  const features = [
    "Forecasting (Prophet, SARIMA, XGBoost)",
    "Anomaly Detection",
    "Scenario Analysis",
    "AI Explanations (Gemini)",
    "Model Comparison (MAPE, RMSE, MAE)",
    "Ensemble Forecasting",
  ];

  return (
    <div className="app-container" style={{ padding: "60px 20px", maxWidth: 800, margin: "0 auto" }}>
      <h1 style={{ fontSize: "2rem", marginBottom: "24px", color: "var(--text-primary)", display: "flex", alignItems: "center", gap: "12px" }}>
        <Sparkles size={32} color="var(--accent-primary)" /> Key Features
      </h1>
      <p style={{ color: "var(--text-secondary)", marginBottom: "40px", fontSize: "1.1rem" }}>
        Discover the powerful tools and capabilities built into VaultCast to help you analyze your time-series data.
      </p>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "20px" }}>
        {features.map((feature, idx) => (
          <div key={idx} style={{
            padding: "24px",
            background: "var(--bg-glass)",
            border: "1px solid var(--border)",
            borderRadius: "var(--radius-lg)",
            color: "var(--text-primary)",
            fontWeight: 500,
            fontSize: "1.1rem",
            display: "flex",
            alignItems: "center",
            boxShadow: "var(--shadow-sm)",
          }}>
            <CheckCircle2 size={20} color="var(--accent-primary)" style={{ marginRight: "12px", flexShrink: 0 }} />
            {feature}
          </div>
        ))}
      </div>
    </div>
  );
}
