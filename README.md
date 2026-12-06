<div align="center">

<img src="docs/readme/hero.png" alt="Copy of the greedyadventures.com homepage with the Ask us chat open, showing first-timer tandem skydive cards for Pattaya and Dubai" width="100%">

<br>

<h1>Greedy Adventures AI Booking Assistant</h1>

[![Live demo](https://img.shields.io/badge/Live%20demo-Open%20the%20app-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://greedy-adventures-ai-assistant.vercel.app)
[![Demo video](https://img.shields.io/badge/Demo%20video-2%3A44-111111?style=for-the-badge)](docs/demo/demo.mp4)
[![Embed](https://img.shields.io/badge/Embed-one%20script%20tag-2B2B2B?style=for-the-badge&logo=javascript&logoColor=white)](#add-it-to-a-website)
[![How it works](https://img.shields.io/badge/Trust-how%20it%20works-111111?style=for-the-badge)](https://greedy-adventures-ai-assistant.vercel.app/trust)
[![Integration guide](https://img.shields.io/badge/Docs-integration%20guide-2B2B2B?style=for-the-badge&logo=readthedocs&logoColor=white)](docs/INTEGRATION.md)

![Next.js](https://img.shields.io/badge/Next.js-16-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-4-0F172A?style=for-the-badge&logo=tailwindcss&logoColor=38BDF8)
![Vercel AI SDK](https://img.shields.io/badge/AI%20SDK-v7-000000?style=for-the-badge&logo=vercel&logoColor=white)

![OpenAI](https://img.shields.io/badge/OpenAI-gpt--4.1--mini-111111?style=for-the-badge)
![Supabase](https://img.shields.io/badge/Supabase-Postgres-1C1C1C?style=for-the-badge&logo=supabase&logoColor=3ECF8E)
![pgvector](https://img.shields.io/badge/RAG-pgvector%20%2B%20full%20text-1C1C1C?style=for-the-badge&logo=postgresql&logoColor=white)

![Vercel](https://img.shields.io/badge/Hosted-Vercel%20%2B%20daily%20cron-000000?style=for-the-badge&logo=vercel&logoColor=white)
![Saved only on Confirm](https://img.shields.io/badge/Bookings-saved%20only%20on%20Confirm-2B2B2B?style=for-the-badge)

**A booking assistant for first-time skydivers, built into a copy of the greedyadventures.com homepage.**
It answers from what the site says (plus answers, package edits and documents the team adds in `/admin`), shows packages, photos and videos as cards, and fills a booking card.
Nothing is saved until the user presses Confirm. When it doesn't know, it says so and offers a call back from a person.

[Demo](#demo) · [Screenshots](#screenshots) · [What it does](#what-it-does) · [How it works](#how-it-works) · [Quick start](#quick-start) · [Add it to a website](#add-it-to-a-website) · [Chat SDK](#chat-sdk-and-why) · [Model](#model-and-why) · [What's missing](#whats-missing) · [AI log](#ai-log) · [Creator](#creator)

</div>

---

<div align="center">
<img src="docs/readme/at-a-glance.svg" alt="At a glance: 12 packages priced as on each package page, 4 first-timer tandem jumps, 11 of 11 grounding questions passed, 0 rows saved before Confirm, 1 script tag to add it to any website" width="92%">
</div>

---

## Demo

<div align="center">
<a href="docs/demo/demo.mp4"><img src="docs/demo/poster.png" alt="Demo video: a 2 minute 44 second walkthrough of the chat, booking, call back, embed, admin page, lead email, teaching the assistant, document search and the architecture" width="80%"></a>
<br>
<sub><b><a href="docs/demo/demo.mp4">Watch the 2:44 demo</a></b> (MP4, voiceover and captions): chat, booking, call back, embed, admin page, lead email, teaching it answers and prices, document search with sources, and a closing look at the architecture and stack. Script and captions: <a href="docs/demo">docs/demo</a>.</sub>
</div>

<br>

<table>
<tr>
<td align="center" width="33%"><img src="docs/readme/clip-first.gif" alt="A first-timer asks where to go and gets tandem cards with prices" width="100%"><br><sub><b>First jump</b><br>tandem options first, real prices</sub></td>
<td align="center" width="33%"><img src="docs/readme/clip-book.gif" alt="Booking card: date, people, name and WhatsApp, then Confirm and a reference number" width="100%"><br><sub><b>Book</b><br>saved only after Confirm</sub></td>
<td align="center" width="33%"><img src="docs/readme/clip-handoff.gif" alt="Asked the age limit, the assistant says it is not stated and shows a call-back card" width="100%"><br><sub><b>Not on the site</b><br>says so, offers a person</sub></td>
</tr>
</table>

<sub>Recorded from the running app with the live model (gpt-4.1-mini). Nothing is staged.</sub>

---

## Screenshots

<table>
<tr>
<td align="center" width="33%"><img src="docs/readme/m1-start.png" alt="Chat panel with starter questions" width="100%"><br><sub><b>Start</b><br>starter questions, no template look</sub></td>
<td align="center" width="33%"><img src="docs/readme/m2-packages.png" alt="Package cards for the Pokhara tandem with prices in USD" width="100%"><br><sub><b>Packages</b><br>photo, price per person, what's included</sub></td>
<td align="center" width="33%"><img src="docs/readme/m3-booking.png" alt="Booking card with date, people, name, WhatsApp number and a Confirm button" width="100%"><br><sub><b>Booking card</b><br>date picker, people, live total</sub></td>
</tr>
<tr>
<td align="center"><img src="docs/readme/m4-receipt.png" alt="Booking request sent, with a reference number" width="100%"><br><sub><b>After Confirm</b><br>saved once, with a reference</sub></td>
<td align="center"><img src="docs/readme/m5-handoff.png" alt="Not sure card asking for a phone number for a call back" width="100%"><br><sub><b>Not on the site</b><br>says so, offers a person</sub></td>
<td align="center"><img src="docs/readme/m6-media.png" alt="Photo carousel and a video for the Dubai jump" width="100%"><br><sub><b>Photos and videos</b><br>from the site's own media</sub></td>
</tr>
</table>

<sub>Real screenshots at 390 px wide (phone). On desktop the chat opens as a panel over the page; see the top image.</sub>

---

## What it does

- **Homepage copy** in the site's theme: hero, destinations, why Greedy Adventures, first jumps, courses, footer. White background, near-black text, League Gothic headings, pill buttons, white cards with a thin grey border.
- **First-timers get tandem first.** Pattaya, Dubai, Mount Abu and Pokhara tandems are offered before the AFF course and the A License course.
- **Package cards** with photo, price as the package page shows it (฿, AED, ₹ or $, per person, never converted), what's included and a "Book this" button.
- **Photos and videos** in the chat, from the site's own media.
- **Booking card** with a date picker (today onwards), a people stepper, name and WhatsApp number. The model can only show the card. The row is written by `POST /api/bookings` when the user presses **Confirm**.
- **Grounded answers.** Every booking fact (prices, packages, inclusions, requirements) comes from [`src/data/site-data.json`](src/data/site-data.json) and what the team adds in `/admin`. Questions the site doesn't answer (age for most jumps, time slots, a phone number, refunds beyond the stated policy) get "I'm not sure" and a **call-back card**.
- **General questions answered too.** What freefall feels like, what to wear, nerves: short answers from general knowledge, marked as general guidance, with no Greedy Adventures facts made up.
- **Replies in the user's language**, in 1-3 short sentences.
- **Embeddable** on any website with one script tag, limited to the sites you allow.
- **Admin page** at `/admin`, behind a password: booking and call-back requests, newest first, with CSV download. The team never needs to open Supabase.
- **The team can teach it.** Answers marked not helpful and handed-off questions wait under **Needs an answer**; one written answer is used from the next question. Packages and prices can be edited, hidden or deleted, and uploaded PDF, Word or text guides are searched, with the document named under the answer.
- **Lead emails** for every booking request and call back, to an address set in `/admin`.

---

## How it works

The same flows, the architecture as a flowchart and the stack are on a public page: [/trust](https://greedy-adventures-ai-assistant.vercel.app/trust).

### System

```mermaid
flowchart LR
  subgraph Client
    H[Homepage chat]
    EW[Embed widget<br/>one script tag, any site]
  end
  subgraph Vercel["Next.js on Vercel"]
    API["/api/chat<br/>AI SDK streamText"]
    BK["/api/bookings<br/>/api/callbacks<br/>/api/feedback"]
    ADM["/admin<br/>password, CSV, teach,<br/>upload, settings"]
    CRON["/api/keepalive<br/>daily cron"]
  end
  subgraph Grounding
    PK[Package catalog<br/>site-data.json + edits]
    FQ[Approved answers]
    RAG[Hybrid document search<br/>pgvector + full text]
  end
  LLM[OpenAI gpt-4.1-mini<br/>provider from env or Settings]
  SB[(Supabase Postgres<br/>bookings, callbacks, feedback,<br/>faqs, catalog_packages,<br/>documents, doc_chunks,<br/>keepalive_log)]
  STO[(Supabase Storage<br/>original documents)]
  MAIL[Lead email<br/>SMTP]

  H & EW -->|messages| API
  API <--> LLM
  API --> PK & FQ & RAG
  API -->|tool parts| Cards[Cards in the chat]
  Cards -->|Confirm pressed| BK
  BK --> SB
  BK --> MAIL
  ADM --> SB & STO
  FQ & PK & RAG --- SB
  CRON --> SB
```

The same picture closes the [demo video](docs/demo/demo.mp4). Stack: Next.js 16 (App Router) and TypeScript, Tailwind, Vercel AI SDK, OpenAI (`gpt-4.1-mini` for chat, `text-embedding-3-small` for documents), Supabase Postgres with pgvector and Storage, Vercel hosting and cron.

### Chat request

```mermaid
flowchart LR
  U[User types] --> W[Chat widget<br/>useChat]
  W -->|POST /api/chat| R[streamText<br/>+ instructions]
  R --> T{Tools}
  T --> L[listPackages]
  T --> E[getExperience]
  T --> M[showMedia]
  T --> P[proposeBooking<br/>shows card only]
  T --> C[offerCallback]
  L & E & M --> D[(site-data.json<br/>+ admin edits)]
  R -.-> FQ[(approved answers<br/>+ document excerpts)]
  R -->|streamed text + tool parts| W
  W --> K[Cards]
  K -->|Confirm pressed| B[POST /api/bookings<br/>zod check]
  B --> S[(Supabase<br/>bookings)]
```

- The model never writes to the database. `proposeBooking` returns `saved: false` and only tells the UI to draw the card.
- Each tool output is rendered as a card (`tool-<name>` parts in the AI SDK message). Plain text is for short answers.
- `/api/bookings` and `/api/callbacks` check every field with zod (package belongs to the experience, date from today to one year ahead, 1-10 people, 8-15 digit phone) and return field errors the card shows inline.
- Requirements the site doesn't state come back from `getExperience` as an explicit "Not stated on greedyadventures.com" string, so the model has nothing to guess from.

### Knowledge layers

Each answer is built from four sources, checked in this order. The first three are structured and always win; documents are the last stop before a person.

| Order | Source | How it reaches the model |
|---|---|---|
| 1 | `site-data.json`, plus package edits from `/admin` (`catalog_packages`) | Tools (`listPackages`, `getExperience`, ...) |
| 2 | Approved answers from `/admin` (`faqs`) | Added to the instructions on every request |
| 3 | Uploaded documents (`documents`, `doc_chunks`) | Retrieved per question and added as excerpts |
| 4 | A person | `offerCallback` card |

### Document search (RAG)

```mermaid
flowchart LR
  F[PDF / DOCX / TXT / MD<br/>upload in /admin] --> X[Extract text<br/>unpdf, mammoth]
  X --> K[Chunks of ~900 chars<br/>150 overlap]
  K --> V[OpenAI<br/>text-embedding-3-small]
  V --> DB[(Supabase Postgres<br/>pgvector + tsvector)]
  F --> ST[(Private Storage<br/>bucket)]
  X --> DR[gpt-4.1-mini drafts<br/>Q&A for approval]
  Q[User question] --> QE[Embed question]
  QE --> H[match_doc_chunks<br/>vector + full text<br/>reciprocal rank fusion]
  DB --> H
  H -->|top 5, cosine >= 0.3| P[Excerpts in instructions]
  P --> A[Answer]
  A --> SRC[Source line<br/>under the answer]
```

- **Upload.** `/admin` > Documents takes up to 10 files at once (PDF, DOCX, TXT, MD, 4 MB each, sent one per request to stay under Vercel's body limit). The original goes to a private Supabase Storage bucket; the text is extracted, split into overlapping chunks, embedded and stored in `doc_chunks`. Uploading a file with the same name replaces the old one and its chunks.
- **Hybrid search.** `match_doc_chunks` (in [`0006_documents_rag.sql`](supabase/migrations/0006_documents_rag.sql)) ranks chunks two ways, by pgvector cosine distance (HNSW index) and by Postgres full-text rank (GIN index on a generated `tsvector`), and merges the two lists with reciprocal rank fusion (`1/(50 + rank)` summed). Meaning-based search finds "where do I keep my phone" in a passage about lockers; full-text search catches exact names and numbers the embedding blurs.
- **Retrieval, not a tool.** The search runs on every chat request (when documents exist), and the top 5 excerpts above a similarity floor go into the instructions with their document names. An earlier version offered search as a tool; the model rarely called it, so retrieval is now automatic.
- **Citations.** When the reply is finished, the server compares it with the excerpts (embedding similarity plus specific words the question and tool results did not contain) and sends the matching document names as message metadata. The chat shows "Source: name" under that answer. A reply that hands off to a person cites nothing.
- **Drafts for approval.** After upload, gpt-4.1-mini writes up to 6 question-and-answer drafts from the document. They wait in `/admin` until someone approves (they become approved answers) or dismisses them. Nothing is used before approval except the document search itself.
- **Re-embedding.** Packages and approved answers are not embedded: they are small and passed in full on every request, so an edit applies on the next question. Documents are embedded once at upload; replacing or deleting a document replaces or removes its chunks.
- **Embeddings need `OPENAI_API_KEY`** even when the chat runs on Groq or Gemini. Without it, uploads are refused with a clear message and the chat works without documents.

Eval run: [`ai-log/tests/rag-run.md`](ai-log/tests/rag-run.md). Sample documents to try it with: [`docs/samples`](docs/samples).

<details>
<summary><b>Folder map</b></summary>

```
src/
  app/                 page, layout, embed, admin, api/chat, api/bookings, api/callbacks,
                       api/feedback, api/keepalive
  data/                site-data.json (only source of facts), SOURCES.md
  lib/                 data loader, model setup, prompt, tools, bookings repo + schema, admin auth,
                       knowledge/ (faqs, catalog overrides, documents + hybrid search)
  components/site/     homepage sections
  components/chat/     provider, widget, messages, composer
  components/cards/    PackageCard, MediaCard, BookingCard, HandoffCard
public/embed.js        script tag loader for other sites
examples/              embed test page
scripts/demo/          demo video: recording, architecture slide, build
docs/                  INTEGRATION.md, README images, demo video, sample documents
supabase/migrations/   bookings, callbacks, settings, feedback, faqs, packages, documents (pgvector)
ai-log/                prompts, AI system, notes, test runs
.claude/               CLAUDE.md rules, skills, planner/builder/tester agents
```

</details>

---

## Quick start

Needs Node 20.9 or newer.

```bash
git clone https://github.com/KING-OF-FLAME/greedy-adventures-ai-assistant.git
cd greedy-adventures-ai-assistant
npm install
cp .env.example .env.local   # add one model key
npm run dev                  # http://localhost:3000
```

Without Supabase settings, `npm run dev` saves bookings to a JSON file in the OS temp folder, so the full flow works with just a model key.

### Environment

| Name | Needed | What it is |
|---|---|---|
| `AI_PROVIDER` | yes | `openai`, `groq` or `google` |
| `AI_MODEL` | yes | model name for that provider, e.g. `gpt-4.1-mini` |
| `OPENAI_API_KEY` / `GROQ_API_KEY` / `GOOGLE_GENERATIVE_AI_API_KEY` | the one you use | provider key, server only |
| `SUPABASE_URL` | for Postgres | `https://<project>.supabase.co` |
| `SUPABASE_SECRET_KEY` | for Postgres | the `sb_secret_...` key, server only. The publishable key is blocked by row level security. |
| `BOOKINGS_FILE` | no | path of the local JSON store |
| `EMBED_ALLOWED_ORIGINS` | for the embed | sites allowed to show the chat in an iframe, space-separated |
| `ADMIN_PASSWORD` | for `/admin` | password for the requests page, 8+ characters. Empty keeps it closed. |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` | no | fallback mail server for lead emails. Normally the mail server is set in `/admin` instead. |
| `MAIL_FROM` | no | sender shown on lead emails, e.g. `Greedy Adventures <leads@example.com>`. Defaults to `SMTP_USER`. |
| `SITE_URL` | no | public address used for the `/admin` link in emails. On Vercel the production URL is used. |
| `CRON_SECRET` | for the keep-alive | any long random string. Vercel Cron sends it to `/api/keepalive`. |
| `SETTINGS_SECRET` | recommended | key for encrypting the SMTP password and AI keys saved in `/admin`. Defaults to `ADMIN_PASSWORD`. |

Keys live only in `.env.local` and in Vercel's environment variables. `.env*` files are git-ignored except `.env.example`.

### Admin page

Open `/admin` and sign in with `ADMIN_PASSWORD` to see every booking request and call back, newest first, with a CSV download for each.

<div align="center">
<img src="docs/readme/admin.png" alt="Admin page with a booking requests table and a call back requests table, each with a Download CSV button" width="90%">
</div>

The password is checked on the server and only an HMAC of it is kept, in an httpOnly cookie that lasts 8 hours. Rows are read on the server with the Supabase secret key.


### Settings without a redeploy

`/admin` > **Settings** changes the AI provider, model and keys (OpenAI, Groq, Gemini) and the admin password. A new setup must answer a test message before it is saved. Keys are stored encrypted and only their last 4 characters are shown; the password is stored as a scrypt hash and changing it signs out other browsers. Anything left blank or removed falls back to the Vercel environment value, and `ADMIN_PASSWORD` stays the way back in. `SUPABASE_URL`, `SUPABASE_SECRET_KEY`, `CRON_SECRET`, `SETTINGS_SECRET` and `EMBED_ALLOWED_ORIGINS` stay in Vercel only. Details in [docs/INTEGRATION.md](docs/INTEGRATION.md#51-changing-settings-in-admin).

### Teaching the assistant

Under each chat answer the customer can press thumbs up or thumbs down; each press is saved in a `feedback` table. In `/admin`:

- **Needs an answer** lists answers marked not helpful and the latest questions the assistant handed to a person. Write the right answer once and press **Save as approved answer**.
- **Approved answers** lists those answers, with edit and delete, plus a form to add one directly. They are added to the model's instructions on every request and count as booking facts, so the same question is answered next time instead of handed off.
- **Documents** takes PDF, DOCX, TXT and MD files; the assistant searches them when the other sources do not answer and shows the document name under the answer. Suggested answers drafted from each document can be approved or dismissed. See [Document search (RAG)](#document-search-rag).
- **Packages** lists every package from the site snapshot. Change a name, price, currency, description or what is included, hide a package (it can be shown again), delete one for good (after a confirmation), add a new one, or undo your changes. Each booking keeps the package name and price it was confirmed with, so later edits or a deleted package never change an existing booking. The chat, the booking card, the booking check on Confirm and the lead emails all use the result. The snapshot file itself is never changed; changes are stored as overrides in `catalog_packages`.

Changes apply from the next question (caches last at most 5 seconds). A recorded run is in [`ai-log/tests/learning-loop-run.md`](ai-log/tests/learning-loop-run.md).

### Lead emails

Each new booking request and call back can also be emailed to the team. At the bottom of `/admin`, under **Notifications**, enter the address that should receive them and press **Save**. Under **Mail server**, enter the SMTP host, port, username, password and sender, then **Send test email** to check. Nothing about mail has to be set in Vercel: the password is stored encrypted (AES-256-GCM) and never sent back to the browser. The `SMTP_*` variables still work as a fallback. The address is stored in a `settings` table in Supabase, server side only.

| Lead | Subject | Body |
|---|---|---|
| Booking | `New booking lead: <jump>` | reference, jump and package, date, people, total, name, WhatsApp |
| Call back | `New call-back request` | phone, what they asked about |

Every email ends with a link to `/admin`, where the full list stays. Mail is sent with [nodemailer](https://nodemailer.com) over plain SMTP, so no paid mail service is needed. It is sent after the response, so the customer never waits for it. If no mail server is set, or the server refuses the mail, the request is still saved and the server log says the email was skipped.

**Gmail as the mail server.** Turn on 2-Step Verification for the Google account, create an app password at [myaccount.google.com/apppasswords](https://myaccount.google.com/apppasswords), then in `/admin` enter host `smtp.gmail.com`, port `465`, the Gmail address as username and the 16-letter app password. Gmail sends up to about 500 emails a day this way. A domain mailbox (Zoho, Google Workspace, Brevo SMTP and others) works the same way with its own host and port.

### Keep-alive

Supabase pauses a free project after a week without activity. `vercel.json` schedules a daily Vercel Cron call to `/api/keepalive` (protected by `CRON_SECRET`), which writes one tiny row to `keepalive_log` and deletes rows older than 3 days, so the table stays at a few rows.

### Database

Run the files in [`supabase/migrations`](supabase/migrations), in order, in the Supabase SQL editor (or `supabase db push`). Every table has row level security on and no policies, so only the server, with the secret key, can insert.

### Deploy on Vercel

Import the repo in Vercel, add the variables above, deploy. No other settings are needed. The full production setup, including a custom subdomain, is in [docs/INTEGRATION.md](docs/INTEGRATION.md).

### Scripts

| Command | What it does |
|---|---|
| `npm run dev` | dev server with Turbopack |
| `npm run build` | production build and type check |
| `npm start` | serve the build |
| `npm run lint` | ESLint |

---

## Add it to a website

The chat can run on any site, including greedyadventures.com, with one tag. The chat, its API and its keys stay on this deployment; the host page only gets a button and an iframe.

```html
<script src="https://greedy-adventures-ai-assistant.vercel.app/embed.js" defer></script>
```

That is the live deployment. The host site's origin must be listed in `EMBED_ALLOWED_ORIGINS` on the deployment, or the browser refuses to show the chat iframe. On the live deployment, `greedyadventures.com` and `www.greedyadventures.com` are already allowed, so the tag works there as is. On a subdomain of your own (for example `chat.greedyadventures.com`), use that host instead.

<div align="center">
<img src="docs/readme/embed.png" alt="A plain test page on another origin with the Ask us chat open, loaded by one script tag" width="90%">
<br>
<sub>A plain page on a different origin (<a href="examples/embed-test.html">examples/embed-test.html</a>) with the chat added by the tag above.</sub>
</div>

- `/embed` may only be framed by the sites in `EMBED_ALLOWED_ORIGINS`. Every other page refuses framing.
- `data-label` and `data-position` change the button; `GreedyChat.open()` opens it from the page's own buttons.
- Step-by-step setup for the Greedy Adventures team (Supabase, model key, Vercel, a `chat.` subdomain, where to paste the tag in WordPress, Webflow, Shopify, Wix or Next.js, and a go-live checklist): **[docs/INTEGRATION.md](docs/INTEGRATION.md)**.

---

## Chat SDK and why

**Vercel AI SDK** (`ai` v7 + `@ai-sdk/react`), open source, Apache 2.0.

| | Vercel AI SDK | assistant-ui | CopilotKit |
|---|---|---|---|
| Streaming + tool calls in one message | yes, typed parts per tool | yes, on top of a runtime | yes |
| Own UI, no template | headless hook, full control | ships styled components to restyle | ships a sidebar/popup to restyle |
| Switch model by env | one line per provider | through its runtime | through its runtime |
| Fits Next.js on Vercel | made for it | yes | yes, plus its own backend layer |

The design brief bans a default chat look, so a headless hook was the better start than a component kit I would have to undo. Typed tool parts (`tool-proposeBooking`, `tool-showMedia`, …) map one-to-one onto cards, and the provider packages make the model a setting instead of code.

---

## Model and why

**Default: OpenAI `gpt-4.1-mini`.** The provider and model are read from `AI_PROVIDER` and `AI_MODEL`, so nothing is hardcoded.

I chose the cheap model on purpose and changed the prompt until it passed the same checks as the bigger one:

- At first, `gpt-4.1` got 8 of 8 grounding questions right and `gpt-4.1-mini` got 2 wrong, so `gpt-4.1` was the default for a while ([run](ai-log/tests/grounding-run.md)).
- The prompt was then tightened for the smaller model: answer only what was asked, show package cards for "show packages", photos only when asked, and never claim a call is arranged.
- After that, `gpt-4.1-mini` got all 11 right: prices in the site's currency, "not stated" for age, a call-back card for unknowns and for bungee jumping, the booking card, and Hindi in, Hindi out ([run](ai-log/tests/grounding-run-mini.md)).

**Cost.** `gpt-4.1-mini` costs about a fifth of `gpt-4.1` per token. A chat turn is a few thousand input tokens (instructions plus tool results), so a review session of a few dozen messages costs well under a cent per message. For a public demo, keep the key in a separate OpenAI project with a monthly budget limit and revoke it after review. To switch to the bigger model, set `AI_MODEL=gpt-4.1`; nothing else changes.

**Free option.** Set `AI_PROVIDER=groq` (e.g. `llama-3.3-70b-versatile`) or `AI_PROVIDER=google` (e.g. `gemini-2.5-flash`) with that provider's free key. The code paths exist, but I have not run the grounding suite on them, and free tiers have per-minute request limits, so expect slower or refused replies under load.

---

## What's missing

Honest list of what this does not do yet:

- **No payment.** Confirm sends a booking request; the team confirms on WhatsApp. A payment gateway (Razorpay or Stripe) would come after a confirmed slot.
- **No WhatsApp message is sent.** The team gets an email for each new lead (when SMTP is set up), but the customer gets no message yet.
- **Admin has one shared password.** No per-person logins, and no status changes on requests (confirmed, cancelled) yet.
- **No time slots.** The site doesn't publish them, so the card asks for a date only.
- **The site disagrees with itself in places** (homepage card prices vs package pages, Pokhara altitude 10,000 vs 13,000 ft). The chat uses package-page values; the list is in [`src/data/SOURCES.md`](src/data/SOURCES.md).
- **Data is a snapshot** taken from the site on 6 Dec 2026, not a live sync.
- **Rare extra call-back card.** The model can still offer a call back after a full answer. The instructions now forbid it when the answer is complete (5 of 5 clean after the change), but it is a model behaviour, not a hard rule.
- **Groq and Gemini not tested** against the grounding questions.
- **The small model is less polished.** `gpt-4.1-mini` sometimes writes a slightly longer reply or makes a typo in Hindi. The facts stayed right in every test run.
- **Left out of the homepage:** the memories gallery and the blog section.
- **No rate limit** on `/api/chat`. A public link should get one before real traffic.
- **No automated tests in CI.** Checks were run by hand and with Playwright scripts; results are in `ai-log/`.

---

## AI log

This project was built with Claude Code. Everything that steered it is in [`ai-log/`](ai-log):

| Path | What's inside |
|---|---|
| [`ai-log/README.md`](ai-log/README.md) | how to read the log, voice-typing notes, an index of every step |
| [`ai-log/prompts/`](ai-log/prompts) | every prompt, in order, unedited |
| [`ai-log/PROMPTS-TRANSLATED.md`](ai-log/PROMPTS-TRANSLATED.md) | Hindi and Hinglish prompts with English translations |
| [`ai-log/system/`](ai-log/system) | `CLAUDE.md`, the three skills, the planner/builder/tester agents |
| [`ai-log/NOTES.md`](ai-log/NOTES.md) | how it started, the phase plan, decisions and what changed |
| [`ai-log/tests/`](ai-log/tests) | grounding runs (`gpt-4.1`, `gpt-4.1-mini`, general questions), the learning-loop run and the RAG eval |

Part 4 of the brief arrived after Part 5, so the prompt files are numbered in the order they arrived.

---

## Credits

- Content, photos and videos: [greedyadventures.com](https://greedyadventures.com). This repo is a take-home exercise, not an official Greedy Adventures site.
- Flags: [flag-icons](https://github.com/lipis/flag-icons) (MIT).
- Fonts: Inter and League Gothic via `next/font` (SIL OFL).

---

## Creator

<table>
<tr>
<td width="110" align="center">
<img src="https://github.com/KING-OF-FLAME.png" width="90" alt="Yash Raj" style="border-radius:50%">
</td>
<td>

**Yash Raj**

[![GitHub](https://img.shields.io/badge/GitHub-KING--OF--FLAME-181717?logo=github)](https://github.com/KING-OF-FLAME)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-yash--developer-0A66C2?logo=linkedin&logoColor=white)](https://www.linkedin.com/in/yash-developer/)

Found a bug? [Open an issue](https://github.com/KING-OF-FLAME/greedy-adventures-ai-assistant/issues).

</td>
</tr>
</table>
