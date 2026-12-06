Part 1 of 5: Greedy Adventures take-home. Start work in this repo once all 5 parts are in. Reply in simple Roman-script Hinglish.

Brief (from Greedy Adventures): AI chat assistant for greedyadventures.com that helps a first-time skydiver choose a package and book a jump. Chat widget on a copy of their homepage; package cards (photo, price, what's included); photos/videos in chat; booking card with date picker, user confirms before anything is saved; answers only from their info, says when unsure and offers a human. Next.js on Vercel, any DB, an open-source chat SDK (explain choice in README), real AI model live (free tier OK). Match their exact theme; no orange/violet, no gradients, no sparkle icons, no default chat template. Send: live link, GitHub repo with commit history, README (run, SDK + model and why, what's missing), and ai-log/ with every prompt sent in order and unedited, the AI system (CLAUDE.md, skills), and a short note on how it started and was planned. Due about Wed 9 Dec.

Big picture: user opens chat on homepage -> AI shows packages from site-data.json as cards -> picks date -> presses Confirm -> only then booking saved.
Browser (Next.js + widget) --useChat (AI SDK)--> /api/chat --tools--> site-data.json; proposeBooking only shows a card; free model (Groq or Gemini). Confirm --> POST /api/bookings --> DB.

Every phase ends: npm run build passes, one commit, ai-log update.
Phase 0: create-next-app (TS, Tailwind, App Router, src/); ai-log/prompts, ai-log/system, ai-log/NOTES.md; add CLAUDE.md + .claude/skills (parts 3-4).
Phase 1: src/data/site-data.json + src/lib/data.ts loader with types (Experience, Package).
Phase 2: chat SDK: Vercel AI SDK (Apache-2.0, Next.js native, tool->card, headless) vs assistant-ui (MIT, default-look risk) vs CopilotKit (heavy). Pick Vercel AI SDK, check docs for installed version.
