// Sân khấu 3D. Hình chụp sẵn hiện trước, mẫu 3D mở xong thì thế chỗ.
import { anh } from "../anh.mjs";
import { FAR, file, light, money, NEAR, orbitOf, SHOES, VIEWS } from "../giay.mjs";
import { calm, now, pick, watch } from "./chung.js";

const stage = document.querySelector("[data-stage]");
const $ = (name) => stage.querySelector(`[data-${name}]`);
const still = $("still");
const word = $("word");
const zoom = $("zoom");
const hint = $("hint");
const buttons = [...$("views").children];
const RAD = Math.PI / 180;

let view = "hong";
let mv = null; // thẻ model-viewer, có rồi nghĩa là đã mở 3D
let live = false; // mẫu 3D của đúng đôi đang chọn đã hiện
let touched = false; // người xem đã tự xoay hoặc bấm góc nhìn
let turn = 0; // lần đổi đôi mới nhất, để lần cũ chạy xong không đè lên

/* ---------- Tên giày to phía sau: bè ra hoặc thon lại cho vừa bề ngang ---------- */

// Bề ngang chữ (em) khi chữ thon nhất 50% và bè nhất 150%, đo từ phông Anybody 900.
const EM = { Cánh: [1.49, 4.27], Lười: [1.19, 3.46], Sen: [1.12, 3.23], Lính: [1.18, 3.44], Gỗ: [0.74, 2.22] };
const fit = () => {
  const [thin, wide] = EM[word.textContent];
  const room = word.parentElement.clientWidth * 0.94;
  const tall = word.parentElement.clientHeight * 0.96;
  const size = Math.min(tall, room / thin);
  word.style.fontSize = `${size}px`;
  word.style.fontStretch = `${Math.min(150, Math.max(50, 50 + ((room / size - thin) / (wide - thin)) * 100))}%`;
};
new ResizeObserver(fit).observe(word.parentElement);

const say = (text) => (hint.textContent = text);

/* ---------- Góc nhìn ---------- */

const mark = (id) => {
  view = id;
  for (const b of buttons) b.setAttribute("aria-pressed", b.dataset.seeFrom === id);
  const text = now().s.see[id];
  if ($("see").textContent !== text) $("see").textContent = text;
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
  const [theta, phi] = orbitOf(now().s, id);
  if (live) aim(theta, phi);
  else {
    const { s, c } = now();
    still.src = anh(`${file(s, c)}-${id}`);
    still.alt = `Đôi ${s.name}, góc ${VIEWS.find((v) => v.id === id).full.toLowerCase()}`;
    under(phi);
  }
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

async function open3d() {
  if (mv) return;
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
  $("view").append(el);
  load3d();
}

/** Không mở được 3D: vẫn còn hình chụp đủ năm góc. */
const give = () => {
  set3d(false);
  mv?.remove();
  mv = null;
  say("Máy này không mở được 3D, bạn bấm từng góc bên dưới để xem hình.");
};

function load3d() {
  const { s, c } = now();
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

const swatch = (s, c) => {
  const label = document.createElement("label");
  label.dataset.swatch = file(s, c);
  const input = Object.assign(document.createElement("input"), { type: "radio", name: "mau", value: c.id });
  input.checked = c.id === now().color;
  const text = Object.assign(document.createElement("span"), { className: "hide", textContent: c.name });
  label.append(input, text);
  return label;
};

watch(({ s, c }, change) => {
  if (!change.shoe && !change.color) return;
  turn++;
  set3d(false);
  stage.dataset.shoe = s.id;
  stage.dataset.wall = file(s, c);
  if (change.shoe) {
    view = "hong";
    $("name").textContent = s.name;
    $("rank").textContent = SHOES.indexOf(s) + 1;
    $("price").textContent = money(s.price);
    $("intro").textContent = s.intro;
    $("colors").hidden = s.colors.length < 2;
    $("colors").replaceChildren($("colors").firstElementChild, ...s.colors.map((x) => swatch(s, x)));
    stage.setAttribute("aria-label", `Xem đôi ${s.name}`);
    for (const a of $("tabs").children) a.dataset.pick === s.id ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current");
    rename(s.name);
    if (!calm()) still.animate([{ translate: "12% 0", opacity: 0 }, { translate: "0 0", opacity: 1 }], { duration: 420, easing: "cubic-bezier(.2,.9,.3,1)" });
  }
  $("color-name").textContent = c.name;
  for (const img of document.querySelectorAll("[data-close-img]")) img.src = anh(`${file(s, c)}-${img.dataset.closeImg}`);
  const close = document.querySelector("[data-close]");
  if (close) close.dataset.wall = file(s, c);
  see(view);
  if (mv) load3d();
});

/* ---------- Lúc nào thì mở 3D ---------- */

// Trang hiện xong mới mở. Người xem bật tiết kiệm dữ liệu hoặc mạng quá chậm thì chờ bấm.
if (can3d()) {
  const net = navigator.connection;
  if (net?.saveData || /2g/.test(net?.effectiveType ?? "")) $("open3d").hidden = false;
  else {
    const later = () => (window.requestIdleCallback ?? setTimeout)(open3d, { timeout: 1500 });
    document.readyState === "complete" ? later() : addEventListener("load", later);
  }
} else say("Máy này không mở được 3D, bạn bấm từng góc bên dưới để xem hình.");
