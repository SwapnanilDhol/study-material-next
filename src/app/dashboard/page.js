"use client";

import { Calendar, ChevronRight, FileText, BookOpen } from "lucide-react";
import Link from "next/link";
import { useSyncExternalStore } from "react";
import { getStoredQuizzes, subscribeToQuizzes } from "@/lib/storage";

export default function DashboardPage() {
  const quizzes = useSyncExternalStore(
    subscribeToQuizzes,
    getStoredQuizzes,
    () => [],
  );

  return (
    <div className="container mx-auto max-w-5xl px-4 py-12">
      <div className="mb-10">
        <h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-50">
          Your Study Materials
        </h1>
        <p className="mt-2 text-zinc-600 dark:text-zinc-400">
          Manage your uploaded PDFs and generated quizzes.
        </p>
      </div>

      {quizzes.length === 0 ? (
        <div className="rounded-3xl border border-zinc-200 bg-zinc-50 py-20 text-center dark:border-zinc-800 dark:bg-zinc-900/50">
          <BookOpen className="mx-auto mb-4 h-12 w-12 text-zinc-400" />
          <h3 className="mb-2 text-xl font-medium text-zinc-900 dark:text-zinc-100">
            No materials yet
          </h3>
          <p className="mb-6 text-zinc-500">
            Upload a PDF to generate your first interactive quiz.
          </p>
          <Link
            href="/"
            className="inline-flex items-center justify-center rounded-xl bg-indigo-600 px-6 py-3 font-medium text-white transition-colors hover:bg-indigo-700"
          >
            Upload PDF
          </Link>
        </div>
      ) : (
        <div className="grid gap-6">
          {quizzes.map((quiz) => (
            <div
              key={quiz.id}
              className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm transition-shadow hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900"
            >
              <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
                <div className="flex items-start gap-4">
                  <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-400">
                    <FileText className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
                      {quiz.title.replace(" - Practice Quiz", "")}
                    </h3>
                    <div className="mt-1 flex items-center gap-2 text-sm text-zinc-500">
                      <Calendar className="h-4 w-4" />
                      <span>
                        {new Date(quiz.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="min-w-[200px]">
                  <Link
                    href={`/quiz/${quiz.id}`}
                    className="group flex items-center justify-between rounded-lg border border-transparent bg-zinc-50 p-3 transition-colors hover:border-zinc-200 hover:bg-zinc-100 dark:bg-zinc-800/50 dark:hover:border-zinc-700 dark:hover:bg-zinc-800"
                  >
                    <span className="line-clamp-1 font-medium text-indigo-600 dark:text-indigo-400">
                      Practice Quiz ({quiz.questions.length} Qs)
                    </span>
                    <ChevronRight className="h-4 w-4 text-zinc-400 transition-colors group-hover:text-indigo-600" />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
