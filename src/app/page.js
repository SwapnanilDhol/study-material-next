"use client";

import { ArrowRight, CloudUpload, FileText, LoaderCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { upsertQuiz } from "@/lib/storage";

const MAX_FILE_SIZE = 10 * 1024 * 1024;

export default function HomePage() {
  const router = useRouter();
  const inputRef = useRef(null);
  const [file, setFile] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState(null);

  const handleFileChange = (event) => {
    const selectedFile = event.target.files?.[0];

    if (!selectedFile) {
      return;
    }

    if (selectedFile.type !== "application/pdf") {
      setError("Please select a valid PDF file.");
      setFile(null);
      return;
    }

    if (selectedFile.size > MAX_FILE_SIZE) {
      setError("The PDF is too large. Please upload a file under 10MB.");
      setFile(null);
      return;
    }

    setError(null);
    setFile(selectedFile);
  };

  const handleGenerate = async () => {
    if (!file) {
      return;
    }

    try {
      setError(null);
      setIsUploading(true);

      const formData = new FormData();
      formData.append("file", file);

      const uploadResponse = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      if (!uploadResponse.ok) {
        const payload = await uploadResponse.json().catch(() => ({}));
        throw new Error(payload.error || "Failed to upload file.");
      }

      const uploadPayload = await uploadResponse.json();

      setIsUploading(false);
      setIsGenerating(true);

      const generateResponse = await fetch("/api/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          text: uploadPayload.document.text,
          title: uploadPayload.document.title,
        }),
      });

      if (!generateResponse.ok) {
        const payload = await generateResponse.json().catch(() => ({}));
        throw new Error(payload.error || "Failed to generate study materials.");
      }

      const generatePayload = await generateResponse.json();
      upsertQuiz(generatePayload.quiz);
      router.push(`/quiz/${generatePayload.quiz.id}`);
    } catch (caughtError) {
      setError(caughtError.message || "Something went wrong.");
      setIsUploading(false);
      setIsGenerating(false);
    }
  };

  return (
    <div className="flex flex-1 flex-col items-center justify-center p-4">
      <div className="w-full max-w-3xl space-y-8 text-center">
        <div className="space-y-4">
          <h1 className="text-4xl font-bold tracking-tight text-zinc-900 sm:text-5xl md:text-6xl dark:text-zinc-50">
            Turn your PDFs into{" "}
            <span className="bg-gradient-to-r from-indigo-500 to-purple-500 bg-clip-text text-transparent">
              interactive quizzes
            </span>
            .
          </h1>
          <p className="mx-auto max-w-2xl text-lg text-zinc-600 dark:text-zinc-400">
            Upload your lecture slides or study notes directly. Our AI will
            analyze the content and generate a tailored quiz to test your
            knowledge instantly.
          </p>
        </div>

        <div className="mx-auto mt-12 max-w-2xl rounded-3xl border border-zinc-200 bg-white p-8 shadow-sm sm:p-12 dark:border-zinc-800 dark:bg-zinc-900/50">
          <div
            className={cn(
              "relative flex cursor-pointer flex-col items-center justify-center gap-4 rounded-2xl border-2 border-dashed p-8 transition-all",
              file
                ? "border-indigo-500 bg-indigo-50 dark:bg-indigo-500/10"
                : "border-zinc-300 hover:border-indigo-400 hover:bg-zinc-50 dark:border-zinc-700 dark:hover:bg-zinc-800/50",
            )}
            onClick={() => inputRef.current?.click()}
          >
            <input
              ref={inputRef}
              id="pdf-upload"
              type="file"
              accept=".pdf"
              className="hidden"
              onChange={handleFileChange}
              disabled={isUploading || isGenerating}
            />

            {file ? (
              <>
                <div className="mb-2 flex h-16 w-16 items-center justify-center rounded-full bg-indigo-100 text-indigo-600 dark:bg-indigo-900/50 dark:text-indigo-400">
                  <FileText className="h-8 w-8" />
                </div>
                <div className="text-center">
                  <p className="font-semibold text-zinc-900 dark:text-zinc-100">
                    {file.name}
                  </p>
                  <p className="mt-1 text-sm text-zinc-500">
                    Ready to process
                  </p>
                </div>
              </>
            ) : (
              <>
                <div className="mb-2 flex h-16 w-16 items-center justify-center rounded-full bg-zinc-100 text-zinc-500 dark:bg-zinc-800">
                  <CloudUpload className="h-8 w-8" />
                </div>
                <div className="text-center">
                  <p className="font-medium text-zinc-900 dark:text-zinc-100">
                    Click to upload your PDF
                  </p>
                  <p className="mt-1 text-sm text-zinc-500">
                    Maximum file size 10MB
                  </p>
                </div>
              </>
            )}
          </div>

          {error ? (
            <div className="mt-6 rounded-lg border border-red-200 bg-red-50 p-3 text-sm font-medium text-red-500 dark:border-red-900/50 dark:bg-red-500/10">
              {error}
            </div>
          ) : null}

          <div className="mt-8">
            <button
              onClick={handleGenerate}
              disabled={!file || isUploading || isGenerating}
              className={cn(
                "mx-auto flex w-full items-center justify-center gap-2 rounded-xl px-8 py-4 font-semibold transition-all sm:w-auto",
                !file || isUploading || isGenerating
                  ? "cursor-not-allowed bg-zinc-300 text-zinc-500 shadow-none dark:bg-zinc-800"
                  : "bg-indigo-600 text-white shadow-lg hover:scale-[1.02] hover:bg-indigo-700 active:scale-[0.98]",
              )}
            >
              {isUploading ? (
                <>
                  <LoaderCircle className="h-5 w-5 animate-spin" />
                  Uploading...
                </>
              ) : null}

              {!isUploading && isGenerating ? (
                <>
                  <LoaderCircle className="h-5 w-5 animate-spin" />
                  Generating Quiz...
                </>
              ) : null}

              {!isUploading && !isGenerating ? (
                <>
                  Generate Study Material
                  <ArrowRight className="h-5 w-5" />
                </>
              ) : null}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
