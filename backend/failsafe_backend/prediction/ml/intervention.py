def generate_intervention(row):
    actions = []

    if row["attendance_rate"] < 0.6:
        actions.append("Attend extra classes")

    if row["assignment_rate"] < 0.5:
        actions.append("Complete assignments")

    if not actions:
        actions.append("Doing well")

    return actions
