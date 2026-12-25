// Kéo thước ra cỡ giày.
import { anh } from "../anh.mjs";
import { file, sizeFor } from "../giay.mjs";
import { pick, watch } from "./chung.js";

const box = document.querySelector("[data-ruler]");
const range = box.querySelector("[data-cm]");
const sole = box.querySelector("[data-sole]");
const text = (n) => `${String(n).replace(".", ",")} cm`;

range.addEventListener("input", () => pick({ cm: Math.max(21, range.valueAsNumber) }));

watch(({ s, c, cm, size }) => {
  range.value = cm;
  range.setAttribute("aria-valuetext", `${text(cm)}, cỡ ${size}`);
  sole.parentElement.style.width = `${((cm + 1.2) / 30) * 100}%`; // đế dài hơn chân chừng 1,2 cm
  const src = anh(`${file(s, c)}-lat`);
  if (sole.getAttribute("src") !== src) sole.src = src;
  document.querySelector("[data-cm-text]").textContent = text(cm);
  document.querySelector(".answer strong").textContent = size;
  const [lo, hi] = s.sizes;
  document.querySelector("[data-fit]").textContent = size < lo || size > hi ? `Đôi ${s.name} chỉ có cỡ ${lo} đến ${hi}.` : `Đôi ${s.name} có cỡ này.`;
});
