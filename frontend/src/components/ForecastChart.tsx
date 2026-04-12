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
import { ForecastResponse } from "@/lib/types";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Filler, Tooltip, Legend);

interface ForecastChartProps {
  data: ForecastResponse;
  showBaseline: boolean;
  showBands: boolean;
  visibleModels?: Record<string, boolean>;
}

export default function ForecastChart({ data, showBaseline, showBands, visibleModels }: ForecastChartProps) {
  const chartData = useMemo(() => {
    // Combine historical + forecast dates
    const historicalDates = data.historical.map((h) => h.date);
    const forecastDates = data.forecast.map((f) => f.date);
    const allDates = [...historicalDates, ...forecastDates];

    // Historical values (null-fill for forecast period)
    const historicalValues = [
      ...data.historical.map((h) => h.value),
      ...new Array(forecastDates.length).fill(null),
    ];

    // Baseline
    const baselineNaive = showBaseline
      ? [
          ...new Array(historicalDates.length - 1).fill(null),
          data.historical[data.historical.length - 1]?.value ?? null,
          ...data.baseline.map((b) => b.naive),
        ]
      : [];

    const baselineSMA = showBaseline
      ? [
          ...new Array(historicalDates.length - 1).fill(null),
          data.historical[data.historical.length - 1]?.value ?? null,
          ...data.baseline.map((b) => b.sma),
        ]
      : [];

    // Format labels (show month/day)
    const labels = allDates.map((d) => {
      const date = new Date(d);
      return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
    });

    const datasets: any[] = [
      {
        label: "Historical",
        data: historicalValues,
        borderColor: "#818cf8",
        backgroundColor: "rgba(129, 140, 248, 0.1)",
        borderWidth: 2,
        pointRadius: 0,
        tension: 0.3,
        order: 2,
      },
    ];

    const activeModels = visibleModels 
      ? Object.entries(visibleModels).filter(([, v]) => v).map(([k]) => k)
      : ["prophet"];

    type ModelStylesType = { [key: string]: { color: string; bg: string; dash?: number[]; width: number } };
    const ModelStyles: ModelStylesType = {
      prophet: { color: "#a78bfa", bg: "rgba(167, 139, 250, 0.1)", dash: [6, 4], width: 2.5 },
      sarima: { color: "#38bdf8", bg: "rgba(56, 189, 248, 0.1)", dash: [4, 4], width: 2 },
      xgboost: { color: "#fbbf24", bg: "rgba(251, 191, 36, 0.1)", dash: [4, 4], width: 2 },
      ensemble: { color: "#34d399", bg: "rgba(52, 211, 153, 0.1)", width: 3.5 }, // Solid thick line to emphasize
    };

    const forecastsDict: Record<string, any> = data.forecasts || { prophet: { forecast: data.forecast } };

    const hexToRgb = (hex: string) => {
      const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
      return result ? `${parseInt(result[1], 16)}, ${parseInt(result[2], 16)}, ${parseInt(result[3], 16)}` : "167, 139, 250";
    };

    activeModels.forEach((modelKey) => {
      const modelData = forecastsDict[modelKey];
      if (!modelData) return;
      const pts = Array.isArray(modelData) ? modelData : modelData.forecast;

      const fValues = [
        ...new Array(historicalDates.length - 1).fill(null),
        data.historical[data.historical.length - 1]?.value ?? null,
        ...pts.map((f: any) => f.yhat),
      ];

      const style = ModelStyles[modelKey] || ModelStyles.prophet;
      const labelName = modelKey.charAt(0).toUpperCase() + modelKey.slice(1);

      datasets.push({
        label: `${labelName} Forecast`,
        data: fValues,
        borderColor: style.color,
        backgroundColor: style.bg,
        borderWidth: style.width,
        borderDash: style.dash,
        pointRadius: 0,
        tension: 0.3,
        order: 1,
      });

      if (showBands) {
        let upperArray: number[] = [];
        let lowerArray: number[] = [];
        
        if (pts.length > 0 && pts[0].yhat_upper !== undefined) {
          upperArray = pts.map((f: any) => f.yhat_upper);
          lowerArray = pts.map((f: any) => f.yhat_lower);
        } else if (!Array.isArray(modelData) && modelData.upper && modelData.lower) {
          upperArray = modelData.upper;
          lowerArray = modelData.lower;
        }

        if (upperArray.length > 0) {
          const uBand = [
            ...new Array(historicalDates.length - 1).fill(null),
            data.historical[data.historical.length - 1]?.value ?? null,
            ...upperArray,
          ];
          const lBand = [
            ...new Array(historicalDates.length - 1).fill(null),
            data.historical[data.historical.length - 1]?.value ?? null,
            ...lowerArray,
          ];
          const rgb = hexToRgb(style.color);

          datasets.push(
            {
              label: `${labelName} Upper`,
              data: uBand,
              borderColor: `rgba(${rgb}, 0.25)`,
              backgroundColor: `rgba(${rgb}, 0.05)`,
              borderWidth: 1,
              borderDash: [3, 3],
              pointRadius: 0,
              fill: false,
              tension: 0.3,
              order: 3,
            },
            {
              label: `${labelName} Lower`,
              data: lBand,
              borderColor: `rgba(${rgb}, 0.25)`,
              backgroundColor: `rgba(${rgb}, 0.05)`,
              borderWidth: 1,
              borderDash: [3, 3],
              pointRadius: 0,
              fill: "-1",
              tension: 0.3,
              order: 3,
            }
          );
        }
      }
    });

    if (showBaseline && baselineNaive.length > 0) {
      datasets.push({
        label: "Naive Baseline",
        data: baselineNaive,
        borderColor: "rgba(100, 116, 139, 0.6)",
        backgroundColor: "transparent",
        borderWidth: 1.5,
        borderDash: [8, 4],
        pointRadius: 0,
        tension: 0,
        order: 4,
      });
      datasets.push({
        label: "SMA Baseline",
        data: baselineSMA,
        borderColor: "rgba(100, 116, 139, 0.4)",
        backgroundColor: "transparent",
        borderWidth: 1.5,
        borderDash: [4, 4],
        pointRadius: 0,
        tension: 0,
        order: 4,
      });
    }

    return { labels, datasets };
  }, [data, showBaseline, showBands, visibleModels]);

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
        titleFont: { family: "'Inter', sans-serif", size: 12, weight: 600 as const },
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
          font: { family: "'Inter', sans-serif", size: 10 },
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
