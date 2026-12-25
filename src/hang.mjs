// Hàng trên kệ, theo dạng dữ liệu của trang quản trị (D:\TAI\quan-tri\SHOP.md).
// GOC là dữ liệu ban đầu: HTML dựng sẵn vẽ từ đây, kho trong trình duyệt cũng bắt đầu từ đây.
import { anh } from "./anh.mjs";
import kichThuoc from "./anh/co.json";
import { file, SHOES, VIEWS } from "./giay.mjs";

const dai = ([a, b]) => Array.from({ length: b - a + 1 }, (_, i) => String(a + i));

export const GOC = {
  san_pham: SHOES.map((s, i) => ({
    id: s.id,
    ten: s.name,
    loai: s.type,
    nhom: s.group,
    gia: s.price,
    gia_cu: s.was ?? null,
    mo_ta: s.intro,
    anh: VIEWS.map((v) => anh(`${file(s, s.colors[0])}-${v.id}`)),
    mau: s.colors.map((c) => ({ id: c.id, ten: c.name, hex: c.hex, anh: [anh(`${file(s, c)}-hong`)] })),
    co: dai(s.sizes),
    ton: Object.fromEntries(s.colors.flatMap((c) => dai(s.sizes).map((n, k) => [`${c.id}/${n}`, c.left[k]]))),
    hien: true,
    noi_bat: true,
    thu_tu: i + 1,
    thong_so: Object.entries(s.facts).map(([ten, noi_dung]) => ({ ten, noi_dung })),
  })),
  nhom: [
    { id: "giay-nam", ten: "Giày nam", mo_ta: "Cỡ 38 đến 44", hien: true, thu_tu: 1 },
    { id: "giay-nu", ten: "Giày nữ", mo_ta: "Cỡ 35 đến 40", hien: true, thu_tu: 2 },
  ],
  noi_dung: {
    thong_bao_bat: true,
    thong_bao: "Đơn từ 1.000.000đ được giao miễn phí.",
    nut_lay: "Lấy đôi này",
    ke_ten: "Đang bán chạy",
    do_ten: "Đo chân, ra cỡ",
    do_loi: "Đứng lên tờ giấy, gót sát tường, đánh dấu đầu ngón dài nhất. Đo từ mép giấy tới dấu rồi kéo thước cho khớp.",
    dat_ten: "Giữ một đôi",
    dat_loi: "Để lại số điện thoại, shop gọi lại xác nhận. Mở hộp mang thử rồi mới trả tiền, chật hay rộng thì đổi trong 7 ngày.",
    dat_nut: "Đặt thử",
  },
  cai_dat: {
    dau_don: "D",
    ten_shop: "Đế",
    sdt: "0900000124",
    zalo: "",
    dia_chi: "Bến Tre (địa chỉ mẫu)",
    phi_giao: 30000,
    mien_phi_tu: 1000000,
    ck_ngan_hang: "Ngân hàng mẫu",
    ck_so: "0000 0000 0000",
    ck_ten: "Shop Đế",
    canh_bao_ton: 2,
  },
};

/* ---------- Từ kho ra kệ ---------- */

/** Màu nào của đôi nào đã quét 3D, tức là có file trong public/3d và đủ hình từng góc. */
export const co3d = (id, mau) => !!SHOES.find((s) => s.id === id)?.colors.some((c) => c.id === mau);

/** Một dòng san_pham thành một đôi để bày: phần bán hàng lấy từ kho, phần 3D lấy từ giay.mjs. */
function doi(sp, i) {
  const quet = SHOES.find((s) => s.id === sp.id);
  return {
    id: sp.id,
    name: sp.ten,
    type: sp.loai,
    price: sp.gia,
    was: sp.gia_cu > sp.gia ? sp.gia_cu : null,
    intro: sp.mo_ta ?? "",
    sizes: sp.co ?? [],
    facts: sp.thong_so ?? [],
    photos: sp.anh ?? [],
    left: sp.ton ?? {},
    front: sp.noi_bat,
    rank: i + 1,
    colors: sp.mau.map((m) => {
      const ba = co3d(sp.id, m.id);
      const same = ba && quet.colors.find((c) => c.id === m.id).hex === m.hex;
      return { id: m.id, name: m.ten, hex: m.hex, ba, wall: same ? file(sp, m) : null, photos: m.anh?.length ? m.anh : (sp.anh ?? []) };
    }),
    ...(quet && { see: quet.see, size: quet.size, far: quet.far, glow: quet.glow, orbit: quet.orbit }),
  };
}

/** Các đôi đang bày, theo thứ tự trên kệ. Ẩn cả nhóm thì đôi trong nhóm cũng ẩn. */
export function bay({ san_pham, nhom }) {
  const an = new Set(nhom.filter((n) => !n.hien).map((n) => n.id));
  return san_pham
    .filter((s) => s.hien && s.mau?.length && !an.has(s.nhom))
    .sort((a, b) => (a.thu_tu ?? 1e6) - (b.thu_tu ?? 1e6))
    .map(doi);
}
/** Các đôi có tên trên khung lớn ở trang chủ. */
export const dauTrang = (ke) => (ke.some((s) => s.front) ? ke.filter((s) => s.front) : ke.slice(0, 1));

export const conLai = (s, c, co) => s.left[co ? `${c.id}/${co}` : c.id] ?? 0;
export const coCon = (s, c) => s.sizes.filter((n) => conLai(s, c, n) > 0);
export const mauCon = (s, c) => (s.sizes.length ? coCon(s, c).length > 0 : conLai(s, c) > 0);
export const conHang = (s) => s.colors.some((c) => mauCon(s, c));
export const conText = (s, c) => (!conHang(s) ? "Đôi này đang hết hàng." : !mauCon(s, c) ? "Màu này đang hết hàng." : !s.sizes.length ? "Còn hàng." : coCon(s, c).length === s.sizes.length ? `Còn đủ cỡ ${coText(s)}.` : `Còn cỡ ${coCon(s, c).join(", ")}.`);
export const coText = (s) => {
  const lien = s.sizes.length > 2 && s.sizes.every((n, i) => !i || +n === +s.sizes[i - 1] + 1);
  return lien ? `${s.sizes[0]} đến ${s.sizes.at(-1)}` : s.sizes.join(", ");
};
/** Cỡ chọn sẵn khi khách chưa đo chân: cỡ giữa, hết thì lấy cỡ còn hàng gần nhất. */
export const coGiua = (s, c) => {
  const giua = s.sizes.length >> 1;
  const gan = (n) => Math.abs(s.sizes.indexOf(n) - giua);
  return [...coCon(s, c)].sort((a, b) => gan(a) - gan(b))[0] ?? s.sizes[giua] ?? "";
};

/** Các góc nhìn trên khung lớn: đôi đã quét thì năm góc, đôi chưa quét thì các ảnh của nó. */
export const gocNhin = (s, c) =>
  c.ba
    ? VIEWS.map((v) => ({ id: v.id, name: v.name, full: `góc ${v.full.toLowerCase()}`, src: anh(`${file(s, c)}-${v.id}`), text: s.see[v.id] }))
    : c.photos.map((src, i) => ({ id: `anh-${i}`, name: `Ảnh ${i + 1}`, full: `ảnh ${i + 1}`, src, text: "Đôi này chưa có mẫu 3D, bạn xem bằng ảnh." }));

/** Hình đứng trên kệ. Đôi đã quét thì dùng hình chụp cùng tỉ lệ, trừ khi shop đã đổi ảnh chính. */
export function hinhKe(s) {
  const c = s.colors[0];
  const ten = `${file(s, c)}-ke`;
  const src = s.photos[0] ?? c.photos[0];
  if (c.ba && src === anh(`${file(s, c)}-hong`)) return { src: anh(ten), rong: kichThuoc[ten][0], cao: kichThuoc[ten][1], that: true };
  return src ? { src, that: false } : null;
}
export const keThat = (ke) => ke.every((s) => hinhKe(s)?.that);
export const cauTiLe = (ke) => (keThat(ke) ? "Hình giữ đúng tỉ lệ thật: đôi nào to hơn ngoài đời thì trên kệ cũng to hơn." : "Đôi nào có 3D thì hình giữ đúng tỉ lệ thật. Đôi chưa có 3D thì hiện ảnh chụp.");

/** Trang riêng: năm đôi đầu có trang dựng sẵn, đôi thêm sau dùng chung một trang. */
export const duongDoi = (id) => (SHOES.some((s) => s.id === id) ? `/doi/${id}/` : `/doi/?giay=${encodeURIComponent(id)}`);

/** Mọi hình giày đang có, cho mục Kho ảnh. */
export const ANH = SHOES.flatMap((s) =>
  s.colors.flatMap((c) =>
    [...VIEWS.map((v) => [v.id, v.full, [1500, 1000]]), ...[["ke", "Trên kệ"], ["lat", "Đế nằm ngang"]].map(([k, t]) => [k, t, kichThuoc[`${file(s, c)}-${k}`]])].map(([k, t, [rong, cao]]) => ({
      ten: `${s.name}, ${t.toLowerCase()}${s.colors.length > 1 ? `, ${c.name.split(",")[0].toLowerCase()}` : ""}`,
      mo_ta: `Đôi ${s.name} màu ${c.name.toLowerCase()}, ${t.toLowerCase()}`,
      duong_dan: anh(`${file(s, c)}-${k}`),
      rong,
      cao,
      nang: 0,
    })),
  ),
);
