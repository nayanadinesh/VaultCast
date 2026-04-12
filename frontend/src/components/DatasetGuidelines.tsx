import React from 'react';

interface DatasetGuidelinesProps {
  onLoadSample: () => void;
  isLoading: boolean;
}

export default function DatasetGuidelines({ onLoadSample, isLoading }: DatasetGuidelinesProps) {
  return (
    <div className="glass-card animate-in" style={{ padding: "16px 20px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <h3 style={{ fontSize: "0.95rem", color: "var(--text-primary)", margin: 0, display: "flex", alignItems: "center", gap: 8 }}>
          <span></span> Dataset Guidelines
        </h3>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>Don&apos;t have data?</span>
          <button 
            className="btn btn-secondary btn-sm" 
            onClick={onLoadSample}
            disabled={isLoading}
            style={{ padding: "6px 12px", fontSize: "0.75rem" }}
          >
            {isLoading ? "Loading..." : " Use Sample CSV"}
          </button>
        </div>
      </div>
      
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: "12px 24px", fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
        <div style={{ display: "flex", gap: 8 }}>
          <span></span>
          <div style={{ lineHeight: 1.4 }}><strong>Required Format:</strong> CSV file only. Must have at least 1 date col & 1 numeric col.</div>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <span></span>
          <div style={{ lineHeight: 1.4 }}><strong>Date Rules:</strong> YYYY-MM-DD recommended, sorted chronologically, no completely missing dates.</div>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <span></span>
          <div style={{ lineHeight: 1.4 }}><strong>Numeric Rules:</strong> Numbers only (no text/currency symbols). Keep missing values minimal.</div>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <span></span>
          <div style={{ lineHeight: 1.4 }}><strong>Data Volume:</strong> At least 30 rows (100+ ideal). Must have a consistent time frequency.</div>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <span></span>
          <div style={{ lineHeight: 1.4 }}><strong>Best Practices:</strong> Clean data drives better forecasts. Avoid duplicates and purely random data.</div>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <span></span>
          <div style={{ lineHeight: 1.4 }}><strong>Advanced:</strong> Add extra variables (traffic, clicks) to help the AI detect underlying relationships.</div>
        </div>
      </div>
    </div>
  );
}
