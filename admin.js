// =========================================================
// Veltra Atelier – admin.js: phần dành riêng cho người bán
//
// Chỉ được tải khi mở #nguoi-ban, khi chọn Tài khoản > Kinh doanh, hoặc khi máy này đã đăng nhập người bán
// (loadSeller trong script.js).
// Giao diện người bán chỉ có tiếng Việt.
//
// Cách hoạt động:
//   1. Người bán đăng nhập bằng mã truy cập GitHub có quyền ghi vào kho SHOP_REPO.
//   2. Thêm / sửa / xoá sản phẩm, voucher: lưu thành BẢN NHÁP trong trình duyệt (IndexedDB), khách chưa thấy.
//   3. Bấm "Đăng lên website": ghi products.js, vouchers.js + ảnh mới vào kho GitHub trong 1 commit,
//      website tự cập nhật theo kho.
// Website không có máy chủ riêng nên chính GitHub là nơi kiểm tra quyền: không có mã thì không đăng được.
// =========================================================

const SHOP_REPO = "HwGi4ng/Web_html"; // kho GitHub chứa website
const SHOP_BRANCH = "main";           // nhánh mà website đang chạy

// Size cho người bán chọn, theo danh mục (danh mục không có ở đây = sản phẩm không có size)
const SIZE_CHOICES = {
  "quan-ao": ["XS", "S", "M", "L", "XL", "XXL"],
  "giay-dep": Array.from({ length: 12 }, (_, i) => String(34 + i)), // 34 – 45
};

// Cỡ ảnh lưu lên website: ảnh lớn (trang chi tiết) và ảnh nhỏ (thẻ sản phẩm), đều hình vuông
const PHOTO_LARGE = 900;
const PHOTO_SMALL = 400;

// Vừa đăng xong, website và bộ nhớ đệm trình duyệt cần một lúc mới có bản mới. Trong lúc đó
// người bán vẫn thấy bản vừa đăng; quá thời gian này thì tin vào products.js đang có.
const DEPLOY_WAIT = 15 * 60 * 1000;

// Mở file trên máy hoặc chạy thử ở localhost: cho dùng thử không cần mã (không đăng được)
const IS_LOCAL = location.protocol === "file:" || ["localhost", "127.0.0.1", "[::1]"].includes(location.hostname);

const viText = (key) => TEXT[key]?.vi ?? key;
const viKind = (kind) => TEXT["kind." + kind]?.vi ?? kind;


// ===== Phiên đăng nhập người bán =====
// { token } = đã đăng nhập bằng mã GitHub, { local: true } = dùng thử trên máy, null = chưa đăng nhập

let seller = readSeller();

function readSeller() {
  try {
    const saved = JSON.parse(localStorage.getItem(SELLER_KEY) || sessionStorage.getItem(SELLER_KEY));
    return saved?.token || (saved?.local && IS_LOCAL) ? saved : null;
  } catch {
    return null;
  }
}

function saveSeller(value, remember) {
  seller = value;
  showSellerLinks(Boolean(value));
  try {
    localStorage.removeItem(SELLER_KEY);
    sessionStorage.removeItem(SELLER_KEY);
    if (value) (remember ? localStorage : sessionStorage).setItem(SELLER_KEY, JSON.stringify(value));
  } catch {
    // trình duyệt chặn lưu: vẫn đăng nhập trong lần xem này
  }
}


// ===== Hai loại dữ liệu người bán sửa được: sản phẩm và voucher =====
// Các trường luôn xếp theo đúng thứ tự trong file (để so sánh và ghi file)

function tidyProduct({ id, category, price, isNew, color, kind, sizes, image, name, alt, desc, ...rest }) {
  return { id, category, price, isNew, color, kind, sizes, image, name, alt, desc, ...rest };
}

function tidyVoucher({ code, type, value, max, min, category, from, until, secret, ...rest }) {
  return { code, type, value, max, min, category, from, until, secret, ...rest };
}

const printFields = (item) =>
  Object.entries(item)
    .filter(([, value]) => value !== undefined)
    .map(([key, value]) => `${JSON.stringify(key)}: ${JSON.stringify(value)}`);

// path, variable: file và tên danh sách trong file; list: danh sách khách đang tải; key: trường định danh;
// print: cách viết 1 món ra file (gọn mà vẫn dễ xem lịch sử thay đổi)
const SOURCES = {
  products: {
    path: "products.js", variable: "SHOP_PRODUCTS", list: SHOP_PRODUCTS, key: "id", tidy: tidyProduct,
    print: (p) => `  {\n    ${printFields(p).join(",\n    ")}\n  }`,
  },
  vouchers: {
    path: "vouchers.js", variable: "SHOP_VOUCHERS", list: SHOP_VOUCHERS, key: "code", tidy: tidyVoucher,
    print: (v) => `  { ${printFields(v).join(", ")} }`,
  },
};
const KINDS = Object.keys(SOURCES);


// ===== Bản nháp: các thay đổi chưa đăng =====
// drafts.products: id -> sản phẩm (thêm / sửa) hoặc null (xoá)
// drafts.vouchers: mã -> voucher (thêm / sửa) hoặc null (xoá)
// drafts.deployed: { at, products, vouchers } = đã đăng, đang chờ website cập nhật
// Ảnh mới lưu riêng trong ngăn "images": tên ảnh -> { small, large } (Blob)

const emptyDrafts = () => ({ products: new Map(), vouchers: new Map(), deployed: null });
let drafts = emptyDrafts();

const draftCount = (state = drafts) => KINDS.reduce((sum, kind) => sum + state[kind].size, 0);

// Bản nháp lưu từ lúc trang người bán chưa có voucher: sản phẩm nằm ở "changes"
function upgradeDrafts(saved) {
  const upgrade = ({ changes, ...part }) => ({ ...part, products: part.products || changes || new Map(), vouchers: part.vouchers || new Map() });
  if (!saved) return emptyDrafts();
  return { ...upgrade(saved), deployed: saved.deployed ? upgrade(saved.deployed) : null };
}
const imageBlobs = new Map();

const draftDB = new Promise((resolve, reject) => {
  const request = indexedDB.open("veltra-seller", 1);
  request.onupgradeneeded = () => {
    request.result.createObjectStore("drafts");
    request.result.createObjectStore("images");
  };
  request.onsuccess = () => resolve(request.result);
  request.onerror = () => reject(request.error);
});

// Áp các thay đổi lên 1 danh sách. Món mới: sản phẩm đứng đầu danh mục của nó, voucher đứng đầu danh sách
function applyChanges(kind, list, changes) {
  const { key } = SOURCES[kind];
  const result = list.filter((x) => changes.get(x[key]) !== null).map((x) => changes.get(x[key]) || x);
  changes.forEach((item, id) => {
    if (!item || list.some((x) => x[key] === id)) return;
    const first = kind === "vouchers" ? 0 : result.findIndex((x) => x.category === item.category);
    result.splice(first < 0 ? result.length : first, 0, item);
  });
  return result;
}

// Danh sách khách đang thấy (kể cả phần vừa đăng mà website chưa kịp cập nhật)
function publishedList(kind, state = drafts) {
  const { list } = SOURCES[kind];
  return state.deployed ? applyChanges(kind, list, state.deployed[kind]) : list;
}

// Bỏ những thay đổi đã có trên website, hoặc sửa xong lại y như cũ
function settle(state) {
  const dropSame = (kind, changes, list) => {
    const { key, tidy } = SOURCES[kind];
    const same = (a, b) => JSON.stringify(tidy(a)) === JSON.stringify(tidy(b));
    changes.forEach((item, id) => {
      const live = list.find((x) => x[key] === id);
      if (item ? live && same(item, live) : !live) changes.delete(id);
    });
  };
  if (state.deployed) {
    KINDS.forEach((kind) => dropSame(kind, state.deployed[kind], SOURCES[kind].list));
    if (!draftCount(state.deployed) || Date.now() - state.deployed.at > DEPLOY_WAIT) state.deployed = null;
  }
  KINDS.forEach((kind) => dropSame(kind, state[kind], publishedList(kind, state)));
}

function draftImageNames(state) {
  return new Set([...state.products.values(), ...(state.deployed?.products.values() || [])].map((p) => p?.image).filter(Boolean));
}

// Đọc – sửa – ghi bản nháp trong 1 lượt, nên mở 2 tab cùng sửa cũng không ghi đè lên nhau.
// image: { name, blobs } = ảnh mới kèm theo. Ảnh không còn món nào dùng thì xoá luôn.
async function updateDrafts(change = () => {}, image = null) {
  const database = await draftDB;
  return new Promise((resolve, reject) => {
    const tx = database.transaction(["drafts", "images"], "readwrite");
    const store = tx.objectStore("drafts");
    const images = tx.objectStore("images");
    let state;
    const read = store.get("state");
    read.onsuccess = () => {
      state = upgradeDrafts(read.result);
      change(state);
      settle(state);
      store.put(state, "state");
      if (image) images.put(image.blobs, image.name);
      const used = draftImageNames(state);
      const names = images.getAllKeys();
      names.onsuccess = () => names.result.filter((name) => !used.has(name)).forEach((name) => images.delete(name));
    };
    tx.oncomplete = () => resolve(state);
    tx.onerror = tx.onabort = () => reject(tx.error || new Error("Không lưu được bản nháp"));
  });
}

// Đưa ảnh trong bản nháp vào sellerImages (script.js) để trang hiện được
async function syncImages() {
  const used = draftImageNames(drafts);
  [...sellerImages].forEach(([name, urls]) => {
    if (used.has(name)) return;
    Object.values(urls).forEach((url) => URL.revokeObjectURL(url));
    sellerImages.delete(name);
    imageBlobs.delete(name);
  });

  const images = (await draftDB).transaction("images").objectStore("images");
  await Promise.all(
    [...used]
      .filter((name) => !sellerImages.has(name))
      .map(
        (name) =>
          new Promise((resolve, reject) => {
            const request = images.get(name);
            request.onerror = () => reject(request.error);
            request.onsuccess = () => {
              const blobs = request.result;
              if (blobs) {
                imageBlobs.set(name, blobs);
                sellerImages.set(name, { small: URL.createObjectURL(blobs.small), large: URL.createObjectURL(blobs.large) });
              }
              resolve();
            };
          })
      )
  );
}

async function saveDrafts(change, image) {
  drafts = await updateDrafts(change, image);
  await syncImages();
  refreshCatalog();
}

// Thêm / sửa (item) hoặc xoá (null) 1 sản phẩm / voucher, kèm nút "Hoàn tác"
async function changeItem(kind, id, item, message, image = null) {
  const had = drafts[kind].has(id);
  const before = drafts[kind].get(id);
  const blobs = imageBlobs.get(before?.image);
  await saveDrafts((state) => state[kind].set(id, item), image);
  showToast(message, "Hoàn tác", () =>
    saveDrafts(
      (state) => (had ? state[kind].set(id, before) : state[kind].delete(id)),
      blobs ? { name: before.image, blobs } : null
    )
  );
}


// ===== Đưa bản nháp lên trang đang mở =====

function refreshCatalog() {
  const current = (kind) => (seller ? applyChanges(kind, publishedList(kind), drafts[kind]) : SOURCES[kind].list);
  PRODUCTS.splice(0, PRODUCTS.length, ...current("products"));
  VOUCHERS.splice(0, VOUCHERS.length, ...current("vouchers"));
  currentOutfit = currentOutfit.map((p) => findProduct(p.id)).filter(Boolean);

  // đang mở trang chi tiết: vẽ lại món đó; món vừa bị xoá thì về danh mục của nó
  const shown = location.hash.startsWith("#san-pham/") ? findProduct(location.hash.slice("#san-pham/".length)) : null;
  if (shown && viewDetail.hidden) showView();
  else if (shown) renderDetail(shown);
  else if (!viewDetail.hidden) location.replace("#" + buyProduct.category);

  renderVouchers();
  if (!eggCard.hidden) renderEggCard();
  renderCatalog();
  renderSellerBar();
  renderSellerPage();
}

// Nút "Sửa" trên mỗi thẻ sản phẩm và ở trang chi tiết (script.js gọi khi vẽ)
function sellerToolsHTML(p) {
  return `
      <div class="seller-tools" lang="vi">
        <button type="button" class="seller-edit" data-seller-edit="${p.id}" aria-label="Sửa ${escapeHTML(p.name.vi)}">✎ <span>Sửa</span></button>
        ${draftTag("products", p.id)}
      </div>`;
}

// Nút "Sửa" trên mỗi vé voucher (script.js gọi khi vẽ)
function sellerVoucherHTML(v) {
  return `
          <div class="seller-voucher" lang="vi">
            <button type="button" class="link-button" data-voucher-edit="${v.code}" aria-label="Sửa voucher ${v.code}">✎ Sửa</button>
            ${draftTag("vouchers", v.code)}
          </div>`;
}

const draftTag = (kind, id) => (drafts[kind].has(id) ? `<span class="seller-draft">Chưa đăng</span>` : "");


// ===== Thanh người bán ở cuối màn hình =====

const sellerBar = document.createElement("div");
sellerBar.className = "seller-bar";
sellerBar.lang = "vi";
sellerBar.hidden = true;
sellerBar.setAttribute("role", "region");
sellerBar.setAttribute("aria-label", "Công cụ người bán");

const sellerToast = document.createElement("div");
sellerToast.className = "seller-toast";
sellerToast.lang = "vi";
sellerToast.setAttribute("role", "status");
document.body.append(sellerToast, sellerBar);

function renderSellerBar() {
  sellerBar.hidden = !seller;
  document.body.classList.toggle("has-seller-bar", Boolean(seller));
  if (!seller) return;
  const n = draftCount();
  const status = n ? `${n} thay đổi chưa đăng` : drafts.deployed ? "Đã đăng, website đang cập nhật" : "Chế độ người bán";
  sellerBar.innerHTML = `
    <span class="seller-status">${status}</span>
    <a class="btn-secondary" href="#nguoi-ban">Danh sách</a>
    <button type="button" class="btn-secondary" data-seller-add>+ Thêm<span class="wide-only"> sản phẩm</span></button>
    ${n ? `<button type="button" class="btn-primary" data-seller-review>Xem và đăng<span class="wide-only"> (${n})</span></button>` : ""}`;
}

let toastTimer = 0;
function showToast(message, actionLabel = "", action = null) {
  clearTimeout(toastTimer);
  sellerToast.textContent = message;
  if (action) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "link-button";
    button.textContent = actionLabel;
    button.addEventListener("click", () => {
      sellerToast.classList.remove("show");
      action().catch(showSaveError);
    });
    sellerToast.append(button);
  }
  sellerToast.classList.add("show");
  toastTimer = setTimeout(() => sellerToast.classList.remove("show"), action ? 8000 : 6000);
}

function showSaveError(error) {
  console.error(error);
  showToast(SAVE_FAILED);
}
const SAVE_FAILED = "Trình duyệt không cho lưu bản nháp (đang ở chế độ ẩn danh, hoặc bộ nhớ máy đã đầy).";


// ===== Trang người bán (#nguoi-ban): đăng nhập, hoặc danh sách sản phẩm =====

const TOKEN_URL = "https://github.com/settings/personal-access-tokens/new?name=Veltra+shop&contents=write";
const [SHOP_OWNER, SHOP_REPO_NAME] = SHOP_REPO.split("/");

const loginFormHTML = () => `
  <form class="auth-form seller-login-form" novalidate>
    <label class="field">
      <span>Mã truy cập GitHub</span>
      <input name="token" type="password" autocomplete="off" spellcheck="false" placeholder="github_pat_...">
    </label>
    <label class="check"><input name="remember" type="checkbox" checked> <span>Ghi nhớ trên máy này (bỏ chọn nếu dùng máy chung)</span></label>
    <p class="form-error" role="alert" hidden></p>
    <button type="submit" class="btn-primary auth-submit">Đăng nhập</button>
  </form>
  <details class="seller-help">
    <summary>Cách lấy mã truy cập (làm một lần)</summary>
    <ol>
      <li>Đăng nhập GitHub bằng tài khoản <strong>${SHOP_OWNER}</strong>, rồi mở trang
        <a href="${TOKEN_URL}" target="_blank" rel="noopener">tạo mã truy cập</a>.</li>
      <li>Ở <strong>Expiration</strong>, chọn thời hạn dùng. Hết hạn thì tạo mã khác.</li>
      <li>Ở <strong>Repository access</strong>, chọn <strong>Only select repositories</strong>, rồi chọn <strong>${SHOP_REPO_NAME}</strong>.</li>
      <li>Ở <strong>Permissions</strong>, mục <strong>Contents</strong> phải là <strong>Read and write</strong>.</li>
      <li>Bấm <strong>Generate token</strong>, sao chép mã và dán vào ô bên trên.</li>
    </ol>
    <p>Ai có mã này đều sửa được website. Đừng gửi mã cho người khác.</p>
  </details>`;

// Phần đăng nhập dùng chung cho trang #nguoi-ban và Tài khoản > Kinh doanh
const signInHTML = () => `
  ${loginFormHTML()}
  ${IS_LOCAL ? `
  <div class="seller-try">
    <button type="button" class="btn-secondary" data-seller-try>Dùng thử trên máy này</button>
    <p>Trang đang chạy trên máy của bạn nên sửa thử được mà không cần mã. Muốn đăng cho khách thấy thì vẫn cần.</p>
  </div>` : ""}`;

let pageShown = ""; // khung đang vẽ: "login" | "github" | "local"
let sellerTab = "products"; // thẻ đang mở: "products" | "vouchers"

function renderSellerPage() {
  const page = !seller ? "login" : seller.local ? "local" : "github";
  if (page !== pageShown) {
    pageShown = page;
    viewSeller.innerHTML = page === "login" ? loginPageHTML() : managePageHTML();
    businessPanel.innerHTML = page === "login" ? businessLoginHTML() : businessInfoHTML();
  }
  if (!seller) return;
  viewSeller.querySelectorAll("[data-seller-tab]").forEach((tab) => tab.setAttribute("aria-pressed", String(tab.dataset.sellerTab === sellerTab)));
  document.getElementById("seller-products").hidden = sellerTab !== "products";
  document.getElementById("seller-vouchers").hidden = sellerTab !== "vouchers";
  renderSellerList();
  renderVoucherList();
}

function loginPageHTML() {
  return `
    <section class="panel seller-login" aria-labelledby="seller-title">
      <h1 id="seller-title" class="shop-title">Dành cho người bán</h1>
      <p>Đăng nhập để thêm, sửa, xoá sản phẩm và voucher ngay trên website. Lần sau bạn cũng có thể vào từ trang Tài khoản, thẻ Kinh doanh.</p>
      ${signInHTML()}
    </section>`;
}

// Trang Tài khoản, thẻ Kinh doanh: chưa đăng nhập / đã đăng nhập
function businessLoginHTML() {
  return `
    <p>Dành cho chủ shop: đăng nhập để thêm, sửa, xoá sản phẩm và voucher ngay trên website.</p>
    ${signInHTML()}`;
}

function businessInfoHTML() {
  return `
    <div class="account-info">
      <div class="done-icon" aria-hidden="true">✓</div>
      <p class="account-hello">${seller.local ? "Đang dùng thử trên máy này" : "Đã đăng nhập tài khoản kinh doanh"}</p>
      <div class="account-actions">
        <a href="#nguoi-ban" class="btn-primary">Quản lý sản phẩm và voucher</a>
        <button type="button" class="btn-secondary" data-seller-logout>${seller.local ? "Thoát dùng thử" : "Đăng xuất"}</button>
      </div>
    </div>`;
}

function managePageHTML() {
  const categories = Object.keys(CATEGORIES).map((key) => `<option value="${key}">${viText("cat." + key)}</option>`).join("");
  return `
    <div class="auth-switch seller-tabs" role="group" aria-label="Chọn phần cần quản lý">
      <button type="button" class="auth-switch-btn" data-seller-tab="products">Sản phẩm</button>
      <button type="button" class="auth-switch-btn" data-seller-tab="vouchers">Voucher</button>
    </div>

    <section id="seller-products" class="panel seller-manage" aria-labelledby="seller-title">
      <div class="seller-head">
        <div class="shop-heading">
          <h1 id="seller-title" class="shop-title">Sản phẩm của shop</h1>
          <span id="seller-count" class="shop-count"></span>
        </div>
        <button type="button" class="btn-primary" data-seller-add>+ Thêm sản phẩm</button>
      </div>
      <div class="seller-filter">
        <label class="field"><span class="visually-hidden">Tìm theo tên</span>
          <input id="seller-search" type="search" placeholder="Tìm theo tên sản phẩm" autocomplete="off"></label>
        <label class="field"><span class="visually-hidden">Danh mục</span>
          <select id="seller-category"><option value="">Mọi danh mục</option>${categories}</select></label>
      </div>
      <ul id="seller-list" class="seller-list"></ul>
      <p id="seller-empty" class="no-result" hidden>Không có sản phẩm nào khớp.</p>
    </section>

    <section id="seller-vouchers" class="panel seller-manage" aria-labelledby="voucher-manage-title">
      <div class="seller-head">
        <div class="shop-heading">
          <h1 id="voucher-manage-title" class="shop-title">Voucher của shop</h1>
          <span id="voucher-manage-count" class="shop-count"></span>
        </div>
        <button type="button" class="btn-primary" data-voucher-add>+ Thêm voucher</button>
      </div>
      <ul id="voucher-manage-list" class="seller-list"></ul>
    </section>

    <section class="panel seller-session" aria-label="Đăng nhập người bán">
      ${seller.local ? `
      <p><strong>Đang dùng thử trên máy này.</strong> Các thay đổi chỉ nằm trong trình duyệt này. Để đăng cho khách thấy, hãy nhập mã truy cập GitHub.</p>
      ${loginFormHTML()}` : `
      <p>Đã đăng nhập. Bản nháp chỉ lưu trong trình duyệt này; bấm <strong>Xem và đăng</strong> thì khách mới thấy.</p>`}
      <button type="button" class="btn-secondary" data-seller-logout>${seller.local ? "Thoát dùng thử" : "Đăng xuất người bán"}</button>
    </section>`;
}

function renderSellerList() {
  const keyword = normalize(document.getElementById("seller-search").value);
  const category = document.getElementById("seller-category").value;
  const list = PRODUCTS.filter((p) => (!category || p.category === category) && (!keyword || matchesSearch(p, keyword)));

  document.getElementById("seller-count").textContent = `${list.length} sản phẩm`;
  document.getElementById("seller-empty").hidden = list.length > 0;
  document.getElementById("seller-list").innerHTML = list
    .map((p) => {
      const name = escapeHTML(p.name.vi);
      const facts = [viText("cat." + p.category), p.kind && viKind(p.kind), p.sizes?.join(", ")].filter(Boolean).join(" · ");
      return `
      <li class="seller-item">
        <img src="${productImage(p)}" alt="" loading="lazy" width="64" height="64">
        <div class="seller-info">
          <a class="seller-name" href="#san-pham/${p.id}">${name}</a>
          ${p.isNew ? `<span class="seller-tag">Mới</span>` : ""}
          ${draftTag("products", p.id)}
          <p class="seller-facts">${escapeHTML(facts)}</p>
          <p class="seller-price">${formatPrice(p.price)}</p>
        </div>
        <div class="seller-actions">
          <button type="button" class="btn-secondary" data-seller-edit="${p.id}" aria-label="Sửa ${name}">Sửa</button>
          <button type="button" class="btn-secondary seller-danger" data-seller-delete="${p.id}" aria-label="Xoá ${name}">Xoá</button>
        </div>
      </li>`;
    })
    .join("");
}

viewSeller.addEventListener("input", (event) => {
  if (event.target.matches("#seller-search, #seller-category")) renderSellerList();
});

// Form đăng nhập nằm ở 2 nơi: trang #nguoi-ban và Tài khoản > Kinh doanh
document.addEventListener("submit", async (event) => {
  const form = event.target;
  if (!form.matches(".seller-login-form")) return;
  event.preventDefault();
  const token = form.elements.token.value.trim();
  const remember = form.elements.remember.checked;
  if (!token) {
    showAuthError(form, "Bạn chưa nhập mã truy cập.");
    form.elements.token.focus();
    return;
  }
  const button = form.querySelector("[type=submit]");
  showAuthError(form, "");
  button.disabled = true;
  button.textContent = "Đang kiểm tra...";
  try {
    await checkToken(token);
    await signInSeller({ token }, remember);
  } catch (error) {
    showAuthError(form, explainError(error));
  } finally {
    button.disabled = false;
    button.textContent = "Đăng nhập";
  }
});

// Đăng nhập từ trang Tài khoản thì chuyển luôn sang trang quản lý
async function signInSeller(value, remember) {
  await startSelling(value, remember);
  if (!viewAccount.hidden) location.hash = "#nguoi-ban";
}

async function startSelling(value, remember) {
  await loadDrafts();
  saveSeller(value, remember);
  sellerTools = sellerToolsHTML;
  sellerVoucherTools = sellerVoucherHTML;
  refreshCatalog();
}

async function loadDrafts() {
  try {
    drafts = await updateDrafts();
    await syncImages();
  } catch (error) {
    console.error(error);
    throw new Error(SAVE_FAILED);
  }
}

function stopSelling() {
  const n = draftCount();
  saveSeller(null);
  sellerTools = () => "";
  sellerVoucherTools = () => "";
  refreshCatalog();
  showToast(n ? `Đã thoát. ${n} thay đổi chưa đăng vẫn được giữ trên máy này.` : "Đã thoát chế độ người bán.");
}


// ===== Cửa sổ thêm / sửa sản phẩm =====

function addDialog(id, className, html) {
  const dialog = document.createElement("dialog");
  dialog.id = id;
  dialog.className = "dialog " + className;
  dialog.lang = "vi";
  dialog.setAttribute("aria-labelledby", id + "-title");
  dialog.innerHTML = html;
  document.body.append(dialog);
  return dialog;
}

const textFields = (code, label) => `
      <label class="field"><span>Tên ${label}</span><input name="name-${code}" type="text" maxlength="80" autocomplete="off" lang="${LANGUAGES[code].htmlLang}"></label>
      <label class="field"><span>Mô tả ${label}</span><textarea name="desc-${code}" rows="3" maxlength="600" lang="${LANGUAGES[code].htmlLang}"></textarea></label>`;

const editor = addDialog("seller-editor", "seller-editor", `
  <div class="dialog-header">
    <h2 id="seller-editor-title"></h2>
    <button type="button" class="icon-button" data-editor-close aria-label="Đóng">✕</button>
  </div>
  <form id="seller-form" novalidate>
    <div class="seller-photo">
      <div class="photo-stage" tabindex="-1">
        <img class="photo-current" alt="Ảnh hiện tại của sản phẩm" hidden>
        <canvas width="${PHOTO_LARGE}" height="${PHOTO_LARGE}" hidden></canvas>
        <p class="photo-empty">Kéo ảnh vào đây hoặc bấm Chọn ảnh</p>
      </div>
      <label class="btn-secondary file-button">
        <span class="photo-button">Chọn ảnh</span>
        <input name="photo" type="file" accept="image/*">
      </label>
      <div class="photo-adjust" hidden>
        <label class="field"><span>Phóng to / thu nhỏ</span><input name="zoom" type="range" step="0.01"></label>
        <p class="profile-note">Kéo ảnh để canh vị trí, hoặc dùng phím mũi tên. Website hiện ảnh hình vuông.</p>
      </div>
      <p class="photo-warning profile-note" role="status"></p>
    </div>

    <div class="seller-fields">
      <label class="field"><span>Tên sản phẩm *</span>
        <input name="name-vi" type="text" maxlength="80" autocomplete="off"></label>

      <label class="field"><span>Giá (đồng) *</span>
        <input name="price" type="text" inputmode="numeric" maxlength="13" autocomplete="off" placeholder="Ví dụ: 359.000" aria-describedby="price-hint"></label>
      <p id="price-hint" class="profile-note price-hint" role="status"></p>

      <label class="field"><span>Danh mục</span>
        <select name="category">${Object.keys(CATEGORIES).map((key) => `<option value="${key}">${viText("cat." + key)}</option>`).join("")}</select></label>

      <div class="kind-field">
        <label class="field"><span>Loại</span><select name="kind"></select></label>
        <label class="field kind-other"><span>Tên loại mới</span><input name="kind-other" type="text" maxlength="30" autocomplete="off" placeholder="Ví dụ: Trang sức"></label>
      </div>

      <fieldset class="seller-group size-field"><legend>Size đang có</legend>
        <div class="chips"></div>
        <p class="profile-note">Không chọn size nào nếu món này không chia size.</p></fieldset>

      <fieldset class="seller-group"><legend>Màu</legend>
        <div class="chips color-chips">
          <label class="chip"><input type="radio" name="color" value=""><span>Không chọn</span></label>
          ${Object.entries(COLORS).map(([key, value]) => `<label class="chip"><input type="radio" name="color" value="${key}"><span><i class="swatch" style="background:${value}"></i>${viText("color." + key)}</span></label>`).join("")}
        </div></fieldset>

      <label class="check"><input name="isNew" type="checkbox"> <span>Hàng mới: gắn nhãn “Mới” và đưa vào mục Hàng mới về</span></label>

      <label class="field"><span>Mô tả</span><textarea name="desc-vi" rows="4" maxlength="600"></textarea></label>

      <p class="auth-note stale-note" role="status" hidden>Bạn vừa đổi chữ tiếng Việt. Nhớ sửa bản tiếng Anh và tiếng Trung bên dưới, hoặc xoá trống để khách thấy bản tiếng Việt.</p>
      <details class="seller-help">
        <summary>Tiếng Anh, tiếng Trung, mô tả ảnh (không bắt buộc)</summary>
        ${textFields("en", "tiếng Anh")}
        ${textFields("zh", "tiếng Trung")}
        <label class="field"><span>Mô tả ảnh (cho người khiếm thị và Google)</span><input name="alt-vi" type="text" maxlength="150" autocomplete="off"></label>
        <p class="profile-note">Ô nào để trống: tên và mô tả dùng bản tiếng Việt, mô tả ảnh dùng tên sản phẩm.</p>
      </details>
    </div>

    <div class="seller-submit">
      <p class="form-error" role="alert" hidden></p>
      <div class="seller-buttons">
        <button type="button" class="btn-secondary seller-danger" data-editor-delete>Xoá sản phẩm</button>
        <button type="submit" class="btn-primary">Lưu bản nháp</button>
      </div>
    </div>
  </form>`);

const sellerForm = editor.querySelector("form");
const formField = (name) => sellerForm.elements[name];
const formValue = (name) => formField(name).value.trim();
const KIND_OTHER = "*"; // mục "Loại khác..." trong ô chọn loại

let editing = null;      // sản phẩm đang sửa (null = đang thêm mới)
let editorDirty = false; // có gì chưa lưu trong cửa sổ này

function openEditor(product = null) {
  editing = product;
  editorDirty = false;
  sellerForm.reset();
  clearPhoto();
  showAuthError(sellerForm, "");
  editor.querySelector("h2").textContent = product ? "Sửa sản phẩm" : "Thêm sản phẩm";
  editor.querySelector("[data-editor-delete]").hidden = !product;
  editor.querySelector("details").open = false;

  // thêm mới: chọn sẵn danh mục đang xem, bật sẵn nhãn "Mới"
  const hash = location.hash.slice(1);
  const p = product || { category: CATEGORIES[hash] ? hash : Object.keys(CATEGORIES)[0], isNew: true, color: "" };
  formField("category").value = p.category;
  formField("price").value = p.price ? formatDigits(p.price) : "";
  formField("isNew").checked = p.isNew;
  formField("color").value = p.color || "";
  ["vi", "en", "zh"].forEach((code) => {
    formField("name-" + code).value = p.name?.[code] || "";
    formField("desc-" + code).value = p.desc?.[code] || "";
  });
  formField("alt-vi").value = p.alt?.vi || "";
  renderCategoryFields(p);
  renderPriceHint();
  renderStaleNote();
  if (product) {
    photoCurrent.src = productImage(product, "large");
    photoCurrent.hidden = false;
    photoEmpty.hidden = true;
  }
  editor.showModal();
  editor.scrollTop = 0;
}

// Ô Loại và ô Size thay đổi theo danh mục. p: giá trị chọn sẵn
function renderCategoryFields(p) {
  const category = formField("category").value;

  const hasKind = CATEGORIES[category].filters.some((f) => f.key === "kind");
  const kinds = new Set([
    ...Object.keys(TEXT).filter((key) => key.startsWith("kind.")).map((key) => key.slice("kind.".length)),
    ...PRODUCTS.map((x) => x.kind).filter(Boolean),
  ]);
  editor.querySelector(".kind-field").hidden = !hasKind;
  formField("kind").innerHTML =
    [...kinds].map((kind) => `<option value="${escapeHTML(kind)}">${escapeHTML(viKind(kind))}</option>`).join("") +
    `<option value="${KIND_OTHER}">Loại khác...</option>`;
  if (p.kind) formField("kind").value = p.kind;
  renderKindOther();

  // giữ lại cả size lạ mà món này đang có (do sửa tay trong products.js)
  const sizes = SIZE_CHOICES[category] ? [...new Set([...SIZE_CHOICES[category], ...(p.category === category ? p.sizes || [] : [])])] : [];
  editor.querySelector(".size-field").hidden = !sizes.length;
  editor.querySelector(".size-field .chips").innerHTML = sizes
    .map((size) => `<label class="chip"><input type="checkbox" name="sizes" value="${escapeHTML(size)}" ${p.sizes?.includes(size) ? "checked" : ""}><span>${escapeHTML(size)}</span></label>`)
    .join("");
}

function renderKindOther() {
  editor.querySelector(".kind-other").hidden = formField("kind").value !== KIND_OTHER;
}

// --- Giá: tự chấm hàng nghìn khi gõ, và cho biết khách sẽ thấy giá nào ---

const formatDigits = (number) => Number(number).toLocaleString("vi-VN");
const moneyValue = (input) => Number(input.value.replace(/\D/g, ""));
const priceValue = () => moneyValue(formField("price"));

// Viết lại chữ trong ô đang gõ mà con trỏ vẫn ở đúng chỗ
function rewriteInput(input, text) {
  const fromEnd = input.value.length - input.selectionStart;
  input.value = text;
  const caret = Math.max(0, text.length - fromEnd);
  input.setSelectionRange(caret, caret);
}

function formatMoneyInput(input) {
  const number = moneyValue(input);
  rewriteInput(input, number ? formatDigits(number) : "");
}

function renderPriceHint() {
  const price = priceValue();
  const deal = price ? voucherDeal({ price, category: formField("category").value }) : null;
  document.getElementById("price-hint").textContent = deal
    ? `Khách thấy ${formatPrice(deal.after)}, vì website tự trừ mã ${deal.v.code}. Giá gốc hiện gạch ngang.`
    : "";
}

// Đổi chữ tiếng Việt mà bản dịch vẫn là chữ cũ: nhắc người bán
function renderStaleNote() {
  const stale = editing && ["name", "desc"].some(
    (field) =>
      formValue(field + "-vi") !== (editing[field]?.vi || "") &&
      ["en", "zh"].some((code) => editing[field]?.[code] && formValue(`${field}-${code}`) === editing[field][code])
  );
  editor.querySelector(".stale-note").hidden = !stale;
}

sellerForm.addEventListener("input", (event) => {
  editorDirty = true;
  showAuthError(sellerForm, "");
  const { name } = event.target;
  if (name === "price") formatMoneyInput(event.target);
  if (name === "category") renderCategoryFields({ kind: formValue("kind"), category: "" });
  if (name === "kind") renderKindOther();
  if (name === "zoom") drawPhoto();
  if (name === "price" || name === "category") renderPriceHint();
  if (/^(name|desc)-/.test(name)) renderStaleNote();
});

// --- Ảnh: chọn hoặc kéo thả, rồi canh vị trí trong khung vuông ---

const photoStage = editor.querySelector(".photo-stage");
const photoCanvas = photoStage.querySelector("canvas");
const photoCurrent = photoStage.querySelector(".photo-current");
const photoEmpty = photoStage.querySelector(".photo-empty");
const photoAdjust = editor.querySelector(".photo-adjust");
const photoWarning = editor.querySelector(".photo-warning");
let photo = null; // ảnh vừa chọn: { image, x, y } (x, y = độ lệch so với giữa khung)

function clearPhoto() {
  photo = null;
  photoCanvas.hidden = true;
  photoCurrent.hidden = true;
  photoCurrent.removeAttribute("src");
  photoEmpty.hidden = false;
  photoAdjust.hidden = true;
  photoWarning.textContent = "";
  photoStage.tabIndex = -1;
}

async function loadPhoto(file) {
  if (!file) return;
  const url = URL.createObjectURL(file);
  const image = new Image();
  image.src = url;
  try {
    await image.decode();
  } catch {
    URL.revokeObjectURL(url);
    photoWarning.textContent = "Trình duyệt không đọc được ảnh này. Hãy dùng ảnh JPG, PNG hoặc WebP.";
    return;
  }
  clearPhoto();
  photo = { image, x: 0, y: 0 };
  const [short, long] = [Math.min(image.width, image.height), Math.max(image.width, image.height)];
  // 1 = ảnh phủ kín khung; nhỏ hơn 1 = thấy trọn ảnh, phần trống tô trắng
  const zoom = formField("zoom");
  zoom.min = Math.min(1, short / long).toFixed(2);
  zoom.max = 3;
  zoom.value = 1;
  photoCanvas.hidden = false;
  photoEmpty.hidden = true;
  photoAdjust.hidden = false;
  photoStage.tabIndex = 0;
  if (short < 600) photoWarning.textContent = `Ảnh hơi nhỏ (${image.width} × ${image.height}), có thể bị mờ ở trang chi tiết.`;
  editorDirty = true;
  drawPhoto();
}

function drawPhoto() {
  if (!photo) return;
  const { image } = photo;
  const scale = (PHOTO_LARGE / Math.min(image.width, image.height)) * Number(formField("zoom").value);
  const w = image.width * scale;
  const h = image.height * scale;
  // không kéo ảnh ra khỏi khung
  const limit = (value, size) => {
    const room = Math.max(0, (size - PHOTO_LARGE) / 2);
    return Math.min(room, Math.max(-room, value));
  };
  photo.x = limit(photo.x, w);
  photo.y = limit(photo.y, h);

  const pen = photoCanvas.getContext("2d");
  pen.fillStyle = "#fff";
  pen.fillRect(0, 0, PHOTO_LARGE, PHOTO_LARGE);
  pen.imageSmoothingQuality = "high";
  pen.drawImage(image, (PHOTO_LARGE - w) / 2 + photo.x, (PHOTO_LARGE - h) / 2 + photo.y, w, h);
}

function movePhoto(dx, dy) {
  if (!photo) return;
  photo.x += dx;
  photo.y += dy;
  drawPhoto();
}

formField("photo").addEventListener("change", (event) => {
  const [file] = event.target.files;
  loadPhoto(file).finally(() => (event.target.value = ""));
});

photoStage.addEventListener("pointerdown", (event) => {
  if (!photo) return;
  photoStage.setPointerCapture(event.pointerId);
});
photoStage.addEventListener("pointermove", (event) => {
  if (!photoStage.hasPointerCapture(event.pointerId)) return;
  const ratio = PHOTO_LARGE / photoStage.clientWidth;
  movePhoto(event.movementX * ratio, event.movementY * ratio);
});
photoStage.addEventListener("keydown", (event) => {
  const step = { ArrowLeft: [-20, 0], ArrowRight: [20, 0], ArrowUp: [0, -20], ArrowDown: [0, 20] }[event.key];
  if (!step || !photo) return;
  event.preventDefault();
  movePhoto(...step);
});

editor.addEventListener("dragover", (event) => event.preventDefault());
editor.addEventListener("drop", (event) => {
  event.preventDefault();
  loadPhoto(event.dataTransfer.files[0]);
});

// Ảnh trong khung -> 2 file JPG: lớn và nhỏ
async function photoBlobs() {
  const small = document.createElement("canvas");
  small.width = small.height = PHOTO_SMALL;
  const pen = small.getContext("2d");
  pen.imageSmoothingQuality = "high";
  pen.drawImage(photoCanvas, 0, 0, PHOTO_SMALL, PHOTO_SMALL);
  const toBlob = (canvas) => new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.86));
  return { small: await toBlob(small), large: await toBlob(photoCanvas) };
}

// --- Lưu ---

// "Áo len móc" -> "ao-len-moc"; trùng thì thêm đuôi
function newProductId(name) {
  const slug = normalize(name).replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 50) || "san-pham";
  const taken = (id) => [...SHOP_PRODUCTS, ...publishedList("products"), ...PRODUCTS].some((p) => p.id === id) || drafts.products.has(id);
  return taken(slug) ? `${slug}-${Date.now().toString(36)}` : slug;
}

// Đọc form thành sản phẩm; thiếu gì thì trả về { error, focus }
function readForm() {
  const name = formValue("name-vi");
  const price = priceValue();
  const category = formValue("category");
  const hasKind = !editor.querySelector(".kind-field").hidden;
  let kind = hasKind ? formValue("kind") : undefined;

  if (!editing && !photo) return { error: "Bạn chưa chọn ảnh cho sản phẩm.", focus: "photo" };
  if (!name) return { error: "Bạn chưa nhập tên sản phẩm.", focus: "name-vi" };
  if (!price) return { error: "Bạn chưa nhập giá.", focus: "price" };
  if (price < 1000) return { error: `Giá ${formatPrice(price)} quá thấp. Hãy gõ đủ số, ví dụ 359.000.`, focus: "price" };
  if (kind === KIND_OTHER) {
    kind = formValue("kind-other");
    if (!kind) return { error: "Bạn chưa nhập tên loại mới.", focus: "kind-other" };
  }

  const texts = (field) => {
    const entries = ["vi", "en", "zh"].map((code) => [code, formValue(`${field}-${code}`)]).filter(([, text]) => text);
    return entries.length ? Object.fromEntries(entries) : undefined;
  };
  const sizes = new FormData(sellerForm).getAll("sizes");

  // Mô tả ảnh: vừa đổi ảnh mà chưa viết lại thì bỏ mô tả của ảnh cũ
  const altText = formValue("alt-vi");
  const altKept = altText === (editing?.alt?.vi || "");
  const alt = altKept ? (photo ? undefined : editing?.alt) : altText ? { vi: altText } : undefined;

  const id = editing ? editing.id : newProductId(name);
  const product = {
    ...editing,
    id, category, price, kind, alt,
    isNew: formField("isNew").checked,
    color: formValue("color") || undefined,
    sizes: sizes.length ? sizes : undefined,
    // ảnh mới luôn có tên mới, để trình duyệt của khách không hiện lại ảnh cũ đã lưu
    image: photo ? `${id}-${Date.now().toString(36)}` : editing?.image,
    name: texts("name"),
    desc: texts("desc"),
  };
  // bỏ hẳn các trường trống
  return { product: Object.fromEntries(Object.entries(tidyProduct(product)).filter(([, value]) => value !== undefined)) };
}

sellerForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!editorDirty && editing) {
    editor.close();
    return;
  }
  const { product, error, focus } = readForm();
  if (error) {
    showAuthError(sellerForm, error);
    formField(focus).focus();
    return;
  }
  const button = sellerForm.querySelector("[type=submit]");
  button.disabled = true;
  try {
    const image = photo ? { name: product.image, blobs: await photoBlobs() } : null;
    await changeItem("products", product.id, product, `Đã lưu bản nháp “${product.name.vi}”. Khách chưa thấy cho tới khi bạn đăng.`, image);
    editorDirty = false;
    editor.close();
    focusVisible(`[data-seller-edit="${CSS.escape(product.id)}"]`);
  } catch (failure) {
    console.error(failure);
    showAuthError(sellerForm, SAVE_FAILED);
  } finally {
    button.disabled = false;
  }
});

// Trang vừa được vẽ lại: đưa focus về nút "Sửa" của món vừa lưu
function focusVisible(selector) {
  [...document.querySelectorAll(selector)].find((el) => el.offsetParent)?.focus({ preventScroll: true });
}

const canCloseEditor = () => !editorDirty || confirm("Bỏ những gì vừa nhập?");

editor.addEventListener("cancel", (event) => {
  if (event.target === editor && !canCloseEditor()) event.preventDefault();
});

editor.addEventListener("click", (event) => {
  if (event.target.closest("[data-editor-close]") && canCloseEditor()) editor.close();
  if (event.target.closest("[data-editor-delete]")) {
    editor.close();
    deleteProduct(editing.id);
  }
});

function deleteProduct(id) {
  const product = findProduct(id);
  if (!product) return;
  changeItem("products", id, null, `Đã xoá “${product.name.vi}” trong bản nháp.`).catch(showSaveError);
}


// ===== Voucher: danh sách, cửa sổ thêm / sửa =====

// "15%, tối đa 150.000đ" / "50.000đ"
const discountText = (v) =>
  v.type === "percent" ? `${v.value}%${v.max ? `, tối đa ${formatPrice(v.max)}` : ""}` : formatPrice(v.value);
const minText = (v) => (v.min ? `đơn từ ${formatPrice(v.min)}` : "đơn nào cũng dùng được");
const scopeText = (v) => (v.category ? `chỉ ${viText("cat." + v.category)}` : "mọi sản phẩm");

// Mã đang nằm trong lịch Advent hoặc là quà của ông già Noel: xoá đi thì chỗ đó trống, nên không cho xoá
function voucherPlace(code) {
  if (code === EGG_CODE) return "quà ông già Noel thả xuống";
  const day = Object.keys(ADVENT).find((d) => ADVENT[d].voucher === code);
  const adventOver = new Date() >= new Date(ADVENT_YEAR, 11, 26);
  return day && !adventOver ? `lịch Advent, ô ngày ${day}/12` : "";
}

function voucherState(v) {
  if (voucherExpired(v)) return { order: 2, text: "Đã hết hạn" };
  if (!voucherStarted(v)) return { order: 1, text: "Chưa tới ngày" };
  return { order: 0, text: "Đang chạy" };
}

function renderVoucherList() {
  // đang chạy trước, rồi tới mã chưa tới ngày, cuối cùng là mã hết hạn
  const list = [...VOUCHERS].sort((a, b) => voucherState(a).order - voucherState(b).order);
  document.getElementById("voucher-manage-count").textContent = `${list.length} mã, ${activeVouchers().length} mã đang hiện cho khách`;
  document.getElementById("voucher-manage-list").innerHTML = list
    .map((v) => {
      const { order, text } = voucherState(v);
      const start = v.from ? `Từ ${formatDate(v.from)}, ` : "";
      const end = v.until ? `hết hạn ${formatDate(v.until)}` : "không hết hạn";
      const place = voucherPlace(v.code);
      return `
      <li class="seller-item">
        <span class="voucher-item-value" aria-hidden="true">${v.type === "percent" ? v.value + "%" : v.value / 1000 + "K"}</span>
        <div class="seller-info">
          <a class="seller-name" href="#voucher/${v.code}">${v.code}</a>
          <span class="seller-tag${order ? " off" : ""}">${text}</span>
          ${v.secret ? `<span class="seller-tag off">Bí mật</span>` : ""}
          ${draftTag("vouchers", v.code)}
          <p class="seller-facts">Giảm ${discountText(v)} · ${minText(v)} · ${scopeText(v)}</p>
          <p class="seller-facts">${start || "Dùng được ngay, "}${end}${place ? ` · nằm trong ${place}` : ""}</p>
        </div>
        <div class="seller-actions">
          <button type="button" class="btn-secondary" data-voucher-edit="${v.code}" aria-label="Sửa voucher ${v.code}">Sửa</button>
          <button type="button" class="btn-secondary seller-danger" data-voucher-delete="${v.code}" aria-label="Xoá voucher ${v.code}">Xoá</button>
        </div>
      </li>`;
    })
    .join("");
}

const voucherEditor = addDialog("voucher-editor", "seller-editor voucher-editor", `
  <div class="dialog-header">
    <h2 id="voucher-editor-title"></h2>
    <button type="button" class="icon-button" data-voucher-close aria-label="Đóng">✕</button>
  </div>
  <form id="voucher-form" novalidate>
    <div class="voucher-preview">
      <p class="voucher-preview-title">Vé khách nhận được</p>
      <ul class="voucher-list" inert></ul>
      <p class="voucher-impact profile-note" role="status"></p>
    </div>

    <div class="seller-fields">
      <label class="field"><span>Mã *</span>
        <input name="code" type="text" maxlength="20" autocomplete="off" spellcheck="false" autocapitalize="characters" placeholder="Ví dụ: TET2027"></label>
      <p class="profile-note voucher-code-note"></p>

      <fieldset class="seller-group"><legend>Kiểu giảm</legend>
        <div class="chips">
          <label class="chip"><input type="radio" name="type" value="percent"><span>Theo %</span></label>
          <label class="chip"><input type="radio" name="type" value="amount"><span>Số tiền cố định</span></label>
        </div></fieldset>

      <div class="kind-field">
        <label class="field"><span class="voucher-value-label"></span>
          <input name="value" type="text" inputmode="numeric" maxlength="13" autocomplete="off"></label>
        <label class="field voucher-max"><span>Giảm tối đa (đồng)</span>
          <input name="max" type="text" inputmode="numeric" maxlength="13" autocomplete="off" placeholder="Không giới hạn"></label>
      </div>

      <label class="field"><span>Đơn tối thiểu (đồng)</span>
        <input name="min" type="text" inputmode="numeric" maxlength="13" autocomplete="off" placeholder="Đơn nào cũng dùng được"></label>

      <label class="field"><span>Áp dụng cho</span>
        <select name="category"><option value="">Mọi sản phẩm</option>${Object.keys(CATEGORIES).map((key) => `<option value="${key}">Chỉ ${viText("cat." + key)}</option>`).join("")}</select></label>

      <div class="kind-field">
        <label class="field"><span>Dùng từ ngày</span><input name="from" type="date"></label>
        <label class="field"><span>Dùng đến hết ngày</span><input name="until" type="date"></label>
      </div>
      <p class="profile-note voucher-date-note">Để trống ngày đầu thì dùng được ngay. Để trống ngày cuối thì không hết hạn.</p>

      <label class="check"><input name="secret" type="checkbox"> <span>Mã bí mật: không hiện trên website, khách phải biết mã mới nhập được</span></label>
    </div>

    <div class="seller-submit">
      <p class="form-error" role="alert" hidden></p>
      <div class="seller-buttons">
        <button type="button" class="btn-secondary seller-danger" data-voucher-remove>Xoá voucher</button>
        <button type="submit" class="btn-primary">Lưu bản nháp</button>
      </div>
    </div>
  </form>`);

const voucherForm = voucherEditor.querySelector("form");
const voucherField = (name) => voucherForm.elements[name];
let editingVoucher = null; // voucher đang sửa (null = đang thêm mới)
let voucherDirty = false;

function openVoucherEditor(voucher = null) {
  editingVoucher = voucher;
  voucherDirty = false;
  voucherForm.reset();
  showAuthError(voucherForm, "");
  voucherEditor.querySelector("h2").textContent = voucher ? `Sửa voucher ${voucher.code}` : "Thêm voucher";

  const v = voucher || { code: "", type: "percent" };
  const place = voucherPlace(v.code);
  voucherField("code").value = v.code;
  voucherField("code").readOnly = Boolean(voucher); // khách có thể đã chép mã: muốn mã khác thì tạo voucher mới
  voucherEditor.querySelector(".voucher-code-note").textContent = !voucher
    ? "Chữ không dấu và số, từ 3 đến 20 ký tự. Lưu rồi thì không đổi tên mã được."
    : place
      ? `Mã này nằm trong ${place}, nên không đổi tên hay xoá được. Muốn ngừng, hãy đặt lại ô Dùng đến hết ngày.`
      : "Không đổi tên mã được. Muốn mã khác, hãy thêm voucher mới rồi xoá voucher này.";
  voucherEditor.querySelector("[data-voucher-remove]").hidden = !voucher || Boolean(place);

  voucherField("type").value = v.type;
  voucherField("value").value = v.value ? formatDigits(v.value) : "";
  voucherField("max").value = v.max ? formatDigits(v.max) : "";
  voucherField("min").value = v.min ? formatDigits(v.min) : "";
  voucherField("category").value = v.category || "";
  voucherField("from").value = v.from || "";
  voucherField("until").value = v.until || "";
  voucherField("secret").checked = Boolean(v.secret);
  renderVoucherType();
  renderVoucherPreview();
  voucherEditor.showModal();
  voucherEditor.scrollTop = 0;
}

function renderVoucherType() {
  const percent = voucherField("type").value === "percent";
  voucherEditor.querySelector(".voucher-max").hidden = !percent;
  voucherEditor.querySelector(".voucher-value-label").textContent = percent ? "Giảm bao nhiêu % *" : "Giảm bao nhiêu đồng *";
  voucherField("value").placeholder = percent ? "Ví dụ: 15" : "Ví dụ: 50.000";
}

// Voucher theo những gì đang có trong form; trường trống thì bỏ hẳn
function voucherFromForm() {
  const type = voucherField("type").value;
  const voucher = tidyVoucher({
    ...editingVoucher,
    code: voucherField("code").value,
    type,
    value: moneyValue(voucherField("value")),
    max: (type === "percent" && moneyValue(voucherField("max"))) || undefined,
    min: moneyValue(voucherField("min")) || undefined,
    category: voucherField("category").value || undefined,
    from: voucherField("from").value || undefined,
    until: voucherField("until").value || undefined,
    secret: voucherField("secret").checked || undefined,
  });
  return Object.fromEntries(Object.entries(voucher).filter(([, value]) => value !== undefined));
}

// Trả về { error, focus } nếu có chỗ chưa đúng
function checkVoucherForm(v) {
  if (!/^[A-Z0-9]{3,20}$/.test(v.code)) return { error: "Mã cần từ 3 đến 20 ký tự, gồm chữ không dấu và số.", focus: "code" };
  if (!editingVoucher && VOUCHERS.some((x) => x.code === v.code)) return { error: `Đã có voucher ${v.code}. Hãy đặt mã khác, hoặc sửa voucher đó.`, focus: "code" };
  if (!v.value) return { error: "Bạn chưa nhập mức giảm.", focus: "value" };
  if (v.type === "percent" && v.value > 100) return { error: "Mức giảm theo % không quá 100.", focus: "value" };
  const low = [["value", v.type === "amount" && v.value], ["max", v.max], ["min", v.min]].find(([, money]) => money && money < 1000);
  if (low) return { error: `Số tiền ${formatPrice(low[1])} quá thấp. Hãy gõ đủ số, ví dụ 50.000.`, focus: low[0] };
  if (v.type === "amount" && v.min && v.value >= v.min) {
    return { error: `Giảm ${formatPrice(v.value)} cho đơn từ ${formatPrice(v.min)} thì có đơn khách không phải trả gì. Hãy tăng đơn tối thiểu hoặc bớt mức giảm.`, focus: "min" };
  }
  if (v.from && v.until && v.from > v.until) return { error: "Ngày kết thúc đang trước ngày bắt đầu.", focus: "until" };
  return {};
}

// Vé xem trước + món bị giảm mạnh nhất, để thấy ngay nếu gõ nhầm số
function renderVoucherPreview() {
  const v = voucherFromForm();
  voucherEditor.querySelector(".voucher-list").innerHTML = voucherTicket({ ...v, code: v.code || "MÃ" }, false);

  const impact = voucherEditor.querySelector(".voucher-impact");
  const deals = v.value ? PRODUCTS.map((p) => ({ p, deal: voucherDeal(p, v) })).filter(({ deal }) => deal) : [];
  const share = ({ p, deal }) => deal.save / p.price;
  const top = deals.reduce((best, item) => (!best || share(item) > share(best) ? item : best), null);
  const steep = Boolean(top) && share(top) > 0.5;
  impact.classList.toggle("warn", steep);
  if (!v.value) impact.textContent = "";
  else if (!top) impact.textContent = "Không món nào đủ điều kiện khi mua riêng. Khách phải mua nhiều món mới dùng được.";
  else {
    impact.textContent =
      `${deals.length} sản phẩm dùng được mã này khi mua riêng. Giảm mạnh nhất: ${top.p.name.vi}, từ ${formatPrice(top.p.price)} còn ${formatPrice(top.deal.after)}.` +
      (steep ? " Giảm hơn nửa giá, bạn nên kiểm tra lại." : "");
  }
}

voucherForm.addEventListener("input", (event) => {
  voucherDirty = true;
  showAuthError(voucherForm, "");
  const input = event.target;
  // mã: tự bỏ dấu, bỏ khoảng trắng, viết hoa
  if (input.name === "code") rewriteInput(input, normalize(input.value).toUpperCase().replace(/[^A-Z0-9]/g, ""));
  if (["value", "max", "min"].includes(input.name)) formatMoneyInput(input);
  if (input.name === "type") {
    voucherField("value").value = ""; // 15% khác hẳn 15đ: đổi kiểu thì nhập lại
    renderVoucherType();
  }
  renderVoucherPreview();
});

voucherForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!voucherDirty && editingVoucher) {
    voucherEditor.close();
    return;
  }
  const voucher = voucherFromForm();
  const { error, focus } = checkVoucherForm(voucher);
  if (error) {
    showAuthError(voucherForm, error);
    voucherField(focus).focus();
    return;
  }
  try {
    await changeItem("vouchers", voucher.code, voucher, `Đã lưu bản nháp voucher ${voucher.code}. Khách chưa thấy cho tới khi bạn đăng.`);
    voucherDirty = false;
    voucherEditor.close();
    focusVisible(`[data-voucher-edit="${voucher.code}"]`);
  } catch (failure) {
    console.error(failure);
    showAuthError(voucherForm, SAVE_FAILED);
  }
});

const canCloseVoucher = () => !voucherDirty || confirm("Bỏ những gì vừa nhập?");

voucherEditor.addEventListener("cancel", (event) => {
  if (!canCloseVoucher()) event.preventDefault();
});

voucherEditor.addEventListener("click", (event) => {
  if (event.target.closest("[data-voucher-close]") && canCloseVoucher()) voucherEditor.close();
  if (event.target.closest("[data-voucher-remove]")) {
    voucherEditor.close();
    deleteVoucher(editingVoucher.code);
  }
});

function deleteVoucher(code) {
  const place = voucherPlace(code);
  if (place) {
    showToast(`Không xoá được ${code} vì mã này nằm trong ${place}. Muốn ngừng, hãy bấm Sửa và đặt lại ô Dùng đến hết ngày.`);
    return;
  }
  changeItem("vouchers", code, null, `Đã xoá voucher ${code} trong bản nháp.`).catch(showSaveError);
}


// ===== Xem lại các thay đổi rồi đăng lên website =====

const review = addDialog("seller-review", "seller-review", `
  <div class="dialog-header">
    <h2 id="seller-review-title">Thay đổi chưa đăng</h2>
    <button type="button" class="icon-button" data-review-close aria-label="Đóng">✕</button>
  </div>
  <ul class="review-list"></ul>
  <p class="review-note profile-note"></p>
  <p class="form-error" role="alert" hidden></p>
  <button type="button" class="btn-primary dialog-cta" data-review-publish></button>
  <a class="btn-primary dialog-cta" href="#nguoi-ban" data-review-login>Nhập mã truy cập để đăng</a>`);

let publishing = false;

const FIELD_LABELS = {
  category: "danh mục", isNew: "nhãn Mới", color: "màu", kind: "loại", sizes: "size",
  image: "ảnh", name: "tên", desc: "mô tả", alt: "mô tả ảnh",
};

// Mọi thay đổi trong bản nháp, kèm mô tả ngắn
const describeDrafts = (state = drafts) => [
  ...[...state.products].map(([id, product]) => ({ kind: "products", id, ...describeProduct(id, product) })),
  ...[...state.vouchers].map(([id, voucher]) => ({ kind: "vouchers", id, ...describeVoucher(id, voucher) })),
];

function describeVoucher(code, voucher) {
  const live = publishedList("vouchers").find((v) => v.code === code);
  const name = "Voucher " + code;
  if (!voucher) return { type: "Xoá", name, detail: "" };
  if (!live) return { type: "Thêm", name, detail: `giảm ${discountText(voucher)}, ${minText(voucher)}, ${scopeText(voucher)}` };
  const day = (date) => (date ? formatDate(date) : "không đặt");
  const changed = [];
  if (discountText(voucher) !== discountText(live)) changed.push(`giảm ${discountText(live)} → ${discountText(voucher)}`);
  if (minText(voucher) !== minText(live)) changed.push(`${minText(live)} → ${minText(voucher)}`);
  if (voucher.category !== live.category) changed.push(`${scopeText(live)} → ${scopeText(voucher)}`);
  if (voucher.from !== live.from) changed.push(`ngày đầu: ${day(live.from)} → ${day(voucher.from)}`);
  if (voucher.until !== live.until) changed.push(`ngày cuối: ${day(live.until)} → ${day(voucher.until)}`);
  if (Boolean(voucher.secret) !== Boolean(live.secret)) changed.push(voucher.secret ? "chuyển thành mã bí mật" : "hiện cho mọi khách");
  return { type: "Sửa", name, detail: changed.join(", ") };
}

function describeProduct(id, product) {
  const live = publishedList("products").find((p) => p.id === id);
  if (!product) return { type: "Xoá", name: live.name.vi, detail: "" };
  if (!live) return { type: "Thêm", name: product.name.vi, detail: formatPrice(product.price) };
  const changed = Object.keys(FIELD_LABELS)
    .filter((key) => JSON.stringify(product[key]) !== JSON.stringify(live[key]))
    .map((key) => FIELD_LABELS[key]);
  if (product.price !== live.price) changed.unshift(`giá ${formatPrice(live.price)} → ${formatPrice(product.price)}`);
  return { type: "Sửa", name: product.name.vi, detail: changed.join(", ") };
}

function renderReview() {
  const n = draftCount();
  review.querySelector(".review-list").innerHTML = describeDrafts()
    .map(({ kind, id, type, name, detail }) => {
      return `
      <li>
        <span class="review-type">${type}</span>
        <div><strong>${escapeHTML(name)}</strong>${detail ? `<p>${escapeHTML(detail)}</p>` : ""}</div>
        <button type="button" class="link-button" data-review-undo="${escapeHTML(id)}" data-kind="${kind}" aria-label="Bỏ thay đổi: ${type} ${escapeHTML(name)}">Bỏ</button>
      </li>`;
    })
    .join("");
  review.querySelector(".review-note").textContent = seller.local
    ? "Bạn đang dùng thử trên máy này. Đăng nhập xong thì các thay đổi vẫn còn nguyên."
    : "Sau khi đăng, website cần vài phút để cập nhật. Khách đang mở trang sẽ thấy khi tải lại.";
  const publishButton = review.querySelector("[data-review-publish]");
  publishButton.textContent = `Đăng ${n} thay đổi lên website`;
  publishButton.hidden = Boolean(seller.local);
  review.querySelector("[data-review-login]").hidden = !seller.local;
}

function openReview() {
  showAuthError(review, "");
  renderReview();
  review.showModal();
}

review.addEventListener("cancel", (event) => {
  if (publishing) event.preventDefault();
});

review.addEventListener("click", async (event) => {
  if (publishing) return;
  if (event.target.closest("[data-review-close], [data-review-login]")) review.close();

  const undo = event.target.closest("[data-review-undo]");
  if (undo) {
    try {
      await saveDrafts((state) => state[undo.dataset.kind].delete(undo.dataset.reviewUndo));
      if (draftCount()) renderReview();
      else review.close();
    } catch (error) {
      console.error(error);
      showAuthError(review, SAVE_FAILED);
    }
  }

  const button = event.target.closest("[data-review-publish]");
  if (button) {
    publishing = true;
    showAuthError(review, "");
    button.disabled = true;
    review.classList.add("busy");
    try {
      await publishDrafts((step) => (button.textContent = step));
      review.close();
      showToast(IS_LOCAL
        ? "Đã đăng lên GitHub. Nhớ chạy git pull để thư mục trên máy có bản mới."
        : "Đã đăng. Website sẽ cập nhật sau vài phút.");
    } catch (error) {
      console.error(error);
      renderReview();
      showAuthError(review, explainError(error));
    } finally {
      publishing = false;
      button.disabled = false;
      review.classList.remove("busy");
    }
  }
});

window.addEventListener("beforeunload", (event) => {
  if (publishing) event.preventDefault();
});


// ===== GitHub: kiểm tra mã truy cập, ghi products.js, vouchers.js và ảnh =====

async function github(path, { method = "GET", body, raw = false, token = seller.token } = {}) {
  const headers = { Authorization: `Bearer ${token}`, Accept: raw ? "application/vnd.github.raw+json" : "application/vnd.github+json" };
  if (body) headers["Content-Type"] = "application/json";
  let response;
  try {
    response = await fetch(`https://api.github.com/repos/${SHOP_REPO}${path}`, {
      method,
      headers,
      cache: "no-store",
      body: body && JSON.stringify(body),
    });
  } catch {
    throw new Error("Không kết nối được tới GitHub. Kiểm tra mạng rồi thử lại.");
  }
  if (!response.ok) {
    const error = new Error((await response.json().catch(() => ({}))).message || "GitHub báo lỗi " + response.status);
    error.status = response.status;
    throw error;
  }
  return raw ? response.text() : response.json();
}

const NO_WRITE = `Mã này chưa có quyền ghi vào ${SHOP_REPO_NAME}. Khi tạo mã, mục Contents phải là Read and write.`;

function explainError(error) {
  if (error.status === 401) return "Mã truy cập không đúng hoặc đã hết hạn. Hãy tạo mã mới rồi đăng nhập lại; bản nháp vẫn được giữ.";
  if (error.status === 403) return NO_WRITE;
  if (error.status === 404) return `Mã này không mở được kho ${SHOP_REPO}. Khi tạo mã, hãy chọn đúng kho ở Repository access.`;
  if (error.status) return "GitHub không nhận: " + error.message;
  return error.message;
}

async function checkToken(token) {
  // header HTTP chỉ nhận ký tự thường: dán nhầm chữ có dấu thì báo luôn
  if (!/^[\w-]+$/.test(token)) throw new Error("Mã truy cập chỉ gồm chữ không dấu, số và dấu gạch dưới. Hãy sao chép lại mã.");
  const repo = await github("", { token });
  if (!repo.permissions?.push) throw new Error(NO_WRITE);
  // Thử quyền ghi thật sự: gửi 1 mẩu chữ rời, không gắn vào website (GitHub tự dọn)
  await github("/git/blobs", { method: "POST", token, body: { content: "ok", encoding: "utf-8" } });
}

// Nội dung mới của products.js / vouchers.js: áp các thay đổi lên bản đang có trên GitHub, giữ phần ghi chú đầu file
function updatedFile(kind, oldText, changes) {
  const { path, variable, tidy, print } = SOURCES[kind];
  const start = `const ${variable} = [`;
  let list = null;
  try {
    // cùng một file mà website vẫn chạy bằng thẻ <script>
    list = new Function(`${oldText}\nreturn ${variable};`)();
  } catch (error) {
    console.error(error);
  }
  if (!Array.isArray(list) || !oldText.includes(start)) {
    throw new Error(`File ${path} trên GitHub bị lỗi nên chưa đăng được. Hãy sửa file đó trước; bản nháp vẫn được giữ.`);
  }
  const items = applyChanges(kind, list, changes).map((item) => print(tidy(item)));
  return `${oldText.slice(0, oldText.indexOf(start))}${start}\n${items.join(",\n")}\n];\n`;
}

const toBase64 = (blob) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result.split(",")[1]);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });

function commitMessage(state) {
  const items = describeDrafts(state);
  const summary = [["products", "sản phẩm"], ["vouchers", "voucher"]]
    .map(([kind, label]) => {
      const counts = ["Thêm", "Sửa", "Xoá"]
        .map((type) => [type.toLowerCase(), items.filter((item) => item.kind === kind && item.type === type).length])
        .filter(([, n]) => n)
        .map(([type, n]) => `${type} ${n}`);
      return counts.length ? `${counts.join(", ")} ${label}` : "";
    })
    .filter(Boolean)
    .join("; ");
  return `Trang người bán: ${summary}\n\n` +
    items.map((item) => `- ${item.type} ${item.name}${item.detail ? ` (${item.detail})` : ""}`).join("\n");
}

async function publishDrafts(onStep) {
  onStep("Đang chuẩn bị...");
  await loadDrafts(); // lấy cả thay đổi vừa lưu ở tab khác
  const sent = { products: new Map(drafts.products), vouchers: new Map(drafts.vouchers) };
  if (!draftCount(sent)) return;
  const message = commitMessage(sent);

  // 1. Tải ảnh mới lên trước
  const uploads = [...sent.products.values()].filter((p) => p && imageBlobs.has(p.image)).flatMap((p) => {
    const { small, large } = imageBlobs.get(p.image);
    return [[`images/products/${p.image}.jpg`, small], [`images/products/large/${p.image}.jpg`, large]];
  });
  const files = [];
  for (const [path, blob] of uploads) {
    onStep(`Đang tải ảnh ${files.length + 1}/${uploads.length}...`);
    const { sha } = await github("/git/blobs", { method: "POST", body: { content: await toBase64(blob), encoding: "base64" } });
    files.push({ path, mode: "100644", type: "blob", sha });
  }

  // 2. Áp thay đổi lên bản MỚI NHẤT của từng file trên GitHub (không phải bản đang mở), gộp tất cả vào 1 commit.
  //    Vừa có người khác ghi vào kho (422) thì lấy bản mới rồi làm lại.
  onStep("Đang đăng...");
  for (let attempt = 1; ; attempt++) {
    const head = (await github(`/git/ref/heads/${SHOP_BRANCH}`)).object.sha;
    const base = (await github(`/git/commits/${head}`)).tree.sha;
    const lists = await Promise.all(
      KINDS.filter((kind) => sent[kind].size).map(async (kind) => {
        const { path } = SOURCES[kind];
        const text = await github(`/contents/${path}?ref=${head}`, { raw: true }).catch((error) => {
          if (error.status !== 404) throw error;
          throw new Error(`Trên GitHub chưa có file ${path}. Hãy đẩy (git push) bản website mới này lên trước.`);
        });
        return { path, mode: "100644", type: "blob", content: updatedFile(kind, text, sent[kind]) };
      })
    );
    const tree = await github("/git/trees", { method: "POST", body: { base_tree: base, tree: [...files, ...lists] } });
    const commit = await github("/git/commits", { method: "POST", body: { message, tree: tree.sha, parents: [head] } });
    try {
      await github(`/git/refs/heads/${SHOP_BRANCH}`, { method: "PATCH", body: { sha: commit.sha } });
      break;
    } catch (error) {
      if (error.status !== 422 || attempt === 3) throw error;
    }
  }

  // 3. Chuyển các thay đổi từ "chưa đăng" sang "đã đăng, chờ website cập nhật"
  await saveDrafts((state) => {
    const deployed = { at: Date.now() };
    KINDS.forEach((kind) => {
      deployed[kind] = new Map([...(state.deployed?.[kind] || []), ...sent[kind]]);
      sent[kind].forEach((item, id) => {
        if (JSON.stringify(state[kind].get(id)) === JSON.stringify(item)) state[kind].delete(id);
      });
    });
    state.deployed = deployed;
  });
}


// ===== Các nút người bán nằm rải trên trang =====

document.addEventListener("click", (event) => {
  const edit = event.target.closest("[data-seller-edit]");
  const remove = event.target.closest("[data-seller-delete]");
  const voucherEdit = event.target.closest("[data-voucher-edit]");
  const voucherDelete = event.target.closest("[data-voucher-delete]");
  const tab = event.target.closest("[data-seller-tab]");
  if (edit) openEditor(findProduct(edit.dataset.sellerEdit));
  else if (remove) deleteProduct(remove.dataset.sellerDelete);
  else if (voucherEdit) openVoucherEditor(VOUCHERS.find((v) => v.code === voucherEdit.dataset.voucherEdit));
  else if (voucherDelete) deleteVoucher(voucherDelete.dataset.voucherDelete);
  else if (event.target.closest("[data-voucher-add]")) openVoucherEditor();
  else if (tab) {
    sellerTab = tab.dataset.sellerTab;
    renderSellerPage();
  }
  else if (event.target.closest("[data-seller-add]")) openEditor();
  else if (event.target.closest("[data-seller-review]")) openReview();
  else if (event.target.closest("[data-seller-logout]")) stopSelling();
  else if (event.target.closest("[data-seller-try]")) signInSeller({ local: true }, true).catch(showSaveError);
});


// ===== Khởi động =====

businessPanel.lang = "vi";
renderSellerPage();
if (seller) {
  startSelling(seller, Boolean(localStorage.getItem(SELLER_KEY))).catch((error) => {
    console.error(error);
    showToast(error.message);
  });
}
