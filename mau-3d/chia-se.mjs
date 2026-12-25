// Ảnh hiện ra khi gửi link qua Zalo, Facebook (1200 × 630). Chụp từ chính sân khấu của trang đã build.
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { chromium } from "playwright-core";
import sharp from "sharp";
import { SHOES } from "../src/giay.mjs";

const dist = path.resolve("../dist");
const out = path.resolve("../public/chia-se");
const TYPE = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".webp": "image/webp", ".woff2": "font/woff2" };
const server = http.createServer((q, s) => {
  const f = path.join(dist, q.url.endsWith("/") ? `${q.url}index.html` : q.url);
  fs.readFile(f, (e, b) => s.writeHead(e ? 404 : 200, { "content-type": TYPE[path.extname(f)] ?? "application/octet-stream" }).end(b));
});
await new Promise((ok) => server.listen(0, ok));
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ channel: "chrome", args: ["--disable-gpu", "--disable-webgl", "--disable-3d-apis"] }); // không mở 3D, chỉ lấy hình
const css = `.demo,.head,.tabs,.hint,.zoom,.panel{display:none!important}
.stage{--head:0rem!important;--tabs:0rem!important;--set:630px!important}
.view{inset:70px 0 30px!important}`;

async function shoot(name, url, more = "") {
  const p = await browser.newPage({ viewport: { width: 1200, height: 630 }, reducedMotion: "reduce" });
  await p.goto(`http://localhost:${server.address().port}${url}`);
  await p.addStyleTag({ content: css + more });
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(400);
  await sharp(await p.screenshot()).jpeg({ quality: 84, mozjpeg: true }).toFile(path.join(out, `${name}.jpg`));
  await p.close();
}
await Promise.all([shoot("de", "/"), ...SHOES.map((s) => shoot(s.id, `/doi/${s.id}/`))]);
await browser.close();
server.close();
