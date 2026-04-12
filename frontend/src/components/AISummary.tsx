"use client";

import { AISummaryData } from "@/lib/types";

interface AISummaryProps {
  summary?: string | AISummaryData | null;
  explanation?: string | null;
  isLoading: boolean;
  onRetry?: () => void;
}

interface ParsedSummary {
  trend: string;
  range: string;
  explanation: string;
  planning: string;
  metrics?: Record<string, string>;
  fallback_text?: string;
}

const SECTIONS: { key: keyof ParsedSummary; label: string }[] = [
  { key: "trend", label: "Trend" },
  { key: "range", label: "Expected Range" },
  { key: "explanation", label: "What This Means" },
  { key: "planning", label: "Planning Insight" },
];

function parseSummary(content: string | AISummaryData | null | undefined): ParsedSummary | null {
  if (!content) return null;

  // Already a structured object from backend
  if (typeof content === "object") {
    const d = content as AISummaryData;
    return {
      trend: (d.trend ?? "").trim(),
      range: (d.range ?? "").trim(),
      explanation: (d.explanation ?? (d as any).meaning ?? "").trim(),
      planning: (d.planning ?? "").trim(),
      metrics: d.metrics,
      fallback_text: (d as any).fallback_text ?? "",
    };
  }

  // Try parsing as JSON string
  try {
    const clean = content.replace(/```json|```/g, "").trim();
    const parsed = JSON.parse(clean);
    return {
      trend: (parsed.trend ?? "").trim(),
      range: (parsed.range ?? "").trim(),
      explanation: (parsed.explanation ?? parsed.meaning ?? "").trim(),
      planning: (parsed.planning ?? "").trim(),
      metrics: parsed.metrics,
      fallback_text: parsed.fallback_text ?? "",
    };
  } catch {
    // Plain text fallback
    return {
      trend: "",
      range: "",
      explanation: content.trim(),
      planning: "",
      metrics: {},
      fallback_text: content.trim(),
    };
  }
}

export default function AISummary({ summary, explanation, isLoading, onRetry }: AISummaryProps) {
  const content = summary ?? explanation;

  // Loading skeleton
  if (isLoading) {
    return (
      <div className="ai-summary animate-fade">
        <div className="ai-badge">AI-Generated Summary</div>
        <div className="ai-loading">
          <div className="skeleton" style={{ width: "90%" }} />
          <div className="skeleton" style={{ width: "75%" }} />
          <div className="skeleton" style={{ width: "60%" }} />
        </div>
      </div>
    );
  }

  // Empty state
  if (!content) {
    return (
      <div className="ai-summary animate-fade" style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <div className="ai-badge">AI Summary</div>
        <span style={{ color: "var(--text-tertiary)", fontSize: "0.82rem", flex: 1 }}>
          Summary will appear after forecast generation.
        </span>
        {onRetry && (
          <button
            className="btn btn-secondary btn-sm"
            onClick={onRetry}
            id="btn-ai-retry"
            style={{ whiteSpace: "nowrap" }}
          >
            Retry
          </button>
        )}
      </div>
    );
  }

  const data = parseSummary(content);

  // Nothing parsed at all
  if (!data) {
    return (
      <div className="ai-summary animate-fade">
        <div className="ai-badge">AI-Generated Summary</div>
        <p className="ai-text" style={{ color: "var(--text-tertiary)", fontSize: "0.875rem" }}>
          Summary will appear after forecast generation.
        </p>
      </div>
    );
  }

  // Only a plain text fallback came back, no structured fields
  const isPlainTextOnly =
    !data.trend && !data.range && !data.planning && !!data.explanation;

  if (isPlainTextOnly) {
    return (
      <div className="ai-summary animate-fade">
        <div className="ai-badge" style={{ marginBottom: 16 }}>AI-Generated Summary</div>
        <p className="ai-text" style={{
          fontSize: "0.92rem",
          color: "var(--text-primary)",
          lineHeight: 1.7,
          margin: 0,
          opacity: 0.95,
        }}>
          {data.explanation}
        </p>
      </div>
    );
  }

  // Narrow the data to just the string fields for section rendering
  const displayData = data as Record<string, any>;

  const visibleSections = SECTIONS.filter(
    ({ key }) => {
      const val = displayData[key];
      return typeof val === "string" && val.trim().length > 0;
    }
  );

  return (
    <div className="ai-summary animate-fade">

      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
        <div style={{
          width: 7,
          height: 7,
          borderRadius: "50%",
          background: "#1D9E75",
          flexShrink: 0,
        }} />
        <span style={{
          fontSize: 13,
          fontWeight: 500,
          color: "var(--text-secondary)",
        }}>
          AI-Generated Summary
        </span>
      </div>

      {/* Key Metrics Bar */}
      {data.metrics && Object.keys(data.metrics).length > 0 && (
        <div style={{
          display: "flex",
          flexWrap: "wrap",
          gap: 12,
          marginBottom: 20,
          padding: "16px",
          background: "rgba(29, 158, 117, 0.04)",
          borderRadius: 12,
          border: "1px solid rgba(29, 158, 117, 0.12)",
        }}>
          {Object.entries(data.metrics).map(([label, value]) => (
            <div key={label} style={{ minWidth: "120px", flex: "1 1 auto" }}>
              <div style={{
                fontSize: 10,
                color: "var(--text-tertiary)",
                textTransform: "uppercase",
                letterSpacing: "0.05em",
                marginBottom: 4,
                fontWeight: 600,
              }}>
                {label}
              </div>
              <div style={{
                fontSize: "1.1rem",
                fontWeight: 700,
                color: "#1D9E75",
                fontFamily: "var(--font-mono, monospace)",
              }}>
                {String(value)}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Section blocks with hairline dividers */}
      <div style={{
        display: "flex",
        flexDirection: "column",
        gap: 1,
        borderRadius: 10,
        overflow: "hidden",
        border: "0.5px solid var(--border-color)",
        background: "var(--border-color)",
      }}>
        {visibleSections.map(({ key, label }, i) => {
          const isFirst = i === 0;
          const isLast = i === visibleSections.length - 1;
          const content = displayData[key];

          return (
            <div
              key={key}
              style={{
                background: "var(--card-bg)",
                padding: "13px 16px",
                display: "flex",
                flexDirection: "column",
                gap: 5,
                borderRadius: isFirst
                  ? "9px 9px 0 0"
                  : isLast
                    ? "0 0 9px 9px"
                    : 0,
              }}
            >
              <span style={{
                fontSize: 10,
                fontWeight: 600,
                letterSpacing: "0.07em",
                textTransform: "uppercase",
                color: "var(--text-tertiary)",
              }}>
                {label}
              </span>
              <p style={{
                fontSize: "0.92rem",
                lineHeight: 1.7,
                color: "var(--text-primary)",
                margin: 0,
                opacity: 0.95,
              }}>
                {typeof content === 'string' ? content : ""}
              </p>
            </div>
          );
        })}
      </div>

    </div>
  );
}