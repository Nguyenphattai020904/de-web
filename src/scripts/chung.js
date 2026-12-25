// Lựa chọn chung giữa khung lớn, thước đo chân và phần đặt giày. Hàng trên kệ lấy từ kho.
import { sizeFor } from "../giay.mjs";
import { bay, dauTrang, GOC } from "../hang.mjs";
import { cuaHang, khac, store } from "../kho.mjs";
import { same } from "../quan-tri/chung.js";

document.querySelector("main[hidden]")?.removeAttribute("hidden"); // trang dùng chung cho đôi thêm sau cần JavaScript mới có nội dung

const KEY = "de-ban-mau"; // chỉ nhớ chiều dài bàn chân, để qua trang khác khỏi đo lại
const stage = document.querySelector("[data-stage]");
/** Trang riêng của một đôi thì có mã đôi, trang chủ thì không. */
export const rieng = stage?.hasAttribute("data-only") ? stage.dataset.shoe || (new URLSearchParams(location.search).get("giay") ?? "?") : null;

let hang = cuaHang();
let ke = bay(hang);
export const shoes = () => ke;
export const tabs = () => dauTrang(ke);
export const chuWeb = () => hang.noi_dung;
export const caiDat = () => hang.cai_dat;
/** Trang riêng mà đôi đó không còn bày, hoặc cả kệ trống. */
export const vang = () => (rieng ? !ke.some((s) => s.id === rieng) : !ke.length);

let cm = 25;
let measured = false;
try {
  const kept = Number(localStorage.getItem(KEY));
  if (kept >= 21 && kept <= 30) (cm = kept), (measured = true);
} catch {}

const state = { shoe: rieng ?? tabs()[0]?.id, color: null, cm, measured };
export const now = () => {
  const s = ke.find((x) => x.id === state.shoe) ?? ke[0] ?? bay(GOC)[0];
  return { ...state, shoe: s.id, s, c: s.colors.find((c) => c.id === state.color) ?? s.colors[0], size: sizeFor(state.cm) };
};

const bao = (change) => dispatchEvent(new CustomEvent("chon", { detail: change }));
export function pick(change) {
  if (change.shoe && change.shoe !== state.shoe) state.color = null;
  Object.assign(state, change);
  if (change.cm) {
    state.measured = true;
    try {
      localStorage.setItem(KEY, state.cm);
    } catch {}
  }
  bao(change);
}

/** Chạy lại mỗi khi chọn khác đi, hoặc kho đổi (change.kho). Lần đầu chỉ báo kho đổi nếu khác HTML dựng sẵn. */
const dauTien = khac(hang) || !stage?.dataset.shoe ? { kho: true } : {};
export const watch = (run) => {
  addEventListener("chon", (e) => run(now(), e.detail));
  run(now(), dauTien);
};
store.watch(() => {
  const moi = cuaHang();
  if (same(moi, hang)) return;
  hang = moi;
  ke = bay(hang);
  if (!rieng && !ke.some((s) => s.id === state.shoe)) (state.shoe = tabs()[0]?.id), (state.color = null);
  bao({ kho: true });
});

export const calm = () => document.documentElement.dataset.motion === "off";
