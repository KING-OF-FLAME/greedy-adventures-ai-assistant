import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Footer } from "@/components/site/Footer";
import { data } from "@/lib/data";

export const metadata: Metadata = {
  title: "How it works — Greedy Adventures booking assistant",
  description:
    "How the Greedy Adventures booking assistant works: the flows, the architecture, the stack and what keeps data safe.",
};

// A public page that explains the system. Wording follows the README; it lists
// no keys, environment values or internal addresses.

type Flow = { id: string; title: string; summary: string; steps: string[]; note: string };

const FLOWS: Flow[] = [
  {
    id: "chat",
    title: "Chat request",
    summary: "A question goes to the model with the site's own facts and comes back as text and cards.",
    steps: [
      "Customer types in the chat or the embedded widget",
      "POST /api/chat streams the reply with the AI SDK",
      "Tools read packages, experiences and media from the site data and admin edits",
      "Approved answers and matching document excerpts are added to the instructions",
      "Text and cards stream back into the chat",
    ],
    note: "Booking facts come only from tools. A requirement the site doesn't state comes back as \"not stated\", so there is nothing to guess from.",
  },
  {
    id: "booking",
    title: "Booking, saved only on Confirm",
    summary: "The model can propose a booking. Only the customer's Confirm saves it.",
    steps: [
      "Model calls proposeBooking, which only draws the booking card",
      "Customer checks the jump, package, date, people, name and WhatsApp",
      "Customer presses Confirm",
      "/api/bookings checks every field on the server",
      "One row is saved with the package name and price as confirmed",
    ],
    note: "proposeBooking returns saved: false. Field errors come back to the card and are shown inline.",
  },
  {
    id: "handoff",
    title: "Call-back hand-off",
    summary: "When the answer isn't known, the assistant says so and offers a person.",
    steps: [
      "Question has no answer in the site data, approved answers or documents",
      "Assistant says \"I'm not sure\" and shows the call-back card",
      "Customer leaves a phone number and presses Request call back",
      "/api/callbacks checks it and saves the request",
      "The team sees it in /admin and calls back",
    ],
    note: "Age, weight, time slots and phone numbers are never guessed.",
  },
  {
    id: "email",
    title: "Lead email",
    summary: "Every new booking request and call back can be emailed to the team.",
    steps: [
      "A booking or call back is saved",
      "The response goes back to the customer first",
      "The server sends one email over SMTP with the key details",
      "The email links to /admin, which still needs the password",
    ],
    note: "If no mail server is set or the mail fails, the request is still saved.",
  },
  {
    id: "learning",
    title: "Learning loop",
    summary: "The team teaches the assistant from real questions, without code.",
    steps: [
      "Customer presses thumbs up or down under an answer",
      "Questions that ended in a hand-off or a thumbs down appear under Needs an answer",
      "The team writes an approved answer, or edits a package",
      "From the next question, the chat uses it",
    ],
    note: "Package edits are stored as overrides. Each booking keeps the price it was confirmed with.",
  },
  {
    id: "documents",
    title: "Document upload to search",
    summary: "PDF, Word and text files become a searchable source, behind the structured data.",
    steps: [
      "Team uploads a file in /admin; the original goes to private storage",
      "Text is extracted and split into overlapping chunks",
      "Each chunk is embedded and stored with a full-text index",
      "Per question: vector and full-text search, merged by rank",
      "Top excerpts go into the instructions; the answer shows its source",
    ],
    note: "Drafted questions and answers from a document wait for approval before they are used.",
  },
  {
    id: "keepalive",
    title: "Daily keep-alive",
    summary: "A scheduled job keeps the free database from pausing.",
    steps: [
      "Vercel Cron calls /api/keepalive once a day",
      "The request carries a secret, so nobody else can trigger it",
      "One small row is written and old rows are trimmed",
    ],
    note: "Free Supabase projects pause after a week without activity.",
  },
];

const ARCH = [
  { title: "Client", items: ["Homepage chat", "Embed widget, one script tag on any site"] },
  {
    title: "Next.js on Vercel",
    items: ["/api/chat, streamed with the AI SDK", "/api/bookings, /api/callbacks, /api/feedback", "/admin, behind a password", "/api/keepalive, daily cron"],
  },
  {
    title: "Grounding",
    items: ["Package catalog: site data plus admin edits", "Approved answers", "Hybrid document search"],
  },
  {
    title: "Services",
    items: ["Language model, provider set by the team", "Supabase Postgres with pgvector", "Supabase Storage for documents", "Lead email over SMTP"],
  },
];

const STACK = [
  { name: "Next.js 16", role: "App Router pages and API routes" },
  { name: "TypeScript", role: "Strict types across the app" },
  { name: "Tailwind CSS 4", role: "Design tokens in one file" },
  { name: "Vercel AI SDK", role: "Streaming chat, tools as cards" },
  { name: "OpenAI", role: "gpt-4.1-mini for chat, text-embedding-3-small for documents" },
  { name: "Supabase Postgres", role: "Bookings, call backs, feedback, answers, settings" },
  { name: "pgvector + full text", role: "Hybrid document search" },
  { name: "Supabase Storage", role: "Private bucket for uploaded files" },
  { name: "Vercel", role: "Hosting and the daily cron" },
  { name: "nodemailer", role: "Lead emails over plain SMTP" },
];

const SAFETY = [
  "Bookings and call backs are saved only after the customer presses Confirm, and every field is checked on the server.",
  "Keys live only on the server. Keys saved in /admin are encrypted and never sent back to the browser.",
  "Every table has row level security on with no public policies, so nothing can be read from a browser.",
  "The admin password is stored as a one-way hash; the browser keeps only a signed session cookie.",
  "Only the listed websites can show the chat in a frame.",
  "Answers come from the site's own data. When it isn't known, the assistant says so and offers a person.",
];

const H2 = "display text-[40px] text-ink sm:text-[52px]";
const LABEL = "text-[13px] font-medium uppercase tracking-[0.08em] text-muted";

function Arrow() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" className="size-4 flex-none text-muted-2">
      <path d="M6 3l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function TrustPage() {
  return (
    <>
      <header className="border-b border-line">
        <nav className="mx-auto flex h-20 w-full max-w-[1248px] items-center justify-between px-6" aria-label="Main">
          <Link href="/" aria-label="Greedy Adventures home">
            <Image src={data.company.logo} alt="Greedy Adventures" width={82} height={38} className="h-[30px] w-auto" />
          </Link>
          <Link
            href="/"
            className="inline-flex h-10 items-center rounded-full bg-ink px-5 text-[14px] font-medium text-white hover:bg-black"
          >
            Try the assistant
          </Link>
        </nav>
      </header>

      <main className="mx-auto w-full max-w-[1248px] px-6 pb-20">
        <section className="py-16 sm:py-20">
          <p className={LABEL}>Trust</p>
          <h1 className="display mt-3 text-[56px] text-ink sm:text-[80px]">How the assistant works</h1>
          <p className="mt-4 max-w-2xl text-[17px] text-muted">
            A booking assistant for first-time skydivers. It answers from what greedyadventures.com says, shows packages
            as cards, and saves a booking only when the customer presses Confirm. When it doesn&apos;t know, it says so
            and offers a call back from a person.
          </p>
          <ul className="mt-6 flex flex-wrap gap-2 text-[14px]">
            {[
              ["#architecture", "Architecture"],
              ["#flows", "Flows"],
              ["#stack", "Stack"],
              ["#safety", "Safety"],
            ].map(([href, label]) => (
              <li key={href}>
                <a href={href} className="inline-flex h-9 items-center rounded-full border border-line px-4 hover:border-ink">
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </section>

        <section id="architecture" className="scroll-mt-6 border-t border-line py-14">
          <h2 className={H2}>Architecture</h2>
          <p className="mt-3 max-w-2xl text-[15px] text-muted">
            The chat runs on Next.js at Vercel. The model only reads; writes happen in separate routes after a person
            acts.
          </p>
          <div className="mt-8 grid items-stretch gap-3 lg:grid-cols-[1fr_auto_1.2fr_auto_1fr_auto_1.1fr]">
            {ARCH.map((col, i) => (
              <div key={col.title} className="contents">
                {i > 0 && (
                  <div className="flex items-center justify-center py-1 lg:py-0">
                    <span className="rotate-90 lg:rotate-0">
                      <Arrow />
                    </span>
                  </div>
                )}
                <div className="rounded-card border border-line p-5">
                  <p className={LABEL}>{col.title}</p>
                  <ul className="mt-3 space-y-2">
                    {col.items.map((it) => (
                      <li key={it} className="rounded-tag bg-mist px-3 py-2 text-[14px] text-ink">
                        {it}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
          <p className="mt-4 text-[14px] text-muted">
            Knowledge is checked in order: site data and package edits, then approved answers, then uploaded documents,
            then a person.
          </p>
        </section>

        <section id="flows" className="scroll-mt-6 border-t border-line py-14">
          <h2 className={H2}>Working flows</h2>
          <div className="mt-8 grid gap-4 md:grid-cols-2">
            {FLOWS.map((f, n) => (
              <article key={f.id} id={f.id} className="scroll-mt-6 rounded-card border border-line p-6">
                <p className={LABEL}>Flow {n + 1}</p>
                <h3 className="mt-1 text-[20px] font-semibold text-ink">{f.title}</h3>
                <p className="mt-1 text-[15px] text-muted">{f.summary}</p>
                <ol className="mt-4 space-y-2">
                  {f.steps.map((s, i) => (
                    <li key={s} className="flex items-start gap-3 text-[14px] text-ink">
                      <span className="mt-px inline-flex size-6 flex-none items-center justify-center rounded-full border border-line text-[12px] font-medium">
                        {i + 1}
                      </span>
                      <span className="pt-0.5">{s}</span>
                    </li>
                  ))}
                </ol>
                <p className="mt-4 border-t border-line pt-3 text-[13px] text-muted">{f.note}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="stack" className="scroll-mt-6 border-t border-line py-14">
          <h2 className={H2}>Stack</h2>
          <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {STACK.map((s) => (
              <li key={s.name} className="rounded-card border border-line p-4">
                <p className="text-[15px] font-semibold text-ink">{s.name}</p>
                <p className="mt-1 text-[13px] text-muted">{s.role}</p>
              </li>
            ))}
          </ul>
        </section>

        <section id="safety" className="scroll-mt-6 border-t border-line py-14">
          <h2 className={H2}>Safety</h2>
          <ul className="mt-8 grid gap-3 md:grid-cols-2">
            {SAFETY.map((s) => (
              <li key={s} className="flex items-start gap-3 rounded-card border border-line p-4 text-[15px] text-ink">
                <svg viewBox="0 0 16 16" aria-hidden="true" className="mt-1 size-4 flex-none text-ink">
                  <path d="M3 8.5l3 3 7-7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                {s}
              </li>
            ))}
          </ul>
          <div className="mt-10 flex flex-wrap gap-3">
            <Link href="/" className="inline-flex h-11 items-center rounded-full bg-ink px-6 text-[15px] font-medium text-white hover:bg-black">
              Try the assistant
            </Link>
            <a
              href="https://github.com/KING-OF-FLAME/greedy-adventures-ai-assistant"
              className="inline-flex h-11 items-center rounded-full border border-line bg-white px-6 text-[15px] font-medium text-ink hover:border-ink"
            >
              Source on GitHub
            </a>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
