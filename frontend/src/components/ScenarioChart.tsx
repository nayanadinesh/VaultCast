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
import { ScenarioResponse } from "@/lib/types";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Filler, Tooltip, Legend);

const SCENARIO_COLORS = ["#34d399", "#fbbf24", "#f472b6"];

interface ScenarioChartProps {
  data: ScenarioResponse;
}

export default function ScenarioChart({ data }: ScenarioChartProps) {
  const chartData = useMemo(() => {
    const historicalDates = data.historical.map((h) => h.date);
    const forecastDates = data.baseline.forecast.map((f) => f.date);
    const allDates = [...historicalDates, ...forecastDates];

    const labels = allDates.map((d) => {
      const date = new Date(d);
      return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
    });

    // Historical line
    const historicalValues = [
      ...data.historical.map((h) => h.value),
      ...new Array(forecastDates.length).fill(null),
    ];

    // Baseline forecast
    const baselineValues = [
      ...new Array(historicalDates.length - 1).fill(null),
      data.historical[data.historical.length - 1]?.value ?? null,
      ...data.baseline.forecast.map((f) => f.yhat),
    ];

    const datasets: Array<{
      label: string;
      data: (number | null)[];
      borderColor: string;
      backgroundColor: string;
      borderWidth: number;
      pointRadius: number;
      borderDash?: number[];
      tension: number;
      order: number;
    }> = [
      {
        label: "Historical",
        data: historicalValues,
        borderColor: "#818cf8",
        backgroundColor: "rgba(129, 140, 248, 0.05)",
        borderWidth: 2,
        pointRadius: 0,
        tension: 0.3,
        order: 2,
      },
      {
        label: "Baseline",
        data: baselineValues,
        borderColor: "#a78bfa",
        backgroundColor: "transparent",
        borderWidth: 2,
        borderDash: [6, 4],
        pointRadius: 0,
        tension: 0.3,
        order: 1,
      },
    ];

    // Scenario lines
    data.scenarios.forEach((sc, idx) => {
      const color = SCENARIO_COLORS[idx % SCENARIO_COLORS.length];
      const scenarioValues = [
        ...new Array(historicalDates.length - 1).fill(null),
        data.historical[data.historical.length - 1]?.value ?? null,
        ...sc.forecast.map((f) => f.yhat),
      ];

      datasets.push({
        label: sc.name,
        data: scenarioValues,
        borderColor: color,
        backgroundColor: "transparent",
        borderWidth: 2,
        borderDash: [4, 3],
        pointRadius: 0,
        tension: 0.3,
        order: 0,
      });
    });

    return { labels, datasets };
  }, [data]);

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
          pointStyle: "line" as const,
          padding: 16,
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
