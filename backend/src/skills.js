const skillGroups = {
  "Programming": ["python", "java", "javascript", "typescript", "c++", "c", "sql"],
  "Frontend": ["react", "react.js", "vite", "html", "css", "tailwind", "redux", "zustand"],
  "Backend": ["node", "node.js", "express", "express.js", "rest api", "rest apis", "api", "authentication", "jwt"],
  "Databases": ["mongodb", "mysql", "postgresql", "firebase", "firestore", "database"],
  "AI/ML": ["machine learning", "deep learning", "neural network", "cnn", "pytorch", "scikit-learn", "model evaluation"],
  "GenAI": ["llm", "llms", "rag", "retrieval augmented generation", "embedding", "embeddings", "vector database", "vector embeddings", "semantic search", "langchain", "llamaindex", "prompt"],
  "Core CS": ["data structures", "algorithms", "dsa", "oop", "problem solving", "git"]
};

const aliases = {
  "react.js": "react",
  "node.js": "node",
  "express.js": "express",
  "rest apis": "rest api",
  "llms": "llm",
  "embeddings": "embedding",
  "vector embeddings": "embedding",
  "retrieval augmented generation": "rag",
  "data structures": "dsa",
  "algorithms": "dsa"
};

function canonical(skill) {
  return aliases[skill] || skill;
}

export function getKnownSkills() {
  return Object.values(skillGroups).flat();
}

export function extractSkills(text) {
  const lower = text.toLowerCase();
  const found = new Map();

  for (const [group, skills] of Object.entries(skillGroups)) {
    for (const skill of skills) {
      const pattern = new RegExp(`(^|[^a-z0-9+#.])${escapeRegExp(skill)}([^a-z0-9+#.]|$)`, "i");
      if (pattern.test(lower)) {
        const key = canonical(skill);
        found.set(key, { name: displaySkill(key), group });
      }
    }
  }

  return [...found.values()].sort((a, b) => a.name.localeCompare(b.name));
}

export function compareSkills(resumeText, jobText) {
  const resumeSkills = extractSkills(resumeText);
  const jobSkills = extractSkills(jobText);
  const resumeSet = new Set(resumeSkills.map((skill) => skill.name.toLowerCase()));

  const matched = jobSkills.filter((skill) => resumeSet.has(skill.name.toLowerCase()));
  const missing = jobSkills.filter((skill) => !resumeSet.has(skill.name.toLowerCase()));
  const extra = resumeSkills.filter((skill) => !jobSkills.some((jobSkill) => jobSkill.name.toLowerCase() === skill.name.toLowerCase()));

  return { resumeSkills, jobSkills, matched, missing, extra };
}

function displaySkill(skill) {
  const labels = {
    python: "Python",
    java: "Java",
    javascript: "JavaScript",
    typescript: "TypeScript",
    react: "React.js",
    node: "Node.js",
    express: "Express.js",
    "rest api": "REST APIs",
    mongodb: "MongoDB",
    mysql: "MySQL",
    firebase: "Firebase",
    firestore: "Firestore",
    "machine learning": "Machine Learning",
    "deep learning": "Deep Learning",
    "neural network": "Neural Networks",
    cnn: "CNN",
    pytorch: "PyTorch",
    "scikit-learn": "Scikit-learn",
    "model evaluation": "Model Evaluation",
    llm: "LLMs",
    rag: "RAG",
    embedding: "Embeddings",
    "vector database": "Vector Databases",
    "semantic search": "Semantic Search",
    langchain: "LangChain",
    llamaindex: "LlamaIndex",
    prompt: "Prompting",
    dsa: "DSA",
    oop: "OOP",
    git: "Git",
    "problem solving": "Problem Solving"
  };

  return labels[skill] || skill.replace(/\b\w/g, (char) => char.toUpperCase());
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
