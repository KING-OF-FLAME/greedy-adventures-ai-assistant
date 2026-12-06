import { cosineSimilarity, embed, embedMany, generateText, Output } from "ai";
import { z } from "zod";
import { getEmbeddingModel, getModel } from "@/lib/model";
import { providerKey } from "@/lib/settings/runtime";
import { deleteRow, fileDeleteWhere, fileRows, insert, insertMany, supabase, updateRow } from "@/lib/bookings/repo";

// Documents the team uploads in /admin (PDF, DOCX, TXT, MD). The text is split
// into chunks, each chunk is embedded with OpenAI text-embedding-3-small and
// stored in Postgres (pgvector). A question is answered by hybrid search:
// vector similarity plus Postgres full-text search, merged with reciprocal
// rank fusion (see supabase/migrations/0006_documents_rag.sql). Structured
// sources (site data, packages, approved answers) are always checked first;
// documents are the last stop before handing the question to a person.

export const DOC_TYPES: Record<string, "pdf" | "docx" | "text"> = {
  "application/pdf": "pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "docx",
  "text/plain": "text",
  "text/markdown": "text",
};
const EXT_TYPES: Record<string, string> = {
  pdf: "application/pdf",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  txt: "text/plain",
  md: "text/markdown",
  markdown: "text/markdown",
};
/** Vercel caps a request body at 4.5 MB, so one file must stay under that. */
export const MAX_DOC_BYTES = 4 * 1024 * 1024;
const MAX_CHUNKS = 400;
const TOP_K = 5;

export type DocumentRow = {
  id: string;
  created_at: string;
  name: string;
  mime: string;
  size_bytes: number;
  storage_path: string | null;
  chunk_count: number;
  drafts: Draft[];
};
export type Draft = { question: string; answer: string };
export type DocHit = { document: string; excerpt: string; similarity: number; score: number };

async function embeddingModel() {
  const m = await getEmbeddingModel();
  if (!m) throw new Error("No OpenAI key: set it in /admin > Settings or OPENAI_API_KEY.");
  return m;
}

export function docMime(name: string, type: string): string | null {
  if (DOC_TYPES[type]) return type;
  const ext = name.split(".").pop()?.toLowerCase() ?? "";
  return EXT_TYPES[ext] ?? null;
}

export async function extractText(bytes: Uint8Array, mime: string): Promise<string> {
  const kind = DOC_TYPES[mime];
  if (kind === "pdf") {
    const { extractText: pdfText } = await import("unpdf");
    // pdf.js detaches the buffer it is given, so pass a copy and keep the original for storage.
    const { text } = await pdfText(bytes.slice(), { mergePages: true });
    return text;
  }
  if (kind === "docx") {
    const mammoth = await import("mammoth");
    const { value } = await mammoth.extractRawText({ buffer: Buffer.from(bytes) });
    return value;
  }
  return new TextDecoder().decode(bytes);
}

/** Splits text into chunks of about 900 characters on paragraph and sentence breaks, with a short overlap. */
export function chunkText(text: string, size = 900, overlap = 150): string[] {
  const clean = text.replace(/\r/g, "").replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n").trim();
  if (!clean) return [];
  const pieces = clean.split(/\n\n+/).flatMap((p) => (p.length <= size ? [p] : p.match(/[^.!?]+[.!?]+["')\]]*\s*|[^.!?]+$/g) ?? [p]));
  const chunks: string[] = [];
  let cur = "";
  for (const raw of pieces) {
    const piece = raw.trim();
    if (!piece) continue;
    if (cur && cur.length + piece.length + 1 > size) {
      chunks.push(cur);
      cur = cur.slice(-overlap).replace(/^\S*\s/, "");
    }
    // A single sentence longer than the chunk size is cut hard.
    for (let p = piece; p; p = p.slice(size)) cur = cur ? `${cur}\n${p.slice(0, size)}` : p.slice(0, size);
  }
  if (cur) chunks.push(cur);
  return chunks.slice(0, MAX_CHUNKS);
}

/** Words for the full-text half of the search, OR-joined for websearch_to_tsquery. */
function keywordQuery(q: string): string {
  const words = q.toLowerCase().match(/[\p{L}\p{N}]{3,}/gu) ?? [];
  return [...new Set(words)].slice(0, 12).join(" or ");
}

const draftSchema = z.object({
  drafts: z
    .array(z.object({ question: z.string().min(3).max(300), answer: z.string().min(1).max(1200) }))
    .max(6),
});

/** Asks the chat model for question-and-answer drafts the admin can approve. Never fatal. */
async function draftAnswers(name: string, text: string): Promise<Draft[]> {
  try {
    const { output } = await generateText({
      model: await getModel(),
      output: Output.object({ schema: draftSchema }),
      prompt:
        `Below is a document called "${name}" uploaded by the Greedy Adventures team (a skydiving booking company). ` +
        "Write up to 6 questions a first-time customer would ask that this document answers, each with a short answer " +
        "taken only from the document. Use the document's own numbers and wording. Skip anything the document does not state.\n\n" +
        text.slice(0, 12000),
    });
    return output.drafts;
  } catch (e) {
    console.error("draft extraction failed", e);
    return [];
  }
}

async function storeOriginal(id: string, name: string, mime: string, bytes: Uint8Array): Promise<string | null> {
  const sb = supabase();
  if (!sb) return null;
  const safe = name.replace(/[^\w.-]+/g, "_").slice(-120);
  const objectPath = `${id}/${safe}`;
  const res = await fetch(`${sb.url}/storage/v1/object/documents/${objectPath}`, {
    method: "POST",
    headers: { apikey: sb.key, Authorization: `Bearer ${sb.key}`, "Content-Type": mime, "x-upsert": "true" },
    body: Buffer.from(bytes),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Storage upload failed: ${res.status} ${await res.text()}`);
  return objectPath;
}

export type IngestResult = { id: string; name: string; chunks: number; drafts: number };

/** Extracts, stores, chunks and embeds one document. Replaces an earlier upload with the same name. */
export async function ingestDocument(name: string, mime: string, bytes: Uint8Array): Promise<IngestResult> {
  const text = await extractText(bytes, mime);
  const chunks = chunkText(text);
  if (chunks.length === 0) throw new Error("No text found in this file. Scanned PDFs need OCR first.");

  // Embed before writing anything, so a failure leaves no half-saved document.
  const { embeddings } = await embedMany({ model: await embeddingModel(), values: chunks, maxParallelCalls: 2 });

  for (const old of (await listDocuments()).filter((d) => d.name === name)) await deleteDocument(old.id);

  const doc = await insert<DocumentRow>("documents", {
    name,
    mime,
    size_bytes: bytes.byteLength,
    storage_path: null,
    chunk_count: chunks.length,
    drafts: [],
  });
  try {
    const storagePath = await storeOriginal(doc.id, name, mime, bytes);
    await insertMany(
      "doc_chunks",
      chunks.map((content, idx) => ({
        document_id: doc.id,
        idx,
        content,
        // PostgREST takes a pgvector value as its text form "[0.1,0.2,...]".
        embedding: supabase() ? `[${embeddings[idx].join(",")}]` : embeddings[idx],
      })),
    );
    const drafts = await draftAnswers(name, text);
    await updateRow("documents", doc.id, { storage_path: storagePath, drafts });
    return { id: doc.id, name, chunks: chunks.length, drafts: drafts.length };
  } catch (e) {
    await deleteDocument(doc.id).catch(() => {});
    throw e;
  }
}

export async function listDocuments(): Promise<DocumentRow[]> {
  const sb = supabase();
  if (sb) {
    const res = await fetch(`${sb.url}/rest/v1/documents?select=*&order=created_at.desc&limit=200`, {
      headers: { apikey: sb.key },
      cache: "no-store",
    });
    if (!res.ok) throw new Error(`Supabase read from documents failed: ${res.status}`);
    return (await res.json()) as DocumentRow[];
  }
  const rows = await fileRows<DocumentRow>("documents");
  return [...rows].sort((a, b) => b.created_at.localeCompare(a.created_at));
}

export async function deleteDocument(id: string): Promise<void> {
  const sb = supabase();
  const doc = (await listDocuments()).find((d) => d.id === id);
  await deleteRow("documents", id); // chunks go with it (ON DELETE CASCADE)
  if (!sb) await fileDeleteWhere("doc_chunks", "document_id", id);
  if (sb && doc?.storage_path) {
    await fetch(`${sb.url}/storage/v1/object/documents`, {
      method: "DELETE",
      headers: { apikey: sb.key, Authorization: `Bearer ${sb.key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ prefixes: [doc.storage_path] }),
      cache: "no-store",
    }).catch(() => {});
  }
}

export async function removeDraft(documentId: string, index: number): Promise<void> {
  const doc = (await listDocuments()).find((d) => d.id === documentId);
  if (!doc) return;
  await updateRow("documents", documentId, { drafts: doc.drafts.filter((_, i) => i !== index) });
}

type ChunkRow = { id: string; document_id: string; content: string; embedding: number[] };

/** Hybrid search over uploaded documents: top chunks with the document name to cite. */
export async function searchDocuments(query: string, k = TOP_K): Promise<DocHit[]> {
  const { embedding } = await embed({ model: await embeddingModel(), value: query });
  const sb = supabase();
  if (sb) {
    const res = await fetch(`${sb.url}/rest/v1/rpc/match_doc_chunks`, {
      method: "POST",
      headers: { apikey: sb.key, "Content-Type": "application/json" },
      body: JSON.stringify({
        query_embedding: `[${embedding.join(",")}]`,
        query_text: keywordQuery(query),
        match_count: k,
      }),
      cache: "no-store",
    });
    if (!res.ok) throw new Error(`Document search failed: ${res.status} ${await res.text()}`);
    const rows = (await res.json()) as { document_name: string; content: string; similarity: number; score: number }[];
    return rows.map((r) => ({
      document: r.document_name,
      excerpt: r.content,
      similarity: Number(r.similarity.toFixed(3)),
      score: Number(r.score.toFixed(4)),
    }));
  }

  // File store (local development): the same fusion in memory.
  const [chunks, docs] = await Promise.all([fileRows<ChunkRow>("doc_chunks"), fileRows<DocumentRow>("documents")]);
  const names = new Map(docs.map((d) => [d.id, d.name]));
  const words = keywordQuery(query).split(" or ").filter(Boolean);
  const semantic = [...chunks].sort((a, b) => cosineSimilarity(b.embedding, embedding) - cosineSimilarity(a.embedding, embedding)).slice(0, k * 4);
  const hits = (c: ChunkRow) => words.filter((w) => c.content.toLowerCase().includes(w)).length;
  const keyword = chunks.filter((c) => hits(c) > 0).sort((a, b) => hits(b) - hits(a)).slice(0, k * 4);
  const score = new Map<string, number>();
  semantic.forEach((c, i) => score.set(c.id, (score.get(c.id) ?? 0) + 1 / (50 + i + 1)));
  keyword.forEach((c, i) => score.set(c.id, (score.get(c.id) ?? 0) + 1 / (50 + i + 1)));
  return chunks
    .filter((c) => score.has(c.id))
    .sort((a, b) => score.get(b.id)! - score.get(a.id)!)
    .slice(0, k)
    .map((c) => ({
      document: names.get(c.document_id) ?? "document",
      excerpt: c.content,
      similarity: Number(cosineSimilarity(c.embedding, embedding).toFixed(3)),
      score: Number(score.get(c.id)!.toFixed(4)),
    }));
}

// Whether any document exists, cached briefly so a chat request without
// documents costs no embedding call. Shared on globalThis like the FAQ cache.
const g = globalThis as { __docCount?: { at: number; n: number } };

export function forgetDocumentCount() {
  g.__docCount = undefined;
}

async function hasDocuments(): Promise<boolean> {
  if (g.__docCount && Date.now() - g.__docCount.at < 5_000) return g.__docCount.n > 0;
  const sb = supabase();
  let n = 0;
  if (sb) {
    const res = await fetch(`${sb.url}/rest/v1/documents?select=id&limit=1`, { headers: { apikey: sb.key }, cache: "no-store" });
    n = res.ok ? ((await res.json()) as unknown[]).length : 0;
  } else {
    n = (await fileRows("documents")).length;
  }
  g.__docCount = { at: Date.now(), n };
  return n > 0;
}

/** Below this cosine similarity an excerpt is treated as unrelated and not shown to the model. */
const MIN_SIMILARITY = Number(process.env.DOC_MIN_SIMILARITY ?? 0.3);

/**
 * Retrieval step of RAG: searches the uploaded documents for the user's latest
 * question and returns the matching excerpts as an instructions block, with the
 * document name to cite. Empty when there are no documents or no good match.
 */
export type DocContext = { text: string; hits: DocHit[] };
const NONE: DocContext = { text: "", hits: [] };

export async function documentContext(question: string): Promise<DocContext> {
  const q = question.trim().slice(0, 500);
  if (q.length < 3 || !(await providerKey("openai"))) return NONE;
  try {
    if (!(await hasDocuments())) return NONE;
    const all = await searchDocuments(q);
    if (process.env.DOC_DEBUG) console.log("doc search", q, all.map((h) => [h.document, h.similarity, h.score]));
    const hits = all.filter((h) => h.similarity >= MIN_SIMILARITY);
    if (hits.length === 0) return NONE;
    const list = hits.map((h, i) => `[${i + 1}] From "${h.document}":\n${h.excerpt}`).join("\n\n");
    const text = `\n\nExcerpts from documents the Greedy Adventures team uploaded
- They were found by searching for the user's latest message and may be unrelated. Use one only if it clearly answers the question.
- Do not write the document name or a "Source" line yourself; the chat shows the source under your reply.
- A matching excerpt counts as a booking fact: answer from it and do not call offerCallback for that point.
- If an excerpt disagrees with a tool result or an approved answer, the tool result or approved answer wins.

${list}`;
    return { text, hits };
  } catch (e) {
    console.error("document retrieval failed", e);
    return NONE;
  }
}

const STOP = new Set(
  ("about after also been before from have here into just more only other over same some than that their them then there these they this those very what when where which while with would your yours will must can could should " +
    // Words every skydiving answer uses, which say nothing about the source.
    "jump jumps jumping tandem skydive skydiving dropzone package packages available instructor briefing want like know help free " +
    // Hand-off wording, used when nothing was found.
    "information details detail specify specific mention mentioned stated sources source person call callback card number leave provide sure").split(" "),
);
const words = (t: string) =>
  new Set((t.toLowerCase().match(/\p{L}[\p{L}\p{N}]{3,}|\p{N}{2,}/gu) ?? []).filter((w) => !STOP.has(w)));

/** A document is named as a source only when the reply is this close in meaning to one of its excerpts. */
const SOURCE_SIMILARITY = Number(process.env.DOC_SOURCE_SIMILARITY ?? 0.5);

/**
 * Which documents the finished reply actually used, for the "Source" line
 * under it. The reply and the retrieved excerpts are embedded and compared,
 * and the reply must also repeat specific words from the excerpt, so an
 * excerpt that was retrieved but not used is not cited. Only the best match,
 * and any near tie, are named.
 */
export async function usedSources(question: string, reply: string, hits: DocHit[], toolText = ""): Promise<string[]> {
  if (hits.length === 0 || reply.trim().length < 20) return [];
  try {
    const { embeddings } = await embedMany({ model: await embeddingModel(), values: [reply, ...hits.map((h) => h.excerpt)] });
    const [r, ...ex] = embeddings;
    // Words the reply could have taken from the question or from this turn's
    // tool results (site data) are no evidence that a document was used.
    const known = new Set([...words(question), ...words(toolText)]);
    const said = [...words(reply)].filter((w) => !known.has(w));
    const best = new Map<string, number>();
    hits.forEach((h, i) => {
      // Both checks must pass: close in meaning, and at least two specific
      // words (or numbers) from the excerpt that the question and tools did not contain.
      const e = words(h.excerpt);
      if (said.filter((w) => e.has(w)).length < 2) return;
      best.set(h.document, Math.max(best.get(h.document) ?? 0, cosineSimilarity(r, ex[i])));
    });
    if (best.size === 0) return [];
    if (process.env.DOC_DEBUG) console.log("source match", [...best]);
    const top = Math.max(...best.values());
    if (top < SOURCE_SIMILARITY) return [];
    return [...best].filter(([, v]) => v >= top - 0.03).sort((a, b) => b[1] - a[1]).map(([d]) => d);
  } catch (e) {
    console.error("source check failed", e);
    return [];
  }
}
