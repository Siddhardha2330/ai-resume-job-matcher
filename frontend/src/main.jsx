import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import "./styles.css";

const API_BASE = "http://localhost:5060/api";

function SkillPills({ title, skills, tone = "neutral" }) {
  return (
    <section className="card">
      <h3>{title}</h3>
      <div className="pill-row">
        {skills?.length ? skills.map((skill) => (
          <span className={`pill ${tone}`} key={`${title}-${skill.name}`}>{skill.name}</span>
        )) : <p className="muted">No skills detected.</p>}
      </div>
    </section>
  );
}

function ListCard({ title, items }) {
  return (
    <section className="card">
      <h3>{title}</h3>
      {items?.length ? (
        <ul>
          {items.map((item, index) => <li key={`${title}-${index}`}>{item}</li>)}
        </ul>
      ) : <p className="muted">No items available.</p>}
    </section>
  );
}

function HighlightCard({ title, items }) {
  return (
    <section className="card wide">
      <h3>{title}</h3>
      {items?.length ? items.map((item) => (
        <details key={item.id}>
          <summary>Match score {item.score.toFixed(2)}</summary>
          <p>{item.text}</p>
        </details>
      )) : <p className="muted">No highlights found.</p>}
    </section>
  );
}

function App() {
  const [health, setHealth] = useState(null);
  const [resumeFile, setResumeFile] = useState(null);
  const [resumeText, setResumeText] = useState("");
  const [jobText, setJobText] = useState("");
  const [analysis, setAnalysis] = useState(null);
  const [status, setStatus] = useState("Paste a resume and job description to start.");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    fetch(`${API_BASE}/health`)
      .then((response) => response.json())
      .then(setHealth)
      .catch(() => setHealth({ ok: false }));
  }, []);

  async function analyze() {
    if ((!resumeText.trim() && !resumeFile) || !jobText.trim()) {
      setStatus("Add resume text or upload a resume file, then paste the job description.");
      return;
    }

    setBusy(true);
    setStatus("Analyzing skills, semantic overlap, and generating report...");

    try {
      const formData = new FormData();
      formData.append("resumeText", resumeText);
      formData.append("jobText", jobText);
      if (resumeFile) formData.append("resumeFile", resumeFile);

      const response = await fetch(`${API_BASE}/analyze`, { method: "POST", body: formData });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Analysis failed.");
      setAnalysis(data);
      setStatus(`Analysis complete using ${data.report.provider}.`);
    } catch (error) {
      setStatus(error.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="app">
      <header className="hero">
        <div>
          <p className="eyebrow">AI Resume Analyzer</p>
          <h1>Resume and Job Description Matcher</h1>
          <p>Compare a resume against a job description using skill extraction, local semantic matching, and optional LangChain + Groq feedback.</p>
        </div>
        <div className="status-card">
          <span className={health?.ok ? "dot online" : "dot"} />
          <strong>{health?.ok ? "Backend connected" : "Backend unavailable"}</strong>
          <small>{health?.mode || "Checking system..."}</small>
        </div>
      </header>

      <section className="input-grid">
        <div className="panel">
          <label>Resume file</label>
          <input type="file" accept=".pdf,.txt,.md" onChange={(event) => setResumeFile(event.target.files?.[0] || null)} />
          <label>Or paste resume text</label>
          <textarea value={resumeText} onChange={(event) => setResumeText(event.target.value)} placeholder="Paste resume text here..." />
        </div>

        <div className="panel">
          <label>Job description</label>
          <textarea value={jobText} onChange={(event) => setJobText(event.target.value)} placeholder="Paste job description here..." />
          <button onClick={analyze} disabled={busy}>{busy ? "Analyzing..." : "Analyze Match"}</button>
          <p className="status">{status}</p>
        </div>
      </section>

      {analysis && (
        <section className="results">
          <div className="score-card">
            <p>Match Score</p>
            <strong>{analysis.matchScore}%</strong>
            <span>Skill coverage {Math.round(analysis.skillCoverage * 100)}% | Semantic overlap {Math.round(analysis.semanticScore * 100)}%</span>
          </div>

          <section className="card wide">
            <h2>AI Report</h2>
            <p>{analysis.report.summary}</p>
          </section>

          <SkillPills title="Matched Skills" skills={analysis.matchedSkills} tone="good" />
          <SkillPills title="Missing Skills" skills={analysis.missingSkills} tone="warn" />
          <SkillPills title="Resume Skills Detected" skills={analysis.resumeSkills} />
          <SkillPills title="Job Skills Detected" skills={analysis.jobSkills} />

          <ListCard title="Strengths" items={analysis.report.strengths} />
          <ListCard title="Gaps" items={analysis.report.gaps} />
          <ListCard title="Improved Resume Bullets" items={analysis.report.improvedBullets} />
          <ListCard title="Interview Prep Topics" items={analysis.report.interviewTopics} />

          <HighlightCard title="Resume Evidence Most Relevant To Job" items={analysis.resumeHighlights} />
          <HighlightCard title="Job Requirements Most Related To Resume" items={analysis.jobHighlights} />
        </section>
      )}
    </main>
  );
}

createRoot(document.getElementById("root")).render(<App />);
