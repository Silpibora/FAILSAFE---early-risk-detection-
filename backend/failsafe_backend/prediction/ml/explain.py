import shap

def explain_prediction(model, df):
    explainer = shap.Explainer(model)
    shap_values = explainer(df)
    return shap_values.values.tolist()
