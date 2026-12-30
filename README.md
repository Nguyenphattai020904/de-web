# Đế, shop giày xem bằng 3D

**Xem demo: https://giay.nguyenphattai.id.vn**

[![Đế, shop giày xem bằng 3D](public/chia-se/de.jpg)](https://giay.nguyenphattai.id.vn)

Xoay từng đôi giày bằng 3D, đo chân ra cỡ, đặt thử, có trang quản trị đăng nhập được.

- **Công nghệ:** Astro, CSS thuần, JavaScript, model-viewer (3D), Cloudflare Workers
- **Người làm:** Nguyễn Phát Tài, https://nguyenphattai.id.vn
- **Bản mẫu:** thương hiệu, giá và thông tin cửa hàng là giả định, không bán hàng thật
- **Bản quyền:** mã để xem và tham khảo. Muốn dùng lại thì hỏi tôi trước. Phông, ảnh, mẫu 3D của người khác theo giấy phép riêng của họ

Lệnh nào có đường dẫn `D:/TAI/...` thì dùng công cụ trên máy của tôi, không nằm trong kho này. Chạy và build web thì không cần tới.

---

Shop giày mẫu của Nguyễn Phát Tài: xem giày bằng 3D, đo chân ra cỡ, đặt thử, có trang quản trị. Thương hiệu, giá và số điện thoại đều là giả định.

```
npm install
npm run dev        # http://localhost:4321
npm run build      # ra dist/
```

Chạy qua `D:\TAI\.claude\launch.json` thì mở ở cổng 4324.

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

`src/quan-tri/` là bản chép từ `D:\TAI\quan-tri`, đừng sửa ở đây. Sửa bên đó rồi chép sang. Màu và chữ riêng của Đế nằm ở `src/quan-tri-de.css`.

## Đôi có 3D và đôi chỉ có ảnh

- Năm đôi gốc có 3D và có trang riêng `/doi/<id>/`.
- Đôi thêm trong trang quản trị dùng trang chung `/doi/?giay=<id>` và hiện bằng ảnh.
- Làm thêm mẫu 3D: xem `mau-3d/DOC-TRUOC.md`, rồi khai báo trong `src/giay.mjs`.

## Kiểm

```
npm run build
node D:\TAI\quan-tri\kiem-shop.mjs http://localhost:<cổng>/quan-tri/ <thư mục để hình>
```

Phục vụ `dist/` kèm header trong `public/_headers` (`npx wrangler dev` làm được), vì trang chặn mọi script và style nội tuyến.

## Nguồn

Mẫu 3D: Google Scanned Objects, © 2020 Google LLC, giấy phép CC BY 4.0, đã tẩy tên hãng và thu nhỏ. Chân trang phải giữ dòng ghi nguồn này.
