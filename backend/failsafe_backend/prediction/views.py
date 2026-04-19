import pandas as pd
from rest_framework.decorators import api_view
from rest_framework.response import Response

from .ml.model import load_model
from .ml.preprocess import preprocess
# from .ml.explain import explain_prediction   # optional (disable for now)
from .ml.intervention import generate_intervention


@api_view(['POST'])
def predict_view(request):
    file = request.FILES.get('file')

    if not file:
        return Response({"error": "No file uploaded"}, status=400)

    print("📂 Received file:", file.name)

    df = pd.read_csv(file)
    print("📊 Data preview:\n", df.head())

    # ✅ Preprocess
    df_processed = preprocess(df.copy())

    # ✅ Load model
    model = load_model()

    # ✅ Predict
    predictions = model.predict(df_processed)

    # ✅ Generate interventions
    interventions = df_processed.apply(generate_intervention, axis=1)

    return Response({
        "predictions": predictions.tolist(),
        "interventions": interventions.tolist(),
        "explanations": []   # keep empty for now (SHAP later)
    })
