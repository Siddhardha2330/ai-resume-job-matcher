import fs from "node:fs/promises";
import pdfParse from "pdf-parse";

export async function extractTextFromFile(file) {
  if (!file) return "";

  if (file.mimetype === "application/pdf" || file.originalname.toLowerCase().endsWith(".pdf")) {
    const buffer = await fs.readFile(file.path);
    const parsed = await pdfParse(buffer);
    return parsed.text || "";
  }

  return fs.readFile(file.path, "utf8");
}

export function normalizeText(text = "") {
  return text
    .replace(/\r/g, "\n")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function chunkText(text, size = 700, overlap = 120) {
  const clean = normalizeText(text);
  if (!clean) return [];

  const chunks = [];
  let start = 0;

  while (start < clean.length) {
    const end = Math.min(start + size, clean.length);
    const slice = clean.slice(start, end).trim();
    if (slice) chunks.push(slice);
    if (end === clean.length) break;
    start = Math.max(0, end - overlap);
  }

  return chunks;
}
