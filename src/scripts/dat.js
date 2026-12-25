// Đặt thử. Không gửi gì lên mạng: chỉ dựng lại tin nhắn chủ shop sẽ nhận.
import { color, middle, money, shoe } from "../giay.mjs";
import { pick, watch } from "./chung.js";

const form = document.querySelector("[data-order]");
const note = document.querySelector("[data-note]");
const { doi, mau, co, ten, dt } = form.elements;
const option = (value, text) => new Option(text, value);

doi.addEventListener("change", () => pick({ shoe: doi.value }));
mau.addEventListener("change", () => pick({ color: mau.value }));
let size = null; // cỡ tự chọn trong ô, thắng cỡ đo từ thước
co.addEventListener("change", () => (size = +co.value));

watch(({ s, c, size: fromFoot, measured }, change) => {
  if (change.cm) size = null;
  const same = doi.value === s.id && mau.options.length === s.colors.length;
  doi.value = s.id;
  if (!same || change.shoe) mau.replaceChildren(...s.colors.map((x) => option(x.id, x.name)));
  mau.value = c.id;
  form.querySelector("[data-color-field]").hidden = s.colors.length < 2;
  const [lo, hi] = s.sizes;
  const want = size ?? (measured ? fromFoot : middle(s));
  co.replaceChildren(...Array.from({ length: hi - lo + 1 }, (_, i) => option(lo + i, lo + i)));
  co.value = Math.min(hi, Math.max(lo, want));
});

const wrong = {
  ten: () => (ten.value.trim() ? "" : "Bạn cho shop xin tên để gọi cho đúng."),
  dt: () => (/^0\d{9}$/.test(dt.value.replace(/[\s.-]/g, "").replace(/^\+84/, "0")) ? "" : "Số điện thoại có 10 số, bắt đầu bằng số 0."),
};
const check = (name) => {
  const text = wrong[name]();
  form.querySelector(`[data-error="${name}"]`).textContent = text;
  form.elements[name].setAttribute("aria-invalid", text ? "true" : "false");
  return !text;
};
for (const name of Object.keys(wrong)) form.elements[name].addEventListener("input", () => form.elements[name].getAttribute("aria-invalid") === "true" && check(name));

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const bad = Object.keys(wrong).filter((n) => !check(n));
  if (bad.length) return form.elements[bad[0]].focus();
  const s = shoe(doi.value);
  const lines = [`Đơn mới: đôi ${s.name}, ${color(s, mau.value).name}, cỡ ${co.value}`, money(s.price), `${ten.value.trim()}, ${dt.value.trim()}`];
  note.querySelector("[data-note-text]").replaceChildren(...lines.map((t) => Object.assign(document.createElement("p"), { textContent: t })));
  form.hidden = true;
  note.hidden = false;
  note.focus();
});
note.querySelector("[data-again]").addEventListener("click", () => {
  note.hidden = true;
  form.hidden = false;
  doi.focus();
});
