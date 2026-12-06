import type { CatalogRow } from "@/lib/knowledge/catalog";
import type { Faq } from "@/lib/knowledge/faqs";
import type { Experience } from "@/lib/data";
import { formatReceived } from "@/lib/admin/rows";
import type { DocumentRow } from "@/lib/knowledge/documents";
import { deleteFaq, deletePackage, dismissDraft, dismissFeedback, removeDocument, removePackage, resetPackage } from "./knowledge-actions";
import { DocumentUpload } from "./DocumentUpload";
import { ConfirmButton, FaqForm, PackageForm } from "./KnowledgeForms";

export type FeedbackRow = { id: string; created_at: string; rating: "up" | "down"; question: string; answer: string; resolved: boolean };

const card = "rounded-card border border-line bg-white p-5";
const ghost =
  "inline-flex h-8 items-center rounded-full border border-line bg-white px-3.5 text-[13px] font-medium text-ink hover:border-ink-2";

function Heading({ id, title, count, note }: { id: string; title: string; count?: number; note: string }) {
  return (
    <>
      <h2 id={id} className="display scroll-mt-6 text-[30px] leading-none">
        {title} {count !== undefined && <span className="text-muted">{count}</span>}
      </h2>
      <p className="mt-2 max-w-3xl text-[14px] text-muted">{note}</p>
    </>
  );
}

/** Thumbs-down answers and questions handed to a person, each with a box to write the right answer. */
export function NeedsAnswer({ feedback, handoffs }: { feedback: FeedbackRow[]; handoffs: { id: string; topic: string; created_at: string }[] }) {
  const open = feedback.filter((f) => f.rating === "down" && !f.resolved);
  const total = open.length + handoffs.length;
  return (
    <section className="mt-12">
      <Heading
        id="needs-answer"
        title="Needs an answer"
        count={total}
        note="Answers a customer marked as not helpful, and questions the assistant handed to a person. Write the right answer once and it becomes an approved answer the assistant uses from then on."
      />
      {total === 0 ? (
        <p className="mt-4 text-[14px] text-muted">Nothing waiting. Thumbs-down answers and handed-off questions appear here.</p>
      ) : (
        <div className="mt-4 grid items-start gap-4 lg:grid-cols-2">
          {open.map((f) => (
            <div key={f.id} className={card}>
              <p className="text-[12px] font-semibold tracking-[0.08em] text-muted uppercase">Not helpful · {formatReceived(f.created_at)}</p>
              <p className="mt-2 text-[15px] font-medium text-ink">{f.question}</p>
              {f.answer && <p className="mt-1.5 line-clamp-3 text-[13.5px] text-muted">Assistant said: {f.answer}</p>}
              <div className="mt-4">
                <FaqForm feedbackId={f.id} question={f.question} submit="Save as approved answer" />
              </div>
              <form action={dismissFeedback} className="mt-3">
                <input type="hidden" name="id" value={f.id} />
                <button className="text-[13px] text-muted underline underline-offset-2 hover:text-ink">Dismiss</button>
              </form>
            </div>
          ))}
          {handoffs.map((h) => (
            <div key={h.id} className={card}>
              <p className="text-[12px] font-semibold tracking-[0.08em] text-muted uppercase">Handed to a person · {formatReceived(h.created_at)}</p>
              <p className="mt-2 text-[15px] font-medium text-ink">{h.topic}</p>
              <div className="mt-4">
                <FaqForm question={h.topic} submit="Save as approved answer" />
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export function Answers({ faqs }: { faqs: Faq[] }) {
  return (
    <section className="mt-12">
      <Heading
        id="answers"
        title="Approved answers"
        count={faqs.length}
        note="The assistant treats these like facts from the website and answers with them directly, without handing the question to a person."
      />
      <div className="mt-4 grid items-start gap-4 lg:grid-cols-2">
        {faqs.map((f) => (
          <details key={f.id} className={card}>
            <summary className="cursor-pointer text-[15px] font-medium text-ink">{f.question}</summary>
            <p className="mt-2 text-[14px] whitespace-pre-wrap text-ink-2">{f.answer}</p>
            <div className="mt-4 border-t border-line pt-4">
              <FaqForm id={f.id} question={f.question} answer={f.answer} submit="Update answer" />
            </div>
            <form action={deleteFaq} className="mt-3">
              <input type="hidden" name="id" value={f.id} />
              <button className="text-[13px] text-muted underline underline-offset-2 hover:text-danger">Delete</button>
            </form>
          </details>
        ))}
        <div className={card}>
          <p className="mb-3 text-[15px] font-medium text-ink">Add an answer</p>
          <FaqForm submit="Save answer" />
        </div>
      </div>
    </section>
  );
}

/** Every package the assistant offers, with edit, hide and add. Edits sit on top of the site data. */
export function Packages({ experiences, overrides }: { experiences: Experience[]; overrides: CatalogRow[] }) {
  return (
    <section className="mt-12">
      <Heading
        id="packages"
        title="Packages"
        note="What the assistant offers and quotes. Changes here apply to the chat, the booking card and the lead emails from the next question. The website snapshot itself is not changed."
      />
      <div className="mt-4 space-y-4">
        {experiences.map((e) => (
          <div key={e.id} className={card}>
            <p className="text-[15px] font-semibold text-ink">{e.name}</p>
            <ul className="mt-3 divide-y divide-line">
              {e.packages.map((p) => {
                const o = overrides.find((r) => r.experience_id === e.id && r.package_id === p.id);
                return (
                  <li key={p.id} className="py-3">
                    <details>
                      <summary className="flex cursor-pointer flex-wrap items-baseline gap-x-3 text-[14.5px]">
                        <span className="font-medium text-ink">{p.name}</span>
                        <span className="text-ink">{p.price.display}</span>
                        <span className="text-[13px] text-muted">{p.included.length} included</span>
                        {o && <span className="rounded-full border border-line px-2 text-[12px] text-muted">{o.created_at === o.updated_at || !o.updated_at ? "added or edited here" : "edited here"}</span>}
                      </summary>
                      <div className="mt-4">
                        <PackageForm
                          submit="Save package"
                          values={{
                            experienceId: e.id,
                            packageId: p.id,
                            name: p.name,
                            description: p.description,
                            price: p.price.amount,
                            currency: p.price.currency,
                            included: p.included,
                          }}
                        />
                        <div className="mt-3 flex flex-wrap gap-2">
                          <form action={removePackage}>
                            <input type="hidden" name="experienceId" value={e.id} />
                            <input type="hidden" name="packageId" value={p.id} />
                            <button className={ghost}>Hide package</button>
                          </form>
                          <form action={deletePackage}>
                            <input type="hidden" name="experienceId" value={e.id} />
                            <input type="hidden" name="packageId" value={p.id} />
                            <ConfirmButton message="Delete this package permanently?" className={`${ghost} hover:border-danger hover:text-danger`}>
                              Delete package
                            </ConfirmButton>
                          </form>
                          {o && (
                            <form action={resetPackage}>
                              <input type="hidden" name="id" value={o.id} />
                              <button className={ghost}>Undo my changes</button>
                            </form>
                          )}
                        </div>
                      </div>
                    </details>
                  </li>
                );
              })}
            </ul>
            {overrides
              .filter((r) => r.experience_id === e.id && r.removed && !r.deleted)
              .map((r) => (
                <form key={r.id} action={resetPackage} className="mt-2 flex items-center gap-3 text-[13px] text-muted">
                  <input type="hidden" name="id" value={r.id} />
                  <span>Hidden: {r.name}</span>
                  <button className="underline underline-offset-2 hover:text-ink">Show again</button>
                </form>
              ))}
          </div>
        ))}
        <details className={card}>
          <summary className="cursor-pointer text-[15px] font-medium text-ink">Add a package</summary>
          <div className="mt-4">
            <PackageForm
              submit="Add package"
              experiences={experiences.map((e) => ({ id: e.id, name: e.name }))}
              values={{ experienceId: experiences[0]?.id ?? "" }}
            />
          </div>
        </details>
      </div>
    </section>
  );
}

const kb = (n: number) => (n < 1024 * 1024 ? `${Math.max(1, Math.round(n / 1024))} KB` : `${(n / 1024 / 1024).toFixed(1)} MB`);

export function Documents({ documents }: { documents: DocumentRow[] }) {
  const drafts = documents.flatMap((d) => d.drafts.map((draft, i) => ({ ...draft, doc: d, key: `${d.id}:${i}` })));
  return (
    <section className="mt-12">
      <Heading
        id="documents"
        title="Documents"
        count={documents.length}
        note="Upload guides, briefings or policies. The text is split into passages and indexed, and the assistant searches them when the website data and approved answers do not cover a question, naming the document it used. Files are stored privately."
      />
      <div className="mt-4 grid items-start gap-4 lg:grid-cols-2">
        <div className={card}>
          <DocumentUpload />
        </div>
        <div className={card}>
          {documents.length === 0 ? (
            <p className="text-[14px] text-muted">No documents yet.</p>
          ) : (
            <ul className="divide-y divide-line">
              {documents.map((d) => (
                <li key={d.id} className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0">
                  <div className="min-w-0">
                    <p className="truncate text-[14.5px] font-medium text-ink">{d.name}</p>
                    <p className="text-[12.5px] text-muted">
                      {kb(d.size_bytes)} &middot; {d.chunk_count} passages &middot; {formatReceived(d.created_at)}
                    </p>
                  </div>
                  <form action={removeDocument}>
                    <input type="hidden" name="id" value={d.id} />
                    <button className="text-[13px] text-muted underline underline-offset-2 hover:text-danger">Delete</button>
                  </form>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
      {drafts.length > 0 && (
        <details className="mt-8">
          <summary className="cursor-pointer text-[15px] font-medium text-ink">Suggested answers from documents ({drafts.length})</summary>
          <p className="mt-1 max-w-2xl text-[13.5px] text-muted">
            Drafted from the uploaded text. Check and edit each one; approved answers are used directly, without a document search.
          </p>
          <div className="mt-4 grid items-start gap-4 lg:grid-cols-2">
            {drafts.map((d) => (
              <div key={d.key} className={card}>
                <p className="mb-3 text-[12.5px] text-muted">From {d.doc.name}</p>
                <FaqForm draft={d.key} question={d.question} answer={d.answer} submit="Approve answer" />
                <form action={dismissDraft} className="mt-3">
                  <input type="hidden" name="draft" value={d.key} />
                  <button className="text-[13px] text-muted underline underline-offset-2 hover:text-ink">Dismiss</button>
                </form>
              </div>
            ))}
          </div>
        </details>
      )}
    </section>
  );
}
