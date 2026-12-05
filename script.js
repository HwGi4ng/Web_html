// =========================================================
// Veltra Atelier – script.js
// Các "component": Sparkle, Outfit, Router, Shop (ProductCard,
// SearchBar, FilterPanel), Cart, Profile, Account, Chat.
// =========================================================


// ===== LIÊN HỆ CỦA SHOP: ĐIỀN VÀO ĐÂY =====
// zalo:      số điện thoại đăng ký Zalo, ví dụ "0912345678"    -> mở https://zalo.me/0912345678
// messenger: tên trang Facebook (phần sau facebook.com/), ví dụ "veltra.atelier"
//            -> mở https://m.me/veltra.atelier (dán cả link facebook.com/... cũng được)
// Để trống "" thì nút tương ứng tự ẩn. Trống cả 2 thì ẩn luôn nút chat nổi và khung chat ở trang Hỗ trợ.
const SHOP_CONTACT = {
  zalo: "",
  messenger: "",
};


// ===== Tiện ích dùng chung =====

function pickRandom(list) {
  return list[Math.floor(Math.random() * list.length)];
}

// 359000 -> "359.000đ"
function formatPrice(number) {
  return number.toLocaleString("vi-VN") + "đ";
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


// ===== Theme: đổi giao diện sáng / tối =====
// Giao diện được áp sẵn bởi đoạn script nhỏ trong <head> (tránh nháy khi tải trang).
// Chưa bấm nút lần nào -> đi theo cài đặt sáng/tối của máy, và tự đổi khi máy đổi.

const THEME_KEY = "veltra-theme";
const themeButton = document.getElementById("theme-button");
const themeColorMeta = document.querySelector('meta[name="theme-color"]');
const systemDark = window.matchMedia("(prefers-color-scheme: dark)");

function isDark() {
  return document.documentElement.dataset.theme === "dark";
}

function savedTheme() {
  try {
    const t = localStorage.getItem(THEME_KEY);
    return t === "dark" || t === "light" ? t : null;
  } catch {
    return null;
  }
}

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  const dark = theme === "dark";
  themeButton.setAttribute("aria-pressed", String(dark));
  themeButton.title = dark ? "Chuyển sang giao diện sáng" : "Chuyển sang giao diện tối";
  themeColorMeta.content = dark ? "#03211A" : "#0B7352"; // màu thanh trình duyệt trên điện thoại
}

themeButton.addEventListener("click", () => {
  const next = isDark() ? "light" : "dark";
  applyTheme(next);
  try {
    localStorage.setItem(THEME_KEY, next);
  } catch {
    // trình duyệt chặn lưu: vẫn đổi được trong lần xem này
  }
});

systemDark.addEventListener("change", (event) => {
  if (!savedTheme()) applyTheme(event.matches ? "dark" : "light");
});

applyTheme(isDark() ? "dark" : "light");


// ===== Sparkle: ngôi sao lấp lánh theo chuột (màu thương hiệu) =====

const SPARKLE_SHAPES = ["✦", "✧", "★"];
const SPARKLE_COLORS = ["#0B7352", "#0A4A37", "#053A2B", "#B9D9A0"];
const SPARKLE_COLORS_DARK = ["#E5FCC2", "#B9D9A0", "#7DD3A8", "#0B7352"]; // nền tối: dùng màu sáng
const SPARKLE_DELAY = 40;
let lastSparkle = 0;

function createSparkle(x, y) {
  const sparkle = document.createElement("span");
  sparkle.className = "sparkle";
  sparkle.textContent = pickRandom(SPARKLE_SHAPES);
  sparkle.style.left = x + "px";
  sparkle.style.top = y + "px";
  sparkle.style.color = pickRandom(isDark() ? SPARKLE_COLORS_DARK : SPARKLE_COLORS);
  sparkle.style.fontSize = 10 + Math.random() * 14 + "px";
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
// Thêm danh mục mới: thêm 1 mục vào CATEGORIES, 1 link trong menu (index.html)
// và các sản phẩm có category tương ứng.
// filters: các nhóm lọc hiện ở cột phải; "order" là thứ tự hiển thị (nếu cần).

const CATEGORIES = {
  "quan-ao": {
    label: "Quần áo",
    filters: [
      { key: "sizes", label: "Size", order: ["S", "M", "L", "XL"] },
      { key: "color", label: "Màu" },
    ],
  },
  "phu-kien": {
    label: "Phụ kiện",
    filters: [
      { key: "kind", label: "Loại" },
      { key: "color", label: "Màu" },
    ],
  },
  "giay-dep": {
    label: "Giày dép",
    filters: [
      { key: "sizes", label: "Size" },
      { key: "color", label: "Màu" },
    ],
  },
  "nhieu-hon": {
    label: "Nhiều hơn thế",
    filters: [
      { key: "kind", label: "Loại" },
      { key: "color", label: "Màu" },
    ],
  },
};

// Màu: hiện kèm ô màu nhỏ trong bộ lọc
const COLORS = {
  kem:   { label: "Kem",     hex: "#EFE6D2" },
  trang: { label: "Trắng",   hex: "#FFFFFF" },
  den:   { label: "Đen",     hex: "#1F1F1F" },
  xam:   { label: "Xám",     hex: "#8A9099" },
  nau:   { label: "Nâu",     hex: "#7A4A2B" },
  cam:   { label: "Cam đất", hex: "#B8643F" },
  do:    { label: "Đỏ",      hex: "#C0392B" },
  hong:  { label: "Hồng",    hex: "#E8B4A6" },
  vang:  { label: "Vàng",    hex: "#D4B04C" },
  xanh:  { label: "Xanh",    hex: "#4A6E8F" },
  nhieu: { label: "Nhiều màu", hex: "linear-gradient(135deg, #C0392B, #D4B04C, #4A6E8F)" },
};

const SHOE_SIZES = (from, to) =>
  Array.from({ length: to - from + 1 }, (_, i) => String(from + i));

// Mỗi sản phẩm: ảnh ở images/products/<id>.jpg
const PRODUCTS = [
  // Quần áo
  { id: "ao-len-moc",    category: "quan-ao", name: "Áo choàng len móc",     price: 359000, type: "len",   isNew: true,  color: "kem",   sizes: ["S", "M", "L"],       alt: "Áo choàng len móc màu kem treo trên móc gỗ" },
  { id: "ao-thun-trang", category: "quan-ao", name: "Áo thun trắng basic",   price: 149000, type: "thun",  isNew: false, color: "trang", sizes: ["S", "M", "L", "XL"], alt: "Người mặc áo thun trắng trơn" },
  { id: "ao-khoac-da",   category: "quan-ao", name: "Áo khoác da biker",     price: 899000, type: "khoac", isNew: false, color: "den",   sizes: ["M", "L", "XL"],      alt: "Áo khoác da đen kiểu biker treo trên móc" },
  { id: "ao-bomber",     category: "quan-ao", name: "Áo bomber cam đất",     price: 549000, type: "khoac", isNew: true,  color: "cam",   sizes: ["S", "M", "L"],       alt: "Áo bomber màu cam đất treo trên móc" },
  { id: "so-mi-denim",   category: "quan-ao", name: "Sơ mi denim chấm bi",   price: 329000, type: "somi",  isNew: false, color: "xanh",  sizes: ["S", "M", "L", "XL"], alt: "Áo sơ mi denim xanh họa tiết chấm nhỏ treo trên tường" },
  { id: "quan-jogger",   category: "quan-ao", name: "Quần jogger hồng phấn", price: 279000, type: "quan",  isNew: true,  color: "hong",  sizes: ["S", "M"],            alt: "Quần jogger màu hồng phấn bo gấu" },

  // Phụ kiện
  { id: "kinh-ram-tron",  category: "phu-kien", name: "Kính râm gọng tròn",     price: 289000,  kind: "Kính",    color: "vang", isNew: true,  alt: "Kính râm gọng tròn mảnh màu vàng, tròng xanh rêu" },
  { id: "mu-luoi-trai",   category: "phu-kien", name: "Mũ lưỡi trai wash",      price: 159000,  kind: "Mũ",      color: "xam",  isNew: false, alt: "Mũ lưỡi trai vải màu xám bạc" },
  { id: "dong-ho-day-da", category: "phu-kien", name: "Đồng hồ dây da tối giản", price: 1290000, kind: "Đồng hồ", color: "nau",  isNew: false, alt: "Tay cầm đồng hồ mặt trắng dây da nâu" },
  { id: "balo-xanh-navy", category: "phu-kien", name: "Balo vải xanh navy",     price: 459000,  kind: "Túi",     color: "xanh", isNew: false, alt: "Balo vải màu xanh navy dựng trên sàn" },
  { id: "tui-xach-do",    category: "phu-kien", name: "Túi xách da đỏ",         price: 989000,  kind: "Túi",     color: "do",   isNew: true,  alt: "Túi xách da màu đỏ cam có quai cầm" },
  { id: "tui-may-cam",    category: "phu-kien", name: "Túi mây quai da",        price: 529000,  kind: "Túi",     color: "cam",  isNew: false, alt: "Túi đan mây màu cam đất với nắp da" },

  // Giày dép
  { id: "sneaker-chunky",   category: "giay-dep", name: "Sneaker đế chunky",          price: 790000,  type: "giay", color: "xam",   sizes: SHOE_SIZES(36, 42), isNew: true,  alt: "Đôi sneaker đế dày phối màu đặt trên bục trắng" },
  { id: "sneaker-trang-be", category: "giay-dep", name: "Sneaker trắng phối be",      price: 650000,  type: "giay", color: "trang", sizes: SHOE_SIZES(36, 43), isNew: false, alt: "Sneaker trắng phối da lộn màu be trên nền cam" },
  { id: "boots-da-nau",     category: "giay-dep", name: "Boots da cổ lửng",           price: 1190000, type: "giay", color: "nau",   sizes: SHOE_SIZES(39, 43), isNew: false, alt: "Đôi boots da nâu sẫm cổ lửng trên nền tối" },
  { id: "cao-got-den",      category: "giay-dep", name: "Giày cao gót mũi nhọn",      price: 690000,  type: "giay", color: "den",   sizes: SHOE_SIZES(35, 39), isNew: true,  alt: "Tay cầm chiếc giày cao gót đen mũi nhọn" },
  { id: "giay-monk-nau",    category: "giay-dep", name: "Giày monk strap da",         price: 1090000, type: "giay", color: "nau",   sizes: SHOE_SIZES(39, 43), isNew: false, alt: "Đôi giày da nâu khóa monk strap trên sàn gỗ" },
  { id: "cao-got-hoa-tiet", category: "giay-dep", name: "Cao gót họa tiết nhiệt đới", price: 750000,  type: "giay", color: "xanh",  sizes: SHOE_SIZES(35, 39), isNew: false, alt: "Đôi giày cao gót họa tiết lá nhiệt đới trên nền xanh" },

  // Nhiều hơn thế
  { id: "khan-len-soc",    category: "nhieu-hon", name: "Khăn len sọc tua rua", price: 249000, kind: "Khăn",      color: "nhieu", isNew: true,  alt: "Khăn len sọc nhiều màu có tua rua trên nền tối" },
  { id: "that-lung-da",    category: "nhieu-hon", name: "Thắt lưng da bò",      price: 390000, kind: "Thắt lưng", color: "nau",   isNew: false, alt: "Thắt lưng da màu nâu bò với khóa kim loại bạc" },
  { id: "vi-da-nau",       category: "nhieu-hon", name: "Ví da gập đôi",        price: 450000, kind: "Ví",        color: "nau",   isNew: false, alt: "Ví da nâu gập đôi trên nền xanh xám" },
  { id: "tat-hoa-tiet",    category: "nhieu-hon", name: "Tất họa tiết môi đỏ",  price: 89000,  kind: "Tất",       color: "trang", isNew: true,  alt: "Đôi chân mang tất trắng họa tiết đôi môi đỏ" },
  { id: "tui-tote-canvas", category: "nhieu-hon", name: "Túi tote màu kraft",   price: 129000, kind: "Túi",       color: "kem",   isNew: false, alt: "Túi tote màu nâu kraft quai dài trên nền trắng" },
  { id: "mu-fedora",       category: "nhieu-hon", name: "Mũ fedora vành rộng",  price: 320000, kind: "Mũ",        color: "nhieu", isNew: false, alt: "Nhiều chiếc mũ fedora vành rộng đủ màu treo trên tường" },
];

// Mô tả hiện ở trang chi tiết sản phẩm
const DESCRIPTIONS = {
  "ao-len-moc":    "Áo choàng len móc tay dáng poncho, sợi cotton mềm màu kem. Khoác ngoài áo thun hay váy hai dây đều xinh, hợp những ngày se lạnh.",
  "ao-thun-trang": "Áo thun cotton 100% dày dặn, cổ tròn bo gọn, form vừa vặn. Món cơ bản dễ phối nhất trong tủ đồ.",
  "ao-khoac-da":   "Áo khoác da kiểu biker với khóa kéo lệch và đinh tán bạc. Da mềm, lót trong thoáng, mặc cá tính quanh năm.",
  "ao-bomber":     "Áo bomber vải dù nhẹ màu cam đất, bo cổ và tay áo co giãn. Có túi trong tiện lợi, chống gió nhẹ.",
  "so-mi-denim":   "Sơ mi denim mỏng họa tiết chấm nhỏ, tay dài có thể xắn. Mặc riêng hoặc khoác ngoài đều hợp.",
  "quan-jogger":   "Quần jogger vải lụa mềm màu hồng phấn, lưng chun thoải mái, bo gấu gọn gàng. Thanh lịch mà vẫn dễ chịu.",

  "kinh-ram-tron":  "Kính râm gọng kim loại mảnh màu vàng, tròng xanh rêu chống tia UV400. Dáng tròn cổ điển hợp nhiều khuôn mặt.",
  "mu-luoi-trai":   "Mũ lưỡi trai vải cotton wash màu xám bạc, khóa điều chỉnh phía sau. Mang lại vẻ phóng khoáng, bụi bặm.",
  "dong-ho-day-da": "Đồng hồ mặt trắng tối giản, máy quartz, dây da thật mềm. Mặt kính chống trầy, chống nước nhẹ.",
  "balo-xanh-navy": "Balo vải canvas chống thấm màu xanh navy, có ngăn đựng laptop 14 inch. Gọn nhẹ cho đi học, đi làm.",
  "tui-xach-do":    "Túi xách da màu đỏ cam, khóa kim loại sang trọng, kèm dây đeo chéo. Điểm nhấn nổi bật cho trang phục tối màu.",
  "tui-may-cam":    "Túi đan mây thủ công phối nắp và quai da, mang hơi thở mùa hè. Đủ rộng cho điện thoại, ví và son.",

  "sneaker-chunky":   "Sneaker đế chunky phối màu trẻ trung, đệm êm, tăng chiều cao khoảng 5cm. Hợp với jogger hay chân váy ngắn.",
  "sneaker-trang-be": "Sneaker da trắng phối da lộn màu be, đế cao su bám tốt. Kiểu dáng tối giản, đi cả ngày không mỏi.",
  "boots-da-nau":     "Boots da bò cổ lửng màu nâu sẫm, buộc dây, đế chống trơn. Bền bỉ và càng mang càng đẹp.",
  "cao-got-den":      "Giày cao gót mũi nhọn da đen bóng, gót 8cm thanh mảnh. Món không thể thiếu cho những dịp quan trọng.",
  "giay-monk-nau":    "Giày monk strap da nâu với hai khóa cài, đế da thủ công. Lịch lãm cho công sở và tiệc tối.",
  "cao-got-hoa-tiet": "Giày cao gót họa tiết lá nhiệt đới rực rỡ, gót 9cm. Làm bừng sáng một bộ trang phục đơn sắc.",

  "khan-len-soc":    "Khăn len đan sọc nhiều màu với tua rua hai đầu, dài 180cm. Ấm áp mà vẫn nổi bật trong những ngày se lạnh.",
  "that-lung-da":    "Thắt lưng da bò nguyên tấm bản 3,5cm, khóa kim loại không gỉ. Hợp với quần jean lẫn quần tây.",
  "vi-da-nau":       "Ví da gập đôi mỏng gọn, 6 ngăn thẻ và 1 ngăn tiền. Da càng dùng càng lên màu đẹp.",
  "tat-hoa-tiet":    "Tất cotton cổ cao họa tiết đôi môi đỏ vui nhộn, co giãn tốt, thấm hút mồ hôi. Free size.",
  "tui-tote-canvas": "Túi tote màu kraft tối giản, quai dài đeo vai, đựng vừa laptop 13 inch. Nhẹ và tiện cho đi học, đi chợ.",
  "mu-fedora":       "Mũ fedora vành rộng đan cói, có nhiều màu để chọn. Che nắng tốt, hợp đi biển và dạo phố.",
};

function findProduct(id) {
  return PRODUCTS.find((p) => p.id === id);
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
  document.title = product
    ? `${product.name} – Veltra Atelier`
    : account ? "Tài khoản – Veltra Atelier" : "Veltra Atelier";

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

function optionLabel(key, value) {
  if (key === "color" && COLORS[value]) {
    return `<i class="swatch" style="background:${COLORS[value].hex}"></i>${COLORS[value].label}`;
  }
  return value;
}

// Tạo các nhóm lọc của danh mục hiện tại, lựa chọn lấy từ chính sản phẩm
function renderFilters() {
  const config = CATEGORIES[currentCategory];
  const products = PRODUCTS.filter((p) => p.category === currentCategory);

  filterGroups.innerHTML = config.filters
    .map(({ key, label, order }) => {
      const found = new Set(products.flatMap((p) => valuesOf(p, key)));
      const options = order
        ? order.filter((o) => found.has(o))
        : [...found].sort((a, b) => a.localeCompare(b, "vi", { numeric: true }));
      const chips = options
        .map(
          (value) => `
          <label class="chip">
            <input type="checkbox" name="${key}" value="${value}">
            <span>${optionLabel(key, value)}</span>
          </label>`
        )
        .join("");
      return `<fieldset><legend>${label}</legend><div class="chips">${chips}</div></fieldset>`;
    })
    .join("");
}

function productCard(p) {
  return `
    <article class="product-card">
      <a class="product-body" href="#san-pham/${p.id}">
        <img src="images/products/${p.id}.jpg" alt="${p.alt}" loading="lazy" width="400" height="400">
        <span class="name">${p.name}${p.isNew ? '<span class="tag">Mới</span>' : ""}</span>
        <span class="price">${formatPrice(p.price)}</span>
      </a>
      <button class="add-to-cart" data-id="${p.id}" aria-label="Thêm ${p.name} vào giỏ">+</button>
    </article>`;
}

function renderProducts() {
  if (!currentCategory) return;
  const keyword = normalize(searchInput.value);
  let list;

  if (keyword) {
    // Đang tìm kiếm: tìm trong TẤT CẢ danh mục, tạm ẩn bộ lọc
    list = PRODUCTS.filter((p) => normalize(p.name).includes(keyword));
    shopTitle.textContent = `Kết quả cho “${searchInput.value.trim()}”`;
    filterForm.hidden = true;
  } else {
    list = PRODUCTS.filter(
      (p) =>
        p.category === currentCategory &&
        Object.entries(activeFilter).every(
          ([key, chosen]) => chosen.length === 0 || valuesOf(p, key).some((v) => chosen.includes(v))
        )
    );
    shopTitle.textContent = CATEGORIES[currentCategory].label;
    filterForm.hidden = false;
  }

  shopCount.textContent = `${list.length} sản phẩm`;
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
  detailImg.alt = p.alt;
  detailPrice.textContent = formatPrice(p.price);
  detailName.innerHTML = p.name + (p.isNew ? '<span class="tag">Mới</span>' : "");
  detailDesc.textContent = DESCRIPTIONS[p.id] || "";

  // Bảng thông tin: chỉ hiện những dòng sản phẩm có
  const specs = [["Danh mục", CATEGORIES[p.category].label]];
  if (p.kind) specs.push(["Loại", p.kind]);
  if (p.sizes) specs.push(["Size", p.sizes.join(", ")]);
  if (p.color && COLORS[p.color]) specs.push(["Màu", COLORS[p.color].label]);
  if (p.material) specs.push(["Chất liệu", p.material]);
  detailSpecs.innerHTML = specs.map(([label, value]) => `<dt>${label}</dt><dd>${value}</dd>`).join("");

  renderBuyBox(p);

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
            <span class="suggest-name">${x.name}</span>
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
    buyError.textContent = "Vui lòng chọn size trước khi mua.";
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
      button.textContent = "Đã thêm ✓";
      setTimeout(() => (button.textContent = "Thêm vào giỏ"), 1200);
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
  cartButton.setAttribute("aria-label", `Giỏ hàng, ${count} sản phẩm`);

  cartItems.innerHTML = lines
    .map(({ key, size, qty, product: p }) => {
      // Món có size: hiện ô chọn size (viền đỏ nếu chưa chọn)
      const sizeControl = p.sizes
        ? `<select class="size-select${size ? "" : " missing"}" data-key="${key}" aria-label="Size của ${p.name}">
             <option value="" ${size ? "" : "selected"}>Chọn size</option>
             ${p.sizes.map((s) => `<option value="${s}" ${s === size ? "selected" : ""}>Size ${s}</option>`).join("")}
           </select>`
        : "";
      return `
        <li class="cart-item">
          <img src="images/products/${p.id}.jpg" alt="">
          <div>
            <div class="item-name">${p.name}</div>
            <div class="item-price">${formatPrice(p.price * qty)}</div>
            ${sizeControl}
          </div>
          <div class="qty">
            <button class="icon-button" data-key="${key}" data-delta="-1" aria-label="Bớt 1 ${p.name}">−</button>
            <span>${qty}</span>
            <button class="icon-button" data-key="${key}" data-delta="1" aria-label="Thêm 1 ${p.name}">+</button>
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
    cartError.textContent = "Vui lòng chọn size cho: " + missing.map((l) => l.product.name).join(", ") + ".";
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
  return `${l.product.name}${l.size ? ` (size ${l.size})` : ""} × ${l.qty}`;
}

// Chống chèn mã HTML từ chữ người dùng gõ vào form
function escapeHTML(text) {
  return String(text).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
}

function openCheckout(lines, source) {
  pendingOrder = { lines, source };
  checkoutItems.innerHTML = lines
    .map((l) => `<li><span>${orderLineText(l)}</span><strong>${formatPrice(l.product.price * l.qty)}</strong></li>`)
    .join("");
  checkoutTotal.textContent = formatPrice(lines.reduce((sum, l) => sum + l.product.price * l.qty, 0));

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
  const total = pendingOrder.lines.reduce((sum, l) => sum + l.product.price * l.qty, 0);

  document.getElementById("order-code").textContent = code;
  document.getElementById("order-summary").innerHTML = `
    ${pendingOrder.lines.map((l) => `<p>${orderLineText(l)}</p>`).join("")}
    <p><strong>Tổng cộng: ${formatPrice(total)}</strong></p>
    <p>Người nhận: ${escapeHTML(data.get("name"))} · ${escapeHTML(data.get("phone"))}</p>
    <p>Địa chỉ: ${escapeHTML(data.get("address"))}</p>
    ${data.get("note") ? `<p>Ghi chú: ${escapeHTML(data.get("note"))}</p>` : ""}
    <p>Thanh toán: ${escapeHTML(data.get("payment"))}</p>`;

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
const OUTFIT_SLOTS = [
  { label: "Quần áo",   category: "quan-ao" },
  { label: "Giày dép",  category: "giay-dep" },
  { label: "Phụ kiện",  category: "phu-kien" },
  { label: "Nhiều hơn thế", category: "nhieu-hon" },
];

const OUTFIT_COMMENTS = [
  "Thanh lịch mà vẫn thoải mái – đúng chất Veltra.",
  "Hôm nay là buổi trình diễn của riêng bạn.",
  "Đơn giản nhưng đầy cuốn hút.",
  "Tự tin bước ra phố thôi!",
  "Phối thế này thì ai cũng phải ngoái nhìn.",
];

let currentOutfit = [];

outfitButton.addEventListener("click", () => {
  currentOutfit = OUTFIT_SLOTS.map((slot) => {
    const options = PRODUCTS.filter((p) => p.category === slot.category);
    // tránh lặp lại đúng món của lần gợi ý trước
    const previous = currentOutfit.find((p) => p.category === slot.category);
    const pool = options.filter((p) => p !== previous);
    return pickRandom(pool.length ? pool : options);
  });

  const total = currentOutfit.reduce((sum, p) => sum + p.price, 0);
  const slots = currentOutfit
    .map(
      (p, i) => `
      <div class="outfit-slot">
        <span class="slot-label">${OUTFIT_SLOTS[i].label}</span>
        ${productCard(p)}
      </div>`
    )
    .join("");

  outfitResult.innerHTML = `
    <div class="outfit-grid">${slots}</div>
    <div class="outfit-footer">
      <p class="outfit-comment">${pickRandom(OUTFIT_COMMENTS)}</p>
      <div class="outfit-buy">
        <span class="outfit-total">Cả bộ: <strong>${formatPrice(total)}</strong></span>
        <button class="btn-primary add-outfit">Thêm cả bộ vào giỏ</button>
      </div>
    </div>`;

  outfitButton.textContent = "✦ Gợi ý bộ khác";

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
    outfitBuy.textContent = "Đã thêm cả bộ ✓";
    setTimeout(() => (outfitBuy.textContent = "Thêm cả bộ vào giỏ"), 1500);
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
  greetingName.textContent = name || "bạn";
  profileButton.setAttribute("aria-label", name ? `Hồ sơ của ${name}` : "Hồ sơ của bạn");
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

// crypto.subtle chỉ có khi trang chạy qua https hoặc localhost
const CRYPTO_ERROR = "Trình duyệt chưa hỗ trợ mã hoá mật khẩu. Hãy mở trang qua https hoặc localhost.";

async function hashPassword(password, salt) {
  if (!window.crypto?.subtle) throw new Error(CRYPTO_ERROR);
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

// Nút "Hiện / Ẩn" mật khẩu
viewAccount.addEventListener("click", (event) => {
  const toggle = event.target.closest(".password-toggle");
  if (!toggle) return;
  const input = toggle.previousElementSibling;
  const show = input.type === "password";
  input.type = show ? "text" : "password";
  toggle.textContent = show ? "Ẩn" : "Hiện";
  toggle.setAttribute("aria-pressed", String(show));
  toggle.setAttribute("aria-label", show ? "Ẩn mật khẩu" : "Hiện mật khẩu");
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
    document.getElementById("account-since").textContent = new Date(acc.created).toLocaleDateString("vi-VN");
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
    showAuthError(loginForm, "Vui lòng nhập email/số điện thoại và mật khẩu.");
    return;
  }
  const acc = accounts[id];
  try {
    if (!acc || (await hashPassword(password, acc.salt)) !== acc.hash) {
      showAuthError(loginForm, "Email/số điện thoại hoặc mật khẩu không đúng.");
      return;
    }
  } catch {
    showAuthError(loginForm, CRYPTO_ERROR);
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
  if (!name) error = "Vui lòng nhập họ và tên.";
  else if (!isEmail(id) && !isPhone(id)) error = "Email chưa đúng, hoặc số điện thoại chưa đủ 10 chữ số (bắt đầu bằng 0).";
  else if (accounts[id]) error = "Email/số điện thoại này đã có tài khoản. Bạn hãy đăng nhập.";
  else if (password.length < 6) error = "Mật khẩu cần ít nhất 6 ký tự.";
  else if (password !== data.get("confirm")) error = "Mật khẩu nhập lại không khớp.";
  if (error) {
    showAuthError(registerForm, error);
    return;
  }

  const salt = toHex(crypto.getRandomValues(new Uint8Array(16)));
  let hash;
  try {
    hash = await hashPassword(password, salt);
  } catch {
    showAuthError(registerForm, CRYPTO_ERROR);
    return;
  }
  accounts[id] = { name, salt, hash, created: Date.now() };
  if (!saveJSON(ACCOUNTS_KEY, accounts)) {
    delete accounts[id];
    showAuthError(registerForm, "Trình duyệt đang chặn lưu dữ liệu (ví dụ tab ẩn danh), chưa tạo được tài khoản.");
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
// Link lấy từ SHOP_CONTACT (đầu file). Giá trị sai định dạng thì bỏ qua, không tạo link hỏng.

const CHAT_CHANNELS = [
  {
    key: "zalo",
    name: "Zalo",
    color: "#0068FF",
    clean: (v) => v.replace(/[\s.-]/g, ""),
    valid: /^\d{9,20}$/,
    url: (id) => `https://zalo.me/${id}`,
    note: (id) => id,
  },
  {
    key: "messenger",
    name: "Messenger",
    color: "#0084FF",
    // chấp nhận cả link dán vào: facebook.com/abc, https://m.me/abc/ ...
    clean: (v) => v.trim().replace(/^(https?:\/\/)?(www\.|m\.)?(facebook\.com|fb\.com|m\.me)\//i, "").replace(/\/+$/, ""),
    valid: /^[A-Za-z0-9.]{3,50}$/,
    url: (id) => `https://m.me/${id}`,
    note: (id) => `m.me/${id}`,
  },
];

const chatWidget = document.getElementById("chat-widget");
const chatToggle = document.getElementById("chat-toggle");
const chatPanel = document.getElementById("chat-panel");
const supportChat = document.getElementById("lien-he");

const CHAT_ICON = `
  <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
    <path d="M12 3.5c-4.7 0-8.5 3.4-8.5 7.6 0 2.4 1.2 4.5 3.1 5.9V20l3-1.7c.8.2 1.6.3 2.4.3 4.7 0 8.5-3.4 8.5-7.5S16.7 3.5 12 3.5Z" fill="currentColor"/>
  </svg>`;

function contactLinks() {
  return CHAT_CHANNELS.map((ch) => {
    const raw = String(SHOP_CONTACT[ch.key] || "");
    const id = ch.clean(raw);
    if (!id) return null;
    if (!ch.valid.test(id)) {
      console.warn(`SHOP_CONTACT.${ch.key} = "${raw}" chưa đúng định dạng, nút ${ch.name} được ẩn.`);
      return null;
    }
    return { ...ch, id };
  }).filter(Boolean);
}

function setChatOpen(open) {
  chatPanel.hidden = !open;
  chatToggle.setAttribute("aria-expanded", String(open));
  chatToggle.setAttribute("aria-label", open ? "Đóng khung chat" : "Chat với shop");
  chatToggle.title = open ? "Đóng khung chat" : "Chat với shop";
}

function renderContact() {
  const links = contactLinks();
  const html = links
    .map(
      (ch) => `
      <a class="chat-link" href="${ch.url(ch.id)}" target="_blank" rel="noopener">
        <span class="chat-icon" style="background:${ch.color}">${CHAT_ICON}</span>
        <span class="chat-link-text">
          <strong>Chat qua ${ch.name}</strong>
          <small>${escapeHTML(ch.note(ch.id))}</small>
        </span>
        <span class="chat-arrow" aria-hidden="true">↗</span>
        <span class="visually-hidden">(mở trong tab mới)</span>
      </a>`
    )
    .join("");

  document.querySelectorAll("[data-chat-links]").forEach((box) => (box.innerHTML = html));
  const on = links.length > 0;
  chatWidget.hidden = !on;
  supportChat.hidden = !on;
  document.body.classList.toggle("has-chat", on);
  if (!on) setChatOpen(false);
}

chatToggle.addEventListener("click", () => {
  const open = chatPanel.hidden;
  setChatOpen(open);
  if (open) chatPanel.querySelector("a")?.focus({ preventScroll: true });
});

// Esc hoặc bấm ra ngoài: đóng khung chat
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !chatPanel.hidden) {
    setChatOpen(false);
    chatToggle.focus();
  }
});

document.addEventListener("click", (event) => {
  if (!chatPanel.hidden && !chatWidget.contains(event.target)) setChatOpen(false);
});


// ===== Khởi động =====
window.addEventListener("hashchange", showView);
renderContact();
renderAccount();
renderProfile();
renderCart();
renderNewArrivals();
showView();
