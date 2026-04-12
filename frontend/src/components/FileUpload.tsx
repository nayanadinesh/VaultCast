"use client";

import { useRef, useState, DragEvent } from "react";

interface FileUploadProps {
  onUpload: (file: File) => void;
  onLoadSample: () => void;
  isLoading: boolean;
}

export default function FileUpload({ onUpload, onLoadSample, isLoading }: FileUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleDrag = (e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDragIn = (e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragOut = (e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      const file = files[0];
      if (file.name.endsWith(".csv")) {
        onUpload(file);
      }
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onUpload(file);
    }
  };

  return (
    <div className="animate-in" style={{ maxWidth: 640, margin: "60px auto 0" }}>
      <div style={{ textAlign: "center", marginBottom: 40 }}>
        <h1 style={{ marginBottom: 12 }}>Transform Data Into Forecasts</h1>
        <p style={{ fontSize: "1.05rem", maxWidth: 500, margin: "0 auto" }}>
          Upload your time-series CSV to get AI-powered predictions, anomaly detection, and scenario analysis.
        </p>
      </div>

      <div
        className={`upload-zone ${isDragging ? "dragging" : ""}`}
        onClick={() => inputRef.current?.click()}
        onDragOver={handleDrag}
        onDragEnter={handleDragIn}
        onDragLeave={handleDragOut}
        onDrop={handleDrop}
        id="upload-zone"
      >
        <span className="upload-icon"></span>
        <div className="upload-title">
          {isLoading ? "Processing..." : "Drop your CSV here"}
        </div>
        <div className="upload-subtitle">
          or click to browse — needs a date column + at least one numeric column
        </div>

        {isLoading && (
          <div style={{ marginTop: 16 }}>
            <div className="spinner" style={{ margin: "0 auto" }} />
          </div>
        )}

        <input
          ref={inputRef}
          type="file"
          accept=".csv"
          className="upload-input"
          onChange={handleFileChange}
          id="file-input"
        />
      </div>

      <div className="upload-divider">or</div>

      <div style={{ textAlign: "center" }}>
        <button
          className="btn btn-secondary"
          onClick={onLoadSample}
          disabled={isLoading}
          id="btn-load-sample"
        >
           Try with Sample Data
        </button>
        <p style={{ fontSize: "0.78rem", color: "var(--text-tertiary)", marginTop: 8 }}>
          12 months of e-commerce daily sales data
        </p>
      </div>
    </div>
  );
}
