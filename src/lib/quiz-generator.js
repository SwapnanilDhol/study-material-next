const STOP_WORDS = new Set([
  "about",
  "after",
  "again",
  "along",
  "also",
  "among",
  "because",
  "before",
  "being",
  "between",
  "could",
  "every",
  "first",
  "found",
  "from",
  "have",
  "into",
  "lecture",
  "might",
  "notes",
  "other",
  "should",
  "since",
  "slides",
  "study",
  "their",
  "there",
  "these",
  "those",
  "through",
  "under",
  "using",
  "which",
  "while",
  "with",
  "your",
]);

function splitIntoSentences(text) {
  return text
    .split(/(?<=[.!?])\s+/)
    .map((sentence) => sentence.trim())
    .filter((sentence) => sentence.length >= 50 && sentence.length <= 220);
}

function extractKeywords(text) {
  const matches = text.match(/[A-Za-z][A-Za-z-]{4,}/g) ?? [];
  const uniqueKeywords = [];

  for (const match of matches) {
    const normalized = match.toLowerCase();

    if (STOP_WORDS.has(normalized)) {
      continue;
    }

    if (!uniqueKeywords.includes(match)) {
      uniqueKeywords.push(match);
    }
  }

  return uniqueKeywords;
}

function buildQuestion(sentence, answer, distractors) {
  const sanitizedSentence = sentence.replace(/\s+/g, " ").trim();
  const escapedAnswer = answer.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const questionStem = sanitizedSentence.replace(
    new RegExp(`\\b${escapedAnswer}\\b`, "i"),
    "_____",
  );

  const options = shuffle([answer, ...distractors]).slice(0, 4);

  return {
    id: crypto.randomUUID(),
    questionText: `Which term best completes this statement?\n\n${questionStem}`,
    options: JSON.stringify(options),
    correctAnswer: answer,
    explanation: sanitizedSentence,
  };
}

function shuffle(items) {
  const copy = [...items];

  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [copy[index], copy[swapIndex]] = [copy[swapIndex], copy[index]];
  }

  return copy;
}

function fallbackQuestions(title) {
  return [
    {
      id: crypto.randomUUID(),
      questionText: `What is the main focus of ${title}?`,
      options: JSON.stringify([
        "Understanding the core ideas and concepts",
        "Memorizing unrelated trivia",
        "Practicing only formatting rules",
        "Avoiding all revision",
      ]),
      correctAnswer: "Understanding the core ideas and concepts",
      explanation:
        "Good study materials should help you understand and apply the main concepts, not just skim the surface.",
    },
  ];
}

export async function generateQuizFromText({ text, title }) {
  const sentences = splitIntoSentences(text).slice(0, 20);
  const keywords = extractKeywords(text);
  const questions = [];

  for (const sentence of sentences) {
    const sentenceKeywords = extractKeywords(sentence);
    const answer = sentenceKeywords[0];

    if (!answer) {
      continue;
    }

    const distractors = keywords
      .filter((keyword) => keyword !== answer)
      .slice(0, 12)
      .filter((keyword, index, collection) => collection.indexOf(keyword) === index)
      .slice(0, 3);

    if (distractors.length < 3) {
      continue;
    }

    questions.push(buildQuestion(sentence, answer, distractors));

    if (questions.length === 8) {
      break;
    }
  }

  return {
    id: crypto.randomUUID(),
    title: `${title} - Practice Quiz`,
    createdAt: new Date().toISOString(),
    questions: questions.length > 0 ? questions : fallbackQuestions(title),
  };
}
