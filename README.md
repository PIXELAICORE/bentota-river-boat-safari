# Bentota River Boat Safari (Next.js App Router)

## Getting Started

1. Install dependencies:
   ```bash
   npm install
   ```
2. Run the development server:
   ```bash
   npm run dev
   ```
3. Open `http://localhost:3000` in your browser.

## AI Chatbot (`/api/chat` + bottom-left "Safari Chat")

A Gemini-powered assistant, restricted to answering about this boat safari only.
The API key is used **server-side only** — it is never exposed to the browser.

### Setup

1. Create a `.env` file (from `.env.example`) and set `GEMINI_API_KEY`.
2. Local: `npm run dev`.
3. Production (Vercel): add `GEMINI_API_KEY` as an **Environment Variable** in the
   project's Vercel dashboard (and `GEMINI_MODEL` optionally). No key in code/repo.

### Security notes

- **No exposed keys** — `GEMINI_API_KEY` is read via `process.env` only inside
  `app/api/chat/route.ts`. There are no `NEXT_PUBLIC_*` AI keys and none in
  frontend components.
- **Rate limiting** — per-client-IP sliding window: max 20 requests / 5 min
  (tune `RATE_MAX_REQUESTS` / `RATE_WINDOW_MS` in the route). Note it's
  in-memory per server instance; on multi-instance deploys consider a
  Redis-backed limiter if needed.
- **Scoped system prompt** — built from `SAFARI_PACKAGES` + `SITE_CONFIG`;
  off-topic questions are redirected back to the safari.
