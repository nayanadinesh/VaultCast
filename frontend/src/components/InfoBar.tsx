"use client";

import React from "react";

export default function InfoBar() {
  const features = [
    "Forecasting (Prophet, SARIMA, XGBoost)",
    "Anomaly Detection",
    "Scenario Analysis",
    "AI Explanations (Gemini)",
    "Model Comparison (MAPE, RMSE, MAE)",
    "Ensemble Forecasting",
  ];

  const workflowSteps = [
    { label: "Upload", icon: "" },
    { label: "Clean", icon: "" },
    { label: "Forecast", icon: "" },
    { label: "Evaluate", icon: "" },
    { label: "Explain", icon: "" },
    { label: "Visualize", icon: "" },
  ];

  return (
    <div style={{
      display: "flex",
      flexDirection: "column",
      gap: "24px",
      marginTop: "32px",
      marginBottom: "32px",
      padding: "24px",
      background: "var(--bg-glass)",
      backdropFilter: "blur(16px)",
      borderRadius: "var(--radius-xl)",
      border: "1px solid var(--border)",
    }}>
      {/* Configuration for Anchor links */}
      <div id="features" style={{ scrollMarginTop: "100px" }}>
        <h3 style={{ fontSize: "1rem", marginBottom: "16px", color: "var(--text-primary)" }}> Key Features</h3>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
          {features.map((feature, idx) => (
            <span key={idx} style={{
              padding: "6px 14px",
              background: "rgba(129, 140, 248, 0.1)",
              border: "1px solid rgba(129, 140, 248, 0.2)",
              borderRadius: "99px",
              fontSize: "0.8rem",
              color: "var(--accent-primary)",
              fontWeight: 500,
            }}>
              {feature}
            </span>
          ))}
        </div>
      </div>

      <div id="workflow" style={{ scrollMarginTop: "100px", paddingTop: "8px" }}>
        <h3 style={{ fontSize: "1rem", marginBottom: "16px", color: "var(--text-primary)" }}> System Workflow</h3>
        <div style={{ 
          display: "flex", 
          flexWrap: "wrap",
          alignItems: "center", 
          gap: "12px",
          background: "var(--bg-tertiary)",
          padding: "16px",
          borderRadius: "var(--radius-md)",
          border: "1px solid var(--border-light)"
        }}>
          {workflowSteps.map((step, idx) => (
            <React.Fragment key={idx}>
              <div style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: "6px",
                minWidth: "60px"
              }}>
                <div style={{
                  width: "40px",
                  height: "40px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  background: "var(--bg-primary)",
                  border: "1px solid var(--border)",
                  borderRadius: "50%",
                  fontSize: "1.1rem"
                }}>
                  {step.icon}
                </div>
                <span style={{ fontSize: "0.75rem", color: "var(--text-secondary)", fontWeight: 500 }}>
                  {step.label}
                </span>
              </div>
              {idx < workflowSteps.length - 1 && (
                <div style={{ color: "var(--border)", fontWeight: 800 }}>→</div>
              )}
            </React.Fragment>
          ))}
        </div>
      </div>
    </div>
  );
}
