// Lựa chọn chung giữa sân khấu, thước đo chân và phần đặt giày.
import { color, shoe, sizeFor, SHOES } from "../giay.mjs";

const KEY = "de-ban-mau"; // chỉ nhớ chiều dài bàn chân, để qua trang khác khỏi đo lại
const first = document.querySelector("[data-stage]")?.dataset.shoe ?? SHOES[0].id;
let cm = 25;
let measured = false;
try {
  const kept = Number(localStorage.getItem(KEY));
  if (kept >= 21 && kept <= 30) (cm = kept), (measured = true);
} catch {}

const state = { shoe: first, color: shoe(first).colors[0].id, cm, measured };
export const now = () => ({ ...state, s: shoe(state.shoe), c: color(shoe(state.shoe), state.color), size: sizeFor(state.cm) });

export function pick(change) {
  if (change.shoe && change.shoe !== state.shoe) state.color = shoe(change.shoe).colors[0].id;
  Object.assign(state, change);
  if (change.cm) {
    state.measured = true;
    try {
      localStorage.setItem(KEY, state.cm);
    } catch {}
  }
  dispatchEvent(new CustomEvent("chon", { detail: change }));
}

export const watch = (run) => {
  addEventListener("chon", (e) => run(now(), e.detail));
  run(now(), {});
};
export const calm = () => document.documentElement.dataset.motion === "off";
