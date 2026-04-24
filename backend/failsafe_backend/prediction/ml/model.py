import os
import joblib

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_PATH = os.path.join(BASE_DIR, "xgb_model.pkl")


def load_model():
    """Load the trained XGBoost model from disk."""
    if not os.path.exists(MODEL_PATH):
        raise FileNotFoundError(
            f"Model file not found at {MODEL_PATH}. "
            "Please train the model first by running train.py."
        )
    print("[model] Loading from:", MODEL_PATH)
    return joblib.load(MODEL_PATH)
