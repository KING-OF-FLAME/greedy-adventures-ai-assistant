// Records only the embed scene, against the live deployment, for build-video.py's
// optional embed take. Serve examples/embed-test.html on :4000 first (its script tag
// points at the live embed.js; the live EMBED_ALLOWED_ORIGINS must include :4000).
//   node scripts/demo/record-embed.mjs <out-dir>
import { createRequire } from "node:module"; import fs from "node:fs";
const { chromium } = createRequire(import.meta.url)("playwright");
const DIR = (process.argv[2] || "demo-out/embed").replace(/\/?$/, "/"); fs.mkdirSync(DIR, { recursive: true });
const PAGE = process.env.EMBED_PAGE || "http://localhost:4000/embed-test.html";
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 1280, height: 800 }, recordVideo: { dir: DIR, size: { width: 1280, height: 800 } } });
const p = await ctx.newPage(); const t0 = Date.now(); const ev = [];
const mark = (type, extra = {}) => { ev.push({ type, t: (Date.now() - t0) / 1000, ...extra }); console.log(type, extra.name || ""); };
const wait = async (fn) => { mark("wait"); await fn(); mark("go"); };
const f = p.frameLocator("iframe");

await wait(async () => { await p.goto(PAGE, { waitUntil: "networkidle" }); await p.waitForTimeout(500); });
mark("scene", { name: "embed" });
await p.waitForTimeout(1000);
await p.getByRole("button", { name: "Ask us" }).click();
await wait(async () => { await f.locator("#chat-input").waitFor({ timeout: 30000 }); await p.waitForTimeout(500); });
await f.locator("#chat-input").pressSequentially("Do you have skydiving in Dubai?", { delay: 28 });
await f.locator("#chat-input").press("Enter");
await wait(async () => {
  await f.getByText(/AED/).first().waitFor({ timeout: 60000 });
  await p.waitForTimeout(2500); // let the reply finish streaming
});
mark("hold"); await p.waitForTimeout(6000);
mark("end");
const v = p.video(); await ctx.close(); await b.close();
fs.renameSync(await v.path(), DIR + "raw.webm");
fs.writeFileSync(DIR + "events.json", JSON.stringify(ev, null, 1));
console.log("wrote", DIR);
