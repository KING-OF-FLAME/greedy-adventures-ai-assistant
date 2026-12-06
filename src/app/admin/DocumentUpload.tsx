"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";

const MAX_BYTES = 4 * 1024 * 1024;
const ACCEPT = ".pdf,.docx,.txt,.md,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain,text/markdown";

type Line = { name: string; status: "waiting" | "reading" | "done" | "error"; text?: string };

/** Uploads several files one by one, so each request stays under the hosting body limit. */
export function DocumentUpload() {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [lines, setLines] = useState<Line[]>([]);
  const [busy, setBusy] = useState(false);

  async function upload(files: File[]) {
    const list = files.slice(0, 10);
    setLines(list.map((f) => ({ name: f.name, status: "waiting" })));
    setBusy(true);
    const set = (i: number, l: Partial<Line>) => setLines((all) => all.map((x, j) => (j === i ? { ...x, ...l } : x)));
    for (const [i, f] of list.entries()) {
      if (f.size > MAX_BYTES) {
        set(i, { status: "error", text: "Larger than 4 MB" });
        continue;
      }
      set(i, { status: "reading", text: "Reading and indexing" });
      try {
        const body = new FormData();
        body.append("file", f);
        const res = await fetch("/admin/documents", { method: "POST", body });
        const json = await res.json();
        if (!res.ok) set(i, { status: "error", text: json.error ?? "Upload failed" });
        else set(i, { status: "done", text: `${json.chunks} passages indexed, ${json.drafts} suggested answers` });
      } catch {
        set(i, { status: "error", text: "Upload failed" });
      }
    }
    setBusy(false);
    if (input.current) input.current.value = "";
    router.refresh();
  }

  return (
    <div>
      <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-line px-6 py-8 text-center hover:border-ink">
        <span className="text-[15px] font-medium text-ink">{busy ? "Uploading" : "Choose files to upload"}</span>
        <span className="mt-1 text-[13px] text-muted">PDF, DOCX, TXT or MD. Up to 10 files at once, 4 MB each.</span>
        <input
          ref={input}
          id="doc-upload"
          type="file"
          multiple
          accept={ACCEPT}
          disabled={busy}
          className="sr-only"
          onChange={(e) => upload(Array.from(e.target.files ?? []))}
        />
      </label>
      {lines.length > 0 && (
        <ul className="mt-3 space-y-1.5" aria-live="polite">
          {lines.map((l, i) => (
            <li key={i} className="flex flex-wrap items-baseline gap-x-3 text-[13.5px]">
              <span className="font-medium text-ink">{l.name}</span>
              <span className={l.status === "error" ? "text-danger" : "text-muted"}>
                {l.status === "waiting" ? "Waiting" : l.text}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
