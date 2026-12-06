import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/admin/auth";
import { docMime, forgetDocumentCount, ingestDocument, MAX_DOC_BYTES } from "@/lib/knowledge/documents";
import { providerKey } from "@/lib/settings/runtime";

// Lives under /admin so the admin cookie (path /admin) is sent with it.
// One file per request: the admin page sends several files one after another,
// so each request stays under Vercel's 4.5 MB body limit.
export const maxDuration = 60;

export async function POST(req: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Sign in again." }, { status: 401 });

  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: "No file received." }, { status: 400 });

  const name = file.name.trim().slice(0, 200) || "document";
  const mime = docMime(name, file.type);
  if (!mime) return NextResponse.json({ error: "Use a PDF, DOCX, TXT or MD file." }, { status: 415 });
  if (file.size === 0) return NextResponse.json({ error: "The file is empty." }, { status: 400 });
  if (file.size > MAX_DOC_BYTES) return NextResponse.json({ error: "Files must be 4 MB or smaller." }, { status: 413 });
  if (!(await providerKey("openai"))) {
    return NextResponse.json({ error: "Add an OpenAI key in Settings (or OPENAI_API_KEY): documents are embedded with OpenAI text-embedding-3-small." }, { status: 503 });
  }

  try {
    const result = await ingestDocument(name, mime, new Uint8Array(await file.arrayBuffer()));
    forgetDocumentCount();
    return NextResponse.json(result);
  } catch (e) {
    console.error("document upload failed", e);
    const message = e instanceof Error && e.message.startsWith("No text found") ? e.message : "Could not read or store this file.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
