import React, { useState } from "react";
import { uploadFile } from "../services/api";

const UploadForm = ({ setResult, setLoading, setError }) => {
  const [file, setFile] = useState(null);
  const [dragging, setDragging] = useState(false);

  const handleFileChange = (e) => {
    const selected = e.target.files[0];
    if (selected) setFile(selected);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setDragging(true);
  };
  const handleDragLeave = () => setDragging(false);
  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    const dropped = e.dataTransfer.files[0];
    if (dropped) setFile(dropped);
  };

  const handleUpload = async () => {
    if (!file) {
      setError("Please select a CSV file first.");
      return;
    }
    if (!file.name.endsWith(".csv")) {
      setError("Only CSV files are supported.");
      return;
    }

    setError(null);
    setLoading(true);
    setResult(null);

    try {
      const res = await uploadFile(file);
      setResult(res.data);
    } catch (err) {
      const msg =
        err?.response?.data?.error ||
        err?.response?.data?.detail ||
        err?.message ||
        "Unknown error occurred.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="upload-card card">
      <div className="upload-header">
        <div className="section-icon">📁</div>
        <h2>Upload Student Data</h2>
      </div>

      <div className="upload-body">
        {/* Drop Zone */}
        <div
          className={`drop-zone ${dragging ? "dragging" : ""}`}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          <input
            type="file"
            accept=".csv"
            onChange={handleFileChange}
            id="csv-upload"
          />
          <div className="drop-icon">📊</div>
          <div className="drop-title">
            {dragging ? "Drop it here!" : "Drag & drop your CSV file"}
          </div>
          <div className="drop-sub">or click anywhere to browse files</div>
        </div>

        {/* Selected File */}
        {file && (
          <div className="drop-file-selected">
            <span>📄</span>
            <span>{file.name}</span>
            <span
              style={{
                marginLeft: "auto",
                color: "var(--clr-text-muted)",
                fontSize: "11px",
              }}
            >
              {(file.size / 1024).toFixed(1)} KB
            </span>
          </div>
        )}

        {/* Upload Button */}
        <button
          className="btn-primary"
          onClick={handleUpload}
          disabled={!file}
          id="upload-btn"
        >
          <span>🚀</span>
          Analyse Students
        </button>

        {/* Hint */}
        <div className="upload-hint">
          <span>💡</span>
          <span>
            UCI columns expected:{" "}
            <strong>age, studytime, failures, absences, G1, G2</strong>
            &nbsp;+ optional:{" "}
            <em>school, sex, address, Medu, Fedu, traveltime, famrel, freetime,
            goout, Dalc, Walc, health, schoolsup, famsup, paid, activities,
            higher, internet, romantic, name, student_id</em>
          </span>
        </div>
      </div>
    </div>
  );
};

export default UploadForm;
