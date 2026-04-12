import io
import base64
import datetime
from reportlab.lib import colors
from reportlab.lib.pagesizes import letter
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Image, Table, TableStyle, PageBreak
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch

def _format_ai_insight(data):
    """Helper to format AI insight into a string for PDF output."""
    if not data:
        return ""
    if isinstance(data, str):
        return data.replace('\n', '<br/>')
    
    # Data is a dictionary (AISummaryData)
    lines = []
    
    # 1. Add metrics/data points if available
    metrics = data.get('metrics', {})
    if metrics:
        metric_str = " | ".join([f"{k}: {v}" for k, v in metrics.items()])
        lines.append(f"<font color='#1D9E75'><b>Key Data:</b> {metric_str}</font>")
    
    # 2. Add sections
    sections = [
        ('Trend', 'trend'),
        ('Range', 'range'),
        ('Explanation', 'explanation'),
        ('Planning', 'planning')
    ]
    for label, key in sections:
        val = data.get(key)
        if not val and key == 'explanation':
            val = data.get('meaning')
        
        if val:
            # Clean up potential label prefix in value if Gemini included it
            v_str = str(val)
            clean_val = v_str.split(':', 1)[-1].strip() if (':' in v_str[:15] and len(v_str) > 0) else v_str
            lines.append(f"<b>{label}:</b> {clean_val}")
            
    return "<br/><br/>".join(lines) if lines else str(data)

def generate_pdf(req):
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=letter,
                            rightMargin=40, leftMargin=40,
                            topMargin=40, bottomMargin=40)
    
    styles = getSampleStyleSheet()
    title_style = ParagraphStyle(
        name='MainTitle', 
        parent=styles['Heading1'],
        fontSize=24,
        spaceAfter=20,
        textColor=colors.HexColor("#333333")
    )
    subtitle_style = ParagraphStyle(
        name='SubTitle', 
        parent=styles['Heading2'],
        fontSize=18,
        spaceAfter=15,
        textColor=colors.HexColor("#4f46e5")
    )
    subheading_style = ParagraphStyle(
        name='SubHeading', 
        parent=styles['Heading3'],
        fontSize=14,
        spaceAfter=10,
        textColor=colors.HexColor("#333333")
    )
    text_style = styles['Normal']
    text_style.spaceAfter = 8
    text_style.leading = 14
    
    Story = []
    
    # --- 1. Report Header ---
    Story.append(Paragraph("VaultCast Forecast Report", title_style))
    Story.append(Paragraph("AI Predictive Forecasting Dashboard", text_style))
    Story.append(Spacer(1, 10))
    Story.append(Paragraph(f"<b>Dataset:</b> {req.dataset_name}", text_style))
    Story.append(Paragraph(f"<b>Generated on:</b> {datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S')}", text_style))
    Story.append(Spacer(1, 20))
    
    # Extracted data
    forecast_data = req.forecast_data or {}
    anomaly_data = req.anomaly_data or {}
    scenario_data = req.scenario_data or {}
    ai_sum = req.ai_summary
    
    metrics = forecast_data.get('metrics', {})
    
    # Identify best model
    best_model = None
    if metrics:
        best_model = min(metrics.keys(), key=lambda k: metrics[k].get('rmse', float('inf')))
        
    # --- 2. Executive Summary ---
    Story.append(Paragraph("Executive Summary", subtitle_style))
    sum_text = "This report details the predictive behavior, anomaly instances and scenario projections for the provided dataset."
    if best_model:
        sum_text += f" Based on the cross-validation metrics, the <b>{best_model.capitalize()}</b> model performed the best."
    if anomaly_data:
        total_anomalies = anomaly_data.get('summary', {}).get('total_anomalies', 0)
        sum_text += f" There were {total_anomalies} anomalies detected in the historical series."
        
    Story.append(Paragraph(sum_text, text_style))
    Story.append(Spacer(1, 10))
    
    if ai_sum and ai_sum.forecast:
        Story.append(Paragraph("<b>AI Forecast Insight:</b>", subheading_style))
        Story.append(Paragraph(_format_ai_insight(ai_sum.forecast), text_style))
        Story.append(Spacer(1, 10))

    Story.append(PageBreak())
    
    # --- 3 & 4. Forecast Overview & Metrics Comparison ---
    if forecast_data or req.forecast_image:
        Story.append(Paragraph("Forecast Overview", subtitle_style))
        if req.forecast_image:
            _add_image(Story, req.forecast_image)
            
        if metrics:
            Story.append(Paragraph("Model Metrics Comparison", subheading_style))
            table_data = [['Model', 'MAE', 'RMSE', 'MAPE (%)']]
            for m_name, m_vals in metrics.items():
                name_display = m_name.capitalize()
                if m_name == best_model:
                    name_display += " (Best)"
                
                mae = f"{m_vals.get('mae', 0):.2f}"
                rmse = f"{m_vals.get('rmse', 0):.2f}"
                mape = f"{m_vals.get('mape', 0):.2f}"
                table_data.append([name_display, mae, rmse, mape])
                
            t = Table(table_data, colWidths=[2*inch, 1.2*inch, 1.2*inch, 1.2*inch])
            t.setStyle(TableStyle([
                ('BACKGROUND', (0,0), (-1,0), colors.HexColor("#4f46e5")),
                ('TEXTCOLOR', (0,0), (-1,0), colors.whitesmoke),
                ('ALIGN', (0,0), (-1,-1), 'CENTER'),
                ('FONTNAME', (0,0), (-1,0), 'Helvetica-Bold'),
                ('BOTTOMPADDING', (0,0), (-1,0), 12),
                ('BACKGROUND', (0,1), (-1,-1), colors.HexColor("#f3f4f6")),
                ('GRID', (0,0), (-1,-1), 1, colors.HexColor("#e5e7eb")),
            ]))
            Story.append(t)
            Story.append(Spacer(1, 20))
        Story.append(PageBreak())

    # --- 5. Anomaly Detection Section ---
    if anomaly_data or req.anomaly_image:
        Story.append(Paragraph("Anomaly Detection", subtitle_style))
        if req.anomaly_image:
            _add_image(Story, req.anomaly_image)
        
        if anomaly_data:
            summary = anomaly_data.get('summary', {})
            Story.append(Paragraph(f"<b>Total Anomalies:</b> {summary.get('total_anomalies', 0)}", text_style))
            high = summary.get('high_severity', 0)
            Story.append(Paragraph(f"<b>High Severity:</b> {high}", text_style))
            
            anomalies = anomaly_data.get('anomalies', [])
            if anomalies:
                Story.append(Spacer(1, 10))
                Story.append(Paragraph("<b>Recent Anomalies:</b>", subheading_style))
                for a in anomalies[:10]: # limit to 10
                    dt = a.get('date', '')
                    val = a.get('actual', 0)
                    dev = a.get('deviation_from_expected', 0)
                    Story.append(Paragraph(f"• {dt}: Value {val:.2f} (Deviated by {dev:.1f}%)", text_style))

        if ai_sum and ai_sum.anomaly:
            Story.append(Spacer(1, 10))
            Story.append(Paragraph("<b>AI Anomaly Insight:</b>", subheading_style))
            Story.append(Paragraph(_format_ai_insight(ai_sum.anomaly), text_style))
            
        Story.append(PageBreak())

    # --- 6. Scenario Analysis Section ---
    if scenario_data or req.scenario_image:
        Story.append(Paragraph("Scenario Analysis", subtitle_style))
        if req.scenario_image:
            _add_image(Story, req.scenario_image)
            
        if ai_sum and ai_sum.scenario:
            Story.append(Paragraph("<b>AI Scenario Insight:</b>", subheading_style))
            Story.append(Paragraph(_format_ai_insight(ai_sum.scenario), text_style))
            
        Story.append(PageBreak())

    # --- 7. Model Explanation Section ---
    Story.append(Paragraph("Model Methodology Explanations", subtitle_style))
    Story.append(Paragraph("<b>Prophet:</b> Specialized for business time-series with strong seasonal effects.", text_style))
    Story.append(Paragraph("<b>SARIMA:</b> Statistical model capturing lag patterns and seasonal autocorrelations.", text_style))
    Story.append(Paragraph("<b>XGBoost:</b> Machine learning tree-based model useful for non-linear relationships.", text_style))
    Story.append(Paragraph("<b>Ensemble:</b> Combines the strengths of the individual models to minimize overall variance.", text_style))
    Story.append(Spacer(1, 20))

    # --- 8. Conclusion ---
    Story.append(Paragraph("Conclusion", subtitle_style))
    conclusion = "This report highlights the projected trends based on the current data state."
    if best_model:
        conclusion += f" For operational decision-making, we recommend relying primarily on the {best_model.capitalize()} model's trajectory, while factoring in the highlighted anomalies and considering the alternative scenarios configured in the dashboard."
    Story.append(Paragraph(conclusion, text_style))
    Story.append(Paragraph("<b>Key Takeaway:</b> Ensure appropriate buffers are set up around predicted volatility windows.", text_style))
    
    doc.build(Story)
    
    pdf_value = buffer.getvalue()
    buffer.close()
    return pdf_value

def _add_image(Story, image_b64):
    try:
        if "," in image_b64:
            image_b64 = image_b64.split(",")[1]
        img_data = base64.b64decode(image_b64)
        img_io = io.BytesIO(img_data)
        img = Image(img_io)
        
        max_width = 7 * inch
        if img.drawWidth > max_width:
            ratio = max_width / img.drawWidth
        else:
            ratio = 1
        img.drawWidth = img.drawWidth * ratio
        img.drawHeight = img.drawHeight * ratio
        
        Story.append(img)
        Story.append(Spacer(1, 14))
    except Exception as e:
        Story.append(Paragraph(f"<i>(Error loading chart graphic)</i>", getSampleStyleSheet()['Normal']))
        Story.append(Spacer(1, 10))
