// =========================================================
// Veltra Atelier – script.js
// Các "component": Sparkle, Outfit, Voucher, Router, Shop (ProductCard,
// SearchBar, FilterPanel), Cart, Profile, Account, Chat (Messenger), Language.
// Mọi chữ hiển thị nằm trong i18n.js (3 ngôn ngữ), ở đây lấy ra bằng t("khoá").
// =========================================================


// ===== FANPAGE FACEBOOK CỦA SHOP =====
// Nút chat mở thẳng khung nhắn tin Messenger với fanpage này (link m.me/...).
// Dán nguyên link fanpage, nhận cả 2 kiểu:
//   https://www.facebook.com/ten-trang
//   https://www.facebook.com/profile.php?id=123456789
// Để trống "" thì nút chat nổi và khung chat ở trang Hỗ trợ tự ẩn.
const SHOP_FANPAGE = "https://www.facebook.com/profile.php?id=61597376874207";


// ===== VOUCHER ĐANG CHẠY =====
// Hiện ở cột phải Trang chủ và trong ô nhắc khi rê chuột vào thẻ sản phẩm.
//   type: "percent" = giảm theo %, max = số tiền giảm tối đa
//         "amount"  = giảm một số tiền cố định
//   min: giá trị đơn tối thiểu (đồng)
//   category: chỉ áp dụng cho 1 danh mục (bỏ dòng này = mọi sản phẩm)
//   until: ngày hết hạn (năm-tháng-ngày), qua ngày này voucher tự ẩn và không nhập được nữa
// Khách nhập mã ở bước đặt hàng; mã riêng của 1 danh mục chỉ tính trên các món thuộc danh mục đó.
const VOUCHERS = [
  { code: "NOEL15",    type: "percent", value: 15,     max: 150000, min: 599000, until: "2026-12-25" },
  { code: "GIAY100K",  type: "amount",  value: 100000, min: 990000, category: "giay-dep", until: "2026-12-31" },
  { code: "PHUKIEN10", type: "percent", value: 10,     max: 100000, min: 300000, category: "phu-kien", until: "2026-12-31" },
  { code: "VELTRA50K", type: "amount",  value: 50000,  min: 399000, until: "2026-12-31" },
];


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
// Giao diện được áp sẵn bởi đoạn script nhỏ trong <head> (tránh nháy khi tải trang).
// Thêm giao diện mới: thêm 1 dòng vào THEMES, cùng mã đó trong đoạn script ở <head>,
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
  themeColorMeta.content = isDark() ? "#03211A" : "#0B7352"; // màu thanh trình duyệt trên điện thoại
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
  renderVouchers(); // hộp quà voucher chỉ có khi đang trang trí Giáng sinh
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

// Mùa Giáng sinh: ngôi sao thành kẹo bánh Noel
// (kẹo gậy, kẹo bạc hà, bánh gừng hình người, bánh quy ngôi sao, bánh quy cây thông)
const CANDY_SHAPES = [
  `<svg viewBox="0 0 32 32"><g fill="none" stroke-width="5"><path d="M19 29V12a5.5 5.5 0 0 0-11 0v3" stroke="#8E1A24" stroke-width="7" stroke-linecap="round"/><path d="M19 29V12a5.5 5.5 0 0 0-11 0v3" stroke="#fff" stroke-linecap="round"/><path d="M19 29V12a5.5 5.5 0 0 0-11 0v3" stroke="#D42A3A" stroke-dasharray="3.2 3.2"/></g></svg>`,
  `<svg viewBox="0 0 32 32"><path d="M7 16 1.5 11v10Z M25 16l5.5-5v10Z" fill="#F4A3AA"/><circle cx="16" cy="16" r="9.5" fill="#fff" stroke="#8E1A24"/><path d="M16 16V6.5a9.5 9.5 0 0 1 8.2 4.7Z M16 16h9.5a9.5 9.5 0 0 1-4.7 8.2Z M16 16v9.5a9.5 9.5 0 0 1-8.2-4.7Z M16 16H6.5a9.5 9.5 0 0 1 4.7-8.2Z" fill="#D42A3A"/></svg>`,
  `<svg viewBox="0 0 32 32"><path d="M16 2.5a5 5 0 0 1 3.6 8.5H25a2.6 2.6 0 0 1 0 5.2h-4.3l2.7 9.6a2.6 2.6 0 0 1-4.9 1.7L16 22.6l-2.5 4.9a2.6 2.6 0 0 1-4.9-1.7l2.7-9.6H7a2.6 2.6 0 0 1 0-5.2h5.4A5 5 0 0 1 16 2.5Z" fill="#B8733A" stroke="#7A4A22" stroke-width=".8"/><circle cx="14.3" cy="6.8" r=".9" fill="#fff"/><circle cx="17.7" cy="6.8" r=".9" fill="#fff"/><path d="M14.2 9q1.8 1.3 3.6 0 M6.5 12.4l1 1.4 1-1.4 1 1.4 M22.5 12.4l1 1.4 1-1.4 1 1.4" fill="none" stroke="#fff" stroke-width=".9" stroke-linecap="round"/><circle cx="16" cy="14.5" r="1.1" fill="#D42A3A"/><circle cx="16" cy="18.3" r="1.1" fill="#0B7352"/></svg>`,
  `<svg viewBox="0 0 32 32"><path d="M16 2.5l4.1 8.6 9.4 1.2-6.9 6.5 1.8 9.3L16 23.6l-8.4 4.5 1.8-9.3-6.9-6.5 9.4-1.2Z" fill="#E2BE68" stroke="#A8832F" stroke-linejoin="round"/><path d="M16 8.5l2.2 4.6 5 .6-3.7 3.5 1 5L16 19.8l-4.5 2.4 1-5-3.7-3.5 5-.6Z" fill="none" stroke="#fff" stroke-dasharray="1.5 1.2"/><circle cx="16" cy="15.8" r="1.6" fill="#D42A3A"/></svg>`,
  `<svg viewBox="0 0 32 32"><rect x="14" y="24" width="4" height="5" rx="1" fill="#8B5A2B"/><path d="M16 2.5 25 13h-3.5l6 11h-23l6-11H7Z" fill="#0B7352" stroke="#05402F" stroke-width=".8" stroke-linejoin="round"/><path d="M10.5 13.5q5.5 3 11 0 M8 20q8 3.5 16 0" fill="none" stroke="#fff" stroke-width="1.1" stroke-linecap="round"/><circle cx="16" cy="9.5" r="1.2" fill="#D42A3A"/><circle cx="12" cy="17.5" r="1.2" fill="#D42A3A"/><circle cx="20" cy="17" r="1.2" fill="#E2BE68"/><circle cx="14" cy="22.3" r="1.1" fill="#E2BE68"/><circle cx="19.5" cy="22.5" r="1.1" fill="#D42A3A"/></svg>`,
];

// Đang trong mùa Giáng sinh? (đoạn script trong <head> gắn data-season, xem christmas.css)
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
    sparkle.innerHTML = pickRandom(CANDY_SHAPES);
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
  "quan-ao":   { filters: [{ key: "sizes", order: ["S", "M", "L", "XL"] }, { key: "color" }] },
  "phu-kien":  { filters: [{ key: "kind" }, { key: "color" }] },
  "giay-dep":  { filters: [{ key: "sizes" }, { key: "color" }] },
  "nhieu-hon": { filters: [{ key: "kind" }, { key: "color" }] },
};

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
  nhieu: "linear-gradient(135deg, #C0392B, #D4B04C, #4A6E8F)",
};

const SHOE_SIZES = (from, to) =>
  Array.from({ length: to - from + 1 }, (_, i) => String(from + i));

// Mỗi sản phẩm: ảnh ở images/products/<id>.jpg
// Tên, mô tả ảnh và mô tả chi tiết (3 ngôn ngữ) nằm trong PRODUCT_TEXT ở i18n.js.
// kind: loại sản phẩm, tên hiển thị là "kind.<mã>" trong i18n.js.
const PRODUCTS = [
  // Quần áo
  { id: "ao-len-moc",    category: "quan-ao", price: 359000, isNew: true,  color: "kem",   sizes: ["S", "M", "L"] },
  { id: "ao-thun-trang", category: "quan-ao", price: 149000, isNew: false, color: "trang", sizes: ["S", "M", "L", "XL"] },
  { id: "ao-khoac-da",   category: "quan-ao", price: 899000, isNew: false, color: "den",   sizes: ["M", "L", "XL"] },
  { id: "ao-bomber",     category: "quan-ao", price: 549000, isNew: true,  color: "cam",   sizes: ["S", "M", "L"] },
  { id: "so-mi-denim",   category: "quan-ao", price: 329000, isNew: false, color: "xanh",  sizes: ["S", "M", "L", "XL"] },
  { id: "quan-jogger",   category: "quan-ao", price: 279000, isNew: true,  color: "hong",  sizes: ["S", "M"] },

  // Phụ kiện
  { id: "kinh-ram-tron",  category: "phu-kien", price: 289000,  kind: "kinh",    color: "vang", isNew: true },
  { id: "mu-luoi-trai",   category: "phu-kien", price: 159000,  kind: "mu",      color: "xam",  isNew: false },
  { id: "dong-ho-day-da", category: "phu-kien", price: 1290000, kind: "dong-ho", color: "nau",  isNew: false },
  { id: "balo-xanh-navy", category: "phu-kien", price: 459000,  kind: "tui",     color: "xanh", isNew: false },
  { id: "tui-xach-do",    category: "phu-kien", price: 989000,  kind: "tui",     color: "do",   isNew: true },
  { id: "tui-may-cam",    category: "phu-kien", price: 529000,  kind: "tui",     color: "cam",  isNew: false },

  // Giày dép
  { id: "sneaker-chunky",   category: "giay-dep", price: 790000,  color: "xam",   sizes: SHOE_SIZES(36, 42), isNew: true },
  { id: "sneaker-trang-be", category: "giay-dep", price: 650000,  color: "trang", sizes: SHOE_SIZES(36, 43), isNew: false },
  { id: "boots-da-nau",     category: "giay-dep", price: 1190000, color: "nau",   sizes: SHOE_SIZES(39, 43), isNew: false },
  { id: "cao-got-den",      category: "giay-dep", price: 690000,  color: "den",   sizes: SHOE_SIZES(35, 39), isNew: true },
  { id: "giay-monk-nau",    category: "giay-dep", price: 1090000, color: "nau",   sizes: SHOE_SIZES(39, 43), isNew: false },
  { id: "cao-got-hoa-tiet", category: "giay-dep", price: 750000,  color: "xanh",  sizes: SHOE_SIZES(35, 39), isNew: false },

  // Nhiều hơn thế
  { id: "khan-len-soc",    category: "nhieu-hon", price: 249000, kind: "khan",      color: "nhieu", isNew: true },
  { id: "that-lung-da",    category: "nhieu-hon", price: 390000, kind: "that-lung", color: "nau",   isNew: false },
  { id: "vi-da-nau",       category: "nhieu-hon", price: 450000, kind: "vi",        color: "nau",   isNew: false },
  { id: "tat-hoa-tiet",    category: "nhieu-hon", price: 89000,  kind: "tat",       color: "trang", isNew: true },
  { id: "tui-tote-canvas", category: "nhieu-hon", price: 129000, kind: "tui",       color: "kem",   isNew: false },
  { id: "mu-fedora",       category: "nhieu-hon", price: 320000, kind: "mu",        color: "nhieu", isNew: false },
];

function findProduct(id) {
  return PRODUCTS.find((p) => p.id === id);
}

// Chữ của sản phẩm theo ngôn ngữ đang chọn
const pName = (p) => productText(p.id, "name");
const pAlt = (p) => productText(p.id, "alt");
const pDesc = (p) => productText(p.id, "desc");
const categoryName = (key) => t("cat." + key);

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
let currentCategory = null;

// Địa chỉ trang:
//   #tai-khoan            -> Tài khoản (đăng nhập / đăng ký)
//   #ho-tro               -> Hỗ trợ (#ho-tro/bang-size: cuộn tới bảng size)
//   #trang-chu            -> Trang chủ
//   #quan-ao, #nhieu-hon... -> trang danh mục
//   #san-pham/<id>        -> chi tiết 1 sản phẩm
function showView() {
  const hash = location.hash.slice(1);
  const product = hash.startsWith("san-pham/") ? findProduct(hash.slice("san-pham/".length)) : null;
  const category = CATEGORIES[hash] ? hash : null;
  // #ho-tro hoặc #ho-tro/bang-size (mở Hỗ trợ và cuộn tới bảng size)
  const support = hash === "ho-tro" || hash.startsWith("ho-tro/");
  const account = hash === "tai-khoan";
  // menu sáng ở danh mục của sản phẩm khi đang xem chi tiết
  const current = product
    ? product.category
    : category || (support ? "ho-tro" : account ? "tai-khoan" : "trang-chu");

  viewHome.hidden = Boolean(category || product || support || account);
  viewShop.hidden = !category;
  viewDetail.hidden = !product;
  viewSupport.hidden = !support;
  viewAccount.hidden = !account;
  updateTitle();

  document.querySelectorAll(".nav a").forEach((link) => {
    if (link.dataset.view === current) {
      link.setAttribute("aria-current", "page");
    } else {
      link.removeAttribute("aria-current");
    }
  });

  if (product) {
    renderDetail(product);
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

// Tiêu đề tab trình duyệt theo trang đang mở và ngôn ngữ đang chọn
function updateTitle() {
  const hash = location.hash.slice(1);
  const product = hash.startsWith("san-pham/") ? findProduct(hash.slice("san-pham/".length)) : null;
  if (product) document.title = `${pName(product)} – Veltra Atelier`;
  else if (hash === "tai-khoan") document.title = `${t("nav.account")} – Veltra Atelier`;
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
  if (key === "kind") return t("kind." + value);
  return value;
}

function optionLabel(key, value) {
  const swatch = key === "color" && COLORS[value] ? `<i class="swatch" style="background:${COLORS[value]}"></i>` : "";
  return swatch + optionText(key, value);
}

// Tạo các nhóm lọc của danh mục hiện tại, lựa chọn lấy từ chính sản phẩm.
// Các lựa chọn đã "Áp dụng" được giữ nguyên (ví dụ khi đổi ngôn ngữ).
function renderFilters() {
  const config = CATEGORIES[currentCategory];
  const products = PRODUCTS.filter((p) => p.category === currentCategory);
  const locale = LANGUAGES[lang].locale;

  filterGroups.innerHTML = config.filters
    .map(({ key, order }) => {
      const found = new Set(products.flatMap((p) => valuesOf(p, key)));
      const options = order
        ? order.filter((o) => found.has(o))
        : [...found].sort((a, b) => optionText(key, a).localeCompare(optionText(key, b), locale, { numeric: true }));
      const chosen = activeFilter[key] || [];
      const chips = options
        .map(
          (value) => `
          <label class="chip">
            <input type="checkbox" name="${key}" value="${value}" ${chosen.includes(value) ? "checked" : ""}>
            <span>${optionLabel(key, value)}</span>
          </label>`
        )
        .join("");
      return `<fieldset><legend>${t("filter." + key)}</legend><div class="chips">${chips}</div></fieldset>`;
    })
    .join("");
}

function productCard(p) {
  const name = pName(p);
  return `
    <article class="product-card">
      ${voucherTip(p)}
      <a class="product-body" href="#san-pham/${p.id}">
        <img src="images/products/${p.id}.jpg" alt="${escapeHTML(pAlt(p))}" loading="lazy" width="400" height="400">
        <span class="name">${name}${p.isNew ? `<span class="tag">${t("card.new")}</span>` : ""}</span>
        <span class="price">${formatPrice(p.price)}</span>
      </a>
      <button class="add-to-cart" data-id="${p.id}" aria-label="${escapeHTML(t("card.add", { name }))}">+</button>
    </article>`;
}

// Tìm theo tên ở cả 3 ngôn ngữ: khách gõ "bag", "túi" hay "包" đều ra
function matchesSearch(p, keyword) {
  return Object.keys(LANGUAGES).some((code) => normalize(productText(p.id, "name", code)).includes(keyword));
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
        p.category === currentCategory &&
        Object.entries(activeFilter).every(
          ([key, chosen]) => chosen.length === 0 || valuesOf(p, key).some((v) => chosen.includes(v))
        )
    );
    shopTitle.textContent = categoryName(currentCategory);
    filterForm.hidden = false;
  }

  shopCount.textContent = t("shop.count", { n: list.length });
  grid.innerHTML = list.map(productCard).join("");
  noResult.hidden = list.length > 0;
}

grid.addEventListener("click", (event) => {
  const addButton = event.target.closest(".add-to-cart");
  if (addButton) addToCart(addButton.dataset.id, addButton);
});

// Gõ tìm kiếm khi đang ở Trang chủ -> mở trang Quần áo để hiện kết quả
searchInput.addEventListener("input", () => {
  if (!currentCategory || !CATEGORIES[location.hash.slice(1)]) {
    location.hash = "#" + (currentCategory || "quan-ao");
  }
  renderProducts();
});

filterForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(filterForm);
  activeFilter = {};
  CATEGORIES[currentCategory].filters.forEach(({ key }) => {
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
const detailName = document.getElementById("detail-name");
const detailDesc = document.getElementById("detail-desc");
const detailSpecs = document.getElementById("detail-specs");
const suggestList = document.getElementById("suggest-list");

function renderDetail(p) {
  detailImg.src = `images/products/large/${p.id}.jpg`;
  renderDetailText(p);
  renderBuyBox(p);
}

// Phần chữ của trang chi tiết (gọi lại khi đổi ngôn ngữ, không đụng tới size / số lượng đã chọn)
function renderDetailText(p) {
  detailImg.alt = pAlt(p);
  detailPrice.textContent = formatPrice(p.price);
  detailName.innerHTML = pName(p) + (p.isNew ? `<span class="tag">${t("card.new")}</span>` : "");
  detailDesc.textContent = pDesc(p);

  // Bảng thông tin: chỉ hiện những dòng sản phẩm có
  const specs = [[t("detail.category"), categoryName(p.category)]];
  if (p.kind) specs.push([t("detail.kind"), t("kind." + p.kind)]);
  if (p.sizes) specs.push([t("detail.sizes"), p.sizes.join(", ")]);
  if (p.color && COLORS[p.color]) specs.push([t("detail.color"), t("color." + p.color)]);
  detailSpecs.innerHTML = specs.map(([label, value]) => `<dt>${label}</dt><dd>${value}</dd>`).join("");

  // Gợi ý: các món cùng danh mục trước, sau đó thêm hàng mới của danh mục khác
  const sameCategory = PRODUCTS.filter((x) => x.category === p.category && x.id !== p.id);
  const others = PRODUCTS.filter((x) => x.category !== p.category && x.isNew);
  const suggestions = [...sameCategory, ...others].slice(0, 6);

  suggestList.innerHTML = suggestions
    .map(
      (x) => `
      <li>
        <a class="suggest-item" href="#san-pham/${x.id}">
          <img src="images/products/${x.id}.jpg" alt="" loading="lazy" width="64" height="64">
          <span>
            <span class="suggest-name">${pName(x)}</span>
            <span class="suggest-price">${formatPrice(x.price)}</span>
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

document.getElementById("detail-back").addEventListener("click", () => {
  restoreScroll = true;
  if (visitedInside) {
    history.back(); // về đúng trang trước đó
  } else {
    // mở thẳng link sản phẩm: không có trang trước trong website -> về danh mục
    const product = findProduct(location.hash.slice("#san-pham/".length));
    location.hash = "#" + (product ? product.category : "trang-chu");
  }
});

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

function cartLines() {
  return Object.entries(cart)
    .map(([key, qty]) => ({ key, ...parseKey(key), qty, product: findProduct(parseKey(key).id) }))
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
      const name = pName(p);
      // Món có size: hiện ô chọn size (viền đỏ nếu chưa chọn)
      const sizeControl = p.sizes
        ? `<select class="size-select${size ? "" : " missing"}" data-key="${key}" aria-label="${escapeHTML(t("cart.sizeOf", { name }))}">
             <option value="" ${size ? "" : "selected"}>${t("buy.chooseSize")}</option>
             ${p.sizes.map((s) => `<option value="${s}" ${s === size ? "selected" : ""}>${t("cart.sizeOption", { s })}</option>`).join("")}
           </select>`
        : "";
      return `
        <li class="cart-item">
          <img src="images/products/${p.id}.jpg" alt="">
          <div>
            <div class="item-name">${name}</div>
            <div class="item-price">${formatPrice(p.price * qty)}</div>
            ${sizeControl}
          </div>
          <div class="qty">
            <button class="icon-button" data-key="${key}" data-delta="-1" aria-label="${escapeHTML(t("cart.less", { name }))}">−</button>
            <span>${qty}</span>
            <button class="icon-button" data-key="${key}" data-delta="1" aria-label="${escapeHTML(t("cart.more", { name }))}">+</button>
          </div>
        </li>`;
    })
    .join("");

  cartEmpty.hidden = lines.length > 0;
  cartTotal.textContent = formatPrice(total);
  cartCheckout.hidden = lines.length === 0;
  cartError.hidden = true;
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
  return `${pName(l.product)}${l.size ? t("order.size", { s: l.size }) : ""} × ${l.qty}`;
}

// Chống chèn mã HTML từ chữ người dùng gõ vào form
function escapeHTML(text) {
  return String(text).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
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
    <p>${t("order.payment", { v: t("pay." + data.get("payment")) })}</p>`;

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


// ===== Mã voucher ở bước đặt hàng (danh sách mã: VOUCHERS ở đầu file) =====

const voucherInput = document.getElementById("voucher-input");
const voucherApply = document.getElementById("voucher-apply");
const voucherMessage = document.getElementById("voucher-message");
const checkoutBreakdown = document.getElementById("checkout-breakdown");

// Kiểm tra mã cho đơn đang đặt: trả về { voucher, discount } hoặc { error }.
// Mã riêng của 1 danh mục chỉ tính trên các món thuộc danh mục đó.
function checkVoucher(code, lines) {
  const v = VOUCHERS.find((x) => x.code === code);
  if (!v) return { error: t("checkout.voucherWrong") };
  if (!activeVouchers().includes(v)) return { error: t("checkout.voucherExpired") };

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
  newGrid.innerHTML = picked.slice(0, 6).map(productCard).join("");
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
      (p, i) => `
      <div class="outfit-slot">
        <span class="slot-label">${categoryName(OUTFIT_SLOTS[i])}</span>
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
  });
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

// Voucher còn hạn: hết ngày "until" thì tự ẩn
function activeVouchers() {
  const now = new Date();
  return VOUCHERS.filter((v) => !v.until || new Date(v.until + "T23:59:59") >= now);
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

  voucherList.innerHTML = list
    .map((v) => {
      const terms = [];
      if (v.min) terms.push(t("voucher.min", { v: formatPrice(v.min) }));
      if (v.category) terms.push(t("voucher.only", { cat: categoryName(v.category) }));
      if (v.until) {
        const date = new Date(v.until + "T00:00:00").toLocaleDateString(LANGUAGES[lang].locale, { day: "2-digit", month: "2-digit", year: "numeric" });
        terms.push(t("voucher.until", { d: date }));
      }
      return `
      <li class="voucher">
        <div class="voucher-stub" aria-hidden="true">
          <span class="voucher-value">${v.type === "percent" ? v.value + "%" : v.value / 1000 + "K"}</span>
          <span class="voucher-off">${t("voucher.off")}</span>
        </div>
        <div class="voucher-body">
          <p class="voucher-title">${voucherTitle(v)}</p>
          ${terms.map((line) => `<p class="voucher-terms">${line}</p>`).join("")}
          <button type="button" class="voucher-copy" data-code="${v.code}">
            <span class="visually-hidden">${t("voucher.copy")}</span>
            <span class="voucher-code">${v.code}</span>
            <span class="voucher-done" aria-hidden="true">${t("voucher.done")}</span>
            <svg class="icon-copy" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
              <rect x="8" y="8" width="12" height="12" rx="2" fill="none" stroke="currentColor" stroke-width="2"/>
              <path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" fill="none" stroke="currentColor" stroke-width="2"/>
            </svg>
            <svg class="icon-check" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
              <path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </button>
        </div>
      </li>`;
    })
    .join("");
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

  const usable = list.filter((v) => p.price >= (v.min || 0));
  let note;
  if (usable.length) {
    const best = usable.reduce((a, b) => (voucherDiscount(b, p.price) > voucherDiscount(a, p.price) ? b : a));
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

voucherList.addEventListener("click", async (event) => {
  const button = event.target.closest(".voucher-copy");
  if (!button) return;
  const code = button.dataset.code;
  const ok = await copyText(code);
  if (document.activeElement !== button) button.focus(); // cách chép cũ làm mất focus của nút
  button.classList.toggle("copied", ok);
  voucherStatus.textContent = t(ok ? "voucher.copied" : "voucher.copyFail", { code });
  clearTimeout(button.resetTimer);
  button.resetTimer = setTimeout(() => button.classList.remove("copied"), 1500);
});


// ===== Giáng sinh: hộp quà voucher + tuyết rơi =====
// Mùa Giáng sinh do đoạn script trong <head> bật (data-season="christmas"),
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
// Rừng thông (sáng): đèn màu trên cây, 2 nhóm nhấp nháy lệch nhịp + ngôi sao vàng trên đỉnh
const PINE_LIGHTS = [
  [[44, 26, "#FF4D5E"], [64, 58, "#FFD24A"], [28, 92, "#6EC3FF"], [60, 92, "#FF4D5E"], [18, 128, "#FFD24A"], [52, 128, "#6EC3FF"], [84, 128, "#FF4D5E"]],
  [[57, 22, "#FFD24A"], [36, 56, "#6EC3FF"], [52, 46, "#FF4D5E"], [44, 84, "#FFD24A"], [74, 88, "#FFFFFF"], [34, 122, "#FF4D5E"], [68, 122, "#FFD24A"]],
];
const PINE_STAR = "M50-14 52.2-8.1 58.6-7.8 53.6-3.8 55.3 2.3 50-1.2 44.7 2.3 46.4-3.8 41.4-7.8 47.8-8.1Z";

function pineDeco() {
  const lights = PINE_LIGHTS.map(
    (group, i) =>
      `<g class="pine-lights ${i ? "b" : "a"}">${group
        .map(([x, y, color]) => `<circle cx="${x}" cy="${y}" r="6" fill="${color}" opacity=".35"/><circle cx="${x}" cy="${y}" r="3" fill="${color}"/>`)
        .join("")}</g>`
  );
  return `<g class="pine-deco">${lights.join("")}<path class="pine-star" d="${PINE_STAR}"/></g>`;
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
  document.body.prepend(forest); // đứng trước quả châu góc dưới phải (body::after) -> quả châu che lên cây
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
// Mật khẩu không lưu dạng chữ thường mà lưu mã băm SHA-256 (kèm salt ngẫu nhiên).
// Phiên đăng nhập: localStorage nếu "Ghi nhớ đăng nhập", không thì sessionStorage (đóng tab là thoát).

const ACCOUNTS_KEY = "veltra-accounts";
const SESSION_KEY = "veltra-session";
const authForms = document.getElementById("auth-forms");
const loginForm = document.getElementById("login-form");
const registerForm = document.getElementById("register-form");
const accountInfo = document.getElementById("account-info");
const forgotNote = document.getElementById("forgot-note");

let accounts = loadJSON(ACCOUNTS_KEY, {});
if (typeof accounts !== "object" || Array.isArray(accounts)) accounts = {};

function loadSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY) || sessionStorage.getItem(SESSION_KEY);
    const s = JSON.parse(raw);
    return s && accounts[s.id] ? s : null; // tài khoản đã bị xoá -> coi như chưa đăng nhập
  } catch {
    return null;
  }
}

function saveSession(value, remember) {
  try {
    localStorage.removeItem(SESSION_KEY);
    sessionStorage.removeItem(SESSION_KEY);
    if (value) (remember ? localStorage : sessionStorage).setItem(SESSION_KEY, JSON.stringify(value));
  } catch {
    // trình duyệt chặn lưu trữ: vẫn đăng nhập trong lần xem này
  }
}

let session = loadSession();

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

// crypto.subtle chỉ có khi trang chạy qua https hoặc localhost (lỗi hiện bằng t("err.crypto"))
async function hashPassword(password, salt) {
  if (!window.crypto?.subtle) throw new Error("crypto.subtle unavailable");
  const data = new TextEncoder().encode(salt + password);
  return toHex(await crypto.subtle.digest("SHA-256", data));
}

function showAuthError(form, message) {
  const error = form.querySelector(".form-error");
  error.textContent = message;
  error.hidden = !message;
}

// Chuyển giữa thẻ Đăng nhập và Đăng ký
function switchAuth(mode) {
  loginForm.hidden = mode !== "login";
  registerForm.hidden = mode !== "register";
  document.querySelectorAll(".auth-switch-btn").forEach((btn) =>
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
  authForms.hidden = Boolean(session);
  accountInfo.hidden = !session;
  if (session) {
    const acc = accounts[session.id];
    document.getElementById("account-name").textContent = acc.name;
    document.getElementById("account-id").textContent = session.id;
    document.getElementById("account-since").textContent = new Date(acc.created).toLocaleDateString(LANGUAGES[lang].locale);
  }
  renderProfile();
}

function logIn(id, remember) {
  session = { id, name: accounts[id].name };
  saveSession(session, remember);
  loginForm.reset();
  registerForm.reset();
  renderAccount();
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
  const acc = accounts[id];
  try {
    if (!acc || (await hashPassword(password, acc.salt)) !== acc.hash) {
      showAuthError(loginForm, t("err.loginWrong"));
      return;
    }
  } catch {
    showAuthError(loginForm, t("err.crypto"));
    return;
  }
  logIn(id, data.get("remember") === "on");
});

registerForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const data = new FormData(registerForm);
  const name = data.get("name").trim();
  const id = cleanId(data.get("id"));
  const password = data.get("password");

  let error = "";
  if (!name) error = "err.nameEmpty";
  else if (!isEmail(id) && !isPhone(id)) error = "err.idInvalid";
  else if (accounts[id]) error = "err.idTaken";
  else if (password.length < 6) error = "err.passShort";
  else if (password !== data.get("confirm")) error = "err.passMismatch";
  if (error) {
    showAuthError(registerForm, t(error));
    return;
  }

  const salt = toHex(crypto.getRandomValues(new Uint8Array(16)));
  let hash;
  try {
    hash = await hashPassword(password, salt);
  } catch {
    showAuthError(registerForm, t("err.crypto"));
    return;
  }
  accounts[id] = { name, salt, hash, created: Date.now() };
  if (!saveJSON(ACCOUNTS_KEY, accounts)) {
    delete accounts[id];
    showAuthError(registerForm, t("err.storage"));
    return;
  }
  logIn(id, true);
});

document.getElementById("logout-button").addEventListener("click", () => {
  session = null;
  saveSession(null);
  renderAccount();
  switchAuth("login");
});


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
  renderCart();
  renderVouchers();
  renderSnowButton();
  renderNewArrivals();
  renderOutfit();
  if (currentCategory) {
    renderFilters();
    renderProducts();
  }
  if (!viewDetail.hidden && buyProduct) renderDetailText(buyProduct);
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


// ===== Khởi động =====
window.addEventListener("hashchange", showView);
renderContact();
renderLanguage(); // chữ theo ngôn ngữ + tài khoản, hồ sơ, giỏ hàng, hàng mới về
showView();
document.documentElement.classList.remove("i18n-pending"); // đã dịch xong: hiện trang
