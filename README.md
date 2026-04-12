# VaultCast 🚀
### AI Predictive Forecasting Studio

VaultCast is an AI-powered forecasting dashboard that transforms raw time-series data into actionable business insights through forecasting, anomaly detection, scenario analysis, and human-readable explanations.

---

## 🌟 Overview

VaultCast enables users to:

- Upload CSV time-series data
- Generate forecasts using multiple models
- Detect anomalies in data
- Compare different forecasting approaches
- Simulate scenarios
- Understand results through AI-generated explanations

The system is designed to be **transparent, explainable, and user-friendly**, especially for non-technical users.

---

## 🧠 Key Features

### 📊 Multi-Model Forecasting
- **Prophet** — trend + seasonality
- **SARIMA** — statistical time-series
- **XGBoost** — machine learning
- **Ensemble** — combined prediction

### 🚨 Anomaly Detection
- Detects unusual spikes and drops
- Highlights abnormal behavior visually
- Provides contextual explanations

### 🔁 Scenario Analysis
- Simulate different conditions (growth, decline)
- Compare baseline vs. alternative scenarios
- Helps with decision planning

### 🤖 AI-Generated Insights
- Converts model outputs into plain-English summaries
- Explains trends, anomalies, and scenarios
- Uses a calm, business-friendly tone

### 📈 Model Comparison
| Metric | Meaning |
|--------|---------|
| RMSE | Absolute prediction error |
| MAE | Average absolute deviation |
| MAPE | % error (most intuitive) |

- RMSE & MAE are formatted for readability (K / M format)
- MAPE is used for intuitive percentage-based understanding

### 📄 Report Generation
Download a detailed multi-page PDF report including:
- Forecast summary
- Model comparison
- Anomaly insights
- Scenario results

---

## 🎯 Forecast Summary

VaultCast includes a **Forecast Summary section** to make predictions easy to understand:

- **Expected Trend** — stable / growth / variation
- **Planning Range** — safe range of values
- **Reassuring interpretation** — no panic over large values

> *"Performance is expected to remain stable over the selected period. Most values are likely to stay between 4.9M and 8.1M. These variations are a normal part of forecasting."*

---

## 🏗️ Architecture

### Backend (FastAPI)
Handles data processing and forecasting with a modular structure:
- `routers/` — API endpoints
- `services/` — business logic
- `models/` — schemas
- `utils/` — helpers & metrics
- **Gemini API** used for the explanation layer

### Frontend (Next.js)
Interactive dashboard UI with modular components:
- Forecast charts
- Metrics cards
- Comparison tables
- AI insights
- Scenario panels

---

## 🔄 Workflow

```
1. Upload CSV
2. Clean & preprocess data
3. Run multiple forecasting models
4. Evaluate performance
5. Generate AI insights
6. Visualize results
```

---

## 🛠️ Tech Stack

| Layer | Technologies |
|-------|-------------|
| **Frontend** | Next.js, TypeScript, Tailwind CSS |
| **Backend** | FastAPI, Pandas, Prophet, Statsmodels (SARIMA), XGBoost |
| **AI** | Google Gemini API |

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
- A **date column**
- At least **one numeric column**

**Recommended:** Clean, consistent time-series data with 30+ rows (100+ ideal).

---

## 💡 Design Philosophy

VaultCast is built around:

- **Transparency** over black-box predictions
- **Explainability** using AI
- **Calm and reassuring UX** for non-technical users
- **Business-friendly** interpretation of results
- **Real-world usability**

---

## 📈 Future Improvements

- Real-time data integration
- Advanced hyperparameter tuning
- More granular scenario controls
- Live dashboards

---

## 📄 License

This project is for educational and hackathon purposes.

---

> ❤️ Built with a focus on clarity, usability, and intelligent decision-making.
