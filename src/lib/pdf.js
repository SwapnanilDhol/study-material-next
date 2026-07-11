import pdf from "pdf-parse/lib/pdf-parse.js";

export async function extractPdfText(buffer) {
  const result = await pdf(buffer);

  return result.text
    .replace(/\s+/g, " ")
    .replace(/\u0000/g, "")
    .trim();
}
