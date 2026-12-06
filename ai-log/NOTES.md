# How this started and how it was planned

## Start
The brief from Greedy Adventures was planned first in a separate Claude chat (not in this repo). That chat turned the brief into:
- a big-picture flow: homepage chat -> AI shows packages from `site-data.json` as cards -> user picks a date -> presses Confirm -> only then is a booking saved;
- a phased build plan (Phase 0 to 9), where every phase ends with `npm run build` passing, one commit, and an ai-log update;
- the AI system for the coding agent: `CLAUDE.md` plus three skills (`chat-card`, `grounded-answers`, `theme-match`);
- data notes (prices, the site's own price mismatches, facts that are not on the site).

That plan was sent into this Claude Code session as five messages. Part 4 (the skills) failed to send the first time and arrived after Part 5, so the prompt files are numbered in the order they actually arrived.

## Why this structure
- `CLAUDE.md` holds the fixed decisions (stack, product rules, design rules, how to work) so they do not drift between sessions.
- Skills hold the checklists for the three risky areas: chat cards and the booking-confirm step, grounding answers in site data, and matching the site's theme without the banned styles.
- One phase = one commit, so the history shows the build step by step.
- Facts live only in `src/data/site-data.json` and reach the model through tools, so answers can be checked against one file.
- The model can read and propose, never write. Tools return data or tell the UI to draw a card; rows are written only by `/api/bookings` and `/api/callbacks`, after Confirm, with zod checks. That keeps the one rule that must never break out of the model's hands.
- Knowledge is layered in `src/lib/knowledge/` (package overrides, approved answers, documents), each read on the server and merged on top of the site snapshot. The snapshot file is never edited, so the team's changes can be undone and the original facts stay checkable.
- One storage interface (`src/lib/bookings/repo.ts`) with two back ends: Supabase in production, a JSON file locally. The whole flow runs with only a model key, and tests can't touch real data by accident.
- The model is a setting (`AI_PROVIDER`, `AI_MODEL` in `src/lib/model.ts`), and the UI is headless (`useChat` plus own cards), so neither the provider nor a component kit dictates the design.

## Notes on the log
- `prompts/` holds every message sent to the coding agent, in arrival order. Messages relayed from the planning chat came through with `>` and `&` escaped as `&gt;` and `&amp;`; those were turned back into `>` and `&`. Nothing else is changed.
- `system/` is a copy of `CLAUDE.md` and `.claude/skills/` as they were when each phase was committed.

## Phase log
- Phase 0: Next.js 16.5 app (TypeScript, Tailwind 4, App Router, `src/`, ESLint) scaffolded with create-next-app; `CLAUDE.md`, skills and this log added. `AGENTS.md` is written by Next.js itself (it tells agents to read the bundled Next docs) and is kept as generated.
- Phase 1: read the 11 pages listed in the data notes and built `src/data/site-data.json` (6 experiences, 4 destinations with packages plus Indonesia and Russia listed without any, cancellation policy, price mismatches, `unknown_on_site`), `src/data/SOURCES.md` and the typed loader `src/lib/data.ts`. All 71 media URLs were checked by Content-Type. The pages turned out to state a few things the planning notes listed as unknown (Mount Abu age 12+ and max weight 113 kg; Pokhara weight 95 kg); the data follows the site, and the difference is written down in SOURCES.md.
- Phase 2: chat SDK chosen and installed: `ai` 7.1.1, `@ai-sdk/react` 4.0.196, `zod` 4.6.7. Code was written against the docs bundled with the installed package (`node_modules/ai/docs`), because v7 differs from older versions (for example the route returns `createUIMessageStreamResponse({ stream: toUIMessageStream(...) })`). `/api/chat` is a stub that streams a fixed reply in the UI message stream format, checked with curl.

## Chat SDK choice (goes into the README in Phase 9)
| Option | License | For us | Against |
|---|---|---|---|
| **Vercel AI SDK** (chosen) | Apache-2.0 | Made by the Next.js team, runs as a normal route handler on Vercel. Tool calls arrive in the browser as typed message parts, so each tool maps to one of our cards. `useChat` is headless: no UI comes with it, so nothing looks like a default chat template. Works with Groq and Gemini through provider packages. | Major versions change the API, so we must read the docs for the installed version. |
| assistant-ui | MIT | Ready chat UI with good accessibility. | Its ready-made look is the "default chat template" the brief bans; restyling it fully is more work than building our own. |
| CopilotKit | MIT | Strong for in-app copilots. | Heavy runtime and concepts for one chat widget with a few tools. |

`zod` is added because AI SDK tools take a zod input schema, and the same library validates `POST /api/bookings` in Phase 6.

## Change of process (after prompt 010)
Yash asked for three things: no "go" wait between phases, a few subagents that keep the work in order, and a finish as clean as his home-workout-app repo.
- `CLAUDE.md` now says: plan, build, move on; stop only for a key, an account or a choice. It also allows an OpenAI key for testing, with the provider picked by env. The old version is in the git history of `CLAUDE.md`; `ai-log/system/` holds the current one.
- Three subagents in `.claude/agents/`:
  - **planner** (read-only): a 3-6 bullet plan at the start of a phase, and a review of the diff before each commit against the product rules, design rules, keys, dependencies and the ai-log.
  - **builder**: builds one planned step, reading the installed AI SDK v7 and Next.js docs first, and runs build and lint before reporting. It does not commit.
  - **tester** (read-only): build, lint, the banned-style grep, the five grounding questions against `/api/chat`, the "no row before Confirm, one row after" check, bad-input checks, and screenshots at 375px and 1280px.
  The main session stays in charge: it gives each agent one task, reads the report, and commits.
- Payment gateway: not part of the brief; listed under "what's missing" in the README.
- Phase 3: real model. `src/lib/model.ts` picks the provider from `AI_PROVIDER` (`openai`, `groq` or `google`) and the model from `AI_MODEL`; each provider reads its own key (`OPENAI_API_KEY`, `GROQ_API_KEY`, `GOOGLE_GENERATIVE_AI_API_KEY`). Added `@ai-sdk/openai`, `@ai-sdk/groq` and `@ai-sdk/google` so the switch is an env change, not a code change. `/api/chat` now uses `streamText` with `instructions` (the v7 name for the system prompt; the docs showed it, older versions used `system`). Tested with OpenAI `gpt-4.1-mini`: the reply streams, and a dummy tool was called with sensible input and its result used in the answer. Chose `gpt-4.1-mini` because it is cheap, fast (no reasoning delay before the first word) and calls tools reliably. The Groq and Gemini model names in `.env.example` are not tested yet, because no key for them is set.
  - Testing in this cloud sandbox needs `NODE_USE_ENV_PROXY=1`, because Node's built-in fetch ignores the sandbox's HTTPS proxy. Vercel and local machines do not need it.
- Phase 4: homepage copy and chat widget. Theme taken from the live site's CSS: Inter for text, League Gothic for the tall uppercase headings, `#111` ink, `#6b6b6b` muted grey, `#e7e7e7` lines, 16px card radius, 20px destination radius, 46px pill buttons, black footer, floating black pill bottom-right. All of it lives as tokens in `src/app/globals.css`. Sections: hero, "Where to next?", "Why Greedy Adventures", "Pick your first jump", "Ready to jump on your own?", "Nervous? Good. Ask away.", footer. Left out on purpose: the site's colourful icon tiles and sky gradient band (banned by the brief), the gradient shade behind hero and card text (a flat dark shade is used instead), the memories video strip and the blog row (no data for them in the brief). Destination cards show package-page prices, not the homepage's lower ones. Every card and destination opens the chat with a question about it. The chat panel is a dialog: Escape closes it, focus returns to the button, it fills the screen on phones and locks the page behind. Checked with Playwright at 375px and 1280px: no console errors, reply streams from the model.
  - Mistake caught: writing `next.config.ts` from scratch dropped the scaffold's Tailwind loader, and the build warned that the CSS could not be parsed. The loader and the scaffold's other settings were put back.
- Phase 5: tools and cards. `src/lib/tools.ts` has `listPackages` (experience tiles), `getExperience` (package cards with "Book this"), `showMedia` (photo carousel plus `<video controls>` strip) and `getCancellationPolicy` (no card, answered in words). Every tool reads only `site-data.json`, takes a zod input (experience and destination ids are enums built from the data, so the model cannot ask for an id that does not exist) and returns plain JSON. `ChatMessage` is typed from the tools with `InferUITools`, so each `tool-<name>` part in the browser knows its output shape. `listPackages` keeps the name from the plan but returns experiences, because ten package cards at once is too much for a first answer; the user picks an experience, then sees its package cards. Tested in the browser at 375px: first-timer question shows the four tandem jumps, "Pattaya" shows its three experiences, Dubai media shows photos and videos. Two prompt fixes came from these runs: the model listed photos in words after showing them, and picked the list tool when asked for one place's packages; both fixed in the tool descriptions and the prompt.
- Phase 6: booking. `proposeBooking` only returns what the card needs (it says `saved: false`); the card collects date (no past dates, within a year), people (1-10), name and WhatsApp, and only its Confirm button calls `POST /api/bookings`. That route validates with zod (including "this package belongs to this experience") and is the only code that writes. Storage is Supabase Postgres through its REST API with the server-only secret key, so no extra database package is needed and it runs on Vercel. RLS is on with no policies: the publishable key cannot read or write the table. A JSON file in the OS temp folder stands in during local development. Yash chose a new free Supabase project (`greedy-adventures`, ap-south-1); the table was created with the Supabase MCP from `supabase/migrations/0001_bookings.sql`.
  - Checked with Playwright and a file store: 0 rows after the card is shown, 0 after an empty submit (field errors shown), exactly 1 after Confirm, receipt card with reference, date, people and total in the package's currency. Bad input to the API returns 400 with field errors.
  - Checked against Supabase: the first key given was the publishable one, and the insert was refused by RLS (401, "new row violates row-level security policy"), with 0 rows in the table. That confirms the table is closed to the public key. The end-to-end test against Supabase waits for the secret key.
- Phase 7: grounding and hand-off. Full system prompt in `src/lib/prompt.ts` (facts only from tools, tandem first for first-timers, exact prices with currency and no conversion, never promise availability, never say a booking is made). New `offerCallback` tool shows the HandoffCard ("I'm not sure about this. Want a person to call you back?" + number); its description lists the `unknown_on_site` topics and `offered_activities` straight from the data. The number is saved to a second table, `callback_requests`, only when the user presses "Call me". `getExperience` returns "Not stated on greedyadventures.com..." instead of `null` for missing requirements, so the model sees the gap in the data itself.
  - Test loop (raw output of the final run in `ai-log/tests/grounding-run.md`). What went wrong on the way, and the fix for each:
    1. Pokhara price gave only "from $750": the prompt now says price questions for one place go through `getExperience` and list every package.
    2. Dubai weight was answered "not sure" without looking: the prompt now says to call `getExperience` before saying not sure.
    3. "What is the age limit?" gave Mount Abu's 12+ and offered a call back in words, with no card. Prompt and tool-data changes helped but did not make it reliable on `gpt-4.1-mini`.
    4. Side by side on the same eight questions, `gpt-4.1-mini` got two wrong and `gpt-4.1` got all eight right, so the default model is now `gpt-4.1`.
    5. The model sometimes wrote its answer twice (before and after the tool calls) and mentioned "the card below" when no card was shown: the prompt now says to call tools first and to mention a card only if it was shown.
    6. Because the model can still offer a call back in words only, the chat UI adds the hand-off card itself when an answer offers a call back and none was shown. The rule "an offer of a person always comes with a way to leave a number" is kept by code, not by the model.
    7. Looking up the age across four places showed four package carousels: `getExperience` now has a `showPackages` flag, and the model sets it only when packages or prices were asked for, or for a booking.
  - Browser checks after these changes: booking flow still 0 rows before Confirm and 1 after; hand-off card shown for the age question, empty submit refused, 1 call-back row after "Call me".

- Phase 9 (README, ahead of the deploy): README rewritten in the style of the creator's other repo. It has a hero screenshot, a phone screenshot table and a mermaid flow. It also covers quick start, an env table, the SDK comparison, the model choice with the mini vs 4.1 evidence, cost and free options, an honest "what's missing" and the ai-log map. Screenshots were taken with Playwright at 2x from the running app and are in docs/readme/. The live link waits for the Vercel import, which needs the owner's account.

- Cheap model (prompt 011): Yash asked to use only a cheap model. `gpt-4.1-mini` is the default again. On the first run it got every fact right but was noisy:
  - "show packages" gave the destination card;
  - it offered call backs and photos nobody asked for;
  - it said "I have arranged a call".
  Four prompt lines and three tool-description changes fixed these. The rerun got 11/11 right (ai-log/tests/grounding-run-mini.md). The gpt-4.1 run stays in ai-log/tests/grounding-run.md for comparison.
- Supabase check (gpt-4.1-mini, `npm start` with SUPABASE_URL and the secret key). Booking flow: 0 rows after the card is shown, 0 after an empty submit, 1 after Confirm (reference GA-8E69149F). Hand-off flow: 0 rows after an empty submit, 1 after "Call me". Test rows deleted afterwards so the table starts empty.
- Embed (asked in prompt 012). A plain-JS loader at `public/embed.js` adds an "Ask us" button to any site and opens `/embed` (the chat on its own) in an iframe. The close button inside the frame posts a message, and the loader only accepts it from the chat's own origin. `/embed` sends `frame-ancestors 'self' $EMBED_ALLOWED_ORIGINS`, and every other page sends `frame-ancestors 'self'`. Tested from a second origin:
  - Allowed origin (localhost:4000): the chat loads, package cards render, and close hides the frame.
  - Origin not on the list (localhost:4001): the browser refuses the frame.
  - Guide: docs/INTEGRATION.md.
- README pass 2 (prompt 012): emoji headings removed, flat-square badges, an "at a glance" SVG and three GIF clips cut from a real screen recording (docs/readme/clip-*.gif). Also added an "Add it to a website" section linking docs/INTEGRATION.md. Before every commit the tree is grepped for OpenAI, Supabase, JWT, Google, Groq and Vercel key patterns.
- Admin page (asked in prompt 013). `/admin` is behind `ADMIN_PASSWORD`. A server action compares the password in constant time and sets an httpOnly, SameSite=Strict cookie holding an HMAC of it for 8 hours. The page shows booking and call-back tables newest first, with WhatsApp and tel links. CSV export lives at `/admin/export/{bookings|callbacks}`, with formula-safe cells that leave phone numbers alone.
  - Bug found: with cacheComponents on, the "admin off" state was prerendered at build time, so the page now awaits `connection()` first.
  - Tested end to end: signed-out CSV gets a 401; a wrong password shows an error; after sign-in the booking count was 0. A booking confirmed in the chat (GA-4C51EE97) then showed after Refresh, the CSV held the row, and sign-out returned to the login form. Test rows deleted.
- Demo video (prompts 012-013). The recording is 63 s, inside the 1-1.5 minute limit Yash set. The voiceover is one ElevenLabs take ("David", eleven_v4, 43 s, 754 credits). It is cut at its word timings into six parts, each placed where its step happens on screen. Captions are built from the same word timings and burned in, with an SRT alongside. After Yash approved the download, scripts/demo/make-video.sh rendered docs/demo/demo.mp4 (64 s). A silence check confirmed each voice part starts where planned (1.1, 11.0, 24.0, 34.0, 44.6 and 52.6 s). The first render failed with ENOSPC from an endless apad, fixed by padding to the video length.
- Lead emails (prompt 015). The team can now get an email for each new lead:
  - The admin sets one receiving address under Notifications in `/admin`. It is stored in a new `settings` table (migration 0003, RLS on, no policies, the key limited to `notify_email`).
  - `/api/bookings` and `/api/callbacks` save as before, then send the email with `after()`, so the customer never waits for the mail server and a mail failure can't fail the save.
  - Mail goes through nodemailer over plain SMTP, set from `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` and `MAIL_FROM`. nodemailer is the one new dependency: Node has no SMTP client built in. Port 465 uses TLS; any other port uses STARTTLS.
  - Without SMTP settings the email is skipped and logged. "Send test email" in `/admin` checks the settings.
  - The secure credential form can't carry an SMTP password: it only adds HTTPS headers. The SMTP values go straight into Vercel's environment variables.
  - Tested against a local SMTP catcher and the real Supabase project:
    - Saved the address in `/admin`; the test email arrived.
    - One booking gave 1 row and 1 email ("New booking lead: Sea View Tandem Skydive – Pattaya", with reference, date, people, total ฿19,000, name, WhatsApp and the `/admin` link).
    - One call back gave 1 row and 1 email ("New call-back request").
    - With SMTP unset, a call back still saved (201), no email was sent, and the log read "lead email skipped (SMTP not configured)".
    - Test rows and the settings row deleted afterwards.
- Merge and demo v2 (prompt 016).
  - main fast-forwarded to the working branch (ff49224) for Yash's Vercel import. Later work goes to main as well.
  - The notification address in Supabase was set to Yash's own address for the live test. A real email can only leave from the live site, because the SMTP password lives only in his Vercel settings.
  - New demo: 92 s, one continuous take of the real app (gpt-4.1-mini). It covers the chat, the package and photo cards, the booking with confirm-before-save, the call-back hand-off, the embed on another origin, `/admin` (sign-in, tables, refresh, CSV), the Notifications settings with a test email, and the lead emails arriving.
    - The emails are caught by a small local SMTP catcher and shown in a plain inbox page (scripts/demo).
    - `build-video.py` cuts every model and page-load wait to under a second, and fits each scene to its voiceover paragraph. A scene is never frozen to wait for the voice: if it runs short, the next line starts a little later. Held results get a slow zoom.
    - freezedetect on the top half of the frame finds no still stretch longer than 2.3 s, and both of those have typing in the lower half.
    - Voice: one ElevenLabs take (David, eleven_v4, 90.5 s, 1,499 credits), split at its paragraph pauses with silencedetect. Caption line breaks are marked by hand.
  - The recording uses the local file store, not Supabase. A booking Yash made on the live site was already in Supabase, and his name and number must not appear in a public video.
  - Bug found while recording: after "Download CSV", the Notifications Save button hung on "Saving". The CSV link was a Next `<Link>`, which tries a client navigation to the route. It is now a plain `<a download>`.
- Keep-alive, knowledge and RAG (prompt 017).
  - Keep-alive: Vercel Cron calls `/api/keepalive` daily (protected by `CRON_SECRET`); it writes one row to `keepalive_log` and deletes rows older than 3 days. Tested on the real project.
  - Mail server settings moved into `/admin`, the password sealed with AES-256-GCM.
  - Grounding: general questions (what freefall feels like, what to wear) are answered from general knowledge; booking facts still only from tools. 18-question run in `tests/grounding-run-general.md`.
  - Learning loop and packages manager: thumbs up/down, "Needs an answer", approved answers, package overrides. One bug found in testing: the caches were per module copy, so a save in `/admin` reached the chat only after 15 s. Moved to `globalThis`. Run in `tests/learning-loop-run.md`.
  - Documents: PDF, DOCX, TXT, MD to private Storage, chunked, embedded (`text-embedding-3-small`) into pgvector, hybrid search with reciprocal rank fusion, source shown under the answer, drafts for approval. Run in `tests/rag-run.md`.
    - Search as a model tool was tried first and not used by the model, so retrieval became automatic on every request.
    - The model cited documents only some of the time, so the citation moved to the server (embedding similarity plus specific shared words; nothing for hand-offs).
  - New dependencies, with the reason: `unpdf` (PDF text in pure JS, runs on Vercel functions) and `mammoth` (DOCX text).

- Delete, embed origins and the final video (prompt 018).
  - Delete package: next to Hide, with a confirmation. Bookings now store the package name and price they were confirmed with, so a later edit or delete never changes an existing booking.
  - Fewer needless hand-offs: the approved-answers instruction says not to offer a call back when the answer is complete (5 of 5 clean after, 1 in 3 before). "Needs an answer" drops a handed-off question once an approved answer covers it.
  - `EMBED_ALLOWED_ORIGINS` set in Vercel Production; the live `/embed` now allows greedyadventures.com, www and the local test page. Checked on a page from another origin.
  - Final video: 2:44, 18 scenes of the production build plus a 40 s architecture section (one slide stepped through flow, grounding, storage and team side, then the stack). The embed scene is a separate take against the live deployment. Audio AAC 48 kHz stereo, about -16 LUFS. Test data removed from Supabase afterwards.
- README polish (prompt 019).
  - Title and rows of shields badges under the hero, in neutral colours.
  - Rounded corners baked into every README screenshot, GIF and the video poster (GitHub strips CSS). JPGs became PNGs to carry the transparent corners.
  - Wording updated for the features added since prompt 017. No feature changes.
- Settings in `/admin` (prompt 020).
  - Provider, model and the three provider keys can be changed without a redeploy. A saved value wins, a blank one falls back to the environment, so the old env-only setup keeps working unchanged.
  - Keys are sealed with AES-256-GCM and only their last 4 characters reach the page. A new setup must answer a test message (and a new OpenAI key an embedding call) before it is saved, so a typo can't break the chat.
  - The admin password is stored as a scrypt hash and needs the current one. The session cookie is tied to the active password, so a change signs other browsers out while the current one is re-signed. `ADMIN_PASSWORD` stays the recovery path.
  - Tested on the local file store and on Supabase: env-only chat, a bad model rejected, a good model and key saved and used by the chat, wrong current password rejected, change, old password refused, reset to env, clear back to env. No new dependency.
- Trust page (prompt 021).
  - `/trust` is a static page in the site's theme: architecture in four columns, seven flows as numbered steps (chat, booking on Confirm, call back, lead email, learning loop, documents, keep-alive), stack, safety. Built with plain HTML and tokens, so no diagram library was added.
  - Lists no keys, environment values or internal addresses. Linked from the footer (Company) and a README badge.
  - Follow-up from Yash: the architecture became a real flowchart (boxes and arrows) in inline SVG with the design tokens, scrollable sideways on a phone. README diagram now names Settings.
