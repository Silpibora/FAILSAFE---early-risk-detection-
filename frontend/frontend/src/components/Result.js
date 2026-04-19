    import React from "react";

const Result = ({ data }) => {
  if (!data) return null;

  return (
    <div>
      <h2>Results</h2>

      {data.predictions.map((p, i) => (
        <div key={i} style={{ border: "1px solid black", margin: "10px" }}>
          <p><b>Student {i + 1}</b></p>
          <p>Risk: {p === 1 ? "High" : "Low"}</p>

          <p><b>Interventions:</b></p>
          <ul>
            {data.interventions[i].map((item, idx) => (
              <li key={idx}>{item}</li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
};

export default Result;
