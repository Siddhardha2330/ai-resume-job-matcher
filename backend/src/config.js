import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const projectRoot = path.resolve(__dirname, "..", "..");

dotenv.config({ path: path.join(projectRoot, ".env") });

function configured(value) {
  return value && !value.startsWith("your_") ? value : undefined;
}

export const config = {
  port: Number(process.env.PORT || 5060),
  groqApiKey: configured(process.env.GROQ_API_KEY),
  groqModel: process.env.GROQ_MODEL || "llama-3.1-8b-instant",
  maxOutputTokens: Number(process.env.MAX_OUTPUT_TOKENS || 1200),
  uploadsDir: path.join(projectRoot, "data", "uploads")
};
