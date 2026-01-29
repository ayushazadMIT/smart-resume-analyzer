import "./App.css";
import React, { useState } from "react";
import "./App.css";

function App() {
  const [file, setFile] = useState(null);
  const [role, setRole] = useState("Software Developer");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [dark, setDark] = useState(true);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      alert("Upload resume first");
      return;
    }

    setLoading(true);
    const formData = new FormData();
    formData.append("resume", file);
    formData.append("role", role);

    const res = await fetch("http://localhost:5000/upload", {
      method: "POST",
      body: formData,
    });

    const data = await res.json();
    setResult(data);
    setLoading(false);
  };

  return (
    <div className={dark ? "app dark" : "app light"}>
      <div className="card glass">
        <div className="top-bar">
          <h1>🚀 Smart Resume Analyzer</h1>
          <button className="toggle" onClick={() => setDark(!dark)}>
            {dark ? "☀️ Light" : "🌙 Dark"}
          </button>
        </div>

        <p className="subtitle">AI-Powered ATS Resume Evaluation</p>

        <form onSubmit={handleSubmit}>
          <input type="file" onChange={(e) => setFile(e.target.files[0])} />

          <select value={role} onChange={(e) => setRole(e.target.value)}>
            <option>Software Developer</option>
            <option>Frontend Developer</option>
            <option>Backend Developer</option>
            <option>Full Stack Developer</option>
            <option>Data Analyst</option>
            <option>Data Scientist</option>
            <option>ML Engineer</option>
          </select>

          <button type="submit">
            {loading ? "Analyzing..." : "Analyze Resume"}
          </button>
        </form>

        {result && (
          <div className="result fade-in">
            <h3>ATS Score</h3>

            {/* SCORE GAUGE */}
            <div
              className="gauge"
              style={{
                background: `conic-gradient(#22c55e ${
                  result.skillMatchPercent * 3.6
                }deg, #1f2933 0deg)`,
              }}
            >
              <div className="gauge-inner">
                {result.skillMatchPercent}%
              </div>
            </div>

            <p className="ats">
              ATS Status: <span>{result.atsScore}</span>
            </p>

            <h3>Matched Skills</h3>
            <div className="tags">
              {result.matchedSkills.map((s, i) => (
                <span key={i} className="tag green glow">
                  {s}
                </span>
              ))}
            </div>

            <h3>Soft Skills</h3>
            <div className="tags">
              {result.detectedSoftSkills.length > 0
                ? result.detectedSoftSkills.map((s, i) => (
                    <span key={i} className="tag blue glow">
                      {s}
                    </span>
                  ))
                : <span className="tag red">Not Found</span>}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
