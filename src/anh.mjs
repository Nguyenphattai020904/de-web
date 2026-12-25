// Địa chỉ hình chụp sẵn: anh("canh-cam-hong") -> file đã đặt tên theo nội dung.
const all = import.meta.glob("./anh/*.webp", { eager: true, query: "?url", import: "default" });
export const anh = (name) => all[`./anh/${name}.webp`];
