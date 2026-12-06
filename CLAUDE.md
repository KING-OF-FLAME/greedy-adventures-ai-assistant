# CLAUDE.md - Greedy Adventures AI Booking Assistant
## What we are building
A chat assistant on a copy of the greedyadventures.com homepage. It helps a first-time skydiver pick a package and book a jump.
## Stack (decided, do not change without asking me)
- Next.js (App Router) + TypeScript on Vercel
- Chat: Vercel AI SDK (ai + @ai-sdk/react). Check docs for the INSTALLED major version before writing SDK code.
- Model: provider and model name from env (AI_PROVIDER, AI_MODEL), never hardcoded. Free tier (Groq or Gemini) by default; an OpenAI key may be used for testing. Keys live only in .env.local and Vercel env vars.
- DB: one table bookings (Postgres via Neon/Supabase free, or SQLite locally).
- Tailwind with design tokens in one file.
## Folder map
src/app/ pages + api/chat; src/data/site-data.json ONLY source of facts; src/lib/ data loader, booking repo, model setup; src/components/chat/; src/components/cards/ (PackageCard, MediaCard, BookingCard, HandoffCard); ai-log/ (never edit old prompt files); .claude/agents/ (planner, builder, tester)
## Product rules
1. Answer only from site-data.json. If missing, say "I'm not sure" and offer a human (HandoffCard). Never guess age, weight, time slots, phone numbers.
2. Package-page prices with currency, per person. Never convert.
3. Booking saved ONLY after user presses Confirm. Model can propose, never save.
4. First-timers get tandem first. AFF / A License are courses.
5. Short replies; cards when a card fits.
## Design rules
White bg, near-black text, grey secondary, condensed uppercase headings, pill buttons (black primary, white secondary), white cards, thin grey border, ~16px radius. Banned: orange, violet/purple, gradients, sparkle icons, default chat look. Tokens only, no raw hex in components.
## How to work
- Plan in 3-6 bullets before each phase, then build it and move on to the next phase without waiting for "go". Stop only when something needs Yash: a key, an account or a choice.
- Small steps, one feature per commit, npm run build + lint before done.
- Unsure about an API: check docs, never invent.
- Never commit .env* or keys; new env names in .env.example.
- No new dependency without saying why.
- After each step, say what to test by hand.
