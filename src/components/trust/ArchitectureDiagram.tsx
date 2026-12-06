// System flowchart for /trust: boxes connected by arrows, drawn as inline SVG
// with the design tokens (Tailwind fill-/stroke- classes), so no diagram
// library is needed. Coordinates are in a 1040 x 640 viewBox.

type Node = { x: number; y: number; w: number; h: number; title: string; lines?: string[]; strong?: boolean };
type Group = { x: number; y: number; w: number; h: number; label: string };
type Edge = { d: string; label?: string; lx?: number; ly?: number; both?: boolean };

const GROUPS: Group[] = [
  { x: 10, y: 30, w: 190, h: 200, label: "Browser" },
  { x: 236, y: 30, w: 258, h: 570, label: "Next.js on Vercel" },
  { x: 530, y: 132, w: 224, h: 232, label: "Grounding" },
  { x: 786, y: 132, w: 244, h: 468, label: "Supabase" },
];

const NODES: Node[] = [
  { x: 25, y: 70, w: 160, h: 56, title: "Homepage chat" },
  { x: 25, y: 150, w: 160, h: 56, title: "Embed widget", lines: ["one script tag, any site"] },
  { x: 256, y: 70, w: 218, h: 56, title: "/api/chat", lines: ["AI SDK streamText + tools"], strong: true },
  { x: 256, y: 170, w: 218, h: 56, title: "Cards in the chat", lines: ["proposeBooking only draws a card"] },
  { x: 256, y: 290, w: 218, h: 56, title: "/api/bookings", lines: ["and /api/callbacks, fields checked"] },
  { x: 256, y: 410, w: 218, h: 56, title: "/admin", lines: ["password, teach, upload, settings"] },
  { x: 256, y: 516, w: 218, h: 56, title: "/api/keepalive", lines: ["Vercel Cron, once a day"] },
  { x: 540, y: 40, w: 204, h: 56, title: "Language model", lines: ["provider set in env or Settings"] },
  { x: 545, y: 166, w: 194, h: 52, title: "Package catalog", lines: ["site-data.json + edits"] },
  { x: 545, y: 228, w: 194, h: 52, title: "Approved answers" },
  { x: 545, y: 290, w: 194, h: 52, title: "Document search", lines: ["pgvector + full text"] },
  { x: 540, y: 400, w: 204, h: 56, title: "Lead email", lines: ["SMTP, after the response"] },
  {
    x: 801,
    y: 166,
    w: 214,
    h: 200,
    title: "Postgres",
    lines: ["bookings, callbacks", "feedback, faqs", "catalog_packages", "documents, doc_chunks", "settings", "keepalive_log"],
  },
  { x: 801, y: 430, w: 214, h: 56, title: "Storage", lines: ["original documents, private"] },
];

const EDGES: Edge[] = [
  { d: "M185 98 H256" },
  { d: "M185 178 H220 V112 H256" },
  { d: "M474 84 H506 V68 H540", both: true, label: "stream", lx: 492, ly: 60 },
  { d: "M474 112 H516 V254 H530", label: "reads", lx: 482, ly: 140 },
  { d: "M365 126 V170" },
  { d: "M365 226 V290", label: "Confirm pressed", lx: 373, ly: 262 },
  { d: "M474 326 H500 V382 H770 V340 H801", label: "saves", lx: 640, ly: 376 },
  { d: "M474 338 H488 V428 H540", label: "notifies", lx: 496, ly: 420 },
  { d: "M474 446 H520 V478 H801", label: "reads, writes", lx: 600, ly: 472 },
  { d: "M784 478 V356 H801" },
  { d: "M474 544 H786", label: "one small row a day", lx: 560, ly: 538 },
  { d: "M754 254 H801", label: "reads", lx: 760, ly: 246 },
];

export function ArchitectureDiagram() {
  return (
    <div className="mt-8 overflow-x-auto rounded-card border border-line">
      <svg
        viewBox="0 0 1040 620"
        role="img"
        aria-labelledby="arch-title arch-desc"
        className="block h-auto w-full min-w-[880px] text-muted-2"
      >
        <title id="arch-title">System architecture</title>
        <desc id="arch-desc">
          The homepage chat and the embed widget send messages to /api/chat on Vercel, which streams replies from the
          language model and reads the package catalog, approved answers and document search. Replies become cards.
          When the customer presses Confirm, /api/bookings or /api/callbacks saves the request in Supabase Postgres and
          sends a lead email. /admin reads and writes Postgres and Storage. A daily cron writes one row to keep the
          database awake.
        </desc>
        <defs>
          <marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0 0 L10 5 L0 10 z" fill="currentColor" />
          </marker>
        </defs>

        {GROUPS.map((g) => (
          <g key={g.label}>
            <rect x={g.x} y={g.y} width={g.w} height={g.h} rx={16} className="fill-mist" />
            <text x={g.x + 14} y={g.y + 22} className="fill-muted text-[11px] font-medium uppercase tracking-[0.08em]">
              {g.label}
            </text>
          </g>
        ))}

        {EDGES.map((e) => (
          <path
            key={e.d}
            d={e.d}
            fill="none"
            stroke="currentColor"
            strokeWidth={1.5}
            strokeLinejoin="round"
            markerEnd="url(#arrow)"
            markerStart={e.both ? "url(#arrow)" : undefined}
          />
        ))}
        {EDGES.filter((e) => e.label).map((e) => (
          <text key={`l-${e.d}`} x={e.lx} y={e.ly} className="fill-muted text-[11px]">
            {e.label}
          </text>
        ))}

        {NODES.map((n) => (
          <g key={n.title}>
            <rect
              x={n.x}
              y={n.y}
              width={n.w}
              height={n.h}
              rx={12}
              className={n.strong ? "fill-ink" : "fill-white stroke-line"}
              strokeWidth={1}
            />
            <text
              x={n.x + 14}
              y={n.y + (n.lines?.length ? 23 : n.h / 2 + 5)}
              className={`text-[14px] font-semibold ${n.strong ? "fill-white" : "fill-ink"}`}
            >
              {n.title}
            </text>
            {n.lines?.map((l, i) => (
              <text
                key={l}
                x={n.x + 14}
                y={n.y + 41 + i * 18}
                className={`text-[12px] ${n.strong ? "fill-white/70" : "fill-muted"}`}
              >
                {l}
              </text>
            ))}
          </g>
        ))}
      </svg>
    </div>
  );
}
