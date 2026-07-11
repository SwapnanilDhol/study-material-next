const STORAGE_KEY = "quizzes";
const STORAGE_EVENT = "studyai-quizzes-updated";

let cachedRaw = null;
let cachedQuizzes = [];

function sortQuizzes(quizzes) {
  return [...quizzes].sort(
    (left, right) =>
      new Date(right.createdAt).getTime() - new Date(left.createdAt).getTime(),
  );
}

function readRawStorage() {
  if (typeof window === "undefined") {
    return null;
  }

  return window.localStorage.getItem(STORAGE_KEY);
}

function parseStoredQuizzes(raw) {
  if (!raw) {
    return [];
  }

  try {
    return sortQuizzes(JSON.parse(raw));
  } catch {
    return [];
  }
}

function getCachedSnapshot() {
  const raw = readRawStorage();

  if (raw === cachedRaw) {
    return cachedQuizzes;
  }

  cachedRaw = raw;
  cachedQuizzes = parseStoredQuizzes(raw);
  return cachedQuizzes;
}

export function subscribeToQuizzes(callback) {
  if (typeof window === "undefined") {
    return () => {};
  }

  const handleChange = () => {
    callback();
  };

  window.addEventListener("storage", handleChange);
  window.addEventListener(STORAGE_EVENT, handleChange);

  return () => {
    window.removeEventListener("storage", handleChange);
    window.removeEventListener(STORAGE_EVENT, handleChange);
  };
}

export function getStoredQuizzes() {
  return getCachedSnapshot();
}

export function upsertQuiz(quiz) {
  if (typeof window === "undefined") {
    return;
  }

  const quizzes = getCachedSnapshot().filter((item) => item.id !== quiz.id);
  quizzes.unshift(quiz);
  const raw = JSON.stringify(quizzes);
  window.localStorage.setItem(STORAGE_KEY, raw);
  cachedRaw = raw;
  cachedQuizzes = sortQuizzes(quizzes);
  window.dispatchEvent(new Event(STORAGE_EVENT));
}
