import { chunkText, normalizeText } from "./textExtractor.js";
import { compareSkills } from "./skills.js";
import { cosineMap, rankChunks, termVector } from "./similarity.js";
import { generateLlmReport } from "./llmReport.js";

export async function analyzeResumeJob({ resumeText, jobText }) {
  const resume = normalizeText(resumeText);
  const job = normalizeText(jobText);

  if (!resume || !job) {
    throw new Error("Resume text and job description text are required.");
  }

  const skillComparison = compareSkills(resume, job);
  const resumeChunks = chunkText(resume);
  const jobChunks = chunkText(job);
  const resumeHighlights = rankChunks(job, resumeChunks, 5);
  const jobHighlights = rankChunks(resume, jobChunks, 5);
  const semanticScore = cosineMap(termVector(resume), termVector(job));
  const skillCoverage = skillComparison.jobSkills.length
    ? skillComparison.matched.length / skillComparison.jobSkills.length
    : 0;

  const matchScore = Math.round((skillCoverage * 0.7 + semanticScore * 0.3) * 100);
  const boundedScore = Math.max(0, Math.min(100, matchScore));

  const analysis = {
    matchScore: boundedScore,
    semanticScore: Number(semanticScore.toFixed(3)),
    skillCoverage: Number(skillCoverage.toFixed(3)),
    resumeSkills: skillComparison.resumeSkills,
    jobSkills: skillComparison.jobSkills,
    matchedSkills: skillComparison.matched,
    missingSkills: skillComparison.missing,
    extraSkills: skillComparison.extra,
    resumeHighlights,
    jobHighlights
  };

  const report = await generateLlmReport(analysis);
  return { ...analysis, report };
}
