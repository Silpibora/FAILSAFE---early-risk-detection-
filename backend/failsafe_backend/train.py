import pandas as pd
from xgboost import XGBClassifier
import joblib
import os
import sys

# Fix import
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
sys.path.append(BASE_DIR)

from prediction.ml.preprocess import preprocess

# Paths
data_path = os.path.join(BASE_DIR, "data", "student.csv")
model_path = os.path.join(BASE_DIR, "prediction", "ml", "xgb_model.pkl")

os.makedirs(os.path.dirname(model_path), exist_ok=True)

print("📂 Reading from:", data_path)

# Load data
df = pd.read_csv(data_path)

# Preprocess
df_processed = preprocess(df.copy())

X = df_processed
y = df["target"]

print("🔥 Training columns:", X.columns.tolist())

# Train model
model = XGBClassifier()
model.fit(X, y)

# Save model
joblib.dump(model, model_path)

print("✅ Model saved at:", model_path)
