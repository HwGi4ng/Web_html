// =========================================================
// Veltra Atelier – script.js
// Các "component": Sparkle, Outfit, Voucher, Advent, Easter egg, Router, Shop (ProductCard,
// SearchBar, FilterPanel), Cart, Profile, Account, Chat (Messenger), Language.
// Mọi chữ hiển thị nằm trong i18n.js (3 ngôn ngữ), ở đây lấy ra bằng t("khoá").
// Sản phẩm nằm trong products.js, voucher trong vouchers.js; trang người bán (#nguoi-ban) nằm trong admin.js, chỉ tải khi cần.
// =========================================================


// ===== FANPAGE FACEBOOK CỦA SHOP =====
// Nút chat mở thẳng khung nhắn tin Messenger với fanpage này (link m.me/...).
// Dán nguyên link fanpage, nhận cả 2 kiểu:
//   https://www.facebook.com/ten-trang
//   https://www.facebook.com/profile.php?id=123456789
// Để trống "" thì nút chat nổi và khung chat ở trang Hỗ trợ tự ẩn.
const SHOP_FANPAGE = "https://www.facebook.com/profile.php?id=61597376874207";


// ===== VOUCHER =====
// Voucher đang có trên trang. Danh sách gốc là SHOP_VOUCHERS trong vouchers.js;
// khi người bán đang sửa, admin.js thay danh sách này bằng bản có các thay đổi trên máy này.
const VOUCHERS = [...SHOP_VOUCHERS];


// ===== LỊCH ADVENT (Trang chủ, 1–25/12, khi đang trang trí Giáng sinh) =====
// Mỗi ngày từ 1 đến 24/12 mở được thêm 1 ô (ô của những ngày đã qua vẫn mở được, tới hết 25/12).
//   voucher: mã bí mật (phải có trong vouchers.js)
//   tip:     mẹo phối đồ, chữ là "advent.tip<số>" trong i18n.js
//   pick:    gợi ý 1 sản phẩm (mã sản phẩm trong PRODUCTS)
// Năm sau: đổi ADVENT_YEAR và ngày bắt đầu / hết hạn của các mã bí mật.
const ADVENT_YEAR = 2026;
const ADVENT = {
  1:  { voucher: "XMAS1" },          2:  { tip: 1 },                  3:  { pick: "khan-len-navy" },
  4:  { tip: 2 },                    5:  { voucher: "TUYETROI" },     6:  { pick: "ao-len-tre-vai-kem" },
  7:  { tip: 3 },                    8:  { voucher: "THONGXANH" },    9:  { tip: 4 },
  10: { pick: "tui-no-trang" },       11: { tip: 5 },                  12: { voucher: "SALE1212" },
  13: { tip: 6 },                    14: { pick: "bot-co-ngan-kem" },    15: { voucher: "CHUONGBAC" },
  16: { tip: 7 },                    17: { pick: "tat-vien-ren" },    18: { voucher: "PHUKIEN18" },
  19: { tip: 8 },                    20: { pick: "dong-ho-day-manh" },  21: { voucher: "TUANLOC" },
  22: { tip: 9 },                    23: { pick: "mary-jane-de-banh-mi" },     24: { voucher: "DEMTHANH" },
};


// ===== Tiện ích dùng chung =====

function pickRandom(list) {
  return list[Math.floor(Math.random() * list.length)];
}

// Tiền luôn là VND: tiếng Việt "359.000đ", tiếng Anh / Trung "359,000₫"
function formatPrice(number) {
  if (lang === "vi") return number.toLocaleString("vi-VN") + "đ";
  return number.toLocaleString(LANGUAGES[lang].locale) + "₫";
}

// Bỏ dấu tiếng Việt để tìm "tui xach" vẫn ra "Túi xách"
function normalize(text) {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .trim();
}

// Đọc/ghi localStorage an toàn (tab ẩn danh có thể chặn)
function loadJSON(key, fallback) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return value ?? fallback;
  } catch {
    return fallback;
  }
}

function saveJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}


// ===== Theme: menu "Giao diện" (chọn và nhớ giao diện) =====
// Giao diện được áp sẵn bởi head.js (tránh nháy khi tải trang).
// Thêm giao diện mới: thêm 1 dòng vào THEMES, cùng mã đó trong head.js,
// tên "theme.<mã>" trong i18n.js, màu ô xem trước (.theme-swatch) và màu giao diện trong CSS.
//   mode: kiểu màu (data-theme trong CSS); null = theo máy
//   christmas: trang trí Giáng sinh (christmas.css); null = theo mùa (1/12 – 6/1)
const THEMES = {
  auto:         { mode: null,    christmas: null },
  light:        { mode: "light", christmas: false },
  dark:         { mode: "dark",  christmas: false },
  "xmas-light": { mode: "light", christmas: true },  // Giáng sinh – Rừng thông
  "xmas-dark":  { mode: "dark",  christmas: true },  // Giáng sinh – Đêm tuyết
};

const THEME_KEY = "veltra-theme-choice";
const OLD_THEME_KEY = "veltra-theme"; // nút sáng/tối cũ: chỉ còn dùng cho "Tự động" tới khi khách chọn lại
const themeButton = document.getElementById("theme-button");
const themeMenu = document.getElementById("theme-menu");
const themeColorMeta = document.querySelector('meta[name="theme-color"]');
const systemDark = window.matchMedia("(prefers-color-scheme: dark)");

function isDark() {
  return document.documentElement.dataset.theme === "dark";
}

function savedTheme() {
  try {
    const choice = localStorage.getItem(THEME_KEY);
    return THEMES[choice] ? choice : "auto";
  } catch {
    return "auto";
  }
}

let currentTheme = savedTheme();

// "Tự động": sáng/tối theo nút cũ (nếu khách từng bấm) hoặc theo máy
function autoMode() {
  let old = null;
  try {
    old = localStorage.getItem(OLD_THEME_KEY);
  } catch {
    // không đọc được: theo máy
  }
  if (old === "dark" || old === "light") return old;
  return systemDark.matches ? "dark" : "light";
}

// Mùa Giáng sinh theo lịch; có thể xem thử bằng ?noel=1 / ?noel=0 trên địa chỉ trang
function christmasSeason() {
  const force = location.search.match(/[?&]noel=([01])/);
  if (force) return force[1] === "1";
  const now = new Date();
  const month = now.getMonth() + 1;
  return month === 12 || (month === 1 && now.getDate() <= 6);
}

function applyTheme(choice) {
  const theme = THEMES[choice] || THEMES.auto;
  const root = document.documentElement;
  root.dataset.theme = theme.mode || autoMode();
  if (theme.christmas ?? christmasSeason()) root.dataset.season = "christmas";
  else delete root.dataset.season;
  themeColorMeta.content = isDark() ? "#052A20" : "#0B7352"; // màu thanh trình duyệt trên điện thoại
}

// Danh sách giao diện: ô màu xem trước + tên, giao diện đang dùng có dấu ✓
function renderThemeMenu() {
  themeMenu.innerHTML = Object.keys(THEMES)
    .map(
      (key) => `
      <li><button type="button" data-theme-choice="${key}"${key === currentTheme ? ' aria-current="true"' : ""}>
        <span class="theme-swatch" data-swatch="${key}" aria-hidden="true"></span>
        <span class="theme-name">${t("theme." + key)}${key === "auto" ? `<small>${t("theme.autoHint")}</small>` : ""}</span>
      </button></li>`
    )
    .join("");
}

function setTheme(choice) {
  currentTheme = choice;
  try {
    localStorage.removeItem(OLD_THEME_KEY);
    if (choice === "auto") localStorage.removeItem(THEME_KEY);
    else localStorage.setItem(THEME_KEY, choice);
  } catch {
    // trình duyệt chặn lưu: vẫn đổi được trong lần xem này
  }
  applyTheme(choice);
  renderThemeMenu();
  renderVouchers(); // hộp quà voucher, lịch Advent chỉ có khi đang trang trí Giáng sinh
  renderAdvent();
  renderSnowButton();
}

function setThemeMenuOpen(open) {
  themeMenu.hidden = !open;
  themeButton.setAttribute("aria-expanded", String(open));
}

themeButton.addEventListener("click", () => {
  const open = themeMenu.hidden;
  setThemeMenuOpen(open);
  if (open) themeMenu.querySelector('[aria-current="true"]')?.focus();
});

themeMenu.addEventListener("click", (event) => {
  const item = event.target.closest("[data-theme-choice]");
  if (!item) return;
  setTheme(item.dataset.themeChoice);
  setThemeMenuOpen(false);
  themeButton.focus();
});

// Esc hoặc bấm ra ngoài: đóng danh sách giao diện
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !themeMenu.hidden) {
    setThemeMenuOpen(false);
    themeButton.focus();
  }
});

document.addEventListener("click", (event) => {
  if (!themeMenu.hidden && !event.target.closest(".theme-switch")) setThemeMenuOpen(false);
});

systemDark.addEventListener("change", () => {
  if (currentTheme === "auto") applyTheme("auto");
});

applyTheme(currentTheme);


// ===== Sparkle: ngôi sao lấp lánh theo chuột (màu thương hiệu) =====

const SPARKLE_SHAPES = ["✦", "✧", "★"];
const SPARKLE_COLORS = ["#0B7352", "#0A4A37", "#053A2B", "#B9D9A0"];
const SPARKLE_COLORS_DARK = ["#E5FCC2", "#B9D9A0", "#7DD3A8", "#0B7352"]; // nền tối: dùng màu sáng

// Mùa Giáng sinh: ngôi sao thành kẹo bánh Noel (Đêm tuyết) hoặc bông tuyết (Rừng thông, bên dưới)
// (kẹo gậy, kẹo bạc hà, bánh gừng hình người, bánh quy ngôi sao, bánh quy cây thông)
const CANDY_SHAPES = [
  `<svg viewBox="0 0 32 32"><g fill="none" stroke-width="5"><path d="M19 29V12a5.5 5.5 0 0 0-11 0v3" stroke="#8E1A24" stroke-width="7" stroke-linecap="round"/><path d="M19 29V12a5.5 5.5 0 0 0-11 0v3" stroke="#fff" stroke-linecap="round"/><path d="M19 29V12a5.5 5.5 0 0 0-11 0v3" stroke="#D42A3A" stroke-dasharray="3.2 3.2"/></g></svg>`,
  `<svg viewBox="0 0 32 32"><path d="M7 16 1.5 11v10Z M25 16l5.5-5v10Z" fill="#F4A3AA"/><circle cx="16" cy="16" r="9.5" fill="#fff" stroke="#8E1A24"/><path d="M16 16V6.5a9.5 9.5 0 0 1 8.2 4.7Z M16 16h9.5a9.5 9.5 0 0 1-4.7 8.2Z M16 16v9.5a9.5 9.5 0 0 1-8.2-4.7Z M16 16H6.5a9.5 9.5 0 0 1 4.7-8.2Z" fill="#D42A3A"/></svg>`,
  `<svg viewBox="0 0 32 32"><path d="M16 2.5a5 5 0 0 1 3.6 8.5H25a2.6 2.6 0 0 1 0 5.2h-4.3l2.7 9.6a2.6 2.6 0 0 1-4.9 1.7L16 22.6l-2.5 4.9a2.6 2.6 0 0 1-4.9-1.7l2.7-9.6H7a2.6 2.6 0 0 1 0-5.2h5.4A5 5 0 0 1 16 2.5Z" fill="#B8733A" stroke="#7A4A22" stroke-width=".8"/><circle cx="14.3" cy="6.8" r=".9" fill="#fff"/><circle cx="17.7" cy="6.8" r=".9" fill="#fff"/><path d="M14.2 9q1.8 1.3 3.6 0 M6.5 12.4l1 1.4 1-1.4 1 1.4 M22.5 12.4l1 1.4 1-1.4 1 1.4" fill="none" stroke="#fff" stroke-width=".9" stroke-linecap="round"/><circle cx="16" cy="14.5" r="1.1" fill="#D42A3A"/><circle cx="16" cy="18.3" r="1.1" fill="#0B7352"/></svg>`,
  `<svg viewBox="0 0 32 32"><path d="M16 2.5l4.1 8.6 9.4 1.2-6.9 6.5 1.8 9.3L16 23.6l-8.4 4.5 1.8-9.3-6.9-6.5 9.4-1.2Z" fill="#E2BE68" stroke="#A8832F" stroke-linejoin="round"/><path d="M16 8.5l2.2 4.6 5 .6-3.7 3.5 1 5L16 19.8l-4.5 2.4 1-5-3.7-3.5 5-.6Z" fill="none" stroke="#fff" stroke-dasharray="1.5 1.2"/><circle cx="16" cy="15.8" r="1.6" fill="#D42A3A"/></svg>`,
  `<svg viewBox="0 0 32 32"><rect x="14" y="24" width="4" height="5" rx="1" fill="#8B5A2B"/><path d="M16 2.5 25 13h-3.5l6 11h-23l6-11H7Z" fill="#0B7352" stroke="#05402F" stroke-width=".8" stroke-linejoin="round"/><path d="M10.5 13.5q5.5 3 11 0 M8 20q8 3.5 16 0" fill="none" stroke="#fff" stroke-width="1.1" stroke-linecap="round"/><circle cx="16" cy="9.5" r="1.2" fill="#D42A3A"/><circle cx="12" cy="17.5" r="1.2" fill="#D42A3A"/><circle cx="20" cy="17" r="1.2" fill="#E2BE68"/><circle cx="14" cy="22.3" r="1.1" fill="#E2BE68"/><circle cx="19.5" cy="22.5" r="1.1" fill="#D42A3A"/></svg>`,
];

// Rừng thông (Giáng sinh sáng, "băng tuyết bạc"): bông tuyết xanh băng / bạc / xanh rừng thay cho kẹo bánh
const snowflakeSVG = (color, branches) =>
  `<svg viewBox="0 0 32 32"><g fill="none" stroke="${color}" stroke-width="2.2" stroke-linecap="round"><path d="M16 3v26M4.7 9.5l22.6 13M4.7 22.5l22.6-13"/>${branches}</g></svg>`;
const SNOWFLAKE_SHAPES = [
  snowflakeSVG("#5B9CC4", `<path d="M12.5 5.5 16 9l3.5-3.5M12.5 26.5 16 23l3.5 3.5M5.2 13.9l4.8-1.3-1.3-4.8M26.8 18.1l-4.8 1.3 1.3 4.8M5.2 18.1l4.8 1.3-1.3 4.8M26.8 13.9l-4.8-1.3 1.3-4.8"/>`),
  snowflakeSVG("#8FA7B8", `<circle cx="16" cy="16" r="3.5"/>`),
  snowflakeSVG("#0B7352", `<path d="M13.5 4.5 16 7l2.5-2.5M13.5 27.5 16 25l2.5 2.5"/><circle cx="16" cy="16" r="2"/>`),
];

// Đang trong mùa Giáng sinh? (head.js gắn data-season, xem christmas.css)
function isChristmas() {
  return document.documentElement.dataset.season === "christmas";
}
const SPARKLE_DELAY = 40;
let lastSparkle = 0;

function createSparkle(x, y) {
  const sparkle = document.createElement("span");
  sparkle.className = "sparkle";
  if (isChristmas()) {
    sparkle.classList.add("candy");
    sparkle.innerHTML = pickRandom(isDark() ? CANDY_SHAPES : SNOWFLAKE_SHAPES);
    const size = 16 + Math.random() * 14 + "px";
    sparkle.style.width = size;
    sparkle.style.height = size;
  } else {
    sparkle.textContent = pickRandom(SPARKLE_SHAPES);
    sparkle.style.color = pickRandom(isDark() ? SPARKLE_COLORS_DARK : SPARKLE_COLORS);
    sparkle.style.fontSize = 10 + Math.random() * 14 + "px";
  }
  sparkle.style.left = x + "px";
  sparkle.style.top = y + "px";
  sparkle.style.setProperty("--dx", (Math.random() - 0.5) * 80 + "px");
  document.body.appendChild(sparkle);
  sparkle.addEventListener("animationend", () => sparkle.remove());
}

document.addEventListener("pointermove", (event) => {
  const now = Date.now();
  if (now - lastSparkle < SPARKLE_DELAY) return;
  lastSparkle = now;
  createSparkle(event.clientX, event.clientY);
});


// ===== Dữ liệu: danh mục, sản phẩm =====
// Thêm danh mục mới: thêm 1 mục vào CATEGORIES, 1 link trong menu (index.html),
// tên danh mục "cat.<mã>" trong i18n.js và các sản phẩm có category tương ứng.
// filters: các nhóm lọc hiện ở cột phải (tên nhóm: "filter.<key>" trong i18n.js);
// "order" là thứ tự hiển thị (nếu cần).

const CATEGORIES = {
  "quan-ao":   { filters: [{ key: "sizes", order: ["XS", "S", "M", "L", "XL", "XXL"] }, { key: "color" }] },
  "phu-kien":  { filters: [{ key: "kind" }, { key: "color" }] },
  "giay-dep":  { filters: [{ key: "sizes" }, { key: "color" }] },
  "nhieu-hon": { filters: [{ key: "kind" }, { key: "color" }] },
};

// Trang Sản phẩm (#san-pham): mọi món trộn lẫn, bán chạy (trường sold) xếp trước, lọc được theo danh mục
const ALL_PRODUCTS = "san-pham";
const ALL_LIST = { filters: [{ key: "category", order: Object.keys(CATEGORIES) }, { key: "color" }] };
// Bộ lọc của 1 trang danh sách: mọi sản phẩm hoặc 1 danh mục (không phải trang danh sách: undefined)
const listConfig = (key) => (key === ALL_PRODUCTS ? ALL_LIST : CATEGORIES[key]);
const inList = (p, key) => key === ALL_PRODUCTS || p.category === key;

// Màu: hiện kèm ô màu nhỏ trong bộ lọc (tên màu: "color.<mã>" trong i18n.js)
const COLORS = {
  kem:   "#EFE6D2",
  trang: "#FFFFFF",
  den:   "#1F1F1F",
  xam:   "#8A9099",
  nau:   "#7A4A2B",
  cam:   "#B8643F",
  do:    "#C0392B",
  hong:  "#E8B4A6",
  vang:  "#D4B04C",
  xanh:  "#4A6E8F",
  reu:   "#6B7352",
  la:    "#3F8F4F",
  tim:   "#7B5AA6",
  nhieu: "linear-gradient(135deg, #C0392B, #D4B04C, #4A6E8F)",
};

// Sản phẩm đang hiện trên trang. Danh sách gốc là SHOP_PRODUCTS trong products.js;
// khi người bán đang sửa, admin.js thay danh sách này bằng bản có các thay đổi trên máy này.
const PRODUCTS = [...SHOP_PRODUCTS];

function findProduct(id) {
  return PRODUCTS.find((p) => p.id === id);
}

// Chữ của sản phẩm theo ngôn ngữ đang chọn
const pName = (p) => productText(p, "name");
const pAlt = (p) => productText(p, "alt") || pName(p);
const pDesc = (p) => productText(p, "desc");
const categoryName = (key) => t("cat." + key);
// Loại: mã có sẵn thì dịch, loại người bán tự đặt thì hiện nguyên chữ
const kindName = (kind) => (TEXT["kind." + kind] ? t("kind." + kind) : kind);

// Ảnh sản phẩm, size = "small" (400px, thẻ) | "large" (900px, trang chi tiết).
// sellerImages: ảnh người bán vừa chọn nhưng chưa có trên website (admin.js điền), tên ảnh -> { small, large }
const sellerImages = new Map();
function productImage(p, size = "small") {
  const name = p.image || p.id;
  return sellerImages.get(name)?.[size] || `images/products/${size === "large" ? "large/" : ""}${encodeURIComponent(name)}.jpg`;
}

// Chống chèn mã HTML từ chữ người dùng / người bán gõ vào form
function escapeHTML(text) {
  return String(text).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
}

// Giá trị của 1 thuộc tính lọc luôn trả về dạng mảng
function valuesOf(product, key) {
  const v = product[key];
  if (v === undefined) return [];
  return Array.isArray(v) ? v : [v];
}


// ===== Router: chuyển trang bằng menu sidebar =====

const viewHome = document.getElementById("view-home");
const viewShop = document.getElementById("view-shop");
const viewDetail = document.getElementById("view-detail");
const viewSupport = document.getElementById("view-support");
const viewAccount = document.getElementById("view-account");
const viewVoucher = document.getElementById("view-voucher");
const viewSeller = document.getElementById("view-seller");
const viewGame = document.getElementById("view-game");
const navParent = document.querySelector(".nav-parent");
const navProducts = document.getElementById("nav-products");
let currentCategory = null;

// Mã voucher trong địa chỉ #voucher/<mã> (không phải trang voucher: null)
function voucherCodeInHash() {
  const hash = location.hash.slice(1);
  return hash.startsWith("voucher/") ? decodeURIComponent(hash.slice("voucher/".length)).toUpperCase() : null;
}

// Địa chỉ trang:
//   #tai-khoan            -> Tài khoản (đăng nhập / đăng ký)
//   #ho-tro               -> Hỗ trợ (#ho-tro/bang-size: cuộn tới bảng size)
//   #trang-chu            -> Trang chủ
//   #san-pham             -> mọi sản phẩm, bán chạy xếp trước (menu mở ra các danh mục con)
//   #quan-ao, #nhieu-hon... -> trang danh mục
//   #vuong-quoc           -> trò chơi Vương quốc thời trang (game.js)
//   #san-pham/<id>        -> chi tiết 1 sản phẩm
//   #voucher/<mã>         -> các sản phẩm dùng được 1 voucher (bấm vào vé voucher)
//   #nguoi-ban            -> trang người bán: thêm / sửa / xoá sản phẩm và voucher (admin.js), cần tài khoản kinh doanh
function showView() {
  const hash = location.hash.slice(1);
  const product = hash.startsWith("san-pham/") ? findProduct(hash.slice("san-pham/".length)) : null;
  const category = listConfig(hash) ? hash : null; // 1 danh mục, hoặc mọi sản phẩm
  const game = hash === "vuong-quoc";
  // #ho-tro hoặc #ho-tro/bang-size (mở Hỗ trợ và cuộn tới bảng size)
  const support = hash === "ho-tro" || hash.startsWith("ho-tro/");
  const account = hash === "tai-khoan";
  const voucher = voucherCodeInHash() !== null;
  const seller = hash === "nguoi-ban";
  if (seller && !isSeller()) {
    showAccountType("business"); // chưa đăng nhập tài khoản kinh doanh: mở trang đăng nhập
    location.replace("#tai-khoan");
    return;
  }
  // menu sáng ở danh mục của sản phẩm khi đang xem chi tiết;
  // trang voucher thuộc Trang chủ (nơi có cột Voucher)
  const current = product
    ? product.category
    : category || (support ? "ho-tro" : account ? "tai-khoan" : seller ? "nguoi-ban" : game ? "vuong-quoc" : "trang-chu");

  viewHome.hidden = Boolean(category || product || support || account || voucher || seller || game);
  viewShop.hidden = !category;
  viewDetail.hidden = !product;
  viewSupport.hidden = !support;
  viewAccount.hidden = !account;
  viewVoucher.hidden = !voucher;
  viewSeller.hidden = !seller;
  viewGame.hidden = !game;
  if (seller) loadSeller();
  if (game) renderGame();
  updateTitle();

  document.querySelectorAll(".nav a").forEach((link) => {
    if (link.dataset.view === current) {
      link.setAttribute("aria-current", "page");
    } else {
      link.removeAttribute("aria-current");
    }
  });
  // Sản phẩm: mở các danh mục con khi đang xem trang danh sách hoặc 1 sản phẩm
  const productsOpen = Boolean(category || product);
  navProducts.hidden = !productsOpen;
  navParent.setAttribute("aria-expanded", String(productsOpen));
  navParent.classList.toggle("has-current", productsOpen && current !== ALL_PRODUCTS);
  showCurrentNavItem();
  fitSidebar();

  if (product) {
    renderDetail(product);
  } else if (voucher) {
    renderVoucherPage();
  } else if (category && category !== currentCategory) {
    currentCategory = category;
    activeFilter = {};
    renderFilters();
    renderProducts();
  }

  // Bấm "Quay lại": cuộn về đúng chỗ đang xem dở. Mọi lần chuyển trang khác: lên đầu trang.
  if (restoreScroll) {
    restoreScroll = false;
    window.scrollTo(0, scrollPositions[location.hash || "#trang-chu"] || 0);
  } else if (support && hash.includes("/")) {
    document.getElementById(hash.split("/")[1])?.scrollIntoView();
  } else {
    window.scrollTo(0, 0);
  }
}

// Khung bên trái cao hơn màn hình (laptop màn thấp, menu Sản phẩm đang mở, có mục Người bán):
// khung vẫn đứng yên khi lướt trang, riêng danh sách menu cuộn bên trong (style.css: .sidebar.is-tall)
const sidebar = document.querySelector(".sidebar");
const sidebarNav = sidebar.querySelector(".nav");
function fitSidebar() {
  sidebar.classList.remove("is-tall");
  const top = parseFloat(getComputedStyle(sidebar).top) || 0;
  sidebar.classList.toggle("is-tall", sidebar.offsetHeight + 2 * top > innerHeight);
  // Menu đang cuộn bên trong: kéo mục đang chọn vào tầm nhìn (chỉ cuộn menu, không cuộn trang)
  const link = sidebarNav.querySelector('[aria-current="page"]');
  if (link && sidebarNav.scrollHeight > sidebarNav.clientHeight && getComputedStyle(sidebarNav).overflowY === "auto") {
    const box = link.getBoundingClientRect();
    const area = sidebarNav.getBoundingClientRect();
    if (box.top < area.top + 12) sidebarNav.scrollTop -= area.top + 12 - box.top;
    else if (box.bottom > area.bottom - 24) sidebarNav.scrollTop += box.bottom - (area.bottom - 24);
  }
  markNavEdges();
}
// Mờ mép trên / dưới của menu khi còn mục bị khuất phía đó
function markNavEdges() {
  const scrollable = sidebar.classList.contains("is-tall") && sidebarNav.scrollHeight > sidebarNav.clientHeight + 1;
  sidebarNav.classList.toggle("more-above", scrollable && sidebarNav.scrollTop > 1);
  sidebarNav.classList.toggle("more-below", scrollable && sidebarNav.scrollTop + sidebarNav.clientHeight < sidebarNav.scrollHeight - 1);
}
sidebarNav.addEventListener("scroll", markNavEdges, { passive: true });
addEventListener("resize", fitSidebar);
addEventListener("load", fitSidebar);

// Điện thoại: menu là 1 hàng vuốt ngang -> cuộn hàng menu cho thấy mục đang chọn (không cuộn cả trang)
function showCurrentNavItem() {
  const nav = document.querySelector(".nav");
  const link = nav.querySelector('[aria-current="page"]');
  if (!link || nav.scrollWidth <= nav.clientWidth) return;
  const box = link.getBoundingClientRect();
  const area = nav.getBoundingClientRect();
  if (box.left < area.left || box.right > area.right) nav.scrollLeft += box.left - area.left - (area.width - box.width) / 2;
}

// Tiêu đề tab trình duyệt theo trang đang mở và ngôn ngữ đang chọn
function updateTitle() {
  const hash = location.hash.slice(1);
  const product = hash.startsWith("san-pham/") ? findProduct(hash.slice("san-pham/".length)) : null;
  const code = voucherCodeInHash();
  if (product) document.title = `${pName(product)} – Veltra Atelier`;
  else if (hash === "tai-khoan") document.title = `${t("nav.account")} – Veltra Atelier`;
  else if (hash === "nguoi-ban") document.title = `${t("footer.seller")} – Veltra Atelier`;
  else if (hash === "vuong-quoc") document.title = `${t("nav.game")} – Veltra Atelier`;
  else if (hash === ALL_PRODUCTS) document.title = `${t("nav.products")} – Veltra Atelier`;
  else if (code) document.title = `${pageVoucher() ? t("vpage.tab", { code }) : t("vpage.missing")} – Veltra Atelier`;
  else document.title = "Veltra Atelier";
}

// Bấm lại đúng trang đang mở (menu, logo...): địa chỉ không đổi -> cũng lên đầu trang
document.addEventListener("click", (event) => {
  const link = event.target.closest('a[href^="#"]');
  if (link && link.getAttribute("href") === (location.hash || "#trang-chu")) {
    window.scrollTo(0, 0);
  }
});


// ===== Shop: ProductCard + SearchBar + FilterPanel =====

const grid = document.getElementById("product-grid");
const noResult = document.getElementById("no-result");
const shopTitle = document.getElementById("shop-title");
const shopCount = document.getElementById("shop-count");
const searchInput = document.getElementById("search");
const filterForm = document.getElementById("filter-form");
const filterGroups = document.getElementById("filter-groups");

let activeFilter = {}; // bộ lọc đã "Áp dụng", ví dụ { sizes: ["M"], color: ["den"] }

// Tên hiển thị của 1 lựa chọn lọc: màu và loại thì dịch, size thì giữ nguyên
function optionText(key, value) {
  if (key === "color") return t("color." + value);
  if (key === "kind") return kindName(value);
  if (key === "category") return categoryName(value);
  return value;
}

function optionLabel(key, value) {
  const swatch = key === "color" && COLORS[value] ? `<i class="swatch" style="background:${COLORS[value]}"></i>` : "";
  return swatch + escapeHTML(optionText(key, value));
}

// Tạo các nhóm lọc của danh mục hiện tại, lựa chọn lấy từ chính sản phẩm.
// Các lựa chọn đã "Áp dụng" được giữ nguyên (ví dụ khi đổi ngôn ngữ).
function renderFilters() {
  const config = listConfig(currentCategory);
  const products = PRODUCTS.filter((p) => inList(p, currentCategory));
  const locale = LANGUAGES[lang].locale;

  filterGroups.innerHTML = config.filters
    .map(({ key, order }) => {
      const found = new Set(products.flatMap((p) => valuesOf(p, key)));
      const options = order
        ? [...order, ...[...found].filter((f) => !order.includes(f))].filter((o) => found.has(o))
        : [...found].sort((a, b) => optionText(key, a).localeCompare(optionText(key, b), locale, { numeric: true }));
      const chosen = activeFilter[key] || [];
      const chips = options
        .map(
          (value) => `
          <label class="chip">
            <input type="checkbox" name="${key}" value="${escapeHTML(value)}" ${chosen.includes(value) ? "checked" : ""}>
            <span>${optionLabel(key, value)}</span>
          </label>`
        )
        .join("");
      return `<fieldset><legend>${t("filter." + key)}</legend><div class="chips">${chips}</div></fieldset>`;
    })
    .join("");
}

// badge: nhãn nhỏ nằm trên ảnh (trang voucher: số tiền được giảm / cần mua thêm)
// deal: giá sau voucher hiện trên thẻ (mặc định: mã giảm nhiều nhất; trang voucher: mã đang xem)
function productCard(p, badge = "", deal = voucherDeal(p)) {
  const name = escapeHTML(pName(p));
  return `
    <article class="product-card">
      ${voucherTip(p)}
      <a class="product-body" href="#san-pham/${p.id}">
        ${badge}
        <img src="${productImage(p)}" alt="${escapeHTML(pAlt(p))}" loading="lazy" width="400" height="400">
        <span class="name">${name}${p.isNew ? `<span class="tag">${t("card.new")}</span>` : ""}</span>
        <span class="price${deal ? " has-deal" : ""}">${priceHTML(p, deal)}</span>
      </a>
      <button class="add-to-cart" data-id="${p.id}" aria-label="${t("card.add", { name })}">+</button>
      ${sellerTools(p)}
    </article>`;
}

// Nút "Sửa" trên thẻ và ở trang chi tiết: chỉ có khi người bán đã đăng nhập (admin.js gán lại hàm này)
let sellerTools = () => "";

// Tìm theo tên ở cả 3 ngôn ngữ: khách gõ "bag", "túi" hay "包" đều ra
function matchesSearch(p, keyword) {
  return Object.keys(LANGUAGES).some((code) => normalize(productText(p, "name", code)).includes(keyword));
}

function renderProducts() {
  if (!currentCategory) return;
  const keyword = normalize(searchInput.value);
  let list;

  if (keyword) {
    // Đang tìm kiếm: tìm trong TẤT CẢ danh mục, tạm ẩn bộ lọc
    list = PRODUCTS.filter((p) => matchesSearch(p, keyword));
    shopTitle.textContent = t("shop.results", { q: searchInput.value.trim() });
    filterForm.hidden = true;
  } else {
    list = PRODUCTS.filter(
      (p) =>
        inList(p, currentCategory) &&
        Object.entries(activeFilter).every(
          ([key, chosen]) => chosen.length === 0 || valuesOf(p, key).some((v) => chosen.includes(v))
        )
    );
    shopTitle.textContent = currentCategory === ALL_PRODUCTS ? t("nav.products") : categoryName(currentCategory);
    filterForm.hidden = false;
  }

  // Trang Sản phẩm: bán chạy xếp trước (cùng số thì giữ thứ tự trong products.js)
  const all = currentCategory === ALL_PRODUCTS && !keyword;
  if (all) list.sort((a, b) => (b.sold || 0) - (a.sold || 0));
  shopCount.textContent = t("shop.count", { n: list.length }) + (all ? " · " + t("shop.bestFirst") : "");
  grid.innerHTML = list.map((p) => productCard(p)).join("");
  noResult.hidden = list.length > 0;
}

grid.addEventListener("click", (event) => {
  const addButton = event.target.closest(".add-to-cart");
  if (addButton) addToCart(addButton.dataset.id, addButton);
});

// Gõ tìm kiếm khi chưa ở trang danh sách -> mở trang Sản phẩm để hiện kết quả (tìm trong mọi danh mục)
searchInput.addEventListener("input", () => {
  if (!listConfig(location.hash.slice(1))) location.hash = "#" + ALL_PRODUCTS;
  renderProducts();
});

filterForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(filterForm);
  activeFilter = {};
  listConfig(currentCategory).filters.forEach(({ key }) => {
    activeFilter[key] = data.getAll(key);
  });
  renderProducts();
});

filterForm.addEventListener("reset", () => {
  activeFilter = {};
  renderProducts();
});


// ===== ProductDetail: trang chi tiết sản phẩm =====

const detailImg = document.getElementById("detail-img");
const detailPrice = document.getElementById("detail-price");
const detailDeal = document.getElementById("detail-deal");
const detailName = document.getElementById("detail-name");
const detailSeller = document.getElementById("detail-seller");
const detailDesc = document.getElementById("detail-desc");
const detailSpecs = document.getElementById("detail-specs");
const suggestList = document.getElementById("suggest-list");
const detailGame = document.getElementById("detail-game");

function renderDetail(p) {
  detailImg.src = productImage(p, "large");
  renderDetailText(p);
  renderBuyBox(p);
}

// Phần chữ của trang chi tiết (gọi lại khi đổi ngôn ngữ, không đụng tới size / số lượng đã chọn)
function renderDetailText(p) {
  detailImg.alt = pAlt(p);

  // Giá: có mã dùng được -> giá gốc gạch ngang + giá sau mã + "−12%", bên dưới là mã để sao chép
  const deal = voucherDeal(p);
  detailPrice.innerHTML = priceHTML(p, deal) + (deal ? `<span class="price-off">−${Math.round((deal.save / p.price) * 100)}%</span>` : "");
  detailPrice.classList.toggle("has-deal", Boolean(deal));
  detailDeal.hidden = !deal;
  detailDeal.innerHTML = deal ? `<span>${t("deal.note", { v: formatPrice(deal.save) })}</span>${copyButton(deal.v.code, "price-copy")}` : "";

  detailName.innerHTML = escapeHTML(pName(p)) + (p.isNew ? `<span class="tag">${t("card.new")}</span>` : "");
  detailSeller.innerHTML = sellerTools(p);
  detailGame.innerHTML = gameDetailNote(p);
  detailGame.hidden = !detailGame.innerHTML;
  detailDesc.textContent = pDesc(p);

  // Bảng thông tin: chỉ hiện những dòng sản phẩm có
  const specs = [[t("detail.category"), categoryName(p.category)]];
  if (p.kind) specs.push([t("detail.kind"), kindName(p.kind)]);
  if (p.sizes) specs.push([t("detail.sizes"), p.sizes.join(", ")]);
  if (p.color && COLORS[p.color]) specs.push([t("detail.color"), t("color." + p.color)]);
  detailSpecs.innerHTML = specs.map(([label, value]) => `<dt>${label}</dt><dd>${escapeHTML(value)}</dd>`).join("");

  // Gợi ý: các món cùng danh mục trước, sau đó thêm hàng mới của danh mục khác
  const sameCategory = PRODUCTS.filter((x) => x.category === p.category && x.id !== p.id);
  const others = PRODUCTS.filter((x) => x.category !== p.category && x.isNew);
  const suggestions = [...sameCategory, ...others].slice(0, 6);

  suggestList.innerHTML = suggestions
    .map(
      (x) => `
      <li>
        <a class="suggest-item" href="#san-pham/${x.id}">
          <img src="${productImage(x)}" alt="" loading="lazy" width="64" height="64">
          <span>
            <span class="suggest-name">${escapeHTML(pName(x))}</span>
            <span class="suggest-price">${priceHTML(x)}</span>
          </span>
        </a>
      </li>`
    )
    .join("");
}

// ===== Nút "← Quay lại" =====
// Nhớ vị trí cuộn của từng trang để quay lại đúng chỗ đang xem dở.
const scrollPositions = {};
let visitedInside = false;  // đã chuyển trang bên trong website chưa
let restoreScroll = false;  // lần chuyển trang này là do bấm "Quay lại"

window.addEventListener("hashchange", (event) => {
  const oldHash = new URL(event.oldURL).hash || "#trang-chu";
  scrollPositions[oldHash] = window.scrollY;
  visitedInside = true;
});

// fallback: trang mở khi vào thẳng bằng link (không có trang trước trong website)
function goBack(fallback) {
  restoreScroll = true;
  if (visitedInside) history.back(); // về đúng trang trước đó
  else location.hash = fallback;
}

document.getElementById("detail-back").addEventListener("click", () => {
  // mở thẳng link sản phẩm -> về danh mục của sản phẩm
  const product = findProduct(location.hash.slice("#san-pham/".length));
  goBack("#" + (product ? product.category : "trang-chu"));
});

// mở thẳng link voucher -> về Trang chủ (nơi có cột Voucher)
document.getElementById("voucher-back").addEventListener("click", () => goBack("#trang-chu"));

// ===== BuyBox: mục mua trên trang chi tiết (size, số lượng, thêm giỏ / mua ngay) =====

const buyForm = document.getElementById("buy-form");
const buySizes = document.getElementById("buy-sizes");
const buySizeOptions = document.getElementById("buy-size-options");
const buyQtyOutput = document.getElementById("buy-qty");
const buyError = document.getElementById("buy-error");
const MAX_QTY = 10;
let buyProduct = null;
let buyQty = 1;

function renderBuyBox(p) {
  buyProduct = p;
  buyQty = 1;
  buyQtyOutput.textContent = buyQty;
  buyError.hidden = true;
  buyForm.classList.remove("need-size");

  buySizes.hidden = !p.sizes;
  buySizeOptions.innerHTML = (p.sizes || [])
    .map(
      (size) => `
      <label class="chip">
        <input type="radio" name="buy-size" value="${size}">
        <span>${size}</span>
      </label>`
    )
    .join("");
}

// Nút − / + số lượng (1 đến 10)
buyForm.addEventListener("click", (event) => {
  const step = event.target.closest("[data-step]");
  if (!step) return;
  buyQty = Math.min(MAX_QTY, Math.max(1, buyQty + Number(step.dataset.step)));
  buyQtyOutput.textContent = buyQty;
});

// Chọn size xong thì ẩn thông báo lỗi
buySizeOptions.addEventListener("change", () => {
  buyError.hidden = true;
  buyForm.classList.remove("need-size");
});

buyForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const action = event.submitter ? event.submitter.value : "cart";
  const size = new FormData(buyForm).get("buy-size") || "";

  // Món có size thì bắt buộc chọn size
  if (buyProduct.sizes && !size) {
    buyError.textContent = t("buy.needSize");
    buyError.hidden = false;
    buyForm.classList.add("need-size");
    buySizeOptions.querySelector("input")?.focus();
    return;
  }

  if (action === "buy") {
    openCheckout([{ product: buyProduct, size, qty: buyQty }], "buy-now");
  } else {
    addToCart(buyProduct.id, null, size, buyQty);
    const button = event.submitter;
    if (button) {
      button.textContent = t("buy.added");
      setTimeout(() => (button.textContent = t("buy.addCart")), 1200);
    }
  }
});


// ===== Cửa sổ bật lên dùng chung (giỏ hàng, hồ sơ) =====

document.querySelectorAll("dialog").forEach((dialog) => {
  dialog.querySelectorAll("[data-close]").forEach((button) =>
    button.addEventListener("click", () => dialog.close())
  );
  // bấm ra vùng tối bên ngoài thì đóng
  dialog.addEventListener("click", (event) => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    const outside =
      event.clientX < box.left || event.clientX > box.right ||
      event.clientY < box.top || event.clientY > box.bottom;
    if (outside) dialog.close();
  });
});


// ===== Cart: giỏ hàng (nhớ trong trình duyệt của người xem) =====
// Mỗi dòng trong giỏ là 1 cặp sản phẩm + size: { "ao-bomber|M": 2, "kinh-ram-tron|": 1 }

const CART_KEY = "veltra-cart";
const cartButton = document.getElementById("cart-button");
const cartCount = document.getElementById("cart-count");
const cartDialog = document.getElementById("cart-dialog");
const cartItems = document.getElementById("cart-items");
const cartEmpty = document.getElementById("cart-empty");
const cartTotal = document.getElementById("cart-total");
const cartError = document.getElementById("cart-error");
const cartCheckout = document.getElementById("cart-checkout");

const lineKey = (id, size = "") => `${id}|${size}`;
function parseKey(key) {
  const [id, size = ""] = key.split("|");
  return { id, size };
}

let cart = loadJSON(CART_KEY, {});
if (typeof cart !== "object" || Array.isArray(cart)) cart = {};
// giỏ cũ (chưa có size) -> chuyển sang dạng mới
Object.keys(cart).forEach((key) => {
  if (!key.includes("|")) {
    cart[lineKey(key)] = (cart[lineKey(key)] || 0) + cart[key];
    delete cart[key];
  }
});
saveJSON(CART_KEY, cart);

// Size mà shop không còn bán thì coi như chưa chọn, để khách chọn lại trước khi đặt
function cartLines() {
  return Object.entries(cart)
    .map(([key, qty]) => {
      const { id, size } = parseKey(key);
      const product = findProduct(id);
      return { key, id, size: product?.sizes?.includes(size) ? size : "", qty, product };
    })
    .filter((line) => line.product && line.qty > 0);
}

function addToCart(id, button, size = "", qty = 1) {
  const key = lineKey(id, size);
  cart[key] = (cart[key] || 0) + qty;
  saveJSON(CART_KEY, cart);
  renderCart();

  cartCount.classList.remove("bump");
  void cartCount.offsetWidth;
  cartCount.classList.add("bump");

  if (button) {
    button.textContent = "✓";
    setTimeout(() => (button.textContent = "+"), 800);
  }
}

function changeQty(key, delta) {
  cart[key] = (cart[key] || 0) + delta;
  if (cart[key] <= 0) delete cart[key];
  saveJSON(CART_KEY, cart);
  renderCart();
}

// Đổi size của 1 dòng trong giỏ (gộp nếu đã có dòng cùng size)
function changeSize(key, newSize) {
  const { id } = parseKey(key);
  const qty = cart[key] || 0;
  delete cart[key];
  const newKey = lineKey(id, newSize);
  cart[newKey] = (cart[newKey] || 0) + qty;
  saveJSON(CART_KEY, cart);
  renderCart();
}

function renderCart() {
  const lines = cartLines();
  const count = lines.reduce((sum, l) => sum + l.qty, 0);
  const total = lines.reduce((sum, l) => sum + l.product.price * l.qty, 0);

  cartCount.textContent = count;
  cartCount.hidden = count === 0;
  cartButton.setAttribute("aria-label", t("cart.aria", { n: count }));

  cartItems.innerHTML = lines
    .map(({ key, size, qty, product: p }) => {
      const name = escapeHTML(pName(p));
      // Món có size: hiện ô chọn size (viền đỏ nếu chưa chọn)
      const sizeControl = p.sizes
        ? `<select class="size-select${size ? "" : " missing"}" data-key="${key}" aria-label="${t("cart.sizeOf", { name })}">
             <option value="" ${size ? "" : "selected"}>${t("buy.chooseSize")}</option>
             ${p.sizes.map((s) => `<option value="${s}" ${s === size ? "selected" : ""}>${t("cart.sizeOption", { s })}</option>`).join("")}
           </select>`
        : "";
      return `
        <li class="cart-item">
          <img src="${productImage(p)}" alt="">
          <div>
            <div class="item-name">${name}</div>
            <div class="item-price">${formatPrice(p.price * qty)}</div>
            ${sizeControl}
          </div>
          <div class="qty">
            <button class="icon-button" data-key="${key}" data-delta="-1" aria-label="${t("cart.less", { name })}">−</button>
            <span>${qty}</span>
            <button class="icon-button" data-key="${key}" data-delta="1" aria-label="${t("cart.more", { name })}">+</button>
          </div>
        </li>`;
    })
    .join("");

  cartEmpty.hidden = lines.length > 0;
  cartTotal.textContent = formatPrice(total);
  cartCheckout.hidden = lines.length === 0;
  cartError.hidden = true;
  renderVoucherCart(); // trang voucher: "giỏ hàng còn thiếu bao nhiêu"
}

cartItems.addEventListener("click", (event) => {
  const button = event.target.closest("[data-delta]");
  if (!button) return;
  changeQty(button.dataset.key, Number(button.dataset.delta));
});

cartItems.addEventListener("change", (event) => {
  const select = event.target.closest(".size-select");
  if (select) changeSize(select.dataset.key, select.value);
});

cartButton.addEventListener("click", () => cartDialog.showModal());

// Đặt hàng từ giỏ: kiểm tra mọi món có size đã được chọn size
cartCheckout.addEventListener("click", () => {
  const lines = cartLines();
  const missing = lines.filter((l) => l.product.sizes && !l.size);
  if (missing.length) {
    const separator = lang === "zh" ? "、" : ", ";
    cartError.textContent = t("cart.missingSize", { items: missing.map((l) => pName(l.product)).join(separator) });
    cartError.hidden = false;
    cartItems.querySelector(".size-select.missing")?.focus();
    return;
  }
  cartDialog.close();
  openCheckout(lines, "cart");
});


// ===== Checkout: đặt hàng (chỉ hiện xác nhận, chưa gửi đơn đi đâu) =====

const checkoutDialog = document.getElementById("checkout-dialog");
const checkoutStep = document.getElementById("checkout-step");
const checkoutDone = document.getElementById("checkout-done");
const checkoutItems = document.getElementById("checkout-items");
const checkoutTotal = document.getElementById("checkout-total");
const checkoutForm = document.getElementById("checkout-form");
let pendingOrder = null; // { lines, source: "cart" | "buy-now" }

function orderLineText(l) {
  return `${escapeHTML(pName(l.product))}${l.size ? t("order.size", { s: l.size }) : ""} × ${l.qty}`;
}

function orderSubtotal(lines) {
  return lines.reduce((sum, l) => sum + l.product.price * l.qty, 0);
}

function openCheckout(lines, source) {
  pendingOrder = { lines, source, voucher: null };
  checkoutItems.innerHTML = lines
    .map((l) => `<li><span>${orderLineText(l)}</span><strong>${formatPrice(l.product.price * l.qty)}</strong></li>`)
    .join("");
  voucherInput.value = "";
  showVoucherMessage("");
  renderCheckoutTotals();

  checkoutForm.reset();
  // điền sẵn tên từ hồ sơ / tài khoản, số điện thoại nếu đăng nhập bằng số điện thoại
  checkoutForm.elements.name.value = displayName();
  checkoutForm.elements.phone.value = session && isPhone(session.id) ? session.id : "";
  checkoutStep.hidden = false;
  checkoutDone.hidden = true;
  checkoutDialog.showModal();
}

checkoutForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!checkoutForm.checkValidity()) {
    checkoutForm.reportValidity();
    return;
  }

  const data = new FormData(checkoutForm);
  const code = "VLT-" + Date.now().toString(36).toUpperCase().slice(-6);
  const applied = pendingOrder.voucher;
  const total = orderSubtotal(pendingOrder.lines) - (applied ? applied.discount : 0);

  document.getElementById("order-code").textContent = code;
  // Chữ khách gõ được chống chèn mã HTML trước khi điền vào câu
  const field = (name) => escapeHTML(data.get(name));
  document.getElementById("order-summary").innerHTML = `
    ${pendingOrder.lines.map((l) => `<p>${orderLineText(l)}</p>`).join("")}
    ${applied ? `<p>${t("order.voucher", { code: applied.voucher.code, v: formatPrice(applied.discount) })}</p>` : ""}
    <p><strong>${t("order.total", { v: formatPrice(total) })}</strong></p>
    <p>${t("order.recipient", { v: `${field("name")} · ${field("phone")}` })}</p>
    <p>${t("order.address", { v: field("address") })}</p>
    ${data.get("note") ? `<p>${t("order.note", { v: field("note") })}</p>` : ""}
    <p>${t("order.payment", { v: t("pay." + data.get("payment")) })}</p>
    ${gameOrderPlaced({ code, total, lines: pendingOrder.lines.map((l) => ({ id: l.product.id, qty: l.qty })) })}`;

  // Đặt từ giỏ -> làm trống giỏ
  if (pendingOrder.source === "cart") {
    cart = {};
    saveJSON(CART_KEY, cart);
    renderCart();
  }

  checkoutStep.hidden = true;
  checkoutDone.hidden = false;
  checkoutDialog.scrollTop = 0;
});


// ===== Mã voucher ở bước đặt hàng (danh sách mã: vouchers.js) =====

const voucherInput = document.getElementById("voucher-input");
const voucherApply = document.getElementById("voucher-apply");
const voucherMessage = document.getElementById("voucher-message");
const checkoutBreakdown = document.getElementById("checkout-breakdown");

// Kiểm tra mã cho đơn đang đặt: trả về { voucher, discount } hoặc { error }.
// Mã riêng của 1 danh mục chỉ tính trên các món thuộc danh mục đó.
function checkVoucher(code, lines) {
  const v = VOUCHERS.find((x) => x.code === code);
  if (!v || !voucherStarted(v)) return { error: t("checkout.voucherWrong") }; // mã chưa tới ngày: coi như chưa có
  if (voucherExpired(v)) return { error: t("checkout.voucherExpired") };

  const eligible = orderSubtotal(lines.filter((l) => !v.category || l.product.category === v.category));
  const cat = v.category ? categoryName(v.category) : "";
  if (v.category && eligible === 0) return { error: t("checkout.voucherCategory", { cat }) };
  if (eligible < (v.min || 0)) {
    const key = v.category ? "checkout.voucherMinCat" : "checkout.voucherMin";
    return { error: t(key, { cat, min: formatPrice(v.min), gap: formatPrice(v.min - eligible) }) };
  }
  return { voucher: v, discount: voucherDiscount(v, eligible) };
}

function showVoucherMessage(text, isError = false) {
  voucherMessage.textContent = text;
  voucherMessage.classList.toggle("error", isError);
  if (isError) voucherInput.setAttribute("aria-invalid", "true");
  else voucherInput.removeAttribute("aria-invalid");
}

// Tạm tính, dòng giảm giá (khi đã áp mã) và tổng cộng
function renderCheckoutTotals() {
  const subtotal = orderSubtotal(pendingOrder.lines);
  const applied = pendingOrder.voucher;
  checkoutBreakdown.innerHTML = applied
    ? `<p><span>${t("checkout.subtotal")}</span><span>${formatPrice(subtotal)}</span></p>
       <p class="order-discount"><span>${t("checkout.discount", { code: applied.voucher.code })}</span><span>−${formatPrice(applied.discount)}</span></p>`
    : "";
  checkoutTotal.textContent = formatPrice(subtotal - (applied ? applied.discount : 0));
  voucherInput.readOnly = Boolean(applied);
  voucherApply.textContent = t(applied ? "checkout.removeVoucher" : "checkout.apply");
}

// Bấm "Áp dụng" (hoặc Enter trong ô mã); đã có mã thì nút thành "Bỏ mã"
function applyVoucher() {
  if (pendingOrder.voucher) {
    pendingOrder.voucher = null;
    voucherInput.value = "";
    showVoucherMessage("");
    renderCheckoutTotals();
    voucherInput.focus();
    return;
  }

  const code = voucherInput.value.trim().toUpperCase();
  voucherInput.value = code;
  if (!code) {
    showVoucherMessage(t("checkout.voucherEmpty"), true);
    voucherInput.focus();
    return;
  }

  const result = checkVoucher(code, pendingOrder.lines);
  if (result.error) {
    showVoucherMessage(result.error, true);
    return;
  }
  pendingOrder.voucher = result;
  showVoucherMessage(t("checkout.voucherOk", { code, v: formatPrice(result.discount) }));
  renderCheckoutTotals();
}

voucherApply.addEventListener("click", applyVoucher);

voucherInput.addEventListener("keydown", (event) => {
  if (event.key !== "Enter") return;
  event.preventDefault();
  if (!pendingOrder.voucher) applyVoucher();
});

// Gõ lại mã sau khi báo lỗi: xoá lời báo lỗi cũ
voucherInput.addEventListener("input", () => {
  if (voucherMessage.classList.contains("error")) showVoucherMessage("");
});


// ===== Home: "Hàng mới về" + gợi ý outfit =====

const newGrid = document.getElementById("new-grid");
const outfitButton = document.getElementById("outfit-button");
const outfitResult = document.getElementById("outfit-result");

// Hàng mới về: ưu tiên mỗi danh mục 1 món, tối đa 6 món
function renderNewArrivals() {
  const fresh = PRODUCTS.filter((p) => p.isNew);
  const picked = [];
  Object.keys(CATEGORIES).forEach((category) => {
    const item = fresh.find((p) => p.category === category);
    if (item) picked.push(item);
  });
  fresh.forEach((p) => {
    if (picked.length < 6 && !picked.includes(p)) picked.push(p);
  });
  newGrid.innerHTML = picked.slice(0, 6).map((p) => productCard(p)).join("");
}

// Mỗi bộ outfit gồm 1 món của từng danh mục dưới đây
const OUTFIT_SLOTS = ["quan-ao", "giay-dep", "phu-kien", "nhieu-hon"];
const OUTFIT_COMMENT_COUNT = 5; // "outfit.c0" ... "outfit.c4" trong i18n.js

let currentOutfit = [];
let outfitComment = 0;

// Vẽ bộ outfit đang có (gọi lại khi đổi ngôn ngữ: giữ nguyên các món, chỉ đổi chữ)
function renderOutfit() {
  outfitButton.textContent = t(currentOutfit.length ? "outfit.again" : "outfit.button");
  if (!currentOutfit.length) return;

  const total = currentOutfit.reduce((sum, p) => sum + p.price, 0);
  const slots = currentOutfit
    .map(
      (p) => `
      <div class="outfit-slot">
        <span class="slot-label">${categoryName(p.category)}</span>
        ${productCard(p)}
      </div>`
    )
    .join("");

  outfitResult.innerHTML = `
    <div class="outfit-grid">${slots}</div>
    <div class="outfit-footer">
      <p class="outfit-comment">${t("outfit.c" + outfitComment)}</p>
      <div class="outfit-buy">
        <span class="outfit-total">${t("outfit.total")} <strong>${formatPrice(total)}</strong></span>
        <button class="btn-primary add-outfit">${t("outfit.addAll")}</button>
      </div>
    </div>`;
}

outfitButton.addEventListener("click", () => {
  currentOutfit = OUTFIT_SLOTS.map((category) => {
    const options = PRODUCTS.filter((p) => p.category === category);
    // tránh lặp lại đúng món của lần gợi ý trước
    const previous = currentOutfit.find((p) => p.category === category);
    const pool = options.filter((p) => p !== previous);
    return pickRandom(pool.length ? pool : options);
  }).filter(Boolean); // danh mục không còn món nào: bỏ qua
  outfitComment = Math.floor(Math.random() * OUTFIT_COMMENT_COUNT);
  renderOutfit();

  // chạy lại hiệu ứng "nảy" mỗi lần bấm
  outfitResult.classList.remove("pop");
  void outfitResult.offsetWidth;
  outfitResult.classList.add("pop");
});

// Bấm trên Trang chủ: "+" thêm 1 món, "Thêm cả bộ" thêm cả outfit vào giỏ
viewHome.addEventListener("click", (event) => {
  const addButton = event.target.closest(".add-to-cart");
  if (addButton) {
    addToCart(addButton.dataset.id, addButton);
    return;
  }

  const outfitBuy = event.target.closest(".add-outfit");
  if (outfitBuy) {
    currentOutfit.forEach((p) => addToCart(p.id));
    outfitBuy.textContent = t("outfit.added");
    setTimeout(() => (outfitBuy.textContent = t("outfit.addAll")), 1500);
  }
});


// ===== Voucher: cột phải Trang chủ + ô nhắc khi rê chuột vào thẻ sản phẩm =====

const voucherPanel = document.getElementById("voucher-panel");
const voucherTitleEl = document.getElementById("voucher-title");
const voucherDesc = document.getElementById("voucher-desc");
const voucherList = document.getElementById("voucher-list");
const voucherStatus = document.getElementById("voucher-status");
const gift = document.getElementById("gift");
const giftButton = document.getElementById("gift-button");
const giftLabel = document.getElementById("gift-label");

// Mùa Giáng sinh: voucher nằm trong hộp quà. Mở rồi thì giữ nguyên tới khi đóng tab.
const GIFT_KEY = "veltra-gift-open";
let giftOpened = (() => {
  try {
    return sessionStorage.getItem(GIFT_KEY) === "1";
  } catch {
    return false;
  }
})();

// Đã tới ngày "from" chưa / đã qua ngày "until" chưa
const voucherStarted = (v) => !v.from || new Date(v.from + "T00:00:00") <= new Date();
const voucherExpired = (v) => Boolean(v.until) && new Date(v.until + "T23:59:59") < new Date();

// Voucher hiện ở cột Voucher và ô nhắc: đang trong hạn, không phải mã bí mật
function activeVouchers() {
  return VOUCHERS.filter((v) => !v.secret && voucherStarted(v) && !voucherExpired(v));
}

// Voucher dùng được cho 1 sản phẩm: mã riêng của danh mục đứng trước mã chung
function vouchersFor(p) {
  return activeVouchers()
    .filter((v) => !v.category || v.category === p.category)
    .sort((a, b) => Boolean(b.category) - Boolean(a.category));
}

// Số tiền được giảm cho một đơn có giá trị "total"
function voucherDiscount(v, total) {
  if (v.type === "percent") return Math.min(Math.round((total * v.value) / 100), v.max ?? Infinity);
  return Math.min(v.value, total);
}

// "Giảm 15%" / "Giảm 50.000đ"
function voucherShort(v) {
  return v.type === "percent"
    ? t("voucher.percentShort", { p: v.value })
    : t("voucher.amount", { v: formatPrice(v.value) });
}

// "Giảm 15%, tối đa 150.000đ"
function voucherTitle(v) {
  return v.type === "percent" && v.max
    ? t("voucher.percent", { p: v.value, max: formatPrice(v.max) })
    : voucherShort(v);
}

function renderVouchers() {
  const list = activeVouchers();
  voucherPanel.hidden = list.length === 0;
  viewHome.classList.toggle("has-vouchers", list.length > 0);

  const inGift = isChristmas() && !giftOpened;
  gift.hidden = !inGift;
  voucherList.hidden = inGift;
  voucherTitleEl.textContent = t(inGift ? "gift.title" : "voucher.title");
  voucherDesc.textContent = inGift ? t("gift.desc", { n: list.length }) : t("voucher.desc");
  giftLabel.textContent = t("gift.open");
  voucherList.innerHTML = list.map((v) => voucherTicket(v)).join("");
}

// Ngày theo ngôn ngữ đang chọn: "25/12/2026"
function formatDate(isoDate) {
  return new Date(isoDate + "T00:00:00").toLocaleDateString(LANGUAGES[lang].locale, { day: "2-digit", month: "2-digit", year: "numeric" });
}

// Nút sao chép mã: mã + biểu tượng, chép xong đổi thành "Đã chép ✓" (xử lý bấm: onVoucherCopy)
function copyButton(code, extraClass = "") {
  return `
          <button type="button" class="voucher-copy${extraClass ? " " + extraClass : ""}" data-code="${code}">
            <span class="visually-hidden">${t("voucher.copy")}</span>
            <span class="voucher-code">${code}</span>
            <span class="voucher-done" aria-hidden="true">${t("voucher.done")}</span>
            <svg class="icon-copy" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
              <rect x="8" y="8" width="12" height="12" rx="2" fill="none" stroke="currentColor" stroke-width="2"/>
              <path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" fill="none" stroke="currentColor" stroke-width="2"/>
            </svg>
            <svg class="icon-check" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
              <path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </button>`;
}

// Nút "Sửa" trên vé voucher: chỉ có khi người bán đã đăng nhập (admin.js gán lại hàm này)
let sellerVoucherTools = () => "";

// 1 vé voucher có nút bấm để sao chép mã (cột Voucher, lịch Advent, Easter egg).
// withLink: cả vé là đường dẫn tới trang "sản phẩm dùng được mã" (#voucher/<mã>);
// nút sao chép nằm phía trên đường dẫn nên vẫn bấm riêng được.
function voucherTicket(v, withLink = true) {
  const terms = [];
  if (v.min) terms.push(t("voucher.min", { v: formatPrice(v.min) }));
  if (v.category) terms.push(t("voucher.only", { cat: categoryName(v.category) }));
  if (v.until) terms.push(t("voucher.until", { d: formatDate(v.until) }));
  return `
      <li class="voucher">
        <div class="voucher-stub" aria-hidden="true">
          <span class="voucher-value">${v.type === "percent" ? v.value + "%" : v.value / 1000 + "K"}</span>
          <span class="voucher-off">${t("voucher.off")}</span>
        </div>
        <div class="voucher-body">
          <p class="voucher-title">${voucherTitle(v)}</p>
          ${terms.map((line) => `<p class="voucher-terms">${line}</p>`).join("")}
          ${withLink ? `<a class="voucher-link" href="#voucher/${v.code}">${t("voucher.view")}<span class="visually-hidden"> (${v.code})</span><span aria-hidden="true"> ›</span></a>` : ""}
          ${copyButton(v.code)}${sellerVoucherTools(v)}
        </div>
      </li>`;
}

// Mã công khai giảm nhiều nhất khi mua riêng món này (giá món đã đủ đơn tối thiểu); không có: null
function bestVoucherFor(p) {
  return vouchersFor(p)
    .filter((v) => p.price >= (v.min || 0))
    .reduce((best, v) => (!best || voucherDiscount(v, p.price) > voucherDiscount(best, p.price) ? v : best), null);
}

// Giá khi mua riêng món p với mã v: { v, save, after }; mã không dùng được cho món này: null
function voucherDeal(p, v = bestVoucherFor(p)) {
  if (!v || p.price < (v.min || 0) || (v.category && v.category !== p.category)) return null;
  const save = voucherDiscount(v, p.price);
  return { v, save, after: p.price - save };
}

// Giá trên thẻ sản phẩm, gợi ý, trang chi tiết: có mã thì giá gốc gạch ngang (nhỏ) + giá sau mã (to, nổi bật)
function priceHTML(p, deal = voucherDeal(p)) {
  if (!deal) return formatPrice(p.price);
  return `<s class="price-old"><span class="visually-hidden">${t("price.old")} </span>${formatPrice(p.price)}</s>` +
    `<span class="price-new"><span class="visually-hidden">${t("price.with", { code: deal.v.code })} </span>${formatPrice(deal.after)}</span>`;
}

// Ô nhắc voucher trên thẻ sản phẩm (hiện khi rê chuột / chọn bằng bàn phím).
// Dòng cuối: mua riêng món này đã dùng được mã nào (chọn mã giảm nhiều nhất),
// chưa đủ thì nhắc cần mua thêm bao nhiêu cho mã gần nhất.
function voucherTip(p) {
  const list = vouchersFor(p);
  if (!list.length) return "";

  const lines = list
    .slice(0, 3)
    .map((v) => `<li><span class="tip-code">${v.code}</span> ${voucherShort(v)}</li>`)
    .join("");

  const best = bestVoucherFor(p);
  let note;
  if (best) {
    note = t("tip.save", { code: best.code, v: formatPrice(voucherDiscount(best, p.price)) });
  } else {
    const next = list.reduce((a, b) => (b.min < a.min ? b : a));
    note = t("tip.more", { code: next.code, v: formatPrice(next.min - p.price) });
  }

  return `
      <div class="voucher-tip" aria-hidden="true">
        <p class="voucher-tip-title">${t("tip.title")}</p>
        <ul>${lines}</ul>
        <p class="voucher-tip-note">${note}</p>
      </div>`;
}

// Chép vào bộ nhớ tạm; trình duyệt chặn (trang không chạy qua https...) thì dùng cách cũ
async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const box = document.createElement("textarea");
    box.value = text;
    box.setAttribute("readonly", "");
    box.style.position = "fixed";
    box.style.opacity = "0";
    document.body.append(box);
    box.select();
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch {
      ok = false;
    }
    box.remove();
    return ok;
  }
}

// Bấm vào mã trên vé voucher: sao chép (dùng cho mọi nơi có vé voucher)
async function onVoucherCopy(event) {
  const button = event.target.closest(".voucher-copy");
  if (!button) return;
  const code = button.dataset.code;
  const ok = await copyText(code);
  if (document.activeElement !== button) button.focus(); // cách chép cũ làm mất focus của nút
  button.classList.toggle("copied", ok);
  voucherStatus.textContent = t(ok ? "voucher.copied" : "voucher.copyFail", { code });
  clearTimeout(button.resetTimer);
  button.resetTimer = setTimeout(() => button.classList.remove("copied"), 1500);
}

voucherList.addEventListener("click", onVoucherCopy);
detailDeal.addEventListener("click", onVoucherCopy); // mã dưới giá ở trang chi tiết


// ===== Trang voucher (#voucher/<mã>): các sản phẩm dùng được 1 mã =====
// Mã riêng của 1 danh mục: chỉ hiện sản phẩm thuộc danh mục đó. Mỗi thẻ có nhãn:
// mua riêng món đó đã đủ điều kiện -> số tiền được giảm, chưa đủ -> cần mua thêm bao nhiêu.
// Xếp theo giá từ cao xuống: món dùng được mã ngay đứng trước, rồi tới món thiếu ít nhất.

const voucherPageTitle = document.getElementById("voucher-page-title");
const voucherPageCount = document.getElementById("voucher-page-count");
const voucherPageDesc = document.getElementById("voucher-page-desc");
const voucherPageCart = document.getElementById("voucher-page-cart");
const voucherPageTicket = document.getElementById("voucher-page-ticket");
const voucherPageGrid = document.getElementById("voucher-page-grid");
const voucherPageHome = document.getElementById("voucher-page-home");

// Voucher đang xem: phải có thật và đang trong thời gian dùng (mã bí mật cũng được)
function pageVoucher() {
  const code = voucherCodeInHash();
  const v = VOUCHERS.find((x) => x.code === code);
  return v && voucherStarted(v) && !voucherExpired(v) ? v : null;
}

function voucherProducts(v) {
  return PRODUCTS.filter((p) => !v.category || p.category === v.category).sort((a, b) => b.price - a.price);
}

function voucherBadge(v, p) {
  const ok = p.price >= (v.min || 0);
  const text = ok
    ? t("vpage.save", { v: formatPrice(voucherDiscount(v, p.price)) })
    : t("vpage.more", { v: formatPrice(v.min - p.price) });
  return `<span class="card-badge${ok ? " ok" : ""}">${text}</span>`;
}

// Dòng tình trạng giỏ hàng với mã này (vẽ lại mỗi khi giỏ thay đổi)
function renderVoucherCart() {
  const v = pageVoucher();
  if (viewVoucher.hidden || !v) return;
  const result = checkVoucher(v.code, cartLines());
  const eligible = orderSubtotal(cartLines().filter((l) => !v.category || l.product.category === v.category));
  let key = "vpage.cartEmpty";
  let vars = {};
  const usable = Boolean(result.voucher) && eligible > 0; // mã không cần đơn tối thiểu: giỏ trống vẫn chưa tính
  if (usable) {
    key = "vpage.cartOk";
    vars = { v: formatPrice(result.discount) };
  } else if (eligible > 0) {
    key = "vpage.cartMore";
    vars = { v: formatPrice(v.min - eligible) };
  }
  voucherPageCart.textContent = t(key, vars);
  voucherPageCart.classList.toggle("ok", usable);
}

function renderVoucherPage() {
  const v = pageVoucher();
  voucherPageTicket.hidden = !v;
  voucherPageCart.hidden = !v;
  voucherPageHome.hidden = Boolean(v);

  if (!v) {
    // mã gõ sai, chưa tới ngày hoặc đã hết hạn
    voucherPageTitle.textContent = t("vpage.missing");
    voucherPageCount.textContent = "";
    voucherPageDesc.textContent = t("vpage.missingDesc");
    voucherPageTicket.innerHTML = "";
    voucherPageGrid.innerHTML = "";
    return;
  }

  const list = voucherProducts(v);
  voucherPageTitle.innerHTML = t("vpage.title", { code: `<span class="voucher-page-code">${v.code}</span>` });
  voucherPageCount.textContent = t("shop.count", { n: list.length });
  voucherPageDesc.textContent = [
    v.category ? t("vpage.cat", { cat: categoryName(v.category) }) : t("vpage.all"),
    v.min ? t("vpage.badges") : "",
    t("vpage.how"),
  ].filter(Boolean).join(" ");
  voucherPageTicket.innerHTML = voucherTicket(v, false);
  voucherPageGrid.innerHTML = list.map((p) => productCard(p, voucherBadge(v, p), voucherDeal(p, v))).join("");
  renderVoucherCart();
}

voucherPageTicket.addEventListener("click", onVoucherCopy);

voucherPageGrid.addEventListener("click", (event) => {
  const addButton = event.target.closest(".add-to-cart");
  if (addButton) addToCart(addButton.dataset.id, addButton);
});


// ===== Giáng sinh: hộp quà voucher + tuyết rơi =====
// Mùa Giáng sinh do head.js bật (data-season="christmas"),
// trang trí nằm trong christmas.css.

// Bấm hộp quà: hộp nảy, nắp bay, ngôi sao bung ra, rồi voucher lần lượt hiện
giftButton.addEventListener("click", () => {
  if (giftButton.classList.contains("opening")) return;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  giftButton.classList.add("opening");
  if (!reduce) {
    const box = giftButton.querySelector(".gift-art").getBoundingClientRect();
    for (let i = 0; i < 16; i++) {
      createSparkle(box.left + box.width * (0.15 + Math.random() * 0.7), box.top + box.height * (0.2 + Math.random() * 0.3));
    }
  }
  setTimeout(() => {
    giftOpened = true;
    try {
      sessionStorage.setItem(GIFT_KEY, "1");
    } catch {
      // trình duyệt chặn lưu: hộp quà vẫn mở trong lần xem này
    }
    giftButton.classList.remove("opening");
    voucherList.classList.add("reveal");
    renderVouchers();
    voucherList.focus({ preventScroll: true }); // nút vừa bấm đã ẩn: đưa focus tới danh sách voucher
    setTimeout(() => voucherList.classList.remove("reveal"), 1000);
  }, reduce ? 0 : 650);
});

// Rừng thông phía sau nền, lắc lư (màu và chuyển động trong christmas.css).
// Mỗi cây: [vị trí giữa thân theo % chiều ngang, chiều cao px, số giây cho 1 lần lắc]
const PINES = [
  [1, 230, 3.6], [6, 165, 4.2], [11, 265, 3.3], [17, 190, 3.9], [23, 150, 4.5], [29, 240, 3.5],
  [36, 180, 4.1], [43, 215, 3.7], [50, 160, 4.4], [57, 255, 3.4], [64, 175, 4.0], [71, 225, 3.6],
  [78, 160, 4.3], [85, 250, 3.4], [92, 185, 3.8], [98, 225, 3.7],
];
// Thân cây trong khung 100 x 160 (phía trên chừa 16 đơn vị cho ngôi sao trên đỉnh)
const PINE_PATH = "M50 0L66 30H58L78 62H68L90 98H78L100 134H56V160H44V134H0L22 98H10L32 62H22L42 30H34Z";
// Rừng thông (sáng): đèn trên cây, 2 nhóm nhấp nháy lệch nhịp. Mỗi đèn: [x, y, kiểu màu 1–3]
// (màu của từng kiểu nằm trong christmas.css: .pine-light-1 ... 3)
const PINE_LIGHTS = [
  [[44, 26, 1], [64, 58, 2], [28, 92, 3], [60, 92, 1], [18, 128, 2], [52, 128, 1], [84, 128, 3]],
  [[57, 22, 2], [36, 56, 1], [52, 46, 3], [44, 84, 2], [74, 88, 1], [34, 122, 3], [68, 122, 2]],
];
// Ngôi sao trên đỉnh (cả 2 giao diện, bấm được: Easter egg)
const PINE_STAR = "M50-14 52.2-8.1 58.6-7.8 53.6-3.8 55.3 2.3 50-1.2 44.7 2.3 46.4-3.8 41.4-7.8 47.8-8.1Z";

// Tuyết phủ trên cây (Rừng thông): 1 chỏm trên ngọn + 1 viền tuyết rủ xuống dưới mép mỗi tầng lá
function snowEdge(x1, x2, y) {
  const n = Math.round((x2 - x1) / 6);
  const step = (x2 - x1) / n;
  let d = `M${x1} ${y - 2.5}H${x2}V${y}`;
  for (let i = 0; i < n; i++) {
    const x = x2 - i * step;
    d += `Q${(x - step / 2).toFixed(1)} ${y + (i % 2 ? 3.5 : 5.5)} ${(x - step).toFixed(1)} ${y}`;
  }
  return d + "Z";
}
const PINE_SNOW = "M50 0L57.5 14Q53.8 11.5 50 14.5Q46.2 11.5 42.5 14Z" + snowEdge(34, 66, 30) + snowEdge(22, 78, 62) + snowEdge(10, 90, 98);

function pineDeco() {
  const lights = PINE_LIGHTS.map(
    (group, i) =>
      `<g class="pine-lights ${i ? "b" : "a"}">${group
        .map(([x, y, kind]) => `<g class="pine-light-${kind}"><circle cx="${x}" cy="${y}" r="6" opacity=".35"/><circle cx="${x}" cy="${y}" r="3"/></g>`)
        .join("")}</g>`
  );
  return `<g class="pine-deco"><path class="pine-snow" d="${PINE_SNOW}"/>${lights.join("")}<path class="pine-star" d="${PINE_STAR}"/></g>`;
}

// Rừng thông và tuyết luôn được tạo sẵn; christmas.css chỉ cho hiện khi đang trang trí Giáng sinh
// (đổi giao diện ở menu là thấy ngay, không cần tải lại trang).
{
  const forest = document.createElement("div");
  forest.className = "xmas-forest";
  forest.setAttribute("aria-hidden", "true");
  const deco = pineDeco();
  forest.innerHTML = PINES.map(
    ([x, h, sway], i) =>
      `<svg class="pine" viewBox="0 -16 100 176" style="--x:${x}%; --h:${h}px; animation-duration:${sway}s; animation-delay:${-i * 0.7}s"><path d="${PINE_PATH}"/>${deco}</svg>`
  ).join("");
  document.body.prepend(forest); // cây che lên quả châu góc dưới phải nhờ z-index (christmas.css), không nhờ thứ tự
}

// Cúc áo nhỏ trôi chậm phía sau nền (giao diện Sáng / Tối, style.css ẩn khi trang trí Giáng sinh).
// Mỗi cúc: cỡ, màu, kiểu lỗ + chỉ khâu và 3 điểm dừng ngẫu nhiên; phần lớn điểm dừng ở 2 bên lề
// để cúc hay lộ ra ở chỗ trống thay vì nằm khuất sau các ô.
{
  const BUTTONS = 9;
  const FOUR_HOLES = [[15.5, 15.5], [24.5, 15.5], [15.5, 24.5], [24.5, 24.5]];
  const KINDS = [
    { holes: FOUR_HOLES, thread: "M15.5 15.5L24.5 24.5M24.5 15.5L15.5 24.5" }, // 4 lỗ, chỉ chéo
    { holes: FOUR_HOLES, thread: "M15.5 15.5H24.5M15.5 24.5H24.5" }, // 4 lỗ, chỉ song song
    { holes: [[15, 20], [25, 20]], thread: "M15 20H25" }, // 2 lỗ
  ];
  const randomX = () => {
    const r = Math.random();
    if (r < 0.35) return 1 + Math.random() * 10; // lề trái
    if (r < 0.7) return 87 + Math.random() * 10; // lề phải
    return Math.random() * 96; // bất kỳ (đi ngang sau các ô)
  };
  const layer = document.createElement("div");
  layer.className = "drift-buttons";
  layer.setAttribute("aria-hidden", "true");
  layer.innerHTML = Array.from({ length: BUTTONS }, (_, i) => {
    const kind = KINDS[i % KINDS.length];
    const time = 60 + Math.random() * 40;
    const vars = {
      "--size": `${Math.round(22 + Math.random() * 18)}px`,
      "--c": `var(--dot-${(i % 5) + 1})`,
      "--time": `${time.toFixed(1)}s`,
      "--turn": `${Math.random() < 0.5 ? -360 : 360}deg`, // tròn 1 vòng: hết vòng lặp không bị giật góc
    };
    for (let k = 0; k < 3; k++) {
      vars[`--x${k}`] = `${randomX().toFixed(1)}vw`;
      vars[`--y${k}`] = `${(2 + Math.random() * 92).toFixed(1)}vh`;
    }
    const style = Object.entries(vars).map(([k, v]) => `${k}:${v}`).join(";");
    const holes = kind.holes.map(([x, y]) => `<circle class="hole" cx="${x}" cy="${y}" r="3"/>`).join("");
    return (
      `<svg class="drift-button" viewBox="0 0 40 40" style="${style}; animation-delay:${(-Math.random() * time).toFixed(1)}s">` +
      `<circle cx="20" cy="20" r="20" fill="currentColor"/>` +
      // gờ nổi quanh mép (viền sáng) + rãnh lòng cúc (viền tối)
      `<circle cx="20" cy="20" r="17.5" fill="none" stroke="#fff" stroke-opacity=".2" stroke-width="1.6"/>` +
      `<circle cx="20" cy="20" r="14.5" fill="none" stroke="#000" stroke-opacity=".2" stroke-width="1.4"/>` +
      `${holes}<path class="thread-shade" d="${kind.thread}"/><path class="thread" d="${kind.thread}"/></svg>`
    );
  }).join("");
  document.body.prepend(layer);
}

// Tuyết rơi: 60 bông (giao diện sáng chỉ hiện một nửa), tắt được và nhớ lựa chọn
const SNOW_KEY = "veltra-snow";
const SNOW_FLAKES = 60;
const snowButton = document.getElementById("snow-button");

function snowOn() {
  return document.documentElement.dataset.snow !== "off";
}

function renderSnowButton() {
  snowButton.innerHTML = `<span aria-hidden="true">❄</span> ${t(snowOn() ? "xmas.snowOff" : "xmas.snowOn")}`;
}

{
  const layer = document.createElement("div");
  layer.className = "snow";
  layer.setAttribute("aria-hidden", "true");
  for (let i = 0; i < SNOW_FLAKES; i++) {
    const flake = document.createElement("span");
    const duration = 9 + Math.random() * 10;
    flake.style.left = Math.random() * 100 + "%";
    flake.style.opacity = 0.55 + Math.random() * 0.45;
    flake.style.setProperty("--size", 3 + Math.random() * 6 + "px");
    flake.style.setProperty("--drift", (Math.random() - 0.5) * 120 + "px");
    flake.style.animationDuration = duration + "s";
    flake.style.animationDelay = -Math.random() * duration + "s"; // bắt đầu giữa chừng: tuyết phủ sẵn cả màn hình
    layer.append(flake);
  }
  document.body.append(layer);
}

snowButton.addEventListener("click", () => {
  const turnOff = snowOn();
  if (turnOff) document.documentElement.dataset.snow = "off";
  else delete document.documentElement.dataset.snow;
  try {
    localStorage.setItem(SNOW_KEY, turnOff ? "off" : "on");
  } catch {
    // trình duyệt chặn lưu: vẫn tắt/bật được trong lần xem này
  }
  renderSnowButton();
});


// ===== Lịch Advent: 24 ô quà trên Trang chủ (nội dung từng ô: ADVENT ở đầu file) =====

const advent = document.getElementById("advent");
const adventDoors = document.getElementById("advent-doors");
const adventReveal = document.getElementById("advent-reveal");
const adventProgress = document.getElementById("advent-progress");
const adventToggle = document.getElementById("advent-toggle");
const adventToggleProgress = document.getElementById("advent-toggle-progress");

// Điện thoại: lịch thu thành 1 nút, bấm để hiện / ẩn (phần ẩn nằm trong christmas.css, máy tính luôn hiện cả lịch)
adventToggle.addEventListener("click", () => {
  const open = advent.classList.toggle("is-open");
  adventToggle.setAttribute("aria-expanded", String(open));
});

// Thứ tự các ô trên lịch: xáo trộn như lịch Advent thật (ô của hôm nay luôn phát sáng cho dễ tìm)
const ADVENT_ORDER = [7, 15, 1, 22, 10, 18, 3, 24, 12, 5, 20, 9, 14, 2, 17, 11, 23, 6, 19, 4, 13, 21, 8, 16];
const ADVENT_KEY = "veltra-advent-" + ADVENT_YEAR; // các ô đã mở (nhớ trong trình duyệt)
// Biểu tượng bên trong ô đã mở (currentColor = --xmas-accent, ruy băng = --xmas-metal: xem christmas.css)
const ADVENT_ICONS = {
  // vé voucher có dấu %
  voucher: `<svg viewBox="0 0 24 24"><path fill="currentColor" d="M2 7.5A1.5 1.5 0 0 1 3.5 6h17A1.5 1.5 0 0 1 22 7.5V10a2 2 0 0 0 0 4v2.5a1.5 1.5 0 0 1-1.5 1.5h-17A1.5 1.5 0 0 1 2 16.5V14a2 2 0 0 0 0-4Z"/><path d="M16 7v10" stroke="#fff" stroke-width="1.4" stroke-dasharray="1.6 1.6"/><circle cx="7.5" cy="10" r="1.3" fill="#fff"/><circle cx="11.5" cy="14" r="1.3" fill="#fff"/><path d="M11.6 9.4 7.4 14.6" stroke="#fff" stroke-width="1.4" stroke-linecap="round"/></svg>`,
  // móc treo đồ: mẹo phối đồ
  tip: `<svg viewBox="0 0 24 24"><path d="M10 5.5a2 2 0 1 1 2.6 1.9c-.4.1-.6.5-.6.9V9.5l8.3 5.4c.8.5.4 1.6-.5 1.6H4.2c-.9 0-1.3-1.1-.5-1.6L12 9.5" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  // hộp quà: gợi ý sản phẩm
  pick: `<svg viewBox="0 0 24 24"><rect x="3.5" y="10" width="17" height="10.5" rx="1.5" fill="currentColor"/><rect x="2.5" y="7" width="19" height="4" rx="1" fill="currentColor"/><path d="M12 7v13.5" stroke="var(--xmas-metal)" stroke-width="2.2"/><path d="M12 7C10.5 4 7 3.5 7 5.8 7 7 9.5 7 12 7s5 0 5-1.2C17 3.5 13.5 4 12 7Z" fill="none" stroke="var(--xmas-metal)" stroke-width="1.6"/></svg>`,
};

let adventOpened = new Set(loadJSON(ADVENT_KEY, []));
let adventShown = 0;  // ô đang xem nội dung (0 = chưa chọn ô nào)
let adventLocked = 0; // ô chưa tới ngày vừa bị bấm (hiện lời hẹn)

// Hôm nay là ngày mấy của lịch: 1–25 trong tháng 12 năm ADVENT_YEAR, ngoài khoảng đó = 0
function adventToday() {
  const now = new Date();
  if (now.getFullYear() !== ADVENT_YEAR || now.getMonth() !== 11 || now.getDate() > 25) return 0;
  return now.getDate();
}

const adventType = (day) => Object.keys(ADVENT[day])[0]; // "voucher" | "tip" | "pick"
const adventDate = (day) => formatDate(`${ADVENT_YEAR}-12-${String(day).padStart(2, "0")}`);

function renderAdvent() {
  const today = adventToday();
  const show = isChristmas() && today > 0;
  advent.hidden = !show;
  viewHome.classList.toggle("has-advent", show);
  if (!show) return;

  // quay lại trong ngày, ô hôm nay đã mở: hiện sẵn quà của hôm nay
  if (!adventShown && !adventLocked && adventOpened.has(today)) adventShown = today;

  adventProgress.textContent = adventToggleProgress.textContent = t("advent.progress", { n: adventOpened.size });
  adventDoors.innerHTML = ADVENT_ORDER.map((day) => {
    const state = day > today ? "locked" : adventOpened.has(day) ? "open" : "ready";
    const label = t("advent.door." + state, { d: day, date: adventDate(day) });
    const classes = ["advent-door", state, day === today ? "today" : "", day === adventShown ? "selected" : ""].join(" ").trim();
    return `
      <li><button type="button" class="${classes}" data-day="${day}" aria-label="${escapeHTML(label)}"
        aria-controls="advent-reveal"${state === "locked" ? ' aria-disabled="true"' : ""}>
        <span class="door-inside" aria-hidden="true">${ADVENT_ICONS[adventType(day)]}<small>${day}</small></span>
        <span class="door-front" aria-hidden="true"><span class="door-num">${day}</span></span>
      </button></li>`;
  }).join("");
  renderAdventReveal();
}

// Nội dung bên dưới lịch: quà của ô đang chọn, lời hẹn (ô chưa tới ngày) hoặc lời nhắc mở ô hôm nay
function renderAdventReveal() {
  const today = adventToday();
  if (adventLocked) {
    adventReveal.innerHTML = `<p class="advent-hint">⏳ ${t("advent.locked", { d: adventLocked, date: adventDate(adventLocked) })}</p>`;
    return;
  }
  if (!adventShown) {
    adventReveal.innerHTML = `<p class="advent-hint">${today <= 24 ? t("advent.hint", { d: today }) : t("advent.hintEnd")}</p>`;
    return;
  }

  const day = adventShown;
  const item = ADVENT[day];
  const type = adventType(day);
  let body = "";
  if (type === "voucher") {
    const v = VOUCHERS.find((x) => x.code === item.voucher);
    if (v) body = `<ul class="voucher-list advent-ticket">${voucherTicket(v)}</ul><p class="advent-note">${t("advent.voucherNote")}</p>`;
  } else if (type === "tip") {
    body = `<p class="advent-tip">${t("advent.tip" + item.tip)}</p>`;
  } else {
    const p = findProduct(item.pick) || PRODUCTS.find((x) => x.isNew); // món gợi ý đã bị xoá: đổi sang 1 món mới
    if (p) body = `<div class="advent-pick">${productCard(p)}<p class="advent-note">${t("advent.pickNote")}</p></div>`;
  }
  let next = "";
  if (day === today) next = `<p class="advent-next">${today < 24 ? t("advent.next", { d: today + 1 }) : t("advent.done")}</p>`;

  adventReveal.innerHTML = `
    <div class="advent-card is-${type}">
      <p class="advent-day">${t("advent.day", { d: day })} · ${t("advent." + type)}</p>
      ${body}${next}
    </div>`;
}

// Vẽ lại lịch nhưng giữ focus ở ô vừa bấm, rồi cho phần quà "nảy" lên
function showAdventDay(day) {
  renderAdvent();
  adventDoors.querySelector(`[data-day="${day}"]`)?.focus({ preventScroll: true });
  adventReveal.classList.remove("pop");
  void adventReveal.offsetWidth;
  adventReveal.classList.add("pop");
  const box = adventReveal.getBoundingClientRect();
  if (box.bottom > innerHeight || box.top < 0) adventReveal.scrollIntoView({ block: "nearest", behavior: "smooth" });
}

adventDoors.addEventListener("click", (event) => {
  const door = event.target.closest(".advent-door");
  if (!door || door.classList.contains("opening")) return;
  const day = Number(door.dataset.day);

  // chưa tới ngày: cửa lắc đầu + lời hẹn
  if (door.classList.contains("locked")) {
    adventLocked = day;
    adventShown = 0;
    renderAdventReveal();
    adventDoors.querySelector(".selected")?.classList.remove("selected");
    door.classList.remove("shake");
    void door.offsetWidth;
    door.classList.add("shake");
    return;
  }

  adventLocked = 0;
  if (adventOpened.has(day)) {
    adventShown = day;
    showAdventDay(day);
    return;
  }

  // ô mới: cánh cửa bật mở, kẹo bánh bung ra, rồi hiện quà
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  door.classList.add("opening");
  if (!reduce) {
    const box = door.getBoundingClientRect();
    for (let i = 0; i < 10; i++) {
      createSparkle(box.left + box.width * Math.random(), box.top + box.height * (0.2 + Math.random() * 0.6));
    }
  }
  setTimeout(() => {
    adventOpened.add(day);
    saveJSON(ADVENT_KEY, [...adventOpened]);
    adventShown = day;
    showAdventDay(day);
  }, reduce ? 0 : 600);
});

adventReveal.addEventListener("click", onVoucherCopy);


// ===== Easter egg: bấm ngôi sao trên đỉnh cây thông (hoặc gõ "hohoho") =====
// Ông già Noel kéo xe tuần lộc bay ngang màn hình và thả xuống mã bí mật EGG_CODE (có trong VOUCHERS).
// Rừng thông nằm sau nội dung nên chỉ bấm được ngôi sao ở chỗ trống (nền trang).

const EGG_CODE = "HOHOHO";
const eggCard = document.getElementById("egg-card");
let santaFlying = false;

// 1 chú tuần lộc (hướng sang phải), chân trước sau phi nước đại
const SANTA_DEER = `<g class="deer">
  <path d="M6 22l-6-5 3 8z" fill="#8B5A2B"/>
  <path d="M38 31l10 6M34 32l6 11M14 31L3 35M18 32l-7 11" stroke="#7A4A22" stroke-width="3.6" stroke-linecap="round" fill="none"/>
  <ellipse cx="24" cy="26" rx="19" ry="8.5" fill="#8B5A2B"/>
  <path d="M34 24l8-16 8 2-6 18z" fill="#8B5A2B"/>
  <path d="M47 2 43-8M44.5-4 39-6M51 1l2-10M52.5-5 57-7" stroke="#5C3A1E" stroke-width="2.2" stroke-linecap="round" fill="none"/>
  <ellipse cx="51" cy="8" rx="8.5" ry="5" fill="#8B5A2B" transform="rotate(18 51 8)"/>
  <ellipse cx="45" cy="4" rx="3.5" ry="1.8" fill="#6B4423" transform="rotate(-30 45 4)"/>
  <circle cx="58.5" cy="11" r="2" fill="#3B2412"/>
  <circle cx="51" cy="6.5" r="1.1" fill="#1F1F1F"/>
  <path d="M33 21q5 6 11 1" stroke="#B3202E" stroke-width="2.5" fill="none"/>
  <circle cx="38" cy="25" r="2" fill="#D9B45A"/>
</g>`;

// Xe trượt + ông già Noel + bao quà, dây cương nối tới 2 tuần lộc
const SANTA_SVG = `<svg viewBox="0 -14 340 104">
  <path d="M96 29q54 20 116 14 38-4 70-9" stroke="#D9B45A" stroke-width="1.6" fill="none"/>
  <g transform="translate(170 18)">${SANTA_DEER}</g>
  <g transform="translate(240 8)">${SANTA_DEER}</g>
  <path d="M14 50Q6 26 22 18q10-5 16 2 10 12 4 30z" fill="#0B7352"/>
  <rect x="30" y="26" width="16" height="16" rx="2" fill="#B3202E"/>
  <rect x="36.5" y="26" width="3" height="16" fill="#D9B45A"/>
  <path d="M48 56q-2-26 14-29 16-2 20 15l2 14z" fill="#C62B36"/>
  <rect x="48" y="46" width="35" height="5" fill="#2A1A12"/>
  <rect x="62" y="45" width="7" height="7" rx="1" fill="none" stroke="#D9B45A" stroke-width="1.6"/>
  <path d="M76 36q12-2 19-7" stroke="#C62B36" stroke-width="6" stroke-linecap="round" fill="none"/>
  <circle cx="96" cy="29" r="3.6" fill="#FFFFFF"/>
  <circle cx="68" cy="18" r="7.5" fill="#F2C29B"/>
  <path d="M60 18q0 15 9 16 9-2 8-16-8 5-17 0z" fill="#FFFFFF"/>
  <path d="M60 15h17Q76 2 63 0q-9 0-14 8z" fill="#C62B36"/>
  <rect x="58.5" y="12.5" width="20" height="5" rx="2.5" fill="#FFFFFF"/>
  <circle cx="49" cy="8" r="3.8" fill="#FFFFFF"/>
  <path d="M6 54q-2-10 8-10h24q6 12 20 12h36q10 0 10-12h6q2 28-18 28H22Q6 72 6 54z" fill="#B3202E"/>
  <path d="M10 62h94" stroke="#D9B45A" stroke-width="2.5"/>
  <path d="M20 72l3 10M88 72l-3 10" stroke="#D9B45A" stroke-width="3" stroke-linecap="round"/>
  <path d="M0 82h100q14 0 16-12" stroke="#D9B45A" stroke-width="3.5" fill="none" stroke-linecap="round"/>
</svg>`;

const EGG_GIFT_SVG = `<svg viewBox="0 0 40 40"><rect x="4" y="14" width="32" height="24" rx="3" fill="#B3202E"/><rect x="2" y="9" width="36" height="8" rx="2" fill="#C92B3A"/><rect x="17" y="9" width="6" height="29" fill="#D9B45A"/><path d="M20 9Q10-2 8 6q0 4 12 3Q30-2 32 6q0 4-12 3" fill="none" stroke="#D9B45A" stroke-width="2.5"/></svg>`;

function eggVoucher() {
  const v = VOUCHERS.find((x) => x.code === EGG_CODE);
  return v && voucherStarted(v) && !voucherExpired(v) ? v : null;
}

function renderEggCard() {
  const v = eggVoucher();
  if (!v) return;
  eggCard.innerHTML = `
    <button type="button" class="icon-button egg-close" aria-label="${escapeHTML(t("common.close"))}">✕</button>
    <p id="egg-title" class="egg-title">🎅 ${t("egg.title")}</p>
    <p class="egg-desc">${t("egg.desc")}</p>
    <ul class="voucher-list">${voucherTicket(v)}</ul>`;
}

function showEggCard() {
  if (!eggVoucher()) return; // mã đã hết hạn: ông già Noel chỉ bay qua chào
  renderEggCard();
  eggCard.hidden = false;
  eggCard.classList.remove("pop");
  void eggCard.offsetWidth;
  eggCard.classList.add("pop");
  eggCard.focus({ preventScroll: true });
}

eggCard.addEventListener("click", (event) => {
  // nút đóng, hoặc bấm vào vé để sang trang sản phẩm dùng được mã: cất thẻ đi
  if (event.target.closest(".egg-close, .voucher-link")) eggCard.hidden = true;
  else onVoucherCopy(event);
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !eggCard.hidden) eggCard.hidden = true;
});

// Món quà rơi từ xe trượt xuống giữa màn hình, chạm đất thì hiện thẻ voucher
function dropGift(santa) {
  const from = santa.getBoundingClientRect();
  const x0 = from.left + from.width * 0.15;
  const y0 = from.top + from.height * 0.55;
  const x1 = innerWidth / 2 - 22;
  const y1 = innerHeight - 190;
  const gift = document.createElement("div");
  gift.className = "egg-gift";
  gift.setAttribute("aria-hidden", "true");
  gift.innerHTML = EGG_GIFT_SVG;
  document.body.append(gift);
  const fall = gift.animate(
    [
      { transform: `translate(${x0}px, ${y0}px) rotate(0deg)` },
      { transform: `translate(${(x0 + x1) / 2}px, ${y0 + (y1 - y0) * 0.25}px) rotate(200deg)` },
      { transform: `translate(${x1}px, ${y1}px) rotate(360deg)` },
    ],
    { duration: 1100, easing: "ease-in" }
  );
  fall.onfinish = () => {
    gift.remove();
    for (let i = 0; i < 14; i++) createSparkle(x1 + 22 + (Math.random() - 0.5) * 60, y1 + 22 + (Math.random() - 0.5) * 40);
    showEggCard();
  };
}

function startSanta() {
  if (santaFlying || !isChristmas()) return;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
    showEggCard();
    return;
  }
  santaFlying = true;
  const santa = document.createElement("div");
  santa.className = "santa";
  santa.setAttribute("aria-hidden", "true");
  santa.innerHTML = `<span class="santa-hoho">Ho ho ho!</span>${SANTA_SVG}`;
  document.body.append(santa);

  // vệt kẹo bánh rơi sau xe trượt
  const trail = setInterval(() => {
    const box = santa.getBoundingClientRect();
    createSparkle(box.left + box.width * 0.08, box.top + box.height * 0.8);
  }, 90);
  setTimeout(() => dropGift(santa), 2600);
  santa.addEventListener("animationend", (event) => {
    if (event.target !== santa) return;
    clearInterval(trail);
    santa.remove();
    santaFlying = false;
  });
}

// Chỗ bấm là nền trang (không phải nội dung)? Ngôi sao nằm dưới vị trí đó?
function onBackground(target) {
  return target === document.documentElement || target === document.body || target.matches(".page, .content, .view");
}

function starAt(x, y) {
  if (!isChristmas()) return null;
  for (const star of document.querySelectorAll(".pine-star")) {
    const box = star.getBoundingClientRect();
    if (box.width && x >= box.left - 8 && x <= box.right + 8 && y >= box.top - 8 && y <= box.bottom + 8) return star;
  }
  return null;
}

document.addEventListener("click", (event) => {
  if (!onBackground(event.target)) return;
  const star = starAt(event.clientX, event.clientY);
  if (!star) return;
  const box = star.getBoundingClientRect();
  for (let i = 0; i < 8; i++) createSparkle(box.left + box.width / 2, box.top + box.height / 2);
  startSanta();
});

// Rê chuột lên ngôi sao: con trỏ thành bàn tay, ngôi sao sáng hơn
let starHoverFrame = 0;
let hoveredStar = null;
document.addEventListener("pointermove", (event) => {
  if (starHoverFrame) return;
  starHoverFrame = requestAnimationFrame(() => {
    starHoverFrame = 0;
    const star = onBackground(event.target) ? starAt(event.clientX, event.clientY) : null;
    if (star === hoveredStar) return;
    hoveredStar?.classList.remove("hover");
    star?.classList.add("hover");
    hoveredStar = star;
    document.documentElement.classList.toggle("star-hover", Boolean(star));
  });
});

// Gõ "hohoho" ở bất cứ đâu (trừ ô nhập chữ) cũng gọi được ông già Noel
let typedKeys = "";
document.addEventListener("keydown", (event) => {
  if (event.key.length !== 1 || event.ctrlKey || event.metaKey || event.altKey) return;
  if (event.target.closest?.("input, textarea, select, [contenteditable]")) return;
  typedKeys = (typedKeys + event.key.toLowerCase()).slice(-6);
  if (typedKeys === "hohoho") {
    typedKeys = "";
    startSanta();
  }
});


// ===== Profile: avatar + tên người mua (nhớ trong trình duyệt) =====

const PROFILE_KEY = "veltra-profile";
const profileButton = document.getElementById("profile-button");
const profileDialog = document.getElementById("profile-dialog");
const profileForm = document.getElementById("profile-form");
const avatarImg = document.getElementById("avatar-img");
const avatarDefault = document.getElementById("avatar-default");
const greetingName = document.getElementById("greeting-name");
const previewImg = document.getElementById("preview-img");
const previewDefault = document.getElementById("preview-default");
const photoInput = document.getElementById("photo-input");
const photoRemove = document.getElementById("photo-remove");
const nameInput = document.getElementById("name-input");

let profile = loadJSON(PROFILE_KEY, {});
if (typeof profile !== "object" || Array.isArray(profile)) profile = {};
let draftPhoto = null; // ảnh đang chọn trong hộp hồ sơ, chưa bấm Lưu

function showPhoto(img, fallback, photo) {
  if (photo) {
    img.src = photo;
    img.hidden = false;
    fallback.style.display = "none";
  } else {
    img.removeAttribute("src");
    img.hidden = true;
    fallback.style.display = "";
  }
}

// Tên hiển thị: tên trong hồ sơ, nếu chưa đặt thì lấy tên tài khoản đang đăng nhập
function displayName() {
  return profile.name || session?.name || "";
}

function renderProfile() {
  showPhoto(avatarImg, avatarDefault, profile.photo);
  const name = displayName();
  greetingName.textContent = name || t("greeting.you");
  const label = name ? t("profile.named", { name }) : t("profile.title");
  profileButton.setAttribute("aria-label", label);
  profileButton.title = label;
}

profileButton.addEventListener("click", () => {
  draftPhoto = profile.photo || null;
  nameInput.value = profile.name || "";
  showPhoto(previewImg, previewDefault, draftPhoto);
  profileDialog.showModal();
});

// Chọn ảnh -> cắt vuông giữa ảnh, thu nhỏ còn 192px để lưu gọn
photoInput.addEventListener("change", () => {
  const file = photoInput.files[0];
  photoInput.value = "";
  if (!file || !file.type.startsWith("image/")) return;

  const url = URL.createObjectURL(file);
  const image = new Image();
  image.onload = () => {
    const side = Math.min(image.width, image.height);
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 192;
    canvas.getContext("2d").drawImage(
      image,
      (image.width - side) / 2, (image.height - side) / 2, side, side,
      0, 0, 192, 192
    );
    draftPhoto = canvas.toDataURL("image/jpeg", 0.85);
    showPhoto(previewImg, previewDefault, draftPhoto);
    URL.revokeObjectURL(url);
  };
  image.onerror = () => URL.revokeObjectURL(url);
  image.src = url;
});

photoRemove.addEventListener("click", () => {
  draftPhoto = null;
  showPhoto(previewImg, previewDefault, null);
});

profileForm.addEventListener("submit", (event) => {
  event.preventDefault();
  profile = { name: nameInput.value.trim(), photo: draftPhoto };
  saveJSON(PROFILE_KEY, profile);
  renderProfile();
  profileDialog.close();
});


// ===== Account: đăng nhập / đăng ký (bản thử nghiệm, lưu trong trình duyệt) =====
// Tài khoản: { "<email hoặc sđt>": { name, salt, hash, created } }
// Tài khoản kinh doanh có khoá "kinh-doanh:<email hoặc sđt>", nên 1 email có thể có cả 2 loại tài khoản.
// Đăng nhập tài khoản kinh doanh thì có thêm nút "Người bán" (menu, trang Tài khoản, cuối trang).
// Mật khẩu không lưu dạng chữ thường mà lưu mã băm PBKDF2 (kèm salt ngẫu nhiên, lặp "rounds" lần để dò rất chậm).
// Tài khoản tạo từ trước chưa có "rounds" (băm SHA-256 một lần): tự chuyển sang kiểu mới ở lần đăng nhập kế tiếp.
// Phiên đăng nhập: localStorage nếu "Ghi nhớ đăng nhập", không thì sessionStorage (đóng tab là thoát).
// Các lớp bảo vệ này chạy ngay trong trình duyệt: chặn người dùng chung máy đoán mật khẩu, không thay được máy chủ.

const ACCOUNTS_KEY = "veltra-accounts";
const SESSION_KEY = "veltra-session";
const TRIES_KEY = "veltra-login-tries"; // { "<khoá tài khoản>": { n: số lần sai, until: khoá tới lúc nào } }
const HASH_ROUNDS = 600000;
const MAX_TRIES = 5;       // sai 5 lần thì khoá 1 phút, sai tiếp 5 lần nữa thì 2 phút, 4 phút...
const MAX_LOCK = 15 * 60 * 1000; // ...tối đa 15 phút
// Không dùng trong chừng này thì tự đăng xuất
const SESSION_LIMIT = { customer: 30 * 24 * 60 * 60 * 1000, business: 30 * 60 * 1000 };
// Mật khẩu đủ dài, đủ chữ và số nhưng ai cũng đoán được
const COMMON_PASSWORDS = /^(abc12345\d*|abcd1234|a?12345678\d*a?|password\d+|matkhau\d+|qwerty\d+|1q2w3e4r.*|iloveyou\d+|anhyeuem\d+|emyeuanh\d+|veltra\d+|(.)\2+\d+|\d+(.)\3+)$/i;
const authForms = document.getElementById("auth-forms");
const loginForm = document.getElementById("login-form");
const registerForm = document.getElementById("register-form");
const accountInfo = document.getElementById("account-info");
const forgotNote = document.getElementById("forgot-note");
const sessionNote = document.getElementById("session-note");
const passwordChange = document.getElementById("password-change");
const passwordForm = document.getElementById("password-form");
const passwordDone = document.getElementById("password-done");

const accountKey = (id, type) => (type === "business" ? "kinh-doanh:" + id : id);

let accounts = loadAccounts();

function loadAccounts() {
  const saved = loadJSON(ACCOUNTS_KEY, {});
  return typeof saved === "object" && !Array.isArray(saved) ? saved : {};
}

let sessionExpired = false; // vừa tự đăng xuất: trang Tài khoản hiện lời nhắc

const isExpired = (s) => Boolean(s?.seen) && Date.now() - s.seen > SESSION_LIMIT[s.type || "customer"];

// Phiên đang lưu trong trình duyệt: { id, name, type, seen: lần dùng gần nhất }
function readSession() {
  try {
    return JSON.parse(localStorage.getItem(SESSION_KEY) || sessionStorage.getItem(SESSION_KEY));
  } catch {
    return null;
  }
}

function loadSession() {
  const s = readSession();
  // tài khoản đã bị xoá -> coi như chưa đăng nhập; phiên lưu từ trước chưa có type -> khách hàng
  if (!s || !accounts[accountKey(s.id, s.type)]) return null;
  if (isExpired(s)) {
    sessionExpired = true;
    saveSession(null);
    return null;
  }
  return { id: s.id, name: s.name, type: s.type || "customer" };
}

function saveSession(value, remember) {
  try {
    localStorage.removeItem(SESSION_KEY);
    sessionStorage.removeItem(SESSION_KEY);
    if (value) (remember ? localStorage : sessionStorage).setItem(SESSION_KEY, JSON.stringify({ ...value, seen: Date.now() }));
  } catch {
    // trình duyệt chặn lưu trữ: vẫn đăng nhập trong lần xem này
  }
}

let session = loadSession(); // { id, name, type: "customer" | "business" }
const isSeller = () => session?.type === "business";

// Đổi phiên đăng nhập (null = đăng xuất)
function setSession(value, remember) {
  session = value;
  saveSession(value, remember);
  sessionChanged();
}

// Cập nhật mọi chỗ phụ thuộc vào phiên đăng nhập
function sessionChanged() {
  renderAccount();
  if (isSeller()) loadSeller();
  sellerChanged();
  renderGame();
  if (location.hash === "#nguoi-ban") showView();
}

// ----- Tự đăng xuất khi lâu không dùng -----

// Đang mở cửa sổ nhập dở thì chờ, để không mất những gì vừa nhập.
// Trang đang ẩn (hoặc đang tải lại) cũng chờ: khi hiện lại sẽ kiểm tra ngay, kèm lời nhắc
function checkIdle() {
  if (document.hidden || !session || !isExpired(readSession()) || document.querySelector("dialog[open]")) return;
  sessionExpired = true;
  setSession(null);
}

// Mỗi lần bấm / gõ: ghi lại giờ dùng gần nhất (nhiều nhất 1 lần mỗi phút)
function touchSession() {
  checkIdle();
  const s = session && readSession();
  if (!s || (s.seen && Date.now() - s.seen < 60 * 1000)) return;
  saveSession(session, Boolean(localStorage.getItem(SESSION_KEY)));
}
["pointerdown", "keydown"].forEach((type) => document.addEventListener(type, touchSession, { capture: true, passive: true }));
document.addEventListener("visibilitychange", checkIdle);
setInterval(checkIdle, 30 * 1000);

// Đăng xuất hoặc đổi mật khẩu ở 1 tab thì các tab khác theo luôn
window.addEventListener("storage", (event) => {
  if (event.key !== null && event.key !== ACCOUNTS_KEY && event.key !== SESSION_KEY) return;
  accounts = loadAccounts();
  const next = loadSession();
  if (next?.id === session?.id && next?.type === session?.type) return;
  session = next;
  sessionChanged();
});

const isPhone = (id) => /^0\d{9}$/.test(id);
const isEmail = (id) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(id);
// "0912 345 678" -> "0912345678"; email: chỉ bỏ khoảng trắng 2 đầu, viết thường
function cleanId(text) {
  const id = text.trim().toLowerCase();
  const digits = id.replace(/[\s.-]/g, "");
  return /^\d+$/.test(digits) ? digits : id;
}

function toHex(bytes) {
  return [...new Uint8Array(bytes)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

// rounds: số lần lặp PBKDF2; không có = kiểu cũ (SHA-256 một lần).
// crypto.subtle chỉ có khi trang chạy qua https hoặc localhost (lỗi hiện bằng t("err.crypto"))
async function hashPassword(password, salt, rounds) {
  if (!window.crypto?.subtle) throw new Error("crypto.subtle unavailable");
  const bytes = (text) => new TextEncoder().encode(text);
  if (!rounds) return toHex(await crypto.subtle.digest("SHA-256", bytes(salt + password)));
  const key = await crypto.subtle.importKey("raw", bytes(password), "PBKDF2", false, ["deriveBits"]);
  return toHex(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: bytes(salt), iterations: rounds }, key, 256));
}

async function newPassword(password) {
  const salt = toHex(crypto.getRandomValues(new Uint8Array(16)));
  return { salt, rounds: HASH_ROUNDS, hash: await hashPassword(password, salt, HASH_ROUNDS) };
}

// Mật khẩu mới có đủ an toàn không: trả về mã lỗi, hoặc "" nếu được
function passwordProblem(password, id) {
  const idPart = id.split("@")[0];
  if (password.length < 8) return "err.passShort";
  if (!/\p{L}/u.test(password) || !/\d/.test(password)) return "err.passWeak";
  if (idPart.length >= 4 && password.toLowerCase().includes(idPart)) return "err.passHasId";
  if (COMMON_PASSWORDS.test(password)) return "err.passCommon";
  return "";
}

// Kiểm tra mật khẩu của 1 tài khoản, có đếm số lần sai. Trả về "" nếu đúng, hoặc câu báo lỗi.
async function checkPassword(key, password, wrongKey) {
  const tries = loadJSON(TRIES_KEY, {});
  const past = tries[key] || { n: 0, until: 0 };
  const wait = past.until - Date.now();
  if (wait > 0 && wait <= MAX_LOCK) return t("err.locked", { m: Math.ceil(wait / 60000) });

  const acc = accounts[key];
  try {
    // tài khoản không tồn tại vẫn băm như thường, để không đoán được qua thời gian chờ
    const hash = await hashPassword(password, acc?.salt || "-", acc ? acc.rounds : HASH_ROUNDS);
    if (acc && hash === acc.hash) {
      delete tries[key];
      saveJSON(TRIES_KEY, tries);
      if (acc.rounds !== HASH_ROUNDS) {
        Object.assign(acc, await newPassword(password));
        saveJSON(ACCOUNTS_KEY, accounts);
      }
      return "";
    }
  } catch {
    return t("err.crypto");
  }

  const n = past.n + 1;
  const lock = n % MAX_TRIES ? 0 : Math.min(60000 * 2 ** (n / MAX_TRIES - 1), MAX_LOCK);
  tries[key] = { n, until: lock ? Date.now() + lock : 0 };
  saveJSON(TRIES_KEY, tries);
  if (lock) return t("err.locked", { m: Math.ceil(lock / 60000) });
  const left = MAX_TRIES - (n % MAX_TRIES);
  return left <= 2 ? `${t(wrongKey)} ${t("err.triesLeft", { n: left })}` : t(wrongKey);
}

// Băm mật khẩu mất một lúc trên máy yếu: khoá nút gửi trong lúc chờ
async function whileChecking(form, work) {
  const button = form.querySelector("[type=submit]");
  if (button.disabled) return;
  showAuthError(form, "");
  button.disabled = true;
  button.textContent = t("auth.checking");
  try {
    await work();
  } finally {
    button.disabled = false;
    button.textContent = t(button.dataset.i18n);
  }
}

function showAuthError(form, message) {
  const error = form.querySelector(".form-error");
  error.textContent = message;
  error.hidden = !message;
}

// Chuyển giữa tài khoản Khách hàng và Kinh doanh: dùng chung form, chỉ khác loại tài khoản
const accountType = document.getElementById("account-type");
let authType = session?.type || "customer"; // thẻ đang mở

function showAccountType(type) {
  authType = type;
  showAuthError(loginForm, "");
  showAuthError(registerForm, "");
  showAuthError(passwordForm, "");
  renderAccount();
}

accountType.addEventListener("click", (event) => {
  const target = event.target.closest("[data-account-type]");
  if (target) showAccountType(target.dataset.accountType);
});

// Chuyển giữa thẻ Đăng nhập và Đăng ký
function switchAuth(mode) {
  loginForm.hidden = mode !== "login";
  registerForm.hidden = mode !== "register";
  authForms.querySelectorAll(".auth-switch-btn").forEach((btn) =>
    btn.setAttribute("aria-pressed", String(btn.dataset.auth === mode))
  );
  showAuthError(loginForm, "");
  showAuthError(registerForm, "");
  forgotNote.hidden = true;
  (mode === "login" ? loginForm : registerForm).querySelector("input").focus({ preventScroll: true });
}

authForms.addEventListener("click", (event) => {
  const target = event.target.closest("[data-auth]");
  if (target) switchAuth(target.dataset.auth);
});

// Nút "Hiện / Ẩn" mật khẩu: chữ trên nút theo trạng thái ô mật khẩu
function renderPasswordToggle(toggle) {
  const shown = toggle.previousElementSibling.type === "text";
  toggle.textContent = t(shown ? "auth.hide" : "auth.show");
  toggle.setAttribute("aria-pressed", String(shown));
  toggle.setAttribute("aria-label", t(shown ? "auth.hideAria" : "auth.showAria"));
}

viewAccount.addEventListener("click", (event) => {
  const toggle = event.target.closest(".password-toggle");
  if (!toggle) return;
  const input = toggle.previousElementSibling;
  input.type = input.type === "password" ? "text" : "password";
  renderPasswordToggle(toggle);
});

document.getElementById("forgot-button").addEventListener("click", () => {
  forgotNote.hidden = !forgotNote.hidden;
});

function renderAccount() {
  // đã đăng nhập loại này thì hiện thông tin, chưa thì hiện form (đang là khách vẫn mở được thẻ Kinh doanh)
  const signedIn = session?.type === authType;
  authForms.hidden = signedIn;
  accountInfo.hidden = !signedIn;
  document.getElementById("business-note").hidden = signedIn || authType !== "business";
  sessionNote.hidden = signedIn || !sessionExpired;
  accountType.querySelectorAll("[data-account-type]").forEach((btn) =>
    btn.setAttribute("aria-pressed", String(btn.dataset.accountType === authType))
  );
  showSellerLinks(isSeller());
  if (session) {
    const acc = accounts[accountKey(session.id, session.type)];
    document.getElementById("account-name").textContent = acc.name;
    document.getElementById("account-kind").textContent = t("auth." + session.type);
    document.getElementById("account-id").textContent = session.id;
    document.getElementById("account-since").textContent = new Date(acc.created).toLocaleDateString(LANGUAGES[lang].locale);
  }
  renderProfile();
}

function logIn(id, type, remember) {
  authType = type;
  sessionExpired = false;
  closePasswordForm();
  loginForm.reset();
  registerForm.reset();
  setSession({ id, name: accounts[accountKey(id, type)].name, type }, remember);
}

function logOut() {
  sessionExpired = false;
  closePasswordForm();
  setSession(null);
  switchAuth("login");
}

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const data = new FormData(loginForm);
  const id = cleanId(data.get("id"));
  const password = data.get("password");

  if (!id || !password) {
    showAuthError(loginForm, t("err.loginEmpty"));
    return;
  }
  const type = authType;
  const acc = accounts[accountKey(id, type)];
  const other = type === "business" ? "customer" : "business";
  if (!acc && accounts[accountKey(id, other)]) {
    showAuthError(loginForm, t(type === "business" ? "err.noBusiness" : "err.noCustomer"));
    return;
  }
  await whileChecking(loginForm, async () => {
    const error = await checkPassword(accountKey(id, type), password, "err.loginWrong");
    if (error) showAuthError(loginForm, error);
    else logIn(id, type, data.get("remember") === "on");
  });
});

registerForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const data = new FormData(registerForm);
  const name = data.get("name").trim();
  const id = cleanId(data.get("id"));
  const type = authType;
  const key = accountKey(id, type);
  const password = data.get("password");

  let error = "";
  if (!name) error = "err.nameEmpty";
  else if (!isEmail(id) && !isPhone(id)) error = "err.idInvalid";
  else if (accounts[key]) error = "err.idTaken";
  else if (passwordProblem(password, id)) error = passwordProblem(password, id);
  else if (password !== data.get("confirm")) error = "err.passMismatch";
  if (error) {
    showAuthError(registerForm, t(error));
    return;
  }

  await whileChecking(registerForm, async () => {
    let secret;
    try {
      secret = await newPassword(password);
    } catch {
      showAuthError(registerForm, t("err.crypto"));
      return;
    }
    accounts[key] = { name, ...secret, created: Date.now() };
    if (!saveJSON(ACCOUNTS_KEY, accounts)) {
      delete accounts[key];
      showAuthError(registerForm, t("err.storage"));
      return;
    }
    logIn(id, type, true);
  });
});

// ----- Đổi mật khẩu (trang Tài khoản, khi đã đăng nhập) -----

function closePasswordForm() {
  passwordForm.reset();
  showAuthError(passwordForm, "");
  passwordChange.open = false;
  passwordDone.hidden = true;
}

passwordForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!session) return; // vừa tự đăng xuất
  const data = new FormData(passwordForm);
  const current = data.get("current");
  const password = data.get("password");
  const key = accountKey(session.id, session.type);
  passwordDone.hidden = true;

  let error = "";
  if (!current) error = "err.passEmpty";
  else if (passwordProblem(password, session.id)) error = passwordProblem(password, session.id);
  else if (password === current) error = "err.passSame";
  else if (password !== data.get("confirm")) error = "err.passMismatch";
  if (error) {
    showAuthError(passwordForm, t(error));
    return;
  }

  await whileChecking(passwordForm, async () => {
    const wrong = await checkPassword(key, current, "err.currentWrong");
    if (wrong) {
      showAuthError(passwordForm, wrong);
      return;
    }
    const old = accounts[key];
    accounts[key] = { ...old, ...(await newPassword(password)) };
    if (!saveJSON(ACCOUNTS_KEY, accounts)) {
      accounts[key] = old;
      showAuthError(passwordForm, t("err.storage"));
      return;
    }
    closePasswordForm();
    passwordDone.hidden = false;
  });
});

document.getElementById("logout-button").addEventListener("click", logOut);


// ===== Chat: nút chat nổi + khung "Chat với shop" ở trang Hỗ trợ =====
// Cả 2 đều mở Messenger với fanpage trong SHOP_FANPAGE (đầu file).
// Link sai định dạng thì ẩn nút và báo trong Console, không tạo link hỏng.

const chatButton = document.getElementById("chat-button");
const supportChat = document.getElementById("lien-he");
const supportChatLink = document.getElementById("support-chat-link");

// Lấy mã fanpage từ link:
//   ".../profile.php?id=123456789" -> "123456789"
//   "https://www.facebook.com/ten.trang/" -> "ten.trang"
function fanpageId(link) {
  const text = String(link).trim();
  const byId = text.match(/[?&]id=(\d{5,20})\b/);
  if (byId) return byId[1];
  const name = text
    .replace(/^(https?:\/\/)?(www\.|m\.|web\.)?(facebook\.com|fb\.com|m\.me)\//i, "")
    .replace(/[/?#].*$/, "");
  if (/^profile\.php$/i.test(name)) return "";
  return /^[A-Za-z0-9.]{3,50}$/.test(name) ? name : "";
}

function renderContact() {
  const id = fanpageId(SHOP_FANPAGE);
  if (SHOP_FANPAGE && !id) {
    console.warn(`SHOP_FANPAGE = "${SHOP_FANPAGE}" chưa đúng dạng link fanpage, nút chat được ẩn.`);
  }
  const on = Boolean(id);
  chatButton.hidden = !on;
  supportChat.hidden = !on;
  document.body.classList.toggle("has-chat", on);
  if (on) {
    const url = `https://m.me/${id}`;
    chatButton.href = url;
    supportChatLink.href = url;
  }
}


// ===== Language: chọn ngôn ngữ (Tiếng Việt / English / 简体中文) =====
// Lựa chọn được nhớ trong trình duyệt (khoá LANG_KEY trong i18n.js). Mặc định tiếng Việt.

const langButton = document.getElementById("lang-button");
const langMenu = document.getElementById("lang-menu");
const langCurrent = document.getElementById("lang-current");

// Thay chữ cố định trong index.html theo các thuộc tính data-i18n / data-i18n-html / data-i18n-attr
function applyStaticText() {
  document.documentElement.lang = LANGUAGES[lang].htmlLang;
  document.querySelectorAll("[data-i18n]").forEach((el) => (el.textContent = t(el.dataset.i18n)));
  document.querySelectorAll("[data-i18n-html]").forEach((el) => (el.innerHTML = t(el.dataset.i18nHtml)));
  document.querySelectorAll("[data-i18n-attr]").forEach((el) => {
    el.dataset.i18nAttr.split(";").forEach((pair) => {
      const [attr, key] = pair.split(":").map((s) => s.trim());
      if (attr && key) el.setAttribute(attr, t(key));
    });
  });
  langCurrent.textContent = LANGUAGES[lang].short;
  langMenu.querySelectorAll("[data-lang]").forEach((item) => {
    if (item.dataset.lang === lang) item.setAttribute("aria-current", "true");
    else item.removeAttribute("aria-current");
  });
}

// Vẽ lại mọi chữ theo ngôn ngữ đang chọn, giữ nguyên trạng thái
// (giỏ hàng, bộ lọc đã áp dụng, outfit đang hiện, size / số lượng đang chọn...)
function renderLanguage() {
  applyStaticText();
  renderThemeMenu();
  document.querySelectorAll(".password-toggle").forEach(renderPasswordToggle);
  showAuthError(loginForm, "");
  showAuthError(registerForm, "");
  buyError.hidden = true;
  buyForm.classList.remove("need-size");
  renderAccount();
  renderVouchers();
  renderSnowButton();
  if (!eggCard.hidden) renderEggCard();
  renderCatalog();
  renderGame();
}

// Vẽ lại mọi chỗ có sản phẩm (khi đổi ngôn ngữ, hoặc khi người bán vừa sửa hàng)
function renderCatalog() {
  renderCart();
  renderAdvent();
  renderNewArrivals();
  renderOutfit();
  if (currentCategory) {
    renderFilters();
    renderProducts();
  }
  if (!viewDetail.hidden && buyProduct) renderDetailText(buyProduct);
  if (!viewVoucher.hidden) renderVoucherPage();
  updateTitle();
}

function setLanguage(code) {
  if (!LANGUAGES[code] || code === lang) return;
  lang = code;
  try {
    localStorage.setItem(LANG_KEY, code);
  } catch {
    // trình duyệt chặn lưu: vẫn đổi được trong lần xem này
  }
  renderLanguage();
}

function setLangMenuOpen(open) {
  langMenu.hidden = !open;
  langButton.setAttribute("aria-expanded", String(open));
}

langButton.addEventListener("click", () => {
  const open = langMenu.hidden;
  setLangMenuOpen(open);
  if (open) langMenu.querySelector('[aria-current="true"]')?.focus();
});

langMenu.addEventListener("click", (event) => {
  const item = event.target.closest("[data-lang]");
  if (!item) return;
  setLanguage(item.dataset.lang);
  setLangMenuOpen(false);
  langButton.focus();
});

// Esc hoặc bấm ra ngoài: đóng danh sách ngôn ngữ
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !langMenu.hidden) {
    setLangMenuOpen(false);
    langButton.focus();
  }
});

document.addEventListener("click", (event) => {
  if (!langMenu.hidden && !event.target.closest(".lang-switch")) setLangMenuOpen(false);
});


// ===== Người bán: tải admin.js + admin.css khi đã đăng nhập tài khoản kinh doanh =====
// Khách mua hàng không phải tải phần này.

let sellerLoading = false;
let sellerChanged = () => {}; // đăng nhập / đăng xuất: admin.js gán lại hàm này để bật / tắt phần sửa hàng

function loadSeller() {
  if (sellerLoading) return;
  sellerLoading = true;
  showSellerStatus("seller.loading");
  const css = document.createElement("link");
  css.rel = "stylesheet";
  css.href = "admin.css";
  const js = document.createElement("script");
  js.src = "admin.js";
  js.onerror = () => {
    sellerLoading = false; // mất mạng: lần mở sau thử tải lại
    js.remove();
    css.remove();
    showSellerStatus("seller.loadError");
  };
  document.head.append(css, js);
}

// Dòng chữ ở trang người bán trong lúc chờ admin.js (tải xong thì admin.js thay bằng danh sách)
function showSellerStatus(key) {
  const status = document.getElementById("seller-status");
  if (status) status.textContent = t(key);
}

// Nút "Người bán" ở menu, trang Tài khoản và cuối trang (data-seller-link): chỉ hiện với tài khoản kinh doanh
function showSellerLinks(show) {
  document.querySelectorAll("[data-seller-link]").forEach((link) => {
    link.hidden = !show;
  });
}


// ===== Vương quốc thời trang: game.js gán lại các hàm này =====
let renderGame = () => {};          // vẽ trang trò chơi (mở trang, đổi ngôn ngữ, đăng nhập / đăng xuất)
let gameOrderPlaced = () => "";     // vừa đặt hàng: game.js ghi đơn, trả về câu báo điểm (HTML)
let gameDetailNote = () => "";      // trang chi tiết: dòng "mua món này để nhận trang phục ảo" (HTML)

// ===== Khởi động =====
window.addEventListener("hashchange", showView);
renderContact();
renderLanguage(); // chữ theo ngôn ngữ + tài khoản, hồ sơ, giỏ hàng, hàng mới về
showView();
document.documentElement.classList.remove("i18n-pending"); // đã dịch xong: hiện trang
if (isSeller()) loadSeller();

// Bản trước từng lưu mã GitHub của người bán trong trình duyệt: không dùng nữa nên xoá đi
try {
  localStorage.removeItem("veltra-seller");
  sessionStorage.removeItem("veltra-seller");
} catch {
  // trình duyệt chặn lưu trữ: không có gì để xoá
}
