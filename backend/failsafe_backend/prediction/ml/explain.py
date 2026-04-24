import shap
import numpy as np


def explain_prediction(model, df_processed):
    """
    Generate per-student SHAP explanations using TreeExplainer
    (correct explainer for XGBoost/LightGBM/CatBoost trees).

    Returns
    -------
    list of dicts  — each dict maps feature_name -> shap_value for one student.
    """
    try:
        explainer = shap.TreeExplainer(model)
        shap_values = explainer.shap_values(df_processed)

        # shap_values shape: (n_samples, n_features)
        feature_names = df_processed.columns.tolist()
        result = []
        for row in shap_values:
            result.append(
                {
                    feat: round(float(val), 4)
                    for feat, val in zip(feature_names, row)
                }
            )
        return result
    except Exception as e:
        print(f"[SHAP] Explanation failed: {e}")
        return [{}] * len(df_processed)
