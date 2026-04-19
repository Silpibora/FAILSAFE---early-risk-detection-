import os
import joblib

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_PATH = os.path.join(BASE_DIR, "xgb_model.pkl")

def load_model():
    print("📂 Loading model from:", MODEL_PATH)
    return joblib.load(MODEL_PATH)
