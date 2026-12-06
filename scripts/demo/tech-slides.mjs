// Renders scripts/demo/architecture.html at steps 1-4 to PNGs for the video.
//   node scripts/demo/tech-slides.mjs <out-dir>
// League Gothic comes from the Next build (.next/static/media), so run after npm run build.
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
import { copyFileSync, readdirSync, readFileSync, mkdirSync } from "node:fs";
import { join, resolve } from "node:path";

const out = resolve(process.argv[2] || "slides");
mkdirSync(out, { recursive: true });
copyFileSync(new URL("./architecture.html", import.meta.url), join(out, "architecture.html"));
const css = readdirSync(".next/static/chunks").filter((f) => f.endsWith(".css"))
  .map((f) => readFileSync(join(".next/static/chunks", f), "utf8")).join("");
const font = css.match(/League Gothic[^}]*?url\(\.\.\/media\/([^)]+)\)[^}]*?unicode-range:U\+\?\?/);
if (font) copyFileSync(join(".next/static/media", font[1]), join(out, "league-gothic.woff2"));
else console.warn("League Gothic not found in .next; falling back to Arial Narrow");

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 2 });
for (const step of [1, 2, 3, 4]) {
  await page.goto(`file://${join(out, "architecture.html")}?step=${step}`);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: join(out, `step${step}.png`) });
}
await browser.close();
console.log(`wrote ${out}/step1-4.png`);
