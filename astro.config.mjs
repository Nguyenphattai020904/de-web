import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://giay.nguyenphattai.id.vn",
  // CSS và JavaScript luôn ra file riêng để dùng được CSP chặt trong public/_headers
  build: { inlineStylesheets: "never" },
  vite: {
    build: {
      assetsInlineLimit: 0,
      cssTarget: ["chrome111", "safari16.4", "firefox115"],
      chunkSizeWarningLimit: 1200, // bộ xem 3D của Google nặng 1 MB, chỉ tải sau khi trang đã hiện
    },
  },
  devToolbar: { enabled: false },
});
