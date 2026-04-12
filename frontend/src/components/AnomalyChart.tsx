"use client";

import { useMemo } from "react";
import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend,
} from "chart.js";
import { AnomalyChartDataPoint, AnomalyPoint } from "@/lib/types";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Filler, Tooltip, Legend);

interface AnomalyChartProps {
  data: AnomalyChartDataPoint[];
  anomalies: AnomalyPoint[];
  selectedAnomaly: number | null;
}

export default function AnomalyChart({ data, anomalies, selectedAnomaly }: AnomalyChartProps) {
  const chartData = useMemo(() => {
    const labels = data.map((d) => {
      const date = new Date(d.date);
      return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
    });

    const actualValues = data.map((d) => d.actual);
    const expectedValues = data.map((d) => d.expected);
    const upperBand = data.map((d) => d.upper_band);
    const lowerBand = data.map((d) => d.lower_band);

    // Anomaly points
    const anomalyValues = data.map((d) => (d.is_anomaly ? d.actual : null));

    // Highlight selected anomaly
    const selectedValues = data.map((d) => {
      if (selectedAnomaly !== null && anomalies[selectedAnomaly]) {
        return d.date === anomalies[selectedAnomaly].date ? d.actual : null;
      }
      return null;
    });

    return {
      labels,
      datasets: [
        {
          label: "Actual",
          data: actualValues,
          borderColor: "#818cf8",
          backgroundColor: "rgba(129, 140, 248, 0.05)",
          borderWidth: 1.5,
          pointRadius: 0,
          tension: 0.3,
          order: 2,
        },
        {
          label: "Expected",
          data: expectedValues,
          borderColor: "rgba(100, 116, 139, 0.5)",
          backgroundColor: "transparent",
          borderWidth: 1.5,
          borderDash: [4, 4],
          pointRadius: 0,
          tension: 0.3,
          order: 3,
        },
        {
          label: "Upper Band",
          data: upperBand,
          borderColor: "rgba(167, 139, 250, 0.2)",
          backgroundColor: "rgba(167, 139, 250, 0.06)",
          borderWidth: 1,
          borderDash: [2, 2],
          pointRadius: 0,
          fill: false,
          tension: 0.3,
          order: 4,
        },
        {
          label: "Lower Band",
          data: lowerBand,
          borderColor: "rgba(167, 139, 250, 0.2)",
          backgroundColor: "rgba(167, 139, 250, 0.06)",
          borderWidth: 1,
          borderDash: [2, 2],
          pointRadius: 0,
          fill: "-1",
          tension: 0.3,
          order: 4,
        },
        {
          label: "Anomaly",
          data: anomalyValues,
          borderColor: "transparent",
          backgroundColor: "#f87171",
          borderWidth: 0,
          pointRadius: 7,
          pointHoverRadius: 10,
          pointStyle: "circle" as const,
          showLine: false,
          order: 0,
        },
        {
          label: "Selected",
          data: selectedValues,
          borderColor: "transparent",
          backgroundColor: "#fbbf24",
          borderWidth: 0,
          pointRadius: 11,
          pointHoverRadius: 13,
          pointStyle: "circle" as const,
          showLine: false,
          order: -1,
        },
      ],
    };
  }, [data, anomalies, selectedAnomaly]);

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      mode: "index" as const,
      intersect: false,
    },
    plugins: {
      legend: {
        position: "top" as const,
        labels: {
          color: "#94a3b8",
          font: { family: "'Inter', sans-serif", size: 11 },
          usePointStyle: true,
          padding: 16,
          filter: (item: { text: string }) => item.text !== "Selected",
        },
      },
      tooltip: {
        backgroundColor: "rgba(10, 10, 18, 0.95)",
        borderColor: "rgba(129, 140, 248, 0.3)",
        borderWidth: 1,
        titleColor: "#f1f5f9",
        bodyColor: "#94a3b8",
        bodyFont: { family: "'JetBrains Mono', monospace", size: 11 },
        padding: 12,
        cornerRadius: 8,
      },
    },
    scales: {
      x: {
        grid: { color: "rgba(148, 163, 184, 0.06)" },
        ticks: {
          color: "#64748b",
          font: { size: 10 },
          maxTicksLimit: 12,
          maxRotation: 0,
        },
      },
      y: {
        grid: { color: "rgba(148, 163, 184, 0.06)" },
        ticks: {
          color: "#64748b",
          font: { family: "'JetBrains Mono', monospace", size: 10 },
        },
      },
    },
    animation: {
      duration: 800,
      easing: "easeOutQuart" as const,
    },
  };

  return (
    <div className="chart-wrapper">
      <Line data={chartData} options={options} />
    </div>
  );
}
