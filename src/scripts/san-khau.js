// Sân khấu 3D. Hình chụp sẵn hiện trước, mẫu 3D mở xong thì thế chỗ.
import { FAR, file, light, NEAR, orbitOf, VIEWS } from "../giay.mjs";
import { bay, conHang, conText, dauTrang, duongDoi, gocNhin, GOC } from "../hang.mjs";
import { h, same } from "../quan-tri/chung.js";
import { calm, chuWeb, now, pick, tabs, vang, watch } from "./chung.js";
import { chu, gia, tuong } from "./ve.js";

const stage = document.querySelector("[data-stage]");
const $ = (name) => stage.querySelector(`[data-${name}]`);
const still = $("still");
const word = $("word");
const zoom = $("zoom");
const hint = $("hint");
const RAD = Math.PI / 180;

let view = "hong";
let mv = null; // thẻ model-viewer, có rồi nghĩa là đã mở 3D
let live = false; // mẫu 3D của đúng đôi đang chọn đã hiện
let touched = false; // người xem đã tự xoay hoặc bấm góc nhìn
let turn = 0; // lần đổi đôi mới nhất, để lần cũ chạy xong không đè lên
let goc = gocNhin(now().s, now().c); // các góc, hoặc các ảnh nếu đôi này chưa quét 3D

/* ---------- Tên giày to phía sau: bè ra hoặc thon lại cho vừa bề ngang ---------- */

// Bề ngang chữ (em) khi chữ thon nhất 50% và bè nhất 150%, đo từ phông Anybody 900.
const EM = { Cánh: [1.49, 4.27], Lười: [1.19, 3.46], Sen: [1.12, 3.23], Lính: [1.18, 3.44], Gỗ: [0.74, 2.22] };
/** Tên shop tự đặt thì đo ngay trên trang. Phông chưa tải xong thì chưa nhớ số đo. */
const measure = (name) => {
  word.style.fontSize = "100px";
  const em = [50, 150].map((n) => {
    word.style.fontStretch = `${n}%`;
    return word.getBoundingClientRect().width / 100;
  });
  if (document.fonts.check('900 100px "Anybody"', name)) EM[name] = em;
  return em;
};
const fit = () => {
  const name = word.textContent;
  const dot = /\u0323/.test(name.normalize("NFD")); // phông vẽ hỏng dấu nặng khi bè hơn 100%
  word.parentElement.toggleAttribute("data-low", dot || /[gjpqy]/.test(name)); // nét thò xuống thì nâng chữ lên khỏi mép sàn
  const [thin, wide] = EM[name] ?? measure(name);
  const room = word.parentElement.clientWidth * 0.94;
  const tall = word.parentElement.clientHeight * 0.96;
  const size = Math.min(tall, room / thin);
  word.style.fontSize = `${size}px`;
  word.style.fontStretch = `${Math.min(dot ? 100 : 150, Math.max(50, 50 + ((room / size - thin) / (wide - thin)) * 100))}%`;
};
new ResizeObserver(fit).observe(word.parentElement);
document.fonts.addEventListener("loadingdone", fit);

const say = (text) => (hint.textContent = text);

/* ---------- Góc nhìn ---------- */

const mark = (id) => {
  view = id;
  for (const b of $("views").children) b.setAttribute("aria-pressed", b.dataset.seeFrom === id);
  chu($("see"), goc.find((g) => g.id === id)?.text ?? "Đôi này chưa có ảnh.");
};

const under = (phi) => {
  stage.toggleAttribute("data-under", phi > 104);
  if (!mv) return;
  mv.exposure = light(now().s, phi);
  const shadow = phi > 88 ? 0 : 1;
  if (mv.shadowIntensity !== shadow) mv.shadowIntensity = shadow;
};

// Khung hẹp (điện thoại dựng đứng) thì lùi ra cho đủ cả chiếc giày.
const far = () => {
  const { clientWidth: w, clientHeight: h } = $("view");
  return (now().s.far ?? FAR) * (1 + 0.62 * Math.min(0.6, Math.max(0, 1.45 - w / h)));
};

const aim = (theta, phi, jump = false) => {
  const at = mv.getCameraOrbit().theta / RAD;
  const near = theta + 360 * Math.round((at - theta) / 360); // đi đường ngắn, không quay vòng vòng
  mv.cameraOrbit = `${jump ? theta : near}deg ${phi}deg ${zoom.getAttribute("aria-pressed") === "true" ? NEAR : far()}%`;
  if (jump || calm()) mv.updateComplete.then(() => mv.jumpCameraToGoal());
};

const see = (id) => {
  mark(id);
  const { s, c } = now();
  const [theta, phi] = c.ba ? orbitOf(s, id) : [90, 82];
  if (live) return aim(theta, phi);
  const g = goc.find((x) => x.id === id);
  still.hidden = !g;
  if (g && still.getAttribute("src") !== g.src) still.src = g.src;
  still.alt = g ? `Đôi ${s.name}, ${g.full}` : "";
  under(phi);
};

// Xoay bằng tay tới gần góc nào thì lời tả đổi theo góc đó.
const follow = () => {
  const { theta, phi } = mv.getCameraOrbit();
  under(phi / RAD);
  if (!touched) return;
  const dir = (t, p) => [Math.sin(p) * Math.sin(t), Math.cos(p), Math.sin(p) * Math.cos(t)];
  const me = dir(theta, phi);
  let best = 0.8; // chừng 37 độ
  let id;
  for (const v of VIEWS) {
    const [t, p] = orbitOf(now().s, v.id);
    const to = dir(t * RAD, p * RAD);
    const close = me[0] * to[0] + me[1] * to[1] + me[2] * to[2];
    if (close > best) (best = close), (id = v.id);
  }
  if (id && id !== view) mark(id);
};

$("views").addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  touched = true;
  if (mv) mv.autoRotate = false;
  say("");
  see(b.dataset.seeFrom);
});

/* ---------- Mở 3D ---------- */

const can3d = () => {
  try {
    return !!document.createElement("canvas").getContext("webgl2");
  } catch {
    return false;
  }
};

const set3d = (on) => {
  live = on;
  stage.toggleAttribute("data-live", on);
  zoom.hidden = !on;
};

const spin = () => mv && (mv.autoRotate = document.documentElement.dataset.motion === "full" && !touched);

let ready = false; // trang đã hiện xong, được phép tải 3D
let broken = false; // máy này không mở được 3D
const open = () => {
  if (!now().c.ba || broken || vang()) return;
  if (mv) load3d();
  else if (ready) open3d();
};

let opening = false;
async function open3d() {
  if (mv || opening) return;
  opening = ready = true;
  $("open3d").hidden = true;
  say("Đang mở 3D");
  const el = document.createElement("model-viewer");
  try {
    await import("@google/model-viewer/dist/model-viewer.min.js");
  } catch {
    return give();
  }
  const set = {
    "camera-controls": "",
    "touch-action": "pan-y", // vuốt dọc vẫn cuộn được trang
    "disable-pan": "",
    "disable-tap": "",
    "interaction-prompt": "none",
    "environment-image": "neutral",
    "shadow-intensity": "1",
    "shadow-softness": "0.9",
    "min-camera-orbit": `auto 4deg ${NEAR - 8}%`,
    "max-camera-orbit": "auto 176deg 130%",
    "rotation-per-second": "14deg",
    "auto-rotate-delay": "2500",
    ar: "",
    "ar-modes": "webxr scene-viewer quick-look",
    "ar-scale": "fixed", // giày quét đúng cỡ thật, giữ nguyên khi đặt xuống sàn
    a11y: JSON.stringify({ front: "mũi giày", back: "gót giày", left: "bên trái", right: "bên phải", "upper-front": "mũi giày, từ trên", "upper-back": "gót giày, từ trên", "upper-left": "bên trái, từ trên", "upper-right": "bên phải, từ trên", "lower-front": "mũi giày, từ dưới", "lower-back": "gót giày, từ dưới", "lower-left": "mặt đế, bên trái", "lower-right": "mặt đế, bên phải", "interaction-prompt": "Dùng phím mũi tên để xoay giày" }),
  };
  for (const [k, v] of Object.entries(set)) el.setAttribute(k, v);
  if (matchMedia("(hover: hover)").matches) el.setAttribute("disable-zoom", ""); // lăn chuột là cuộn trang, phóng to bằng nút
  const own = document.createElement("button"); // tắt nút AR có sẵn, dùng nút riêng ở dưới
  own.slot = "ar-button";
  own.hidden = true;
  own.tabIndex = -1;
  el.append(own);
  el.addEventListener("camera-change", (e) => {
    if (e.detail.source === "user-interaction" && !touched) {
      touched = true;
      el.autoRotate = false;
      say("");
    }
    if (live) follow();
  });
  el.addEventListener("error", (e) => e.detail?.type === "webglcontextlost" || give());
  mv = el;
  opening = false;
  $("view").append(el);
  load3d();
}

/** Không mở được 3D: vẫn còn hình chụp đủ năm góc. */
const give = () => {
  set3d(false);
  mv?.remove();
  mv = null;
  opening = false;
  broken = true;
  tell();
};
const tell = () => say(broken && now().c.ba ? "Máy này không mở được 3D, bạn bấm từng góc bên dưới để xem hình." : "");

function load3d() {
  const { s, c } = now();
  if (!c.ba) return; // trong lúc tải bộ xem, người xem đã đổi sang đôi chưa quét
  const me = turn;
  const src = `/3d/${file(s, c)}.glb`;
  mv.alt = `Đôi ${s.name}, mẫu 3D xoay được`;
  const show = () => {
    if (me !== turn || !mv) return;
    const [theta, phi] = orbitOf(s, view);
    aim(theta, phi, true);
    under(phi);
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        if (me !== turn || !mv) return;
        set3d(true);
        $("ar").hidden = !mv.canActivateAR;
        spin();
        if (touched) return say("");
        say(matchMedia("(hover: hover)").matches ? "Kéo để xoay" : "Vuốt ngang để xoay");
        if (!calm() && view === "hong") aim(theta - Math.sign(theta) * 34, 74); // nghiêng một chút cho biết là xoay được
      }),
    );
  };
  if (mv.src === src && mv.loaded) return show();
  mv.addEventListener("load", show, { once: true });
  mv.src = src;
}

zoom.addEventListener("click", () => {
  const on = zoom.getAttribute("aria-pressed") !== "true";
  zoom.setAttribute("aria-pressed", on);
  zoom.textContent = on ? "Thu lại" : "Phóng to";
  const { theta, phi } = mv.getCameraOrbit();
  aim(theta / RAD, phi / RAD);
});
$("ar").addEventListener("click", () => mv?.activateAR());
$("open3d").addEventListener("click", open3d);
addEventListener("motion", spin);

/* ---------- Đổi đôi, đổi màu ---------- */

broken = !can3d();
const net = navigator.connection;
const waiting = !broken && (net?.saveData || /2g/.test(net?.effectiveType ?? "")); // tiết kiệm dữ liệu thì chờ bấm

$("tabs")?.addEventListener("click", (e) => {
  const a = e.target.closest("[data-pick]");
  if (!a || e.ctrlKey || e.metaKey || e.shiftKey || e.button) return;
  e.preventDefault();
  pick({ shoe: a.dataset.pick });
});
$("colors").addEventListener("change", (e) => pick({ color: e.target.value }));

const rename = async (name) => {
  if (word.textContent === name) return;
  const me = turn;
  if (!calm()) await word.animate([{ translate: "0 0" }, { translate: "0 105%" }], { duration: 220, easing: "cubic-bezier(.5,0,.9,.4)", fill: "forwards" }).finished.catch(() => {});
  if (me !== turn) return;
  word.textContent = name;
  fit();
  for (const a of word.getAnimations()) a.cancel();
  if (!calm()) word.animate([{ translate: "0 105%" }, { translate: "0 0" }], { duration: 420, easing: "cubic-bezier(.2,.9,.3,1)" });
};

const swatch = (s, c) => h("label", { "data-swatch": c.wall, vars: c.wall ? {} : { background: c.hex } }, h("input", { type: "radio", name: "mau", value: c.id, checked: c.id === now().c.id }), h("span", { class: "hide" }, c.name));

/** Mỗi nhóm dựa vào dữ liệu nào. Chỉ vẽ lại nhóm có dữ liệu khác lần trước, để không mất con trỏ và không nháy. */
const keys = (s, c, list) => ({ price: [s.price, s.was], colors: [s.id, s.colors], views: gocNhin(s, c).map((g) => [g.id, g.name]), tabs: list.map((x) => [x.id, x.name]) });
const first = bay(GOC).find((s) => s.id === stage.dataset.shoe); // HTML dựng sẵn vẽ từ dữ liệu này
let last = first ? keys(first, first.colors[0], dauTrang(bay(GOC))) : {};
const texts = (s, c) => {
  const next = keys(s, c, tabs());
  const redraw = (id, make) => same(last[id], next[id]) || $(id).replaceChildren(...make());
  tuong(stage, c);
  stage.setAttribute("aria-label", `Xem đôi ${s.name}`);
  chu($("name"), s.name);
  chu($("rank"), String(s.rank));
  redraw("price", () => gia(s));
  chu($("intro"), s.intro);
  $("colors").hidden = s.colors.length < 2;
  redraw("colors", () => [$("colors").firstElementChild, ...s.colors.map((x) => swatch(s, x))]);
  for (const i of $("colors").querySelectorAll("input")) i.checked = i.value === c.id;
  chu($("color-name"), c.name);
  chu($("left"), conText(s, c));
  chu($("take"), conHang(s) ? chuWeb().nut_lay || "Lấy đôi này" : "Xem đôi khác");
  $("take").setAttribute("href", conHang(s) ? "#dat" : "#ke");
  redraw("views", () => (goc.length > 1 ? goc.map((g) => h("button", { type: "button", "data-see-from": g.id, "aria-pressed": String(g.id === view) }, g.name)) : []));
  const list = $("tabs");
  if (list) redraw("tabs", () => tabs().map((x, i) => h("a", { href: duongDoi(x.id), "data-pick": x.id }, h("small", {}, i + 1), ` ${x.name}`)));
  last = next;
  for (const a of list?.children ?? []) {
    const on = a.dataset.pick === s.id;
    on ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current");
    if (on && list.scrollWidth > list.clientWidth) list.scrollTo({ left: a.offsetLeft - list.clientWidth / 3, behavior: calm() ? "auto" : "smooth" });
  }
};

const keyOf = (s, c) => (c.ba ? file(s, c) : `${file(s, c)} ${c.photos}`);
let shown = stage.dataset.wall ?? ""; // đôi và màu đang vẽ, lúc đầu là của HTML dựng sẵn
watch(({ s, c }, change) => {
  if (!change.shoe && !change.color && !change.kho) return;
  const other = stage.dataset.shoe !== s.id;
  goc = gocNhin(s, c);
  if (other || !goc.some((g) => g.id === view)) view = goc[0]?.id ?? "hong";
  texts(s, c);
  if (change.kho) (word.textContent = s.name), fit();
  if (keyOf(s, c) === shown) return;
  shown = keyOf(s, c);
  turn++;
  set3d(false);
  stage.dataset.shoe = s.id;
  stage.toggleAttribute("data-photo", !c.ba);
  $("ar").hidden = true;
  if (mv) mv.inert = !c.ba;
  $("open3d").hidden = !c.ba || !waiting || !!mv || broken;
  tell();
  if (other && !change.kho) {
    rename(s.name);
    if (!calm()) still.animate([{ translate: "12% 0", opacity: 0 }, { translate: "0 0", opacity: 1 }], { duration: 420, easing: "cubic-bezier(.2,.9,.3,1)" });
  }
  see(view);
  open();
});

/* ---------- Lúc nào thì mở 3D ---------- */

// Trang hiện xong mới mở. Người xem bật tiết kiệm dữ liệu hoặc mạng quá chậm thì chờ bấm.
if (waiting) $("open3d").hidden = !now().c.ba;
else if (!broken) {
  const later = () => (window.requestIdleCallback ?? setTimeout)(() => ((ready = true), open()), { timeout: 1500 });
  document.readyState === "complete" ? later() : addEventListener("load", later);
}
tell();
