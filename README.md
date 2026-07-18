# AI Resume and Job Description Matching Assistant

A full-stack AI application that compares a resume with a job description and generates a practical match report.

The project combines normal software logic, local semantic matching, and optional LangChain + Groq report generation. The important design choice is that the LLM is not used for everything. Deterministic code handles skill extraction and scoring, while the LLM is used only to write a polished explanation and suggestions.

## Problem Statement

Students often apply to jobs without knowing how closely their resume matches the job description. This tool helps by showing:

- match score
- matched skills
- missing skills
- resume improvement suggestions
- improved resume bullets
- interview preparation topics
- evidence from the resume and job description

## Architecture

```text
React frontend
  -> Node.js / Express backend
  -> resume text extraction
  -> job description parsing
  -> skill extraction
  -> local semantic matching
  -> optional LangChain + Groq final report
```

## Core Flow

```text
Resume PDF or text
Job description text
        ↓
Normalize text
        ↓
Extract known skills from both documents
        ↓
Split text into chunks
        ↓
Create lightweight local hashed embeddings
        ↓
Compare resume chunks with job requirements
        ↓
Calculate match score
        ↓
Generate report using LangChain + Groq if API key exists
        ↓
Fallback to local report if no API key exists
```

## Why This Is Not Just A Chatbot

The app does not simply paste the resume and job description into an LLM.

Instead, it separates the work:

```text
Code:
  skill extraction
  skill gap detection
  semantic overlap calculation
  match score

LLM:
  readable summary
  improvement suggestions
  rewritten resume bullets
  interview preparation topics
```

This keeps the app more explainable and easier to debug.

## LangChain Usage

LangChain is used in the backend report generation step.

When `GROQ_API_KEY` is configured:

```text
PromptTemplate
  -> ChatGroq
  -> structured JSON report
```

When the key is missing or the model call fails, the app still works using a local fallback report.

## Features

- Paste resume text or upload a PDF/TXT/MD resume
- Paste job description
- Detect resume skills and job-required skills
- Show matched and missing skills
- Calculate match score using skill coverage and semantic overlap
- Show evidence chunks from resume and JD
- Generate strengths, gaps, improved bullets, and interview topics
- Works with or without Groq API key

## Tech Stack

```text
Frontend: React.js, Vite, CSS
Backend: Node.js, Express.js
AI workflow: LangChain, Groq optional, local semantic matching
Parsing: pdf-parse
Storage: local upload folder
```

## Project Structure

```text
ai-resume-job-matcher/
  backend/
    src/
      analyzer.js       main analysis workflow
      config.js         environment variables
      llmReport.js      LangChain + Groq report generation and fallback
      server.js         Express API
      similarity.js     tokenization, embeddings, similarity ranking
      skills.js         skill extraction and comparison
      textExtractor.js  PDF/text loading and chunking
  frontend/
    src/
      main.jsx          React UI
      styles.css        dashboard styling
  data/uploads/         uploaded resumes, ignored by Git
```

## Setup

Install dependencies:

```powershell
npm install
npm run install:all
```

Create environment file:

```powershell
copy .env.example .env
```

Optional Groq config:

```text
GROQ_API_KEY=your_groq_api_key_here
GROQ_MODEL=llama-3.1-8b-instant
PORT=5060
MAX_OUTPUT_TOKENS=1200
```

Run the app:

```powershell
npm run dev
```

Open:

```text
http://localhost:5173
```

## API

```text
GET  /api/health
POST /api/analyze
```

`POST /api/analyze` accepts:

- `resumeFile` optional PDF/TXT/MD upload
- `resumeText` optional pasted resume text
- `jobText` required job description text

## Interview Explanation

This project compares a resume with a job description using a hybrid AI workflow. I used deterministic skill extraction and local semantic matching to calculate the match score and identify gaps. Then I used LangChain with Groq only for final report generation, such as strengths, missing areas, improved resume bullets, and interview topics. This makes the system more explainable than sending everything directly to an LLM.

## Limitations

- The local embedding method is lightweight and designed for a portfolio project.
- Skill extraction uses a curated dictionary and can be expanded.
- PDF parsing works for text PDFs, not scanned image resumes.
- Match score is a helpful signal, not a hiring decision.

## Future Improvements

- Add OCR for scanned resumes.
- Add a real vector database.
- Add login and saved analysis history.
- Add downloadable PDF reports.
- Expand skill taxonomy using a larger dataset.
