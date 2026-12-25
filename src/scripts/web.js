// Phần còn lại của trang đọc từ kho: dải báo tin, chữ shop tự đặt, kệ giày, chân trang. Chạy sau cùng rồi mới mở màn che.
import { money } from "../giay.mjs";
import { bay, cauTiLe, conHang, duongDoi, GOC, hinhKe } from "../hang.mjs";
import { h, phoneText, same } from "../quan-tri/chung.js";
import { caiDat, chuWeb, rieng, shoes, vang, watch } from "./chung.js";
import { chu, gia, tuong } from "./ve.js";

const shelf = document.querySelector("[data-shelf]");
const others = (ke) => ke.filter((s) => s.id !== rieng);
const look = (ke) => ke.map((s) => [s.id, s.name, s.type, s.price, s.was, hinhKe(s), s.colors[0].hex, conHang(s)]);
let shown = look(others(bay(GOC)));

function item(s) {
  const c = s.colors[0];
  const hinh = hinhKe(s);
  const li = h(
    "li",
    {},
    h(
      "a",
      { href: duongDoi(s.id) },
      h("span", { class: "stand", "data-size": s.id, "data-photo": !hinh?.that }, hinh ? h("img", { src: hinh.src, width: hinh.rong, height: hinh.cao, alt: "", loading: "lazy" }) : h("span", { class: "small" }, "Chưa có ảnh")),
      h("b", {}, s.name),
      h("span", {}, s.type),
      h("span", {}, conHang(s) ? gia(s) : [money(s.price), h("span", { class: "out" }, "Hết hàng")]),
    ),
  );
  tuong(li, c);
  return li;
}

watch((_, change) => {
  if (!change.kho) return;
  const nd = chuWeb();
  const cd = caiDat();
  const tin = document.querySelector("[data-tin]");
  chu(tin, nd.thong_bao ?? "");
  tin.hidden = !nd.thong_bao_bat || !nd.thong_bao;
  for (const el of document.querySelectorAll("[data-chu]")) {
    const id = el.dataset.chu;
    chu(el, nd[id] || (id.endsWith("_loi") ? "" : GOC.noi_dung[id])); // lời dẫn được bỏ trống, tên mục và nút thì không
    if (id.endsWith("_loi")) el.hidden = !nd[id];
  }
  const call = document.querySelector("[data-call]");
  chu(call, phoneText(cd.sdt));
  call.href = `tel:${cd.sdt}`;
  chu(document.querySelector("[data-shop]"), cd.ten_shop || GOC.cai_dat.ten_shop);
  chu(document.querySelector("[data-place]"), cd.dia_chi ? `, ${cd.dia_chi}` : "");
  if (!shelf) return;
  const main = document.querySelector("main");
  main.toggleAttribute("data-gone", vang());
  document.querySelector("[data-lost]").hidden = !vang();
  const list = others(shoes());
  if (same(look(list), shown)) return;
  shown = look(list);
  shelf.querySelector("ul").replaceChildren(...list.map(item));
  shelf.hidden = !list.length;
  chu(shelf.querySelector("[data-scale]"), cauTiLe(list));
});

delete document.documentElement.dataset.cho;
