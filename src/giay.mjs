// Năm đôi bán chạy của shop mẫu. Tên, giá và chất liệu là dữ liệu mẫu;
// kích thước (cm) đo từ bản quét 3D nên là thật.
//
// Màu tường của từng đôi lấy từ dưới đế của đúng đôi đó, đặt trong src/styles.css ([data-wall]).
// Tên giày dùng chữ Anybody bản rộng: phông này vẽ hỏng dấu nặng ở bản rộng và chữ g bị sàn che,
// nên tên mới phải tránh dấu nặng và các nét thò xuống dưới dòng.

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
      { id: "cam", name: "Nâu, đế cam" },
      { id: "hong", name: "Cát, đế hồng" },
      { id: "reu", name: "Rêu, đế gạch" },
    ],
    size: { dai: 31.2, rong: 11.1, cao: 11.4 },
  },
  {
    id: "luoi",
    name: "Lười",
    type: "Giày lười, nam",
    price: 890000,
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
    colors: [{ id: "xanh", name: "Xanh đậm, đế xanh trời" }],
    size: { dai: 28.7, rong: 11.5, cao: 9.8 },
  },
  {
    id: "sen",
    name: "Sen",
    type: "Giày cao gót, nữ",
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
    colors: [{ id: "hong", name: "Hồng sen, đế cam" }],
    far: 92, // gót cao, nhìn từ mũi và gót cần lùi ra
    size: { dai: 25.6, rong: 8.6, cao: 12.3 },
  },
  {
    id: "linh",
    name: "Lính",
    type: "Giày cổ lửng, nam",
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
    colors: [{ id: "reu", name: "Nâu rêu, cổ xanh" }],
    glow: 2.6, // đế gần như đen
    far: 88, // cổ cao, nhìn từ mũi và gót cần lùi ra
    size: { dai: 32.7, rong: 12.2, cao: 15.8 },
  },
  {
    id: "go",
    name: "Gỗ",
    type: "Giày cổ cao, nữ",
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
    colors: [{ id: "mat", name: "Mật ong, gót gỗ" }],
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

export const shoe = (id) => SHOES.find((s) => s.id === id) ?? SHOES[0];
/** Cỡ chọn sẵn khi khách chưa đo chân. */
export const middle = (s) => Math.round((s.sizes[0] + s.sizes[1]) / 2);
export const color = (s, id) => s.colors.find((c) => c.id === id) ?? s.colors[0];
export const file = (s, c) => `${s.id}-${c.id}`;
export const orbitOf = (s, view) => s.orbit?.[view] ?? VIEWS.find((v) => v.id === view).orbit;
export const money = (n) => `${n.toLocaleString("vi-VN")}đ`;

/** Cỡ giày theo chiều dài bàn chân (cm), làm tròn lên. Shop thật thay bằng bảng cỡ của mình. */
export const sizeFor = (cm) => Math.ceil(((cm + 1.5) * 1.5).toFixed(2));
