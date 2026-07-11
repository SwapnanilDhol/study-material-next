# Study Material Next

A reusable Next.js app that turns uploaded PDFs into simple practice quizzes.

## Features

- PDF upload flow
- Local PDF text extraction
- Fake quiz generation with no AI API calls
- Dashboard backed by browser localStorage
- Quiz runner with scoring and review states
- Next.js App Router + Tailwind CSS

## How It Works

1. Upload a PDF from the home page.
2. The server extracts text from the PDF locally.
3. The app generates a lightweight multiple-choice quiz from that text using local heuristics.
4. The generated quiz is stored in localStorage and can be reopened from the dashboard.

No external AI service is required.

## Tech Stack

- Next.js
- React
- Tailwind CSS
- `pdf-parse`

## Development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Production

```bash
npm run build
npm run start
```

## Notes

- Quiz data is stored locally in the browser, not in a database.
- Generated questions are intentionally simple and deterministic.
