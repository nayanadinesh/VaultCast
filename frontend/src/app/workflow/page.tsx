import React from "react";
import { Activity, UploadCloud, Wand2, TrendingUp, BarChart2, Bot, Eye } from "lucide-react";

export default function WorkflowPage() {
  const workflowSteps = [
    { label: "Upload", icon: <UploadCloud size={28} color="var(--accent-primary)" />, desc: "Start by dropping in your CSV data." },
    { label: "Clean", icon: <Wand2 size={28} color="var(--accent-primary)" />, desc: "Data is automatically cleaned and prepared." },
    { label: "Forecast", icon: <TrendingUp size={28} color="var(--accent-primary)" />, desc: "Models generate reliable future predictions." },
    { label: "Evaluate", icon: <BarChart2 size={28} color="var(--accent-primary)" />, desc: "Compare accuracy using MAPE and RMSE." },
    { label: "Explain", icon: <Bot size={28} color="var(--accent-primary)" />, desc: "Gemini provides natural language insights." },
    { label: "Visualize", icon: <Eye size={28} color="var(--accent-primary)" />, desc: "Interactive charts for deep exploration." },
  ];

  return (
    <div className="app-container" style={{ padding: "60px 20px", maxWidth: 800, margin: "0 auto" }}>
      <h1 style={{ fontSize: "2rem", marginBottom: "24px", color: "var(--text-primary)", display: "flex", alignItems: "center", gap: "12px" }}>
        <Activity size={32} color="var(--accent-primary)" /> System Workflow
      </h1>
      <p style={{ color: "var(--text-secondary)", marginBottom: "40px", fontSize: "1.1rem" }}>
        VaultCast process your data rapidly through a comprehensive analysis pipeline.
      </p>

      <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
        {workflowSteps.map((step, idx) => (
          <div key={idx} style={{
            display: "flex",
            alignItems: "center",
            gap: "24px",
            background: "var(--bg-glass)",
            padding: "24px",
            borderRadius: "var(--radius-lg)",
            border: "1px solid var(--border)",
            boxShadow: "var(--shadow-sm)"
          }}>
            <div style={{
              width: "60px",
              height: "60px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background: "var(--bg-primary)",
              border: "1px solid var(--border)",
              borderRadius: "50%",
              fontSize: "2rem",
              flexShrink: 0
            }}>
              {step.icon}
            </div>
            <div>
              <div style={{ fontSize: "1.2rem", fontWeight: 700, color: "var(--text-primary)", marginBottom: "4px" }}>
                Step {idx + 1}: {step.label}
              </div>
              <div style={{ color: "var(--text-secondary)" }}>
                {step.desc}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
