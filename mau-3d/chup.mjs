// Chụp hình từng góc bằng chính bộ xem 3D của trang, để hình và mẫu 3D khớp nhau khi đổi qua lại.
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { chromium } from "playwright-core";
import sharp from "sharp";
import { FAR, file, light, orbitOf, SHOES, VIEWS } from "../src/giay.mjs";

const root = path.resolve("..");
const out = path.join(root, "src/anh");
const TYPE = { ".js": "text/javascript", ".glb": "model/gltf-binary" };
const page = `<!doctype html><script type="module" src="/node_modules/@google/model-viewer/dist/model-viewer.min.js"></script><style>body{margin:0}model-viewer{width:1500px;height:1000px;--poster-color:transparent}</style><body>`;
const server = http.createServer((q, s) => {
  if (q.url === "/") return s.writeHead(200, { "content-type": "text/html" }).end(page);
  fs.readFile(path.join(root, decodeURIComponent(q.url)), (e, b) => s.writeHead(e ? 404 : 200, { "content-type": TYPE[path.extname(q.url)] ?? "application/octet-stream" }).end(b));
});
await new Promise((ok) => server.listen(0, ok));

const pick = process.argv.slice(2);
const jobs = SHOES.flatMap((s) => s.colors.map((c) => ({ s, name: file(s, c) }))).filter((j) => !pick.length || pick.includes(j.name));
const browser = await chromium.launch({ channel: "chrome", args: ["--ignore-gpu-blocklist"] });
const sizes = {};

async function shoot({ s, name }) {
  const p = await browser.newPage({ viewport: { width: 1500, height: 1000 } });
  await p.goto(`http://localhost:${server.address().port}/`);
  const shots = [
    ...VIEWS.map((v) => ({ id: v.id, orbit: `${orbitOf(s, v.id).map((d) => d + "deg").join(" ")} ${s.far ?? FAR}%`, fov: "auto", target: "auto auto auto", shadow: v.id === "de" ? 0 : 1, light: light(s, orbitOf(s, v.id)[1]) })),
    // Hai hình dưới giữ đúng tỉ lệ thật giữa các đôi: ống kính xa, khoảng cách cố định.
    { id: "ke", orbit: "90deg 88deg 3m", fov: "8deg", target: "0m 0.1m 0m", shadow: 0, light: 1 },
    { id: "lat", orbit: "90deg 179.9deg 3m", fov: "8deg", target: "0m 0.1m 0m", shadow: 0, light: light(s, 180) },
  ];
  const png = await p.evaluate(
    async ([src, shots]) => {
      const mv = document.createElement("model-viewer");
      const set = (o) => Object.entries(o).forEach(([k, v]) => mv.setAttribute(k, v));
      set({ src, "environment-image": "neutral", "shadow-softness": "0.9", "min-camera-orbit": "auto 0deg 0.1m", "max-camera-orbit": "auto 180deg 9m", "min-field-of-view": "4deg", "interaction-prompt": "none" });
      document.body.append(mv);
      await new Promise((ok, no) => (mv.addEventListener("load", ok), mv.addEventListener("error", no)));
      const list = [];
      for (const s of shots) {
        set({ "camera-orbit": s.orbit, "field-of-view": s.fov, "camera-target": s.target, "shadow-intensity": s.shadow, exposure: s.light });
        await mv.updateComplete;
        mv.jumpCameraToGoal();
        await new Promise((ok) => setTimeout(ok, 180));
        list.push([s.id, mv.toDataURL("image/png")]);
      }
      return list;
    },
    [`/public/3d/${name}.glb`, shots],
  );
  await p.close();
  for (const [id, url] of png) {
    const img = sharp(Buffer.from(url.split(",")[1], "base64"));
    const real = id === "ke" || id === "lat";
    const info = await (real ? img.trim({ threshold: 1 }) : img).webp({ quality: 82, alphaQuality: 90, effort: 5 }).toFile(path.join(out, `${name}-${id}.webp`));
    if (real) sizes[`${name}-${id}`] = [info.width, info.height];
    else {
      const { data, info: i } = await sharp(Buffer.from(url.split(",")[1], "base64")).extractChannel(3).raw().toBuffer({ resolveWithObject: true });
      const solid = (x, y) => data[(y * i.width + x) * i.channels] > 200;
      let cut = false;
      for (let x = 0; x < i.width; x++) cut ||= solid(x, 0) || solid(x, i.height - 1);
      for (let y = 0; y < i.height; y++) cut ||= solid(0, y) || solid(i.width - 1, y);
      if (cut) console.log(`${name}-${id}: giày bị cắt ở mép hình, tăng far trong giay.mjs`);
    }
  }
  console.log(name, png.length);
}
await Promise.all(jobs.map(shoot));
await browser.close();
server.close();
const list = path.join(out, "co.json");
const old = fs.existsSync(list) ? JSON.parse(fs.readFileSync(list, "utf8")) : {};
fs.writeFileSync(list, JSON.stringify(Object.fromEntries(Object.entries({ ...old, ...sizes }).sort()), null, 1) + "\n");
