"use client";

import {
  ArrowLeft,
  ArrowRight,
  CircleCheck,
  CircleX,
  RefreshCw,
  Trophy,
} from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { useMemo, useState, useSyncExternalStore } from "react";
import { getStoredQuizzes, subscribeToQuizzes } from "@/lib/storage";
import { cn } from "@/lib/utils";

export default function QuizPage() {
  const router = useRouter();
  const params = useParams();
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [isChecked, setIsChecked] = useState(false);
  const [score, setScore] = useState(0);
  const [isComplete, setIsComplete] = useState(false);
  const quizzes = useSyncExternalStore(
    subscribeToQuizzes,
    getStoredQuizzes,
    () => [],
  );

  const quiz = useMemo(
    () => quizzes.find((entry) => entry.id === params?.id) ?? null,
    [params?.id, quizzes],
  );

  const currentQuestion = quiz?.questions?.[currentQuestionIndex];
  const options = useMemo(() => {
    if (!currentQuestion) {
      return [];
    }

    try {
      return JSON.parse(currentQuestion.options);
    } catch {
      return [];
    }
  }, [currentQuestion]);

  if (!quiz || !quiz.questions?.length) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center text-zinc-500">
        Quiz not found.
        <button
          onClick={() => router.push("/")}
          className="text-indigo-600 underline"
        >
          Go Home
        </button>
      </div>
    );
  }

  if (isComplete) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center p-4">
        <div className="w-full max-w-md rounded-3xl border border-zinc-200 bg-white p-8 text-center shadow-sm sm:p-12 dark:border-zinc-800 dark:bg-zinc-900">
          <Trophy className="mx-auto mb-6 h-16 w-16 text-yellow-500" />
          <h2 className="mb-2 text-3xl font-bold text-zinc-900 dark:text-zinc-50">
            Quiz Complete!
          </h2>
          <p className="mb-8 text-zinc-500 dark:text-zinc-400">
            You finished the quiz on {quiz.title}.
          </p>

          <div className="mb-8 flex items-center justify-between rounded-2xl bg-zinc-50 p-6 dark:bg-zinc-800/50">
            <div className="text-left">
              <p className="text-sm font-medium uppercase tracking-wider text-zinc-500">
                Your Score
              </p>
              <p className="text-4xl font-bold text-indigo-600 dark:text-indigo-400">
                {score}{" "}
                <span className="text-xl text-zinc-400">
                  / {quiz.questions.length}
                </span>
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm font-medium uppercase tracking-wider text-zinc-500">
                Accuracy
              </p>
              <p className="text-4xl font-bold text-zinc-900 dark:text-zinc-50">
                {Math.round((score / quiz.questions.length) * 100)}%
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <button
              onClick={() => {
                setIsComplete(false);
                setCurrentQuestionIndex(0);
                setSelectedAnswer(null);
                setIsChecked(false);
                setScore(0);
              }}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-4 font-semibold text-white transition-colors hover:bg-indigo-700"
            >
              <RefreshCw className="h-5 w-5" />
              Retake Quiz
            </button>
            <button
              onClick={() => router.push("/dashboard")}
              className="w-full rounded-xl bg-zinc-100 py-4 font-semibold text-zinc-900 transition-colors hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-100 dark:hover:bg-zinc-700"
            >
              Back to Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  const isCorrect = selectedAnswer === currentQuestion.correctAnswer;

  return (
    <div className="flex flex-1 flex-col items-center px-4 py-12">
      <div className="w-full max-w-3xl">
        <div className="mb-8 flex items-center justify-between">
          <button
            onClick={() => router.back()}
            className="flex items-center gap-2 text-zinc-500 transition-colors hover:text-zinc-900 dark:hover:text-zinc-100"
          >
            <ArrowLeft className="h-4 w-4" />
            <span className="font-medium">Exit</span>
          </button>
          <div className="rounded-full bg-zinc-100 px-4 py-2 text-sm font-medium text-zinc-500 dark:bg-zinc-800">
            Question {currentQuestionIndex + 1} of {quiz.questions.length}
          </div>
        </div>

        <div className="relative overflow-hidden rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm sm:p-10 dark:border-zinc-800 dark:bg-zinc-900">
          <div className="absolute top-0 left-0 h-1 w-full bg-zinc-100 dark:bg-zinc-800">
            <div
              className="h-full bg-indigo-600 transition-all duration-300"
              style={{
                width: `${((currentQuestionIndex + 1) / quiz.questions.length) * 100}%`,
              }}
            />
          </div>

          <h2 className="mt-4 mb-8 text-2xl font-bold text-zinc-900 sm:text-3xl dark:text-zinc-50">
            {currentQuestion.questionText}
          </h2>

          <div className="space-y-4">
            {options.map((option) => {
              const isSelected = selectedAnswer === option;
              const optionIsCorrect = option === currentQuestion.correctAnswer;
              let optionClassName =
                "border-zinc-200 hover:border-indigo-400 hover:bg-zinc-50 dark:border-zinc-800 dark:hover:border-indigo-500 dark:hover:bg-zinc-800";

              if (isChecked) {
                optionClassName = optionIsCorrect
                  ? "border-green-500 bg-green-50 text-green-900 dark:bg-green-500/10 dark:text-green-100"
                  : isSelected
                    ? "border-red-500 bg-red-50 text-red-900 dark:bg-red-500/10 dark:text-red-100"
                    : "border-zinc-200 opacity-50 dark:border-zinc-800";
              } else if (isSelected) {
                optionClassName =
                  "border-indigo-500 bg-indigo-50 dark:bg-indigo-500/10";
              }

              return (
                <button
                  key={option}
                  onClick={() => {
                    if (!isChecked) {
                      setSelectedAnswer(option);
                    }
                  }}
                  disabled={isChecked}
                  className={cn(
                    "group flex w-full items-center justify-between rounded-2xl border-2 p-5 text-left transition-all",
                    optionClassName,
                    isChecked ? "cursor-default" : "cursor-pointer",
                  )}
                >
                  <span className="text-[1.05rem] font-medium">{option}</span>
                  {isChecked && optionIsCorrect ? (
                    <CircleCheck className="h-6 w-6 text-green-500" />
                  ) : null}
                  {isChecked && isSelected && !optionIsCorrect ? (
                    <CircleX className="h-6 w-6 text-red-500" />
                  ) : null}
                </button>
              );
            })}
          </div>

          {isChecked ? (
            <div
              className={cn(
                "mt-8 flex items-start gap-4 rounded-2xl border p-6",
                isCorrect
                  ? "border-green-200 bg-green-50/50 dark:border-green-900 dark:bg-green-900/10"
                  : "border-red-200 bg-red-50/50 dark:border-red-900 dark:bg-red-900/10",
              )}
            >
              {isCorrect ? (
                <CircleCheck className="mt-1 h-6 w-6 shrink-0 text-green-600" />
              ) : (
                <CircleX className="mt-1 h-6 w-6 shrink-0 text-red-600" />
              )}
              <div>
                <h3
                  className={cn(
                    "mb-1 text-lg font-bold",
                    isCorrect
                      ? "text-green-800 dark:text-green-400"
                      : "text-red-800 dark:text-red-400",
                  )}
                >
                  {isCorrect ? "Correct!" : "Incorrect"}
                </h3>
                {currentQuestion.explanation ? (
                  <p className="text-zinc-700 dark:text-zinc-300">
                    {currentQuestion.explanation}
                  </p>
                ) : null}
              </div>
            </div>
          ) : null}

          <div className="mt-10 flex justify-end">
            {isChecked ? (
              <button
                onClick={() => {
                  if (currentQuestionIndex < quiz.questions.length - 1) {
                    setCurrentQuestionIndex((value) => value + 1);
                    setSelectedAnswer(null);
                    setIsChecked(false);
                    return;
                  }

                  setIsComplete(true);
                }}
                className="flex items-center gap-2 rounded-xl bg-indigo-600 px-8 py-4 font-semibold text-white shadow-md transition-all hover:bg-indigo-700"
              >
                {currentQuestionIndex < quiz.questions.length - 1
                  ? "Next Question"
                  : "Finish Quiz"}
                <ArrowRight className="h-5 w-5" />
              </button>
            ) : (
              <button
                onClick={() => {
                  if (!selectedAnswer || isChecked) {
                    return;
                  }

                  setIsChecked(true);

                  if (selectedAnswer === currentQuestion.correctAnswer) {
                    setScore((value) => value + 1);
                  }
                }}
                disabled={!selectedAnswer}
                className={cn(
                  "rounded-xl px-8 py-4 font-semibold shadow-md transition-all",
                  selectedAnswer
                    ? "bg-indigo-600 text-white hover:bg-indigo-700"
                    : "cursor-not-allowed bg-zinc-200 text-zinc-400 dark:bg-zinc-800",
                )}
              >
                Check Answer
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
