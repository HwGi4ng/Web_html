// =========================================================
// Veltra Atelier – head.js: chạy trong <head>, TRƯỚC khi vẽ trang
//   1. Bảo vệ trang: chỉ cho chạy mã của chính website, không cho web khác nhúng vào khung
//   2. Áp giao diện và ngôn ngữ đã chọn, để trang không bị nháy
// =========================================================

(function () {
  var root = document.documentElement;

  // ----- Bảo vệ trang (bỏ qua khi mở trên máy mình, để Live Server vẫn tự tải lại trang được) -----
  var local = location.protocol === "file:" || /^(localhost$|127\.|192\.168\.|10\.|\[::1\])/.test(location.hostname);
  if (!local) {
    // Danh sách nguồn được phép. Thêm dịch vụ bên ngoài (chat, thống kê, bản đồ...) thì phải thêm địa chỉ của nó
    // vào đây, không thì trình duyệt sẽ chặn. Không có connect-src: trang không được gửi dữ liệu đi đâu cả.
    var policy = document.createElement("meta");
    policy.httpEquiv = "Content-Security-Policy";
    policy.content = [
      "default-src 'none'",
      "script-src 'self'",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "font-src https://fonts.gstatic.com",
      "img-src 'self' data: blob:",
      "base-uri 'none'",
      "form-action 'none'",
    ].join("; ");
    document.head.appendChild(policy);

    // Bị web khác nhúng vào khung (để lừa khách bấm nhầm hoặc nhập mật khẩu): chỉ hiện link mở trang thật
    if (window.top !== window.self) {
      root.style.display = "none";
      document.addEventListener("DOMContentLoaded", function () {
        var link = document.createElement("a");
        link.href = location.href;
        link.target = "_top";
        link.textContent = "Mở Veltra Atelier";
        document.body.replaceChildren(link);
        root.style.display = "";
      });
    }
  }

  // ----- Giao diện và ngôn ngữ -----
  // Mã giao diện -> kiểu màu (data-theme). Giữ khớp với THEMES trong script.js.
  var THEMES = { light: "light", dark: "dark", "xmas-light": "light", "xmas-dark": "dark" };
  var choice = null, oldMode = null, lang = null;
  try {
    choice = localStorage.getItem("veltra-theme-choice");
    oldMode = localStorage.getItem("veltra-theme"); // nút sáng/tối cũ
    lang = localStorage.getItem("veltra-lang");
  } catch (e) {}

  var mode = THEMES[choice];
  if (!mode) {
    mode = oldMode === "dark" || oldMode === "light" ? oldMode
      : window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }
  root.setAttribute("data-theme", mode);

  // Trang trí Giáng sinh (christmas.css): theo giao diện đã chọn; "Tự động" thì theo mùa.
  // Ở chế độ Tự động có thể xem thử: thêm ?noel=1 vào địa chỉ trang, ?noel=0 để tắt.
  var christmas;
  if (THEMES[choice]) {
    christmas = choice.indexOf("xmas-") === 0;
  } else {
    var now = new Date(), month = now.getMonth() + 1;
    christmas = month === 12 || (month === 1 && now.getDate() <= 6);
    var force = location.search.match(/[?&]noel=([01])/);
    if (force) christmas = force[1] === "1";
  }
  if (christmas) root.setAttribute("data-season", "christmas");
  try { if (localStorage.getItem("veltra-snow") === "off") root.setAttribute("data-snow", "off"); } catch (e) {}

  if (lang === "en" || lang === "zh") {
    root.lang = lang === "zh" ? "zh-Hans" : "en";
    root.classList.add("i18n-pending");
    setTimeout(function () { root.classList.remove("i18n-pending"); }, 3000);
  }
})();
