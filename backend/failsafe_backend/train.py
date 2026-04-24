"""
train.py — FAILSAFE XGBoost Trainer (UCI Student Performance Dataset)
======================================================================
Dataset: student-mat.csv  (semicolon-separated — download from Kaggle)
Run from:  backend/failsafe_backend/
Command:   python train.py
Output:    prediction/ml/xgb_model.pkl
"""

import os
import sys
import pandas as pd
import numpy as np
from xgboost import XGBClassifier
from sklearn.model_selection import train_test_split, StratifiedKFold, cross_val_score
from sklearn.metrics import classification_report, roc_auc_score, ConfusionMatrixDisplay
import matplotlib.pyplot as plt
import joblib

# ── Path setup ────────────────────────────────────────────────────────────────
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, BASE_DIR)

from prediction.ml.preprocess import preprocess, FEATURE_COLS

# ── Paths ─────────────────────────────────────────────────────────────────────
DATA_PATH  = os.path.join(BASE_DIR, "data", "student.csv")
MODEL_PATH = os.path.join(BASE_DIR, "prediction", "ml", "xgb_model.pkl")
os.makedirs(os.path.dirname(MODEL_PATH), exist_ok=True)

print(f"📂 Reading data from: {DATA_PATH}")

# ── Load UCI dataset (semicolon-separated) ────────────────────────────────────
try:
    df = pd.read_csv(DATA_PATH, sep=";")
    print(f"✅ Loaded {len(df)} rows with {len(df.columns)} columns")
except Exception as e:
    raise FileNotFoundError(
        f"Could not load {DATA_PATH}\n"
        "Download student-mat.csv from Kaggle and rename it to student.csv\n"
        f"Error: {e}"
    )

print("Columns found:", df.columns.tolist())

# ── Create target column ──────────────────────────────────────────────────────
# G3 < 10 = at risk of failing (Portuguese grade scale is 0–20)
if "G3" in df.columns:
    df["target"] = (df["G3"] < 10).astype(int)
    print(f"\n📊 Target distribution (G3 < 10 = at risk):")
    print(df["target"].value_counts().rename({0: "Pass", 1: "At Risk"}))
else:
    raise ValueError("Column 'G3' not found. Please use the UCI student-mat.csv dataset.")

y = df["target"].copy()

# ── Preprocess ────────────────────────────────────────────────────────────────
X = preprocess(df)
print(f"\n🔥 Training features ({len(FEATURE_COLS)}): {FEATURE_COLS}")
print(f"   X shape: {X.shape}")

# ── Train / Test Split ────────────────────────────────────────────────────────
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42, stratify=y
)
print(f"\n✂️  Train: {len(X_train)} | Test: {len(X_test)}")

# ── Train XGBoost ─────────────────────────────────────────────────────────────
model = XGBClassifier(
    n_estimators=300,
    max_depth=5,
    learning_rate=0.03,
    subsample=0.8,
    colsample_bytree=0.8,
    min_child_weight=3,
    gamma=0.1,
    reg_alpha=0.1,
    reg_lambda=1.0,
    eval_metric="logloss",
    random_state=42,
)

model.fit(
    X_train, y_train,
    eval_set=[(X_test, y_test)],
    verbose=False,
)
print("\n✅ Training complete!")

# ── Evaluation ────────────────────────────────────────────────────────────────
y_pred = model.predict(X_test)
y_prob = model.predict_proba(X_test)[:, 1]

print("\n📈 Classification Report:")
print(classification_report(y_test, y_pred, target_names=["Pass", "At Risk"]))
auc = roc_auc_score(y_test, y_prob)
print(f"🎯 ROC-AUC Score: {auc:.4f}")

# ── Cross-validation ──────────────────────────────────────────────────────────
cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)
cv_scores = cross_val_score(model, X, y, cv=cv, scoring="roc_auc")
print(f"📊 5-Fold CV AUC: {cv_scores.mean():.4f} ± {cv_scores.std():.4f}")

# ── Save Model ────────────────────────────────────────────────────────────────
joblib.dump(model, MODEL_PATH)
print(f"\n💾 Model saved at: {MODEL_PATH}")
print("   Ready for production. Copy this file to prediction/ml/xgb_model.pkl")
