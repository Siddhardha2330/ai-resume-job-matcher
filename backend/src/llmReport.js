import { config } from "./config.js";

function fallbackReport(analysis) {
  const missing = analysis.missingSkills.slice(0, 6).map((skill) => skill.name).join(", ") || "No major required skills detected as missing.";
  const matched = analysis.matchedSkills.slice(0, 8).map((skill) => skill.name).join(", ") || "No clear direct matches found.";

  return {
    provider: "local-fallback",
    summary: `The resume has a ${analysis.matchScore}% match with the job description based on detected skills and semantic overlap.`,
    strengths: [
      `Strongest detected matches: ${matched}.`,
      "The resume includes practical full-stack and AI project experience.",
      "The project descriptions show implementation work rather than only theory."
    ],
    gaps: [
      `Skills to improve or mention more clearly: ${missing}.`,
      "Add measurable outcomes wherever possible, such as accuracy, latency, or number of supported files.",
      "Keep project bullets focused on problem, implementation, and result."
    ],
    improvedBullets: [
      "Built an AI-powered full-stack application using React.js, Node.js, embeddings, and LLM-based feedback generation.",
      "Implemented semantic matching between resume content and job requirements to identify strengths, missing skills, and improvement areas.",
      "Designed structured API responses for match score, skill gap analysis, resume suggestions, and interview preparation topics."
    ],
    interviewTopics: [
      "Explain how embeddings compare resume and job description meaning.",
      "Explain why Groq/LangChain is used only for report generation.",
      "Revise DSA basics, REST APIs, React state, Node.js routes, and RAG fundamentals."
    ]
  };
}

export async function generateLlmReport(analysis) {
  if (!config.groqApiKey) return fallbackReport(analysis);

  try {
    const [{ ChatGroq }, { PromptTemplate }] = await Promise.all([
      import("@langchain/groq"),
      import("@langchain/core/prompts")
    ]);

    const model = new ChatGroq({
      apiKey: config.groqApiKey,
      model: config.groqModel,
      temperature: 0.2,
      maxTokens: config.maxOutputTokens
    });

    const prompt = PromptTemplate.fromTemplate(`
You are an AI career assistant. Analyze the resume-job match using only the structured data below.
Return valid JSON only with these keys:
summary: string
strengths: array of 3 strings
gaps: array of 3 strings
improvedBullets: array of 3 resume bullets
interviewTopics: array of 5 strings

Match score: {matchScore}
Matched skills: {matchedSkills}
Missing skills: {missingSkills}
Resume highlights:
{resumeHighlights}
Job highlights:
{jobHighlights}
`);

    const formattedPrompt = await prompt.format({
      matchScore: analysis.matchScore,
      matchedSkills: analysis.matchedSkills.map((skill) => skill.name).join(", ") || "None",
      missingSkills: analysis.missingSkills.map((skill) => skill.name).join(", ") || "None",
      resumeHighlights: analysis.resumeHighlights.map((item) => `- ${item.text}`).join("\n"),
      jobHighlights: analysis.jobHighlights.map((item) => `- ${item.text}`).join("\n")
    });

    const response = await model.invoke(formattedPrompt);
    const content = response.content?.toString() || "";
    const jsonText = content.slice(content.indexOf("{"), content.lastIndexOf("}") + 1);
    const parsed = JSON.parse(jsonText);

    return { provider: "groq-langchain", ...parsed };
  } catch (error) {
    return {
      ...fallbackReport(analysis),
      provider: "local-fallback-after-llm-error",
      llmError: error.message
    };
  }
}
