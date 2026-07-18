import fs from "node:fs/promises";
import cors from "cors";
import express from "express";
import multer from "multer";
import { config } from "./config.js";
import { analyzeResumeJob } from "./analyzer.js";
import { extractTextFromFile, normalizeText } from "./textExtractor.js";

await fs.mkdir(config.uploadsDir, { recursive: true });

const upload = multer({ dest: config.uploadsDir });
const app = express();

app.use(cors());
app.use(express.json({ limit: "2mb" }));

app.get("/api/health", (request, response) => {
  response.json({
    ok: true,
    hasGroqKey: Boolean(config.groqApiKey),
    groqModel: config.groqModel,
    mode: config.groqApiKey ? "LangChain + Groq report generation" : "Local fallback report generation"
  });
});

app.post("/api/analyze", upload.single("resumeFile"), async (request, response, next) => {
  try {
    const fileText = request.file ? await extractTextFromFile(request.file) : "";
    const resumeText = normalizeText(fileText || request.body.resumeText || "");
    const jobText = normalizeText(request.body.jobText || "");
    const analysis = await analyzeResumeJob({ resumeText, jobText });
    response.json(analysis);
  } catch (error) {
    next(error);
  }
});

app.use((error, request, response, next) => {
  response.status(500).json({ error: error.message || "Internal server error" });
});

app.listen(config.port, () => {
  console.log(`AI Resume Job Matcher backend running on http://localhost:${config.port}`);
});
