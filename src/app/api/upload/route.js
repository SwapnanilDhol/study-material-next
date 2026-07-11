import { NextResponse } from "next/server";
import { extractPdfText } from "@/lib/pdf";

const MAX_FILE_SIZE = 10 * 1024 * 1024;

export async function POST(request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!file || typeof file === "string") {
      return NextResponse.json(
        { error: "Please upload a PDF file." },
        { status: 400 },
      );
    }

    if (file.type !== "application/pdf") {
      return NextResponse.json(
        { error: "Please select a valid PDF file." },
        { status: 400 },
      );
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: "The PDF is too large. Please upload a file under 10MB." },
        { status: 400 },
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const text = await extractPdfText(Buffer.from(arrayBuffer));

    if (!text) {
      return NextResponse.json(
        { error: "We couldn't extract any text from that PDF." },
        { status: 400 },
      );
    }

    return NextResponse.json({
      document: {
        title: file.name.replace(/\.pdf$/i, ""),
        text,
      },
    });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Failed to process the uploaded PDF.",
      },
      { status: 500 },
    );
  }
}
