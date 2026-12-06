// Records the full demo in one take and logs scene marks.
// Usage: node scripts/demo/record.mjs <out-dir>
//   app on :3000, a static server on :4000 serving examples/embed-test.html and
//   scripts/demo/inbox.html, and scripts/demo/smtp-catcher.py writing mails.json there.
import { createRequire } from "node:module"; import fs from "node:fs";
const { chromium } = createRequire(import.meta.url)("playwright");
const DIR = (process.argv[2] || "demo-out").replace(/\/?$/, "/"); fs.mkdirSync(DIR, { recursive: true });
const APP = "http://localhost:3000", STAGE = "http://localhost:4000", PASS = process.env.ADMIN_PASSWORD;
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 1280, height: 800 }, acceptDownloads: true, recordVideo: { dir: DIR, size: { width: 1280, height: 800 } } });
const p = await ctx.newPage(); const t0 = Date.now(); const ev = [];
const now = () => (Date.now() - t0) / 1000;
const mark = (type, extra = {}) => { ev.push({ type, t: now(), ...extra }); console.log(type, extra.name || "", now().toFixed(1)); };
const scene = (name) => mark("scene", { name });
const hold = async (sec) => { mark("hold"); await p.waitForTimeout(sec * 1000); };
const wait = async (fn) => { mark("wait"); try { await fn(); } catch (e) { await p.screenshot({ path: DIR + "fail.png" }); throw e; } mark("go"); };

const say = async (q) => { await p.locator("#chat-input").pressSequentially(q, { delay: 28 }); await p.waitForTimeout(250); await p.keyboard.press("Enter"); };
const reply = async () => wait(async () => { await p.waitForTimeout(800); await p.waitForSelector('[aria-label="Send"]', { timeout: 90000 }); await p.waitForTimeout(300); });
const toLast = (sel, block = "start") => p.evaluate(([s, bl]) => { const e = [...document.querySelectorAll(s)].pop(); if (e) e.scrollIntoView({ block: bl, behavior: "smooth" }); }, [sel, block]);

await wait(async () => { await p.goto(APP, { waitUntil: "networkidle" }); await p.waitForTimeout(800); });
scene("home");
await p.waitForTimeout(1500); await p.mouse.wheel(0, 650); await p.waitForTimeout(1300); await p.mouse.wheel(0, 650); await p.waitForTimeout(1300);
await p.mouse.wheel(0, -1300); await p.waitForTimeout(900);
await hold(4);

scene("first");
await p.getByRole("button", { name: "Ask us" }).last().click(); await p.waitForTimeout(900);
await say("It's my first jump. Where should I go?"); await reply();
await hold(8);

scene("packages");
await say("Show me the packages for the Pokhara tandem"); await reply();
await toLast('ul[aria-label^="Packages"]', "center"); await p.waitForTimeout(700);
await p.locator('ul[aria-label^="Packages"]').last().evaluate((u) => u.scrollBy({ left: 300, behavior: "smooth" })); await p.waitForTimeout(900);
await hold(7);

scene("media");
await say("Can I see photos of the Pokhara jump?"); await reply();
await toLast('[aria-label^="Photos of"]', "center"); await p.waitForTimeout(700);
for (let i = 0; i < 2; i++) { const n = p.getByRole("button", { name: "Next photo" }).last(); if (await n.count()) { await n.click(); await p.waitForTimeout(900); } }
await hold(7);

scene("booking");
await toLast('ul[aria-label^="Packages"]', "center"); await p.waitForTimeout(500);
await p.getByRole("button", { name: "Book this" }).nth(1).click(); await reply();
const form = p.getByRole("form", { name: "Booking request" }).last(); await toLast('[aria-label="Booking request"]', "start"); await p.waitForTimeout(700);
const d = new Date(); d.setDate(d.getDate() + 20);
await form.getByLabel("Date").fill(d.toISOString().slice(0, 10)); await p.waitForTimeout(500);
await form.getByRole("button", { name: "One more person" }).click(); await p.waitForTimeout(500);
await form.getByLabel("Your name").pressSequentially("Asha Rao", { delay: 45 });
await form.getByLabel("WhatsApp number").pressSequentially("+91 98765 43210", { delay: 35 });
await toLast('[aria-label="Booking request"]', "end"); await p.waitForTimeout(600);
await hold(4);

scene("confirm");
await form.getByRole("button", { name: "Confirm" }).click();
await wait(() => p.waitForSelector('[aria-label="Booking request sent"]'));
await toLast('[aria-label="Booking request sent"]', "start"); await p.waitForTimeout(500);
await hold(6);

scene("handoff");
await say("What is the age limit?"); await reply();
await toLast('[aria-label="Request a call back"]', "center"); await p.waitForTimeout(800);
const hf = p.getByRole("form", { name: "Request a call back" }).last();
await hf.getByRole("textbox").pressSequentially("+91 91234 56789", { delay: 35 }); await p.waitForTimeout(300);
await hf.getByRole("button", { name: "Call me" }).click();
await wait(() => p.waitForSelector('[aria-label="Call back requested"]'));
await toLast('[aria-label="Call back requested"]', "center");
await hold(6);

await wait(async () => { await p.goto(STAGE + "/embed-test.html", { waitUntil: "networkidle" }); await p.waitForTimeout(500); });
scene("embed");
await p.waitForTimeout(1200);
await p.getByRole("button", { name: "Ask us" }).click();
await wait(async () => { await p.frameLocator("iframe").locator("#chat-input").waitFor({ timeout: 30000 }); await p.waitForTimeout(600); });
await p.frameLocator("iframe").locator("#chat-input").pressSequentially("Do you have skydiving in Dubai?", { delay: 28 });
await hold(6);

await wait(async () => { await p.goto(APP + "/admin", { waitUntil: "networkidle" }); });
scene("admin");
await p.locator('input[type="password"]').pressSequentially(PASS, { delay: 40 }); await p.waitForTimeout(300);
await p.getByRole("button", { name: "Sign in" }).click();
await wait(() => p.getByRole("heading", { name: /Booking requests/ }).waitFor());
await p.waitForTimeout(1500);
await p.getByRole("link", { name: "Refresh" }).click();
await wait(() => p.getByRole("heading", { name: /Booking requests/ }).waitFor());
await p.waitForTimeout(800);
const [dl] = await Promise.all([p.waitForEvent("download"), p.getByRole("link", { name: "Download CSV" }).first().click()]);
const csv = fs.readFileSync(await dl.path(), "utf8");
await p.evaluate((text) => {
  const d = document.createElement("div"); d.id = "csv-pop";
  d.style.cssText = "position:fixed;right:24px;bottom:24px;width:560px;background:#fff;border:1px solid #e4e4e7;border-radius:16px;box-shadow:0 10px 30px rgba(0,0,0,.12);font:13px/1.5 ui-monospace,monospace;padding:16px 18px;z-index:9999;white-space:pre;overflow:hidden";
  d.textContent = "Downloaded bookings.csv\n\n" + text.split("\n").slice(0, 3).map((l) => l.length > 70 ? l.slice(0, 70) + "…" : l).join("\n");
  document.body.appendChild(d);
}, csv);
await p.waitForTimeout(400);
await hold(5);

scene("notify");
await p.evaluate(() => document.getElementById("csv-pop")?.remove());
await p.getByRole("heading", { name: "Notifications" }).scrollIntoViewIfNeeded(); await p.mouse.wheel(0, 400); await p.waitForTimeout(800);
const em = p.locator('input[type="email"]'); await em.fill(""); await em.pressSequentially("team@example.com", { delay: 40 });
await p.getByRole("button", { name: "Save" }).click();
await wait(() => p.getByText("Lead emails go to team@example.com").waitFor());
await p.getByRole("button", { name: /Send test email/ }).click();
await wait(() => p.getByText("Test email sent").waitFor());
await hold(5);

await wait(async () => { await p.goto(STAGE + "/inbox.html", { waitUntil: "networkidle" }); await p.waitForTimeout(1200); });
scene("inbox");
await p.waitForTimeout(900);
await p.locator('li[data-subject^="New booking lead"]').first().click(); await p.waitForTimeout(3200);
await p.locator('li[data-subject^="New call-back"]').first().click(); await p.waitForTimeout(800);
await hold(6);

await wait(async () => { await p.goto(APP, { waitUntil: "networkidle" }); await p.waitForTimeout(600); });
scene("outro");
await hold(6);
mark("end");
fs.writeFileSync(DIR + "events.json", JSON.stringify(ev, null, 1));
const v = p.video(); await ctx.close(); fs.renameSync(await v.path(), DIR + "raw.webm"); await b.close();
