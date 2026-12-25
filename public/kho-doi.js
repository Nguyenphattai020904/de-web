// Người xem đã sửa gì trong trang quản trị thì che trang tới khi kho vẽ lại xong, để không nháy giá và tên cũ.
// Tải trước khi vẽ trang. Lỡ kho không mở được thì 3 giây sau vẫn hiện trang dựng sẵn.
(() => {
  const root = document.documentElement;
  let doi = location.pathname === "/doi/"; // trang dùng chung, chưa biết là đôi nào
  try {
    doi ||= localStorage.getItem("de-kho-khac") === "1";
  } catch {}
  if (!doi) return;
  root.dataset.cho = "";
  setTimeout(() => delete root.dataset.cho, 3000);
})();
