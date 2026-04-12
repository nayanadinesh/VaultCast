"use client";

import { UploadResponse } from "@/lib/types";

interface DataPreviewProps {
  data: UploadResponse;
}

export default function DataPreview({ data }: DataPreviewProps) {
  return (
    <div className="glass-card">
      <div className="card-title" style={{ marginBottom: 16 }}> Data Preview</div>
      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              {data.columns.map((col) => (
                <th key={col}>{col}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.data_preview.slice(0, 5).map((row, i) => (
              <tr key={i}>
                {data.columns.map((col) => (
                  <td key={col}>{String(row[col] ?? "—")}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div style={{ marginTop: 10, fontSize: "0.75rem", color: "var(--text-tertiary)" }}>
        Showing 5 of {data.row_count} rows •{" "}
        {data.value_columns.length} metric{data.value_columns.length > 1 ? "s" : ""} detected
      </div>
    </div>
  );
}
