// Kéo thước ra cỡ giày.
import { anh } from "../anh.mjs";
import { file, sizeFor } from "../giay.mjs";
import { conLai, coText } from "../hang.mjs";
import { pick, watch } from "./chung.js";
import { chu } from "./ve.js";

const box = document.querySelector("[data-ruler]");
const range = box.querySelector("[data-cm]");
const sole = box.querySelector("[data-sole]");
const text = (n) => `${String(n).replace(".", ",")} cm`;

range.addEventListener("input", () => pick({ cm: Math.max(21, range.valueAsNumber) }));

watch(({ s, c, cm, size }) => {
  range.value = cm;
  range.setAttribute("aria-valuetext", `${text(cm)}, cỡ ${size}`);
  sole.parentElement.style.width = `${((cm + 1.2) / 30) * 100}%`; // đế dài hơn chân chừng 1,2 cm
  const src = c.ba && anh(`${file(s, c)}-lat`); // đôi chưa quét thì giữ chiếc đế đang có trên thước
  if (src && sole.getAttribute("src") !== src) sole.src = src;
  chu(document.querySelector("[data-cm-text]"), text(cm));
  chu(document.querySelector(".answer strong"), String(size));
  const co = String(size);
  chu(document.querySelector("[data-fit]"), !s.sizes.length ? "" : !s.sizes.includes(co) ? `Đôi ${s.name} chỉ có cỡ ${coText(s)}.` : conLai(s, c, co) > 0 ? `Đôi ${s.name} có cỡ này.` : `Đôi ${s.name}, ${c.name.toLowerCase()}, đang hết cỡ này.`);
});
