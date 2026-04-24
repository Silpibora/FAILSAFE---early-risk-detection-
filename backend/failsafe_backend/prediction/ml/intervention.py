def generate_intervention(row, risk_score: float = 0.5) -> dict:
    """
    Generate a personalised intervention plan using actual UCI dataset features.

    Parameters
    ----------
    row        : pandas Series — one preprocessed row (FEATURE_COLS values).
    risk_score : float — predicted failure probability (0-1).

    Returns
    -------
    dict: { level, actions, counselling, study_plan }
    """
    actions = []
    counselling = False

    # ── Absences ──────────────────────────────────────────────────────────
    absences = float(row.get("absences", 0))
    if absences > 15:
        actions.append("⚠️ High absences — mandatory attendance counselling")
        counselling = True
    elif absences > 8:
        actions.append("📅 Reduce absences — attend at least 90% of classes")

    # ── Past Failures ─────────────────────────────────────────────────────
    failures = int(row.get("failures", 0))
    if failures >= 3:
        actions.append("🔄 3+ past failures — enroll in remedial / repeat programme")
        counselling = True
    elif failures == 2:
        actions.append("🔄 Consider subject-specific tutoring for repeated failures")
    elif failures == 1:
        actions.append("📌 Schedule mentoring session — review cause of past failure")

    # ── Study Time ────────────────────────────────────────────────────────
    studytime = float(row.get("studytime", 2))
    if studytime < 2:
        actions.append("⏱️ Increase study time to at least 2–5 hrs/week")
    elif studytime == 1:
        actions.append("⏱️ Critical: student studies < 2 hrs/week — create study schedule")

    # ── Grade Trend (G1 → G2) ────────────────────────────────────────────
    g1 = float(row.get("G1", 10))
    g2 = float(row.get("G2", 10))
    if g2 < g1 - 2:
        actions.append("📉 Grade is declining — identify problem topics with teacher")
    if g2 < 8:
        actions.append("📚 Critically low grade — enroll in peer tutoring sessions")
    if g1 < 10 and g2 < 10:
        actions.append("🎯 Consistently underperforming — set weekly measurable goals")

    # ── Alcohol Consumption ───────────────────────────────────────────────
    dalc = float(row.get("Dalc", 1))   # workday alcohol use (1–5)
    walc = float(row.get("Walc", 1))   # weekend alcohol use (1–5)
    if dalc >= 3 or walc >= 4:
        actions.append("🚨 High alcohol use — refer to student wellness programme")
        counselling = True

    # ── Going Out / Social Life ───────────────────────────────────────────
    goout = float(row.get("goout", 3))
    if goout >= 4 and studytime <= 2:
        actions.append("🏠 High social activity vs low study time — time management workshop")

    # ── Health ───────────────────────────────────────────────────────────
    health = float(row.get("health", 3))
    if health <= 2:
        actions.append("🏥 Poor health status — refer to student health centre")
        counselling = True

    # ── Higher Education Goal ─────────────────────────────────────────────
    higher = int(row.get("higher_enc", 1))
    if higher == 0:
        actions.append("🎓 Student doesn't aspire to higher education — motivation counselling")
        counselling = True

    # ── Internet Access ───────────────────────────────────────────────────
    internet = int(row.get("internet_enc", 1))
    if internet == 0:
        actions.append("💻 No internet at home — connect to institution's digital lab")

    # ── Extra support already in place ───────────────────────────────────
    schoolsup = int(row.get("schoolsup_enc", 0))
    if schoolsup == 0 and risk_score >= 0.5:
        actions.append("🏫 Request school extra educational support (schoolsup)")

    if not actions:
        actions.append("✅ Student performing well — maintain current habits")

    # ── Risk Level ────────────────────────────────────────────────────────
    if risk_score >= 0.75:
        level = "Critical"
    elif risk_score >= 0.55:
        level = "High"
    elif risk_score >= 0.35:
        level = "Moderate"
    else:
        level = "Low"

    # ── Study Plan ────────────────────────────────────────────────────────
    if level == "Critical":
        study_plan = (
            "Immediate action: Daily 1-hour focused study + weekly faculty check-in. "
            "Attend all extra classes. Counsellor referral within 48 hours."
        )
    elif level == "High":
        study_plan = (
            "Structured plan: 2–3 hrs study/day, bi-weekly goal reviews with faculty. "
            "Reduce social activities during exam periods."
        )
    elif level == "Moderate":
        study_plan = (
            "Recommended: 90 min self-study per day. "
            "Identify weak subjects and schedule targeted revision sessions."
        )
    else:
        study_plan = (
            "Keep up current habits. Consider advanced topics or peer-teaching "
            "roles to reinforce learning."
        )

    return {
        "level":      level,
        "actions":    actions,
        "counselling": counselling,
        "study_plan": study_plan,
    }
