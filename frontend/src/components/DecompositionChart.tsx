"use client";

import { useMemo } from "react";
import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
} from "chart.js";
import { ComponentData } from "@/lib/types";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend);

interface DecompositionChartProps {
  components: Record<string, ComponentData[]>;
}

const COMPONENT_COLORS: Record<string, string> = {
  trend: "#818cf8",
  weekly_seasonality: "#34d399",
  yearly_seasonality: "#fbbf24",
};

const COMPONENT_LABELS: Record<string, string> = {
  trend: " Trend",
  weekly_seasonality: " Weekly Pattern",
  yearly_seasonality: " Yearly Pattern",
};

export default function DecompositionChart({ components }: DecompositionChartProps) {
  const componentKeys = Object.keys(components);

  const charts = useMemo(() => {
    return componentKeys.map((key) => {
      const data = components[key];
      const labels = data.map((d) => {
        const date = new Date(d.date);
        return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
      });

      return {
        key,
        label: COMPONENT_LABELS[key] || key,
        chartData: {
          labels,
          datasets: [
            {
              label: COMPONENT_LABELS[key] || key,
              data: data.map((d) => d.value),
              borderColor: COMPONENT_COLORS[key] || "#818cf8",
              backgroundColor: `${COMPONENT_COLORS[key] || "#818cf8"}15`,
              borderWidth: 1.5,
              pointRadius: 0,
              tension: 0.3,
              fill: true,
            },
          ],
        },
      };
    });
  }, [components, componentKeys]);

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: "rgba(10, 10, 18, 0.95)",
        borderColor: "rgba(129, 140, 248, 0.3)",
        borderWidth: 1,
        titleColor: "#f1f5f9",
        bodyColor: "#94a3b8",
        bodyFont: { family: "'JetBrains Mono', monospace", size: 11 },
        padding: 10,
        cornerRadius: 8,
      },
    },
    scales: {
      x: {
        grid: { color: "rgba(148, 163, 184, 0.04)" },
        ticks: {
          color: "#64748b",
          font: { size: 9 },
          maxTicksLimit: 8,
          maxRotation: 0,
        },
      },
      y: {
        grid: { color: "rgba(148, 163, 184, 0.04)" },
        ticks: {
          color: "#64748b",
          font: { family: "'JetBrains Mono', monospace", size: 9 },
        },
      },
    },
    animation: {
      duration: 600,
      easing: "easeOutQuart" as const,
    },
  };

  if (charts.length === 0) {
    return (
      <div style={{ padding: 20, textAlign: "center", color: "var(--text-tertiary)", fontSize: "0.85rem" }}>
        No decomposition data available
      </div>
    );
  }

  return (
    <div style={{ display: "grid", gap: 20 }}>
      {charts.map((chart) => (
        <div key={chart.key}>
          <div style={{ fontSize: "0.8rem", fontWeight: 600, color: "var(--text-secondary)", marginBottom: 8 }}>
            {chart.label}
          </div>
          <div style={{ height: 140 }}>
            <Line data={chart.chartData} options={options} />
          </div>
        </div>
      ))}
    </div>
  );
}
