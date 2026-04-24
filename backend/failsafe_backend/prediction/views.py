import pandas as pd
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from .ml.model import load_model
from .ml.preprocess import preprocess
from .ml.explain import explain_prediction
from .ml.intervention import generate_intervention


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def predict_view(request):
    """
    Upload a CSV, run predictions, return results tied to the requesting user.
    Requires: Authorization: Bearer <access_token>
    """
    file = request.FILES.get("file")

    if not file:
        return Response({"error": "No file uploaded."}, status=400)

    # ── Read CSV (auto-detect ; vs , separator) ───────────────────────────
    try:
        raw_bytes = file.read(1024)
        sep = ";" if b";" in raw_bytes else ","
        file.seek(0)
        df_raw = pd.read_csv(file, sep=sep)
    except Exception as e:
        return Response({"error": f"Could not parse CSV: {e}"}, status=400)

    # ── Preprocess ────────────────────────────────────────────────────────────
    df_processed = preprocess(df_raw.copy())

    # ── Load model ────────────────────────────────────────────────────────────
    try:
        model = load_model()
    except FileNotFoundError as e:
        return Response({"error": str(e)}, status=503)

    # ── Predict ───────────────────────────────────────────────────────────────
    predictions  = model.predict(df_processed).tolist()
    probabilities = model.predict_proba(df_processed)[:, 1].tolist()

    # ── SHAP ─────────────────────────────────────────────────────────────────
    explanations = explain_prediction(model, df_processed)

    # ── Interventions ─────────────────────────────────────────────────────────
    interventions = [
        generate_intervention(df_processed.iloc[i], risk_score=probabilities[i])
        for i in range(len(df_processed))
    ]

    # ── Build student list ────────────────────────────────────────────────────
    students = []
    for i in range(len(predictions)):
        name = (
            str(df_raw["name"].iloc[i])
            if "name" in df_raw.columns
            else f"Student {i + 1}"
        )
        student_id = (
            str(df_raw["student_id"].iloc[i])
            if "student_id" in df_raw.columns
            else str(i + 1)
        )
        students.append({
            "id":           student_id,
            "name":         name,
            "risk":         int(predictions[i]),
            "probability":  round(float(probabilities[i]) * 100, 1),
            "intervention": interventions[i],
            "explanation":  explanations[i],
        })

    # ── Summary stats ────────────────────────────────────────────────────────
    total     = len(students)
    high_risk = sum(1 for s in students if s["risk"] == 1)
    critical  = sum(1 for s in students if s["probability"] >= 75)

    return Response({
        # ── User context (who ran this analysis) ──────────────────────────
        "uploaded_by": {
            "id":         request.user.id,
            "username":   request.user.username,
            "name":       request.user.get_full_name() or request.user.username,
            "role":       request.user.role,
            "department": request.user.department,
        },
        "summary": {
            "total":          total,
            "high_risk":      high_risk,
            "low_risk":       total - high_risk,
            "critical":       critical,
            "risk_percentage": round((high_risk / total) * 100, 1) if total else 0,
        },
        "students": students,
    })
