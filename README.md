# Đế, shop giày xem bằng 3D

**Xem demo: https://giay.nguyenphattai.id.vn**

[![Đế, shop giày xem bằng 3D](public/chia-se/de.jpg)](https://giay.nguyenphattai.id.vn)

Xoay từng đôi giày bằng 3D, đo chân ra cỡ, đặt thử, có trang quản trị đăng nhập được.

- **Công nghệ:** Astro, CSS thuần, JavaScript, model-viewer (3D), Cloudflare Workers
- **Người làm:** Nguyễn Phát Tài, https://nguyenphattai.id.vn
- **Bản mẫu:** thương hiệu, giá và thông tin cửa hàng là giả định, không bán hàng thật
- **Bản quyền:** mã để xem và tham khảo. Muốn dùng lại thì hỏi tôi trước. Phông, ảnh, mẫu 3D của người khác theo giấy phép riêng của họ

**Dùng agent (Claude Code, Codex…) để sửa web này:** mở thư mục này rồi giao việc. Claude Code tự đọc `CLAUDE.md`; agent khác thì bảo nó "đọc README.md và AGENTS.md rồi làm".

---

Shop giày mẫu của Nguyễn Phát Tài: xem giày bằng 3D, đo chân ra cỡ, đặt thử, có trang quản trị. Thương hiệu, giá và số điện thoại đều là giả định.

```
npm install
npm run dev        # http://localhost:4321
npm run build      # ra dist/
```

## Thiết kế theo ý nào

- **Khách của trang:** người mua giày qua mạng, sợ hai chuyện: không thấy hết đôi giày và chọn sai cỡ.
- **Điểm nhấn:** xoay đôi giày bằng 3D, lật coi đế, rồi đo chân ra cỡ.
- **Nhìn:** mỗi đôi một màu nền lấy từ chính đôi giày (đôi đầu tiên là cam), tên giày to tràn màn hình nằm sau lưng. Nút, kệ và chữ đều có một miếng đế lót bên dưới. Chữ Anybody và Be Vietnam Pro.
- **Giữ nguyên khi sửa:** hình tĩnh hiện trước, mẫu 3D tải sau. Dòng ghi nguồn mẫu 3D ở chân trang.

## Dữ liệu nằm ở đâu

Không có máy chủ. Mọi thứ nằm trong trình duyệt của người xem (`localStorage`, khóa `de-kho`), cửa hàng và trang quản trị đọc chung một kho.

| File | Việc |
| --- | --- |
| `src/giay.mjs` | Năm đôi giày gốc: tên, giá, màu, cỡ, số còn, góc nhìn 3D |
| `src/hang.mjs` | Đổi giày gốc sang dạng của kho, tính còn hàng, kệ, đường dẫn |
| `src/kho.mjs` | Kho: dữ liệu mẫu, mã giảm giá, đơn mẫu, tài khoản thử |
| `src/scripts/web.js` | Vẽ lại cửa hàng khi kho khác dữ liệu gốc |
| `src/scripts/dat.js` | Ô đặt giày: mã giảm giá, phí giao, tạo đơn |
| `src/scripts/quan-tri.js` | Cấu hình trang quản trị của Đế |
| `public/kho-doi.js` | Che trang tới khi vẽ xong, để người đã sửa giá không thấy giá cũ nháy lên |

HTML dựng sẵn luôn đúng với dữ liệu gốc. JavaScript chỉ vẽ lại phần đã khác.

Đổi dạng dữ liệu, đổi giày gốc hoặc đổi hình trong `src/anh` thì tăng `version` trong `src/kho.mjs`. Khi đó mọi thứ người xem đã sửa sẽ về lại dữ liệu mẫu.

## Trang quản trị

Ở `/quan-tri/`. Hai tài khoản thử, chủ và nhân viên, in sẵn trên trang đăng nhập. Muốn làm lại từ đầu thì bấm nút tròn ở góc trên phải, chọn "Trả lại dữ liệu mẫu".

`src/quan-tri/` là bản chép của bộ quản trị dùng chung cho mấy web của Tài. Sửa ở đây thì ghi lại đã sửa gì để Tài chép về bộ chung, không thì lần chép sau ghi đè mất. Màu và chữ riêng của Đế nằm ở `src/quan-tri-de.css`.

## Đôi có 3D và đôi chỉ có ảnh

- Năm đôi gốc có 3D và có trang riêng `/doi/<id>/`.
- Đôi thêm trong trang quản trị dùng trang chung `/doi/?giay=<id>` và hiện bằng ảnh.
- Làm thêm mẫu 3D: xem `mau-3d/DOC-TRUOC.md`, rồi khai báo trong `src/giay.mjs`.

## Kiểm

```
npm run build
node kiem/quan-tri.mjs      # hình cất ở kiem/hinh/
```

`kiem/chung.mjs` ở web này báo ba dòng HỎNG đã biết: lần tải đầu 1,5 MB vì có mẫu 3D, ảnh chia sẻ nằm ở `public/chia-se/` chứ không phải `chia-se.jpg`, và viền phím Tab của khung 3D. Vì vậy nó không nằm trong `npm run kiem`.

Phục vụ `dist/` kèm header trong `public/_headers` (`npx wrangler dev` làm được), vì trang chặn mọi script và style nội tuyến.

## Nguồn

Mẫu 3D: Google Scanned Objects, © 2020 Google LLC, giấy phép CC BY 4.0, đã tẩy tên hãng và thu nhỏ. Chân trang phải giữ dòng ghi nguồn này.
