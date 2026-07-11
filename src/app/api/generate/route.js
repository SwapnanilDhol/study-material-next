import { NextResponse } from "next/server";
import { generateQuizFromText } from "@/lib/quiz-generator";

export async function POST(request) {
  try {
    const body = await request.json();
    const text = typeof body?.text === "string" ? body.text : "";
    const title = typeof body?.title === "string" ? body.title : "Study Notes";

    if (!text.trim()) {
      return NextResponse.json(
        { error: "No study text was provided for quiz generation." },
        { status: 400 },
      );
    }

    const quiz = await generateQuizFromText({ text, title });

    return NextResponse.json({ quiz });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Failed to generate study materials.",
      },
      { status: 500 },
    );
  }
}
