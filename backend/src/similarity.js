const STOP_WORDS = new Set([
  "a", "an", "the", "and", "or", "to", "of", "in", "for", "with", "on", "by", "is", "are", "be", "as", "at", "from",
  "using", "use", "this", "that", "will", "can", "you", "your", "we", "our", "it", "into", "about", "role"
]);

export function tokenize(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9+#. ]/g, " ")
    .split(/\s+/)
    .map((token) => token.trim())
    .filter((token) => token.length > 1 && !STOP_WORDS.has(token));
}

export function termVector(text) {
  const tokens = tokenize(text);
  const vector = new Map();

  for (const token of tokens) {
    vector.set(token, (vector.get(token) || 0) + 1);
  }

  return vector;
}

export function hashedEmbedding(text, dimensions = 128) {
  const tokens = tokenize(text);
  const vector = Array(dimensions).fill(0);

  for (const token of tokens) {
    const index = Math.abs(hash(token)) % dimensions;
    vector[index] += 1;
  }

  const norm = Math.sqrt(vector.reduce((sum, value) => sum + value * value, 0)) || 1;
  return vector.map((value) => value / norm);
}

export function cosineArray(a, b) {
  let dot = 0;
  let normA = 0;
  let normB = 0;

  for (let index = 0; index < a.length; index += 1) {
    dot += a[index] * b[index];
    normA += a[index] * a[index];
    normB += b[index] * b[index];
  }

  return dot / ((Math.sqrt(normA) * Math.sqrt(normB)) || 1);
}

export function cosineMap(a, b) {
  let dot = 0;
  let normA = 0;
  let normB = 0;

  for (const value of a.values()) normA += value * value;
  for (const value of b.values()) normB += value * value;

  for (const [key, value] of a.entries()) {
    dot += value * (b.get(key) || 0);
  }

  return dot / ((Math.sqrt(normA) * Math.sqrt(normB)) || 1);
}

export function rankChunks(query, chunks, topK = 5) {
  const queryEmbedding = hashedEmbedding(query);

  return chunks
    .map((chunk, index) => ({
      id: `chunk-${index + 1}`,
      text: chunk,
      score: cosineArray(queryEmbedding, hashedEmbedding(chunk))
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, topK);
}

function hash(value) {
  let result = 0;
  for (let index = 0; index < value.length; index += 1) {
    result = (result << 5) - result + value.charCodeAt(index);
    result |= 0;
  }
  return result;
}
