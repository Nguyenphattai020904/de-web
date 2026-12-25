// Mấy chỗ vẽ dùng chung: chữ, giá, màu tường.
import { money } from "../giay.mjs";
import { h } from "../quan-tri/chung.js";

export const chu = (el, text) => el && el.textContent !== text && (el.textContent = text);

/** Giá bán, kèm giá cũ gạch ngang nếu shop có ghi. */
export const gia = (s) => [money(s.price), s.was && h("s", {}, h("span", { class: "hide" }, "Giá cũ "), money(s.was))].filter(Boolean);

const sang = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
/** Màu tường lấy từ ô màu. Năm đôi đầu có sẵn trong styles.css, màu shop mới chọn thì tính chữ cho đủ rõ. */
export function tuong(el, c) {
  const own = !c.wall;
  if (own) delete el.dataset.wall;
  else el.dataset.wall = c.wall;
  const hex = /^#[0-9a-f]{6}$/i.test(c.hex) ? c.hex : "#888888";
  const l = own ? sang(hex) : 0;
  const ink = 1.05 / (l + 0.05) >= 4.5 ? "#fff" : (l + 0.05) / 0.0572 >= 4.5 ? "#17140f" : "#000";
  const set = { "--wall": hex, "--ink": ink, "--chu-to": l > 0.6 ? `color-mix(in srgb, ${ink} 16%, ${hex})` : null }; // tường gần trắng thì chữ to phải sẫm hơn
  for (const [k, v] of Object.entries(set)) own && v ? el.style.setProperty(k, v) : el.style.removeProperty(k);
}
