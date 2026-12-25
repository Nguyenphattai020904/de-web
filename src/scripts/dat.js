// Đặt thử: đơn vào thẳng kho trong trình duyệt này, trừ số còn, rồi mở được trong trang quản trị.
import { money } from "../giay.mjs";
import { coGiua, conHang, conLai, conText, mauCon } from "../hang.mjs";
import { store } from "../kho.mjs";
import { h } from "../quan-tri/chung.js";
import { datDon, kiemMa, phiGiao, tongDon } from "../quan-tri/shop-kho.js";
import { caiDat, now, pick, shoes, watch } from "./chung.js";
import { chu } from "./ve.js";

const form = document.querySelector("[data-order]");
const note = document.querySelector("[data-note]");
const { doi, mau, co, ten, dt, dia_chi, tra, ma } = form.elements;
const $ = (name) => form.querySelector(`[data-${name}]`);
const fill = (select, list, value) => {
  const moi = list.map(([v, text, off]) => `${v}|${text}|${off}`).join();
  if (select.dataset.list !== moi) select.replaceChildren(...list.map(([v, text, off]) => h("option", { value: v, disabled: off }, text)));
  select.dataset.list = moi;
  select.value = value;
};
const fail = (name, text) => {
  chu(form.querySelector(`[data-error="${name}"]`), text);
  form.elements[name]?.setAttribute("aria-invalid", text ? "true" : "false");
  return !text;
};

/* ---------- Đôi, màu, cỡ ---------- */

let size = null; // cỡ tự chọn trong ô, thắng cỡ đo từ thước
doi.addEventListener("change", () => ((size = null), pick({ shoe: doi.value })));
mau.addEventListener("change", () => pick({ color: mau.value }));
co.addEventListener("change", () => ((size = co.value), checkSize(), sum()));

/** Cỡ khách muốn mà hết thì vẫn để nguyên và nói rõ, không tự đổi sang cỡ khác. */
const checkSize = () => {
  const { s, c } = now();
  if (conLai(s, c, co.value) > 0) return fail("co", "");
  return fail("co", !mauCon(s, c) ? conText(s, c) : `Cỡ ${co.value} màu này hết rồi. ${conText(s, c)}`);
};

/* ---------- Tiền ---------- */

let code = ""; // mã đã bấm dùng
/** Đơn thử theo lựa chọn đang có, tính tiền cùng một cách với trang quản trị. */
const draft = () => {
  const { s } = now();
  const kq = code ? kiemMa(store.all("ma_giam"), code, s.price) : null;
  return { loi: kq?.loi, hang: [{ gia: s.price, sl: 1 }], giam: kq?.ma ? kq : null, phi_giao: phiGiao(caiDat(), s.price) };
};
function sum() {
  const d = draft();
  fail("ma", d.loi ?? "");
  const row = (a, b) => h("div", {}, h("dt", {}, a), h("dd", {}, b));
  $("sum").replaceChildren(row("Giá đôi giày", money(d.hang[0].gia)), d.giam ? row(`Mã ${d.giam.ma}`, `giảm ${money(d.giam.so)}`) : "", row("Phí giao", d.phi_giao ? money(d.phi_giao) : "Miễn phí"), row("Tổng cộng", money(tongDon(d))));
}
const use = () => ((code = ma.value.trim().toUpperCase()), sum(), !draft().loi);
$("use-code").addEventListener("click", use);
ma.addEventListener("keydown", (e) => e.key === "Enter" && (e.preventDefault(), use()));
ma.addEventListener("input", () => !ma.value.trim() && use());
store.watch(sum); // mã giảm giá vừa được bật, tắt hoặc hết lượt

watch(({ s, c, size: fromFoot, measured }, change) => {
  if (change.cm) size = null;
  fill(doi, shoes().map((x) => [x.id, conHang(x) ? x.name : `${x.name} (hết hàng)`]), s.id);
  fill(mau, s.colors.map((x) => [x.id, mauCon(s, x) ? x.name : `${x.name} (hết hàng)`]), c.id);
  $("color-field").hidden = s.colors.length < 2;
  const foot = measured && s.sizes.every((n) => Number(n)) ? String(Math.min(+s.sizes.at(-1), Math.max(+s.sizes[0], fromFoot))) : null;
  const want = [size, foot].find((n) => s.sizes.includes(n)) ?? coGiua(s, c);
  fill(co, s.sizes.map((n) => [n, conLai(s, c, n) > 0 ? n : `${n}, hết`, conLai(s, c, n) < 1]), want);
  $("size-field").hidden = !s.sizes.length;
  checkSize();
  sum();
});

/* ---------- Gửi ---------- */

const phone = () => dt.value.replace(/[\s.-]/g, "").replace(/^\+84/, "0");
const wrong = {
  ten: () => (ten.value.trim() ? "" : "Bạn cho shop xin tên để gọi cho đúng."),
  dt: () => (/^0\d{9}$/.test(phone()) ? "" : "Số điện thoại có 10 số, bắt đầu bằng số 0."),
};
const check = { co: checkSize, ten: () => fail("ten", wrong.ten()), dt: () => fail("dt", wrong.dt()), ma: use };
for (const n of ["ten", "dt"]) form.elements[n].addEventListener("input", () => form.elements[n].getAttribute("aria-invalid") === "true" && check[n]());

form.addEventListener("submit", (e) => {
  e.preventDefault();
  chu($("error-all"), "");
  const bad = Object.keys(check).filter((n) => !check[n]());
  if (bad.length) return form.elements[bad[0]].focus();
  const { s, c } = now();
  let don;
  try {
    don = datDon(store, { ten: ten.value.trim(), sdt: phone(), dia_chi: dia_chi.value.trim(), tra: tra.value, hang: [{ sp: s.id, mau: c.id, co: co.value, sl: 1 }], ma: code });
  } catch (err) {
    if (!err.loi) throw err;
    return chu($("error-all"), err.loi);
  }
  done(don, s, c);
});

function done(don, s, c) {
  const cd = caiDat();
  const tong = money(tongDon(don));
  const p = (t) => h("p", {}, t);
  const put = (name, ...kids) => note.querySelector(`[data-note-${name}]`).replaceChildren(...kids);
  put("title", `Đã đặt. Mã đơn của bạn là ${don.id}`);
  put("text", ...[`Đơn ${don.id}: đôi ${s.name}, ${c.name.toLowerCase()}${don.hang[0].co && `, cỡ ${don.hang[0].co}`}`, `${tong}, ${tra.value === "ck" ? "chuyển khoản" : "trả khi nhận giày"}${don.giam ? `, đã trừ mã ${don.giam.ma}` : ""}`, `${don.ten}, ${dt.value.trim()}`, don.dia_chi].filter(Boolean).map(p));
  const bank = note.querySelector("[data-note-bank]");
  bank.hidden = tra.value !== "ck" || !cd.ck_so;
  bank.replaceChildren(...[["Ngân hàng", cd.ck_ngan_hang], ["Số tài khoản", cd.ck_so], ["Tên", cd.ck_ten], ["Số tiền", tong], ["Nội dung", don.id]].filter(([, v]) => v).map(([a, b]) => h("div", {}, h("dt", {}, a), h("dd", {}, b))));
  note.querySelector("[data-note-open]").href = `/quan-tri/#/don/${don.id}`;
  const zalo = note.querySelector("[data-note-zalo]");
  zalo.hidden = !/^https:\/\//i.test(cd.zalo ?? "");
  if (!zalo.hidden) zalo.href = cd.zalo;
  form.hidden = true;
  note.hidden = false;
  note.focus();
}
note.querySelector("[data-again]").addEventListener("click", () => {
  code = ma.value = "";
  sum();
  note.hidden = true;
  form.hidden = false;
  doi.focus();
});
