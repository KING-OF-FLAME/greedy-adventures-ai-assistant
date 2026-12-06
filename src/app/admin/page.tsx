import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense, type ReactNode } from "react";
import { adminEnabled, isAdmin, passwordSource } from "@/lib/admin/auth";
import { KEY_ENV, PROVIDERS, modelConfig, savedKey, storedAi } from "@/lib/settings/runtime";
import { bookingView, callbackView, formatReceived } from "@/lib/admin/rows";
import { getSetting, listRows, type StoredBooking, type StoredCallback } from "@/lib/bookings/repo";
import { formatDate } from "@/lib/format";
import { smtpSettings, storedSmtp } from "@/lib/notify/mail";
import { logout } from "./actions";
import { LoginForm } from "./LoginForm";
import { NotifySettings, type SmtpView } from "./NotifySettings";
import { SettingsPanel, type SettingsView } from "./SettingsPanel";
import { Answers, Documents, NeedsAnswer, Packages, type FeedbackRow } from "./KnowledgeSections";
import { listDocuments, type DocumentRow } from "@/lib/knowledge/documents";
import { refreshCatalog, type CatalogRow } from "@/lib/knowledge/catalog";
import { getFaqs, type Faq } from "@/lib/knowledge/faqs";
import { data } from "@/lib/data";

export const metadata: Metadata = {
  title: "Requests | Greedy Adventures",
  robots: { index: false, follow: false },
};

// Booking requests and call backs saved by the chat, for the Greedy Adventures
// team. Locked with ADMIN_PASSWORD; rows are read on the server with the
// Supabase secret key and never exposed to the browser otherwise.
export default function AdminPage() {
  return (
    <main className="min-h-dvh bg-white px-5 py-8 text-ink sm:px-10">
      <div className="mx-auto max-w-6xl">
        <p className="text-[12px] font-semibold tracking-[0.2em] text-muted uppercase">Greedy Adventures</p>
        <h1 className="display mt-1 text-[44px] leading-none sm:text-[56px]">Requests</h1>
        <Suspense fallback={<p className="mt-10 text-[14px] text-muted">Loading</p>}>
          <AdminBody />
        </Suspense>
      </div>
    </main>
  );
}

async function AdminBody() {
  // Read settings per request, not at build time.
  await connection();
  if (!(await adminEnabled())) {
    return (
      <Note>
        The admin page is off. Set <code>ADMIN_PASSWORD</code> (8 characters or more) in the environment and redeploy.
      </Note>
    );
  }
  if (!(await isAdmin())) return <LoginForm />;

  let bookings: StoredBooking[];
  let callbacks: StoredCallback[];
  let notifyEmail: string | null;
  let smtp: SmtpView;
  let feedback: FeedbackRow[], faqs: Faq[], overrides: CatalogRow[], documents: DocumentRow[];
  try {
    [feedback, faqs, overrides, documents] = await Promise.all([
      listRows<FeedbackRow>("feedback", 200),
      getFaqs(true),
      refreshCatalog(true),
      listDocuments(),
    ]);
    const [b, c, n, stored, active] = await Promise.all([
      listRows<StoredBooking>("bookings"),
      listRows<StoredCallback>("callback_requests"),
      getSetting("notify_email"),
      storedSmtp(),
      smtpSettings(),
    ]);
    [bookings, callbacks, notifyEmail] = [b, c, n];
    // The password is never sent to the browser, only whether one is saved.
    smtp = {
      host: stored?.host ?? "",
      port: stored?.port ?? 0,
      user: stored?.user ?? "",
      from: stored?.from ?? "",
      hasPassword: Boolean(stored?.passSealed),
      source: active?.source ?? null,
      sender: active?.from ?? null,
    };
  } catch (e) {
    console.error("admin read failed", e);
    return <Note>Could not read the requests. Check SUPABASE_URL and SUPABASE_SECRET_KEY.</Note>;
  }

  return (
    <>
      <div className="mt-6 flex flex-wrap items-center gap-3">
        <a
          href="/admin"
          className="inline-flex h-10 items-center rounded-full bg-ink px-5 text-[14px] font-medium text-white hover:bg-black"
        >
          Refresh
        </a>
        <form action={logout}>
          <button
            type="submit"
            className="inline-flex h-10 items-center rounded-full border border-line bg-white px-5 text-[14px] font-medium text-ink hover:border-ink-2"
          >
            Sign out
          </button>
        </form>
        <p className="text-[13px] text-muted">Newest first. Times in India time (IST).</p>
      </div>
      <nav aria-label="Sections" className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-[13.5px] text-ink-2">
        {[["Requests", "#requests"], ["Needs an answer", "#needs-answer"], ["Approved answers", "#answers"], ["Packages", "#packages"], ["Documents", "#documents"], ["Notifications", "#notifications"], ["Settings", "#settings"]].map(([t, h]) => (
          <a key={h} href={h} className="underline-offset-4 hover:text-ink hover:underline">
            {t}
          </a>
        ))}
      </nav>
      <div id="requests" />

      <Section
        title="Booking requests"
        count={bookings.length}
        csv="/admin/export/bookings"
        empty="No booking requests yet. They appear here when someone presses Confirm in the chat."
      >
        {bookings.length > 0 && (
          <Table
            head={["Received", "Reference", "Jump", "Date", "People", "Total", "Name", "WhatsApp"]}
            rows={bookings.map(bookingView).map((b) => [
              formatReceived(b.received),
              <span key="r" className="font-medium">{b.reference}</span>,
              <span key="j">
                {b.experience}
                <span className="block text-muted">{b.package}</span>
              </span>,
              formatDate(b.date),
              b.people,
              b.total,
              b.name,
              <a key="w" className="underline underline-offset-2" href={`https://wa.me/${b.whatsapp.replace(/\D/g, "")}`}>
                {b.whatsapp}
              </a>,
            ])}
          />
        )}
      </Section>

      <Section
        title="Call back requests"
        count={callbacks.length}
        csv="/admin/export/callbacks"
        empty="No call back requests yet. They appear here when someone leaves a number on the call-back card."
      >
        {callbacks.length > 0 && (
          <Table
            head={["Received", "Phone", "Asked about"]}
            rows={callbacks.map(callbackView).map((c) => [
              formatReceived(c.received),
              <a key="p" className="underline underline-offset-2" href={`tel:${c.phone.replace(/[^\d+]/g, "")}`}>
                {c.phone}
              </a>,
              c.topic,
            ])}
          />
        )}
      </Section>

      <NeedsAnswer
        feedback={feedback}
        handoffs={callbacks.slice(0, 10).filter((c) => !faqs.some((f) => sameQuestion(f.question, c.topic)))}
      />
      <Answers faqs={faqs} />
      <Packages experiences={data.experiences} overrides={overrides} />
      <Documents documents={documents} />

      <section className="mt-12">
        <h2 id="notifications" className="display scroll-mt-6 text-[30px] leading-none">Notifications</h2>
        <p className="mt-2 text-[14px] text-muted">
          Each new booking request and call back is also emailed here, with a link back to this page.
        </p>
        <NotifySettings email={notifyEmail ?? ""} smtp={smtp} />
      </section>

      <section className="mt-12">
        <h2 id="settings" className="display scroll-mt-6 text-[30px] leading-none">Settings</h2>
        <p className="mt-2 text-[14px] text-muted">
          The AI model, its keys and the admin password, without a redeploy. Anything left empty here uses the environment.
        </p>
        <SettingsPanel view={await settingsView()} />
      </section>
    </>
  );
}

const LABELS = { openai: "OpenAI", groq: "Groq", google: "Google Gemini" } as const;

/** Settings for the page. Keys are never sent to the browser: only where they come from and a saved key's last 4 characters. */
async function settingsView(): Promise<SettingsView> {
  const ai = await storedAi();
  let provider = "not set", model = "not set";
  try {
    const c = await modelConfig();
    [provider, model] = [c.provider, c.modelId];
  } catch {
    // Neither /admin nor the environment names a model yet.
  }
  const keys = await Promise.all(
    PROVIDERS.map(async (p) => {
      const saved = await savedKey(p);
      return { provider: p, label: LABELS[p], env: KEY_ENV[p], saved: saved ? saved.slice(-4) : null, fromEnv: Boolean(process.env[KEY_ENV[p]]?.trim()) };
    }),
  );
  return {
    provider,
    model,
    savedProvider: ai.provider ?? "",
    savedModel: ai.model ?? "",
    envProvider: process.env.AI_PROVIDER?.trim() ?? "",
    envModel: process.env.AI_MODEL?.trim() ?? "",
    keys,
    passwordSource: await passwordSource(),
    canStoreSecrets: Boolean(process.env.SETTINGS_SECRET || process.env.ADMIN_PASSWORD),
  };
}

function Section(props: { title: string; count: number; csv: string; empty: string; children: ReactNode }) {
  return (
    <section className="mt-10">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h2 className="display text-[30px] leading-none">
          {props.title} <span className="text-muted">{props.count}</span>
        </h2>
        {props.count > 0 && (
          // A plain link: a Next <Link> would try a client navigation to the
          // CSV route and leave the page's later form actions hanging.
          <a
            href={props.csv}
            download
            className="inline-flex h-9 items-center rounded-full border border-line bg-white px-4 text-[13.5px] font-medium text-ink hover:border-ink-2"
          >
            Download CSV
          </a>
        )}
      </div>
      {props.count === 0 ? <p className="mt-4 text-[14px] text-muted">{props.empty}</p> : props.children}
    </section>
  );
}

function Table({ head, rows }: { head: string[]; rows: ReactNode[][] }) {
  return (
    <div className="mt-4 overflow-x-auto rounded-card border border-line">
      <table className="w-full min-w-[720px] border-collapse text-left text-[14px]">
        <thead className="bg-mist text-[12px] tracking-[0.06em] text-muted uppercase">
          <tr>
            {head.map((h) => (
              <th key={h} scope="col" className="px-4 py-3 font-semibold whitespace-nowrap">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((cells, i) => (
            <tr key={i} className="border-t border-line align-top">
              {cells.map((c, j) => (
                <td key={j} className="px-4 py-3">
                  {c}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Note({ children }: { children: ReactNode }) {
  return <p className="mt-10 max-w-xl rounded-card border border-line p-5 text-[14px] text-ink">{children}</p>;
}

/** True when a handed-off topic is already covered by an approved question ("parking at the dropzone" vs "Is there parking at the dropzone?"). */
function sameQuestion(a: string, b: string) {
  const n = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
  const [x, y] = [n(a), n(b)];
  return x.length > 0 && y.length > 0 && (x.includes(y) || y.includes(x));
}

