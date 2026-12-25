// Kho của shop mẫu, nằm trong trình duyệt người xem. Cửa hàng và trang quản trị cùng import file này.
// Đổi dạng dữ liệu hoặc đổi hình trong src/anh thì tăng version: dữ liệu cũ được thay bằng dữ liệu mẫu mới.
import { ANH, bay, GOC } from "./hang.mjs";
import { addDays, dayKey, same } from "./quan-tri/chung.js";
import { khoMay } from "./quan-tri/kho-may.js";
import { hooks, nameOf, newId } from "./quan-tri/shop-kho.js";
import { donMau } from "./quan-tri/shop-mau.js";

export const store = khoMay({
  key: "de-kho",
  version: 1,
  hooks,
  newId,
  nameOf,
  seed() {
    const nay = dayKey();
    const luc = `${addDays(nay, -150)}T02:00:00.000Z`;
    const o = (r) => ({ ...r, tao_luc: luc, sua_luc: luc });
    const san_pham = GOC.san_pham.map(o);
    const cai_dat = o({ id: 1, ...GOC.cai_dat });
    const ma_giam = [
      { id: "CHAO10", kieu: "phan_tram", gia_tri: 10, toi_thieu: 0, bat_dau: "", het_han: "", gioi_han: 200, da_dung: 0, bat: true },
      { id: "BOT50", kieu: "tien", gia_tri: 50000, toi_thieu: 800000, bat_dau: addDays(nay, -11), het_han: addDays(nay, 3), gioi_han: 60, da_dung: 41, bat: true },
      { id: "KHAITRUONG", kieu: "phan_tram", gia_tri: 15, toi_thieu: 0, bat_dau: addDays(nay, -150), het_han: "", gioi_han: 50, da_dung: 38, bat: false },
    ].map(o);
    const mau = donMau({ san_pham, ma_giam, cai_dat });
    ma_giam[0].da_dung = mau.don.filter((d) => d.giam?.ma === "CHAO10").length;
    return {
      san_pham,
      ma_giam,
      ...mau,
      nhom: GOC.nhom.map(o),
      noi_dung: [o({ id: 1, ...GOC.noi_dung })],
      cai_dat: [cai_dat],
      anh: ANH.map((a, i) => o({ id: i + 1, ...a })),
      // Hai tài khoản thử, in sẵn trên trang đăng nhập
      nhan_vien: [
        { id: 1, ten: "Tài", tai_khoan: "chu", vai_tro: "chu", bat: true, mat_khau: "chu-shop" },
        { id: 2, ten: "Lan", tai_khoan: "nhanvien", vai_tro: "nhan_vien", bat: true, mat_khau: "nhan-vien" },
      ].map(o),
    };
  },
});

/** Phần kho mà cửa hàng ngoài web dùng tới. */
export const cuaHang = () => ({ san_pham: store.all("san_pham"), nhom: store.all("nhom"), noi_dung: store.all("noi_dung")[0] ?? GOC.noi_dung, cai_dat: store.all("cai_dat")[0] ?? GOC.cai_dat });

/** Người xem đã đổi gì so với HTML dựng sẵn chưa. */
const gon = (moi, goc) => Object.keys(goc).map((k) => moi[k]);
export const khac = (h = cuaHang()) => !same([bay(h), gon(h.noi_dung, GOC.noi_dung), gon(h.cai_dat, GOC.cai_dat)], [bay(GOC), Object.values(GOC.noi_dung), Object.values(GOC.cai_dat)]);

// public/kho-doi.js đọc ô nhớ này trước khi trang vẽ, để không nháy chữ và giá cũ.
const nho = () => {
  try {
    if (khac()) localStorage.setItem("de-kho-khac", "1");
    else localStorage.removeItem("de-kho-khac");
  } catch {}
};
store.watch(nho);
nho();
