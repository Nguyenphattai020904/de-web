// Năm đôi bán chạy của shop mẫu. Tên, giá và chất liệu là dữ liệu mẫu;
// kích thước (cm) đo từ bản quét 3D nên là thật.
//
// Màu tường của từng đôi lấy từ dưới đế của đúng đôi đó, đặt trong src/styles.css ([data-wall]).
// Đây là dữ liệu ban đầu và phần chỉ giày đã quét 3D mới có (see, far, glow, orbit, size).
// Tên, giá, số còn… thì cửa hàng đọc từ kho (kho.mjs), sửa được trong trang quản trị.
//
// hex: màu dưới đế, cũng là màu tường. left: số còn theo từng cỡ, từ cỡ nhỏ nhất.

export const VIEWS = [
  { id: "hong", name: "Hông", full: "Bên hông", orbit: [90, 82] },
  { id: "mui", name: "Mũi", full: "Mũi giày", orbit: [14, 72] },
  { id: "tren", name: "Trong", full: "Trong giày", orbit: [90, 22] },
  { id: "got", name: "Gót", full: "Gót giày", orbit: [160, 74] },
  { id: "de", name: "Lật đế", full: "Mặt đế", orbit: [90, 172] },
];

export const SHOES = [
  {
    id: "canh",
    name: "Cánh",
    type: "Giày da đục lỗ, nam",
    group: "giay-nam",
    price: 1290000,
    sizes: [38, 44],
    intro: "Đường đục lỗ ở mũi uốn như cánh chim. Dây và đế cùng một màu.",
    see: {
      hong: "Viền sáng kẹp giữa thân giày và đế, nhìn ngang mới thấy.",
      mui: "Lỗ đục tay chạy thành hình cánh chim, nên gọi là Cánh.",
      tren: "Lót trong màu xanh đậm, dây cùng màu với đế.",
      got: "Miếng da ôm gót may hai đường chỉ.",
      de: "Cao su rãnh ngang. Hai miếng khác màu ở mũi và gót là chỗ mòn trước tiên.",
    },
    facts: { "Thân giày": "Da bò", Đế: "Cao su, gót 3 cm", "Đi với": "Quần tây, quần jean sẫm" },
    colors: [
      { id: "cam", name: "Nâu, đế cam", hex: "#ee7b3a", left: [3, 6, 9, 11, 8, 4, 2] },
      { id: "hong", name: "Cát, đế hồng", hex: "#dc8d7f", left: [3, 0, 4, 5, 4, 3, 1] },
      { id: "reu", name: "Rêu, đế gạch", hex: "#8e3f38", left: [0, 3, 4, 6, 5, 3, 0] },
    ],
    size: { dai: 31.2, rong: 11.1, cao: 11.4 },
  },
  {
    id: "luoi",
    name: "Lười",
    type: "Giày lười, nam",
    group: "giay-nam",
    price: 890000,
    was: 990000,
    sizes: [38, 44],
    intro: "Xỏ vào là đi. Dây chạy một vòng quanh cổ giày, thắt nơ ở trước.",
    see: {
      hong: "Sợi dây luồn quanh cổ giày, kéo nhẹ là ôm chân.",
      mui: "Mũi may nổi bằng chỉ xanh.",
      tren: "Lót vải ca rô, đi chân trần cũng êm.",
      got: "Miếng da đắp sau gót cho khỏi sụp.",
      de: "Đế xanh liền một tấm, mặt nhám để khỏi trơn.",
    },
    facts: { "Thân giày": "Da lộn", Đế: "Cao su, gót 1 cm", "Đi với": "Quần short, kaki" },
    colors: [{ id: "xanh", name: "Xanh đậm, đế xanh trời", hex: "#6ea6ea", left: [4, 7, 10, 8, 6, 3, 0] }],
    size: { dai: 28.7, rong: 11.5, cao: 9.8 },
  },
  {
    id: "sen",
    name: "Sen",
    type: "Giày cao gót, nữ",
    group: "giay-nu",
    price: 790000,
    sizes: [35, 40],
    intro: "Màu hoa sen, gót vuông vừa phải. Có một miếng cam giấu dưới đế.",
    see: {
      hong: "Gót vuông chừng 5 cm, đứng lâu vẫn vững.",
      mui: "Mũi tròn, cổ khoét thấp cho chân trông dài hơn.",
      tren: "Lót màu kem, viền chỉ vàng.",
      got: "Gót bọc bóng cùng màu với thân giày.",
      de: "Miếng cam nằm dưới ức bàn chân, người đi sau mới thấy.",
    },
    facts: { "Thân giày": "Da lộn", Đế: "Gót vuông, chừng 5 cm", "Đi với": "Váy công sở, quần ống đứng" },
    colors: [{ id: "hong", name: "Hồng sen, đế cam", hex: "#d4611f", left: [5, 8, 9, 7, 4, 2] }],
    far: 92, // gót cao, nhìn từ mũi và gót cần lùi ra
    size: { dai: 25.6, rong: 8.6, cao: 12.3 },
  },
  {
    id: "linh",
    name: "Lính",
    type: "Giày cổ lửng, nam",
    group: "giay-nam",
    price: 1390000,
    sizes: [38, 44],
    intro: "Dáng giày lính xưa, thêm cổ xanh. Lật lên thấy đế cũng xanh.",
    see: {
      hong: "Da sáp nâu rêu, cổ viền xanh.",
      mui: "Mũi trơn, hai hàng lỗ, buộc nhanh.",
      tren: "Lưỡi gà rộng, mở ra là xỏ chân vào dễ.",
      got: "Có quai sau gót để kéo lên.",
      de: "Đế da gắn từng ô cao su xanh cho bám đường.",
    },
    facts: { "Thân giày": "Da bò sáp", Đế: "Da gắn cao su, gót 3 cm", "Đi với": "Quần jean, kaki" },
    colors: [{ id: "reu", name: "Nâu rêu, cổ xanh", hex: "#2f4577", left: [3, 5, 8, 10, 7, 4, 3] }],
    glow: 2.6, // đế gần như đen
    far: 88, // cổ cao, nhìn từ mũi và gót cần lùi ra
    size: { dai: 32.7, rong: 12.2, cao: 15.8 },
  },
  {
    id: "go",
    name: "Gỗ",
    type: "Giày cổ cao, nữ",
    group: "giay-nu",
    price: 1190000,
    sizes: [35, 40],
    intro: "Da màu mật, hai vòng dây quấn cổ. Gót xếp từng lớp như thớ gỗ.",
    see: {
      hong: "Dây da quấn hai vòng, cài bằng khóa đồng.",
      mui: "Mũi tròn, da trơn màu mật.",
      tren: "Cổ rộng vừa, kéo khóa bên trong là xỏ vào.",
      got: "Từng lớp xếp chồng nhìn rõ như thớ gỗ.",
      de: "Đế khâu viền, có mảng nhám hình bầu dục ở trước.",
    },
    facts: { "Thân giày": "Da bò", Đế: "Gót xếp lớp, chừng 7 cm", "Đi với": "Quần jean ôm, váy dài" },
    colors: [{ id: "mat", name: "Mật ong, gót gỗ", hex: "#4d4522", left: [1, 4, 6, 5, 3, 0] }],
    far: 96, // giày cao, lùi ra cho khỏi chạm mép
    orbit: { hong: [-90, 82] }, // khóa cài nằm ở bên kia
    size: { dai: 24.4, rong: 9, cao: 18.9 },
  },
];

/** Khoảng cách ống kính, phần trăm so với mức bộ xem tự chọn. */
export const FAR = 76;
export const NEAR = 40;
/** Đèn chiếu từ trên nên lật đế lên là tối: góc nhìn càng xuống dưới thì mở sáng thêm. */
export const light = (s, phi) => {
  const t = Math.min(1, Math.max(0, (phi - 85) / 45));
  return 1 + (s.glow ?? 1.1) * t * t * (3 - 2 * t);
};

export const file = (s, c) => `${s.id}-${c.id}`;
export const orbitOf = (s, view) => s.orbit?.[view] ?? VIEWS.find((v) => v.id === view).orbit;
export const money = (n) => `${n.toLocaleString("vi-VN")}đ`;

/** Cỡ giày theo chiều dài bàn chân (cm), làm tròn lên. Shop thật thay bằng bảng cỡ của mình. */
export const sizeFor = (cm) => Math.ceil(((cm + 1.5) * 1.5).toFixed(2));
