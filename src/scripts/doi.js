// Trang riêng của một đôi: phần nhìn kỹ đổi theo màu, theo kho, và theo đôi nếu là trang dùng chung.
import { anh } from "../anh.mjs";
import { file, VIEWS } from "../giay.mjs";
import { bay, coText, GOC } from "../hang.mjs";
import { h, same } from "../quan-tri/chung.js";
import { vang, watch } from "./chung.js";
import { tuong } from "./ve.js";

const box = document.querySelector("[data-close]");
const cm = (n) => String(n).replace(".", ",");
const keyOf = (s, c) => [s.id, s.facts, s.sizes, s.photos, c.ba || c.id];
const first = bay(GOC).find((s) => s.id === box.dataset.close);
let last = first && keyOf(first, first.colors[0]);

watch(({ s, c }, change) => {
  if ((!change.color && !change.kho) || vang()) return;
  document.title = `Đôi ${s.name}, ${s.type.toLowerCase()}, Đế`;
  tuong(box, c);
  if (same(keyOf(s, c), last)) {
    for (const img of box.querySelectorAll("[data-close-img]")) img.src = anh(`${file(s, c)}-${img.dataset.closeImg}`);
    return;
  }
  last = keyOf(s, c);
  const photos = c.ba ? [] : [...new Set([...c.photos, ...s.photos])].slice(1);
  const figures = c.ba
    ? ["mui", "tren", "got", "de"].map((v) => h("figure", { class: v }, h("img", { src: anh(`${file(s, c)}-${v}`), width: 1500, height: 1000, alt: "", loading: "lazy", "data-close-img": v }), h("figcaption", {}, h("b", {}, `${VIEWS.find((x) => x.id === v).full}.`), ` ${s.see[v]}`)))
    : photos.map((src, i) => h("figure", { class: "photo" }, h("img", { src, alt: `Đôi ${s.name}, ảnh ${i + 2}`, loading: "lazy" })));
  const facts = [...s.facts.map((f) => [f.ten, f.noi_dung]), c.ba && ["Kích thước chiếc trong hình", `dài ${cm(s.size.dai)}, rộng ${cm(s.size.rong)}, cao ${cm(s.size.cao)} cm`], s.sizes.length && ["Có cỡ", coText(s)]].filter(Boolean);
  box.replaceChildren(h("h2", { id: "ky" }, figures.length ? "Nhìn kỹ" : "Thông tin"), ...figures, h("dl", {}, facts.map(([a, b]) => h("div", {}, h("dt", {}, a), h("dd", {}, b)))));
  box.hidden = !figures.length && !facts.length;
});
