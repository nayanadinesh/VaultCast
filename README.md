# VaultCast 🚀
### AI Predictive Forecasting Studio

VaultCast is an AI-powered forecasting dashboard that transforms raw time-series data into actionable business insights through forecasting, anomaly detection, scenario analysis, and structured AI-generated explanations — built for non-technical users who need honest, transparent predictions.

🔗 **Live Demo:** [VaultCast](https://vault-cast-gz9v.vercel.app/) 


---

## 🌟 Overview

VaultCast enables users to:

- Upload any CSV time-series dataset
- Generate forecasts using four models simultaneously
- Compare every model against a simple baseline to prove real value
- Detect anomalies with exact values, deviation percentages, and z-score severity
- Simulate what-if scenarios with interactive growth sliders and side-by-side comparisons
- Understand all results through structured AI summaries that always lead with real numbers

The system is designed to be **transparent, explainable, and trustworthy** — uncertainty is treated as useful planning information, not a warning.

## 🖼️ Screenshots

### 🏠 Home Screen
![Home Screen](./screenshots/HomeScreen.png)

### 📁 Upload CSV
![Upload CSV](./screenshots/Landing_UploadCSV.png)

### 📈 Forecast Dashboard
![Forecast 1](./screenshots/Forecast_1.png)
![Forecast 2](./screenshots/Forecast_2.png)
![Forecast 3](./screenshots/Forecast_3.png)

### 🤖 Forecast AI Summary
![Forecast Summary](./screenshots/Forecast_Summary.png)

### 🚨 Anomaly Detection
![Anomaly 1](./screenshots/Anomaly_1.png)
![Anomaly 2](./screenshots/Anomaly_2.png)

### 🤖 Anomaly AI Summary
![Anomaly Summary](./screenshots/Anomaly_Summary.png)

### 🔁 Scenario Comparison
![Scenario 1](./screenshots/Comparision_1.png)
![Scenario 2](./screenshots/Comparision_2.png)

### 🤖 Scenario AI Summary
![Scenario Summary](./screenshots/Comparision_Summary.png)

---

## 🧠 Key Features

### 📊 Multi-Model Forecasting
All four models run simultaneously on your uploaded data. The best fit is automatically identified by lowest MAPE:

| Model | Strength |
|-------|---------|
| **Prophet** | Trend + seasonality decomposition |
| **SARIMA** | Statistical time-series patterns |
| **XGBoost** | Machine learning on temporal features |
| **Ensemble** | Combined prediction from all models |

### 📉 Baseline Comparison
Every forecast is benchmarked against a naive baseline. The model gain percentage shown in the AI summary proves the model is adding real signal, not just repeating historical averages.

### 🚨 Anomaly Detection
- Flags unexpected spikes and dips visually on the chart with markers
- Shows actual vs expected value with exact deviation percentage and z-score severity rating
- Provides day-of-week context and a plain-English cause explanation
- Recommends a specific monitoring action with a concrete timeframe

### 🔁 Scenario Analysis
- Interactive growth rate slider from −30% to +50%
- Remove outliers toggle and seasonal pattern selector
- Optimistic, pessimistic, and baseline lines plotted side by side on the same chart
- Adjustable forecast horizon in weeks
- AI summary compares all scenarios with exact numbers from your data

### 🤖 AI-Generated Insights
Every view produces a structured four-part AI summary powered by Google Gemini. Each field leads with the real calculated number from your data, followed by a business-professional sentence, then a plain human explanation:

- **Trend** — direction and percentage, then what that momentum means for planning
- **Expected Range** — exact low and high bounds, then practical planning context
- **What This Means** — model gain or variance factor, then reliability explanation
- **Planning Insight** — specific number target, then one concrete action to take

### 📈 Model Comparison
| Metric | Meaning |
|--------|---------|
| RMSE | Absolute prediction error |
| MAE | Average absolute deviation |
| MAPE | Percentage error — most intuitive for non-technical users |

Best fit model is highlighted automatically. All metrics are formatted for readability in K and M scale where appropriate.

### 📄 PDF Report Generation
Download a detailed multi-page PDF report including forecast summary, model comparison table, anomaly insights, and scenario results.

---

## 📊 Output Examples

> All values shown are calculated dynamically from your uploaded CSV in real time. No numbers are hardcoded or estimated.

---

### 1. Forecast Output

**At-a-glance metrics bar:**
```
TREND          BOUNDARIES          CONFIDENCE      MODEL GAIN
+X.X%          XXk — XXk           XX%             +XX%
```

**Structured AI summary:**

**Trend**
X.X% upward. This represents the central probabilistic estimate for the period, indicating steady and predictable momentum to plan from.

**Expected Range**
XX,000 to XX,000. These boundaries define your planning window based on historical confidence level, providing a reliable resource ceiling.

**What This Means**
XX% accuracy gain over a simple average. By picking up specific seasonal patterns, this probabilistic estimate provides a much more reliable foundation than a simple average.

**Planning Insight**
XX,000 target ceiling. Ensuring your capacity and resource allocations can handle this peak will allow you to navigate the period with ease.

---

### 2. Anomaly Detection Output

**Anomaly list panel — one card per flagged data point:**
```
📍 [Day], [Date]                              +XXX.X%
   Actual: XXX.XX vs Expected: XXX.XX
   HIGH    z=X.XX

📍 [Day], [Date]                              −XX.X%
   Actual: XXX.XX vs Expected: XXX.XX
   HIGH    z=X.XX
```

**At-a-glance metrics bar:**
```
ACTUAL VALUE      STABLE BASELINE      VARIANCE      CONFIDENCE
X,XXX             X,XXX                +XX%          High
```

**Structured AI summary:**

**Trend**
X,XXX baseline. This figure represents the stable seven day average leading into this period, reflecting a typical and predictable window.

**Expected Range**
X,XXX actual vs X,XXX expected. This reflects a noticeable variance from the probabilistic expectation but remains within a manageable fluctuation range.

**What This Means**
Standard cycle influence. Natural variation on this day of the week often accounts for these shifts as activity follows a different weekly rhythm.

**Planning Insight**
X,XXX baseline target. A helpful next step is to monitor the next 48 hours to ensure values settle back toward the expected level.

---

### 3. Scenario Comparison Output

**Interactive controls panel:**
```
Forecast Horizon:   [slider]  X weeks
Scenario name:      Optimistic / Pessimistic / Custom
Growth rate:        [slider]  −30% to +50%
Remove outliers:    [toggle]
Seasonal pattern:   Keep Current / Flat / Last Year
```

**Chart:** Optimistic, Pessimistic, Baseline, and Historical lines plotted together on the same time axis.

**At-a-glance metrics bar:**
```
CENTRAL ESTIMATE      UPSIDE CEILING      SCENARIOS      CONFIDENCE
XX,XXX                XX,XXX              X              Stable
```

**Structured AI summary:**

**Trend**
XX,XXX baseline. The probabilistic alternatives show a steady divergence based on your growth assumptions, providing a clear map for expansion planning.

**Expected Range**
XX,XXX to XX,XXX spread. These probabilistic windows give you a stable set of benchmarks to choose between conservative and aggressive planning.

**What This Means**
Natural variation model. These scenarios provide a superior planning signal by showing the realistic spread of possible outcomes for the period.

**Planning Insight**
XX,XXX growth target. Aligning your operational targets around this probabilistic estimate ensures you are prepared for the upside scenario.

---

## 🏗️ Architecture

### Backend (FastAPI)
```
backend/
├── routers/      — forecast, anomaly, scenario, explain, export, upload
├── services/     — forecast_service, anomaly_service, gemini_service,
│                   scenario_service, pdf_service, data_service
├── models/       — Pydantic schemas
└── utils/        — helpers and metrics
```

### Frontend (Next.js + TypeScript)
```
frontend/src/
├── components/   — ForecastChart, AnomalyChart, AnomalyList, AISummary,
│                   ScenarioChart, ScenarioPanel, MetricsCard,
│                   ComparisonTable, DecompositionChart, InfoBar...
├── app/          — pages and routing
└── lib/          — API calls, types, helpers
```

---

## 🔄 Workflow

```
1. Upload CSV (date column + numeric column)
2. Auto-detect frequency and preprocess data
3. Run Prophet, SARIMA, XGBoost, Ensemble simultaneously
4. Compare all models against naive baseline — best fit highlighted
5. Detect anomalies using residual z-score analysis
6. Generate structured AI summaries via Gemini for each view
7. Simulate what-if scenarios with growth rate sliders
8. Visualise results with interactive charts and confidence bands
9. Export full PDF report
```

---

## 🛠️ Tech Stack

| Layer | Technologies |
|-------|-------------|
| **Frontend** | Next.js, TypeScript, Tailwind CSS |
| **Backend** | FastAPI, Pandas, Prophet, Statsmodels (SARIMA), XGBoost |
| **AI** | Google Gemini 2.5 Flash (free tier) |
| **Charts** | Plotly, Recharts |
| **Export** | ReportLab (PDF generation) |
| **Deployment** | Vercel (frontend) + Render (backend) |

---

## 🚀 Getting Started

### Backend
```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

---

## 📌 Data Requirements

Your CSV file should include:
- A **date column** (any standard date format)
- At least **one numeric column** to forecast

**Recommended:** Clean, consistent time-series data with 30+ rows (100+ ideal for best model accuracy).

---

## 💡 Design Philosophy

VaultCast is built around four principles:

- **Transparency** — decomposition charts show how the prediction was made, not just what it is
- **Honesty** — confidence intervals and baseline comparisons are front and centre
- **Explainability** — every output has a structured AI summary leading with real numbers
- **Calm UX** — uncertainty is framed as useful planning information, never as a warning

---

## 📈 Future Improvements

- Real-time data integration via API feeds
- Advanced hyperparameter tuning per model
- More granular scenario controls with custom event injection
- Live collaborative dashboards

---
