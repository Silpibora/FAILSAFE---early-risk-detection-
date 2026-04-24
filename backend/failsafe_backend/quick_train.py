"""
quick_train.py — Train FAILSAFE model from ANY student CSV in the data/ folder
Run from: backend/failsafe_backend/
Command:  python quick_train.py
"""
import os, sys, glob
import pandas as pd
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, BASE_DIR)

from prediction.ml.preprocess import preprocess, FEATURE_COLS
from xgboost import XGBClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import classification_report, roc_auc_score
import joblib

MODEL_PATH = os.path.join(BASE_DIR, "prediction", "ml", "xgb_model.pkl")

# ── Find any CSV in data/ ─────────────────────────────────────────────────────
data_dir = os.path.join(BASE_DIR, "data")
csvs = glob.glob(os.path.join(data_dir, "*.csv"))
if not csvs:
    raise FileNotFoundError(f"No CSV found in {data_dir}. Put student-por.csv or student-mat.csv there.")

data_path = csvs[0]
print(f"[+] Using: {data_path}")

# ── Load (auto-detect separator) ─────────────────────────────────────────────
with open(data_path, "rb") as f:
    sample = f.read(512)
sep = ";" if b";" in sample else ","
df = pd.read_csv(data_path, sep=sep)
print(f"[OK] Loaded {len(df)} rows, {len(df.columns)} columns")

# ── Target ────────────────────────────────────────────────────────────────────
if "G3" not in df.columns:
    raise ValueError("CSV must contain G3 column (final grade).")
df["target"] = (df["G3"] < 10).astype(int)
print(f"[>] At-risk: {df['target'].sum()} / {len(df)} students ({df['target'].mean()*100:.1f}%)")

y = df["target"]
X = preprocess(df)
print(f"[>>] Feature shape: {X.shape}")
print(f"   Columns: {X.columns.tolist()}")

# ── Train ─────────────────────────────────────────────────────────────────────
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42, stratify=y
)

model = XGBClassifier(
    n_estimators=300, max_depth=5, learning_rate=0.03,
    subsample=0.8, colsample_bytree=0.8, min_child_weight=3,
    gamma=0.1, reg_alpha=0.1, reg_lambda=1.0,
    eval_metric="logloss", random_state=42,
)
model.fit(X_train, y_train, eval_set=[(X_test, y_test)], verbose=False)

# ── Evaluate ──────────────────────────────────────────────────────────────────
y_pred = model.predict(X_test)
y_prob = model.predict_proba(X_test)[:, 1]
print("\n[REPORT]")
print(classification_report(y_test, y_pred, target_names=["Pass", "At Risk"]))
print(f"[AUC] ROC-AUC: {roc_auc_score(y_test, y_prob):.4f}")

# ── Save ──────────────────────────────────────────────────────────────────────
os.makedirs(os.path.dirname(MODEL_PATH), exist_ok=True)
joblib.dump(model, MODEL_PATH)
print(f"\n[SAVED] Model saved --> {MODEL_PATH}")
print("[DONE] Restart the Django server and you are good to go!")
