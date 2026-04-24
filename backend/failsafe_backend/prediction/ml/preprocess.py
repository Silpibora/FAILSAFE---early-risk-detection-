import pandas as pd
import numpy as np

# ── Actual UCI Student Performance Dataset columns ───────────────────────────
# These are the features the model is trained on.
# Order MUST match training exactly.
FEATURE_COLS = [
    # Numeric
    "age", "Medu", "Fedu", "traveltime", "studytime",
    "failures", "famrel", "freetime", "goout",
    "Dalc", "Walc", "health", "absences", "G1", "G2",
    # Binary-encoded yes/no columns
    "address_enc",    # U=0, R=1
    "schoolsup_enc",  # yes=1, no=0
    "famsup_enc",
    "paid_enc",
    "activities_enc",
    "higher_enc",
    "internet_enc",
    "romantic_enc",
]

# ── Yes/No columns that need 1/0 encoding ────────────────────────────────────
YES_NO_COLS = {
    "schoolsup":  "schoolsup_enc",
    "famsup":     "famsup_enc",
    "paid":       "paid_enc",
    "activities": "activities_enc",
    "higher":     "higher_enc",
    "internet":   "internet_enc",
    "romantic":   "romantic_enc",
}


def preprocess(df: pd.DataFrame) -> pd.DataFrame:
    """
    Preprocess the UCI Student Performance CSV into model-ready features.

    Handles:
    - Semicolon or comma separated (auto-detected externally before this call)
    - Binary encoding of yes/no and address columns
    - Missing column backfill with sensible defaults
    - Returns exactly FEATURE_COLS in fixed order

    Parameters
    ----------
    df : Raw DataFrame from CSV upload or training file.

    Returns
    -------
    DataFrame with exactly the columns in FEATURE_COLS, in correct order.
    """
    df = df.copy()

    # ── Encode address: U (Urban) → 0, R (Rural) → 1 ─────────────────────
    if "address" in df.columns:
        df["address_enc"] = df["address"].map({"U": 0, "R": 1}).fillna(0)
    elif "address_enc" not in df.columns:
        df["address_enc"] = 0

    # ── Encode yes/no columns → 1/0 ──────────────────────────────────────
    for raw_col, enc_col in YES_NO_COLS.items():
        if raw_col in df.columns:
            df[enc_col] = df[raw_col].map(
                {"yes": 1, "no": 0, "1": 1, "0": 0, 1: 1, 0: 0}
            ).fillna(0).astype(int)
        elif enc_col not in df.columns:
            df[enc_col] = 0

    # ── Fill NaN in numeric columns with median-like defaults ─────────────
    defaults = {
        "age": 17, "Medu": 2, "Fedu": 2, "traveltime": 1,
        "studytime": 2, "failures": 0, "famrel": 3, "freetime": 3,
        "goout": 3, "Dalc": 1, "Walc": 1, "health": 3,
        "absences": 0, "G1": 10, "G2": 10,
    }
    for col, default in defaults.items():
        if col not in df.columns:
            df[col] = default
        else:
            df[col] = pd.to_numeric(df[col], errors="coerce").fillna(default)

    # ── Select only model features in fixed order ─────────────────────────
    return df[FEATURE_COLS]
