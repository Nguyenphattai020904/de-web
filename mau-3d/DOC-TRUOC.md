# Mẫu 3D

Nguồn: **Google Scanned Objects**, © 2020 Google LLC, giấy phép CC BY 4.0 (được dùng, được sửa, phải ghi nguồn và nói rõ đã sửa). Tên từng bản quét nằm trong `mau.mjs`, tải ở:

`https://fuel.gazebosim.org/1.0/GoogleResearch/models/<tên>.zip`, giải nén vào `goc/<tên>/`.

Đã sửa: tẩy tên hãng in trên lót, đế và nhãn; đặt giày ngay ngắn trên sàn; giảm lưới; thu ảnh da còn 2048 px.

1. `npm install`
2. `npm run dung -- canh-cam` làm lại một mẫu (bỏ tên thì làm hết), ra `ra/<mã>.glb`, chép sang `public/3d/`.
3. `npm run chup` chụp lại hình từng góc vào `src/anh/`. Cần Chrome trên máy.

Thêm nhãn cần tẩy: trong `mau.mjs`, `v` là góc nhìn, `r` là khung chữ nhật trên hình 720 x 420, `bright` là chỉ tẩy điểm sáng hơn số đó (dùng khi nền có hoa văn).

File .glb chỉ dùng phần lõi của chuẩn glTF (ảnh JPEG, không nén lưới) để trình xem 3D có sẵn của điện thoại cũng mở được.
