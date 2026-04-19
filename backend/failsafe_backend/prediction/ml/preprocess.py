def preprocess(df):
    df["attendance_rate"] = df["attendance"] / df["total_classes"]
    df["assignment_rate"] = df["assignments_done"] / df["assignments_total"]

    df = df.fillna(0)

    if "target" in df.columns:
        df = df.drop("target", axis=1)

    return df
