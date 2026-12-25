// Trang quản trị của Đế: dùng nguyên bản khai báo cho cửa hàng, thêm phần chỉ shop giày 3D mới có.
import { anh } from "../anh.mjs";
import { co3d, duongDoi } from "../hang.mjs";
import { store } from "../kho.mjs";
import { h, status } from "../quan-tri/chung.js";
import { start } from "../quan-tri/khung.js";
import { shop } from "../quan-tri/shop.js";

const BA = { tone: "tot", full: 1, name: "3D" };
const ANH = { tone: "mo", full: 0, name: "Ảnh" };
const soBa = (s) => s.mau.filter((m) => co3d(s.id, m.id)).length;

const cfg = shop({
  brand: { name: "Đế", site: "/", siteName: "Xem cửa hàng", mark: () => h("b", { class: "de-mark" }, "Đế") },
  store,
  reset: store.reset,
  // Bọc thêm một vùng có tên vì bộ dùng chung đặt dòng này ngoài mọi mốc trang, axe báo lỗi "region"
  notice: h("span", { role: "region", "aria-label": "Về bản mẫu này" }, "Bản mẫu: dữ liệu chỉ nằm trong trình duyệt này, bạn sửa thoải mái."),
  door: {
    text: "Bán giày, nhận đơn, xem kho của shop mẫu Đế.",
    art: () => h("div", { class: "de-sole" }, h("div", { class: "de-ruler" }, [0, 5, 10, 15, 20, 25, 30].map((n) => h("span", { vars: { "--at": n } }, n === 30 ? "30 cm" : n))), h("img", { src: anh("canh-cam-de"), width: 1500, height: 1000, alt: "" })),
    accounts: [
      { name: "Chủ shop", note: "Làm được mọi thứ", tai_khoan: "chu", mat_khau: "chu-shop" },
      { name: "Nhân viên", note: "Không thấy doanh thu", tai_khoan: "nhanvien", mat_khau: "nhan-vien" },
    ],
  },
  site: {
    coCo: true,
    duong: "/doi/?giay=",
    xem: (s) => duongDoi(s.id),
    loaiMau: "Giày lười, nam",
    nhomTen: "Nhóm giày",
    noiDung: [
      { title: "Khung lớn đầu trang", note: "Tên, giá và lời tả ở đây lấy từ từng đôi trong mục Sản phẩm.", fields: [{ id: "nut_lay", name: "Chữ trên nút", required: true, max: 24, half: true }] },
      { title: "Kệ giày", fields: [{ id: "ke_ten", name: "Tên mục", required: true, max: 40 }] },
      { title: "Đo chân", fields: [{ id: "do_ten", name: "Tên mục", required: true, max: 40 }, { id: "do_loi", name: "Lời chỉ cách đo", type: "long", rows: 3, max: 240 }] },
      { title: "Đặt giày", fields: [{ id: "dat_ten", name: "Tên mục", required: true, max: 40, half: true }, { id: "dat_nut", name: "Chữ trên nút", required: true, max: 24, half: true }, { id: "dat_loi", name: "Lời hẹn với khách", type: "long", rows: 3, max: 240 }] },
    ],
  },
  alertsMore: () =>
    store
      .all("san_pham")
      .filter((s) => s.hien && !s.anh?.length && !s.mau.some((m) => m.anh?.length))
      .map((s) => ({ text: `Đôi ${s.ten} chưa có ảnh`, sub: "Khách thấy khung trống trên kệ", icon: "image", tone: "cho", path: `san_pham/${s.id}` })),
});

/* ---------- Phần riêng của shop giày 3D ---------- */

const sp = cfg.res.san_pham;
const o = (id) => [...sp.sections, ...sp.side].flatMap((s) => s.fields ?? []).find((f) => f.id === id);
o("noi_bat").help = "Có tên ở khung lớn đầu trang chủ. Tắt thì chỉ đứng trên kệ.";
o("mau").help = "Ô màu là màu đế, cũng là màu tường sau đôi giày ngoài web.";
o("anh").help = "Ảnh đầu tiên là ảnh trên kệ. Đôi có 3D thì khung lớn dùng mẫu 3D, đổi ảnh ở đây chỉ đổi hình trên kệ.";
sp.columns.splice(-1, 0, { id: "ba", name: "Khách xem", hide: "vua", sort: soBa, cell: (s) => status(!soBa(s) ? ANH : soBa(s) === s.mau.length ? BA : { ...BA, full: 0.5, name: "3D và ảnh" }) });
sp.filters.push({ id: "ba", name: "3D và ảnh", options: [{ id: "co", name: "Có 3D" }, { id: "chua", name: "Chỉ có ảnh" }], test: (s, v) => (v === "co") === soBa(s) > 0 });
sp.side.splice(1, 0, {
  title: "Mẫu 3D",
  render(ctx) {
    const box = h("div", { class: "de-3d" });
    ctx.on(() => {
      const list = ctx.d.mau.map((m) => ({ ten: m.ten || "Màu chưa đặt tên", ba: co3d(ctx.d.id, m.id) }));
      const thieu = !list.length || list.some((m) => !m.ba);
      box.replaceChildren(
        ...[
          list.length > 0 && h("ul", { class: "de-3d" }, list.map((m) => h("li", {}, h("span", {}, m.ten), status(m.ba ? { ...BA, name: "Có 3D" } : { ...ANH, name: "Hiện ảnh" })))),
          thieu && h("p", { class: "qt-help" }, `${list.some((m) => m.ba) ? "Màu mới" : "Đôi mới"} chưa có 3D nên ngoài web hiện ảnh thường, khách vẫn xem và đặt được. Muốn có 3D thì phải quét đôi giày thật rồi thêm file vào website.`),
        ].filter(Boolean),
      );
    });
    return box;
  },
});
cfg.res.nhom.about = "Ẩn một nhóm thì các đôi trong nhóm đó cũng không còn trên kệ.";

start(document.getElementById("quan-tri"), cfg);
