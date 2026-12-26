// =========================================================
// Veltra Atelier – game.js: trò chơi "Vương quốc thời trang" (#vuong-quoc)
//
// Bản thử: mọi thứ lưu trong trình duyệt (localStorage "veltra-game"), riêng cho từng tài khoản.
//   - Model: nam hoặc nữ, màu da, kiểu tóc, màu tóc (vẽ bằng SVG, kiểu búp bê giấy)
//   - Nhiệm vụ mỗi ngày: đăng nhập, lướt sản phẩm 60 giây, gửi mã mời -> bấm nhận điểm.
//     Xong cả chuỗi thêm điểm; đủ 7 ngày liên tiếp thêm thưởng lớn.
//   - Nhiệm vụ lớn: mua hàng. 1 điểm cho mỗi 1.000đ, nhận khi đã nhận hàng và qua 7 ngày đổi trả
//     (đúng chính sách ở trang Hỗ trợ). Món thật có trang phục ảo (ITEMS: product) thì mở khoá luôn.
//   - Tủ đồ: trang phục ảo đổi bằng điểm. Đồ "Xịn": điểm rất cao, hoặc mua món thật.
// Website chưa có máy chủ: điểm chỉ nằm trên máy này, người rành máy tính sửa được, mã mời chưa
// kiểm tra được bạn bè có đăng ký thật không, và chưa có giao hàng thật nên khách tự bấm "đã nhận hàng".
//
// Lưu ý: các file .js của trang dùng chung tên biến (script.js, admin.js...). Tên mới ở đây phải
// khác mọi tên ở file khác, nếu trùng thì file tải sau (admin.js của người bán) báo lỗi và không chạy.
//
// Thêm trang phục: thêm 1 dòng vào ITEMS. Kiểu dáng (art[0]) là 1 mục trong STYLES bên dưới,
// các màu sau đó tuỳ kiểu. Món lấy cảm hứng từ hàng thật: thêm product (id trong products.js),
// tên món tự lấy theo tên sản phẩm.
// =========================================================

const GAME_KEY = "veltra-game";
const TASK_POINTS = { login: 10, browse: 20, invite: 20 };
const BROWSE_GOAL = 60;      // giây lướt sản phẩm mỗi ngày
const CHAIN_BONUS = 20;      // xong cả 3 nhiệm vụ trong ngày
const STREAK_DAYS = 7;
const STREAK_BONUS = 100;    // xong chuỗi 7 ngày liên tiếp
const RETURN_DAYS = 7;       // hạn đổi trả (trang Hỗ trợ)
const POINT_MONEY = 1000;    // 1 điểm cho mỗi 1.000đ đã trả
const DAY_MS = 24 * 60 * 60 * 1000;

// Tước hiệu theo tổng điểm đã kiếm được (không giảm khi tiêu điểm)
const RANKS = [
  { id: "dan", at: 0 },
  { id: "hiepsi", at: 300 },
  { id: "batuoc", at: 1000 },
  { id: "conguoc", at: 3000 },
  { id: "hoangtu", at: 8000 },
  { id: "vua", at: 20000 },
];

const SKINS = ["#FFF1EC", "#F7DCCB", "#E6B898", "#BC8664", "#82573E"];
const HAIR_COLORS = ["#33263A", "#6B4632", "#B07E55", "#E6C27E", "#E7A9B9", "#AE9AD8", "#DCE1EE", "#D9483B"];
const HAIRS = { nu: ["bob", "wavy", "pony", "buns"], nam: ["undercut", "part", "spiky", "curly"] };
// kiểu tóc của bản vẽ cũ -> kiểu mới gần nhất (model đã lưu trước đây)
const HAIR_ALIAS = { layer: "bob", ribbon: "pony", twin: "wavy", braid: "buns", long: "wavy", bun: "buns", messy: "spiky", wolf: "undercut", short: "undercut", side: "part" };
const MANNEQUIN = "#DCE1E6"; // ma-nơ-canh trong ảnh nhỏ của từng món

// Các ô trên người model. Món "full" (váy liền) ở ô top thì che luôn ô bottom.
const SLOTS = ["top", "bottom", "outer", "shoes", "hat", "glasses", "neck", "bag"];
const TABS = { all: SLOTS, top: ["top"], bottom: ["bottom"], outer: ["outer"], shoes: ["shoes"], acc: ["hat", "glasses", "neck", "bag"] };
const TIER_ORDER = { thuong: 0, hiem: 1, xin: 2 };

// Trang phục. tier: thuong (100–400 điểm) | hiem (600–1.500) | xin (từ 5.000, hoặc mua món thật)
// sex: chỉ dành cho "nu" / "nam" (bỏ trống = cả hai). starter: có sẵn từ đầu.
// art: [kiểu trong STYLES, màu và tuỳ chọn của kiểu đó]. product: mã món thật trong shop (tên lấy theo món thật)
const ITEMS = [
  { id: "tee-xam", slot: "top", tier: "thuong", price: 0, starter: true, art: ["tee", "#D9DEE5", "star"], name: { vi: "Áo thun xám thêu sao", en: "Grey star tee", zh: "灰色星星T恤" } },
  { id: "quan-xanh-than", slot: "bottom", tier: "thuong", price: 0, starter: true, art: ["wideTrousers", "#3C4A6B"], name: { vi: "Quần ống rộng xanh than", en: "Navy wide trousers", zh: "藏青阔腿裤" } },
  { id: "giay-vai-trang", slot: "shoes", tier: "thuong", price: 0, starter: true, art: ["canvas", "#F6F4EF", "#E4E0D8"], name: { vi: "Giày vải trắng", en: "White canvas shoes", zh: "白色帆布鞋" } },

  { id: "ba-lo-den", slot: "top", tier: "thuong", price: 100, art: ["cami", "#2B2B30"], name: { vi: "Áo hai dây viền ren", en: "Lace-trim camisole", zh: "蕾丝边吊带" } },
  { id: "tee-hong", slot: "top", tier: "thuong", price: 120, art: ["tee", "#F5BFCB", "daisy"], name: { vi: "Áo thun hồng thêu cúc", en: "Pink daisy tee", zh: "粉色小雏菊T恤" } },
  { id: "short-be", slot: "bottom", tier: "thuong", price: 150, art: ["shorts", "#DCC6A2"], name: { vi: "Quần short be kèm đai", en: "Belted beige shorts", zh: "米色系带短裤" } },
  { id: "mu-len", slot: "hat", tier: "thuong", price: 150, art: ["beanie", "#E4B04A"], name: { vi: "Mũ len quả bông", en: "Pompom beanie", zh: "毛球针织帽" } },
  { id: "no-co", slot: "neck", tier: "thuong", price: 180, art: ["neckBow", "#C7303F"], name: { vi: "Nơ cổ đỏ", en: "Red neck bow", zh: "红色领结" } },
  { id: "kaki", slot: "bottom", tier: "thuong", price: 200, art: ["wideTrousers", "#BFA57A"], name: { vi: "Quần kaki ống rộng", en: "Wide khaki trousers", zh: "卡其阔腿裤" } },
  { id: "so-mi-soc", slot: "top", tier: "thuong", price: 250, art: ["blouse", "#EEF3FA", "stripe", "#A9C1E6", "#36528C"], name: { vi: "Sơ mi sọc cổ sen", en: "Striped Peter Pan blouse", zh: "条纹娃娃领衬衫" } },
  { id: "vay-xep-ly", slot: "bottom", sex: "nu", tier: "thuong", price: 280, art: ["pleatSkirt", "#F2B8C6", "gingham", "#FFFFFF"], name: { vi: "Chân váy xếp ly kẻ ô hồng", en: "Pink gingham pleated skirt", zh: "粉色格纹百褶裙" } },
  { id: "len-bac-ha", slot: "top", tier: "thuong", price: 300, art: ["sweater", "#A9D8C4", "clover"], name: { vi: "Áo len bạc hà thêu cỏ", en: "Mint clover sweater", zh: "薄荷绿四叶草毛衣" } },
  { id: "giay-do", slot: "shoes", tier: "thuong", price: 300, art: ["canvas", "#D2434E", "#F6F4EF"], name: { vi: "Giày vải đỏ", en: "Red canvas shoes", zh: "红色帆布鞋" } },
  { id: "cardigan-vang", slot: "outer", tier: "thuong", price: 350, art: ["cardigan", "#F6D9A8"], name: { vi: "Cardigan vàng bơ", en: "Butter yellow cardigan", zh: "奶油黄开衫" } },

  { id: "ngoc-trai", slot: "neck", tier: "hiem", price: 600, art: ["pearls", "#F7F3EA"], name: { vi: "Vòng ngọc trai", en: "Pearl necklace", zh: "珍珠项链" } },
  { id: "kinh-sao", slot: "glasses", tier: "hiem", price: 650, art: ["starGlasses", "#E85A9B"], name: { vi: "Kính ngôi sao", en: "Star glasses", zh: "星星眼镜" } },
  { id: "hoodie-tim", slot: "top", tier: "hiem", price: 700, art: ["hoodie", "#BCA9DD", "moon"], name: { vi: "Hoodie tím túi trăng", en: "Lavender moon hoodie", zh: "薰衣草紫月亮连帽衫" } },
  { id: "ao-thuy-thu", slot: "top", tier: "hiem", price: 800, art: ["sailor", "#FFFFFF", "#2F4A7A", "#D9475A"], name: { vi: "Áo thủy thủ cổ lớn", en: "Sailor collar top", zh: "大水手领上衣" } },
  { id: "khoac-jean", slot: "outer", tier: "hiem", price: 900, art: ["denim", "#6F93BA"], name: { vi: "Áo khoác jean đính huy hiệu", en: "Patched denim jacket", zh: "徽章牛仔夹克" } },
  { id: "vay-lua", slot: "bottom", sex: "nu", tier: "hiem", price: 1000, art: ["longSkirt", "#8E6CC0"], name: { vi: "Chân váy lụa viền ren", en: "Lace-hem satin skirt", zh: "蕾丝边缎面长裙" } },
  { id: "vay-hoa", slot: "top", sex: "nu", tier: "hiem", price: 1200, art: ["dress", "#F8EBD2", "#E68A8A", "#F2C14E"], name: { vi: "Váy hoa nhí hai tầng", en: "Tiered ditsy floral dress", zh: "双层碎花连衣裙" } },
  { id: "mang-to", slot: "outer", tier: "hiem", price: 1500, art: ["trench", "#CDB48A"], name: { vi: "Măng tô choàng vai", en: "Caped trench coat", zh: "披肩风衣" } },

  { id: "vuong-mien", slot: "hat", tier: "xin", price: 6000, art: ["crown", "#E2B33C"], name: { vi: "Vương miện vàng", en: "Golden crown", zh: "金色王冠" } },
  { id: "ao-dai-gam", slot: "top", tier: "xin", price: 7000, art: ["aoDai", "#D9405A", "#F4C34E"], name: { vi: "Áo dài gấm đỏ", en: "Red brocade áo dài", zh: "红色织锦奥黛" } },
  { id: "choang-hoang-gia", slot: "outer", tier: "xin", price: 8000, art: ["cape", "#A21F38"], name: { vi: "Áo choàng hoàng gia", en: "Royal cape", zh: "皇家斗篷" } },
  { id: "vay-da-hoi", slot: "top", sex: "nu", tier: "xin", price: 9000, art: ["gown", "#7FA3DD", "#E2B33C"], name: { vi: "Váy dạ hội hoàng gia", en: "Royal ball gown", zh: "皇家舞会礼服" } },
  { id: "duoi-tom", slot: "outer", sex: "nam", tier: "xin", price: 9000, art: ["tailcoat", "#1F1F27"], name: { vi: "Áo đuôi tôm", en: "Tailcoat", zh: "燕尾服" } },

  // Lấy cảm hứng từ hàng đang bán: mua món thật (đã nhận hàng, qua hạn đổi trả) là có
  { id: "g-ao-gan", product: "ao-gan-co-lo-den", slot: "top", tier: "xin", price: 5000, art: ["ribTank", "#232326"] },
  { id: "g-vay-caro", product: "chan-vay-caro-navy", slot: "bottom", sex: "nu", tier: "xin", price: 5000, art: ["pleatSkirt", "#2C3A5E", "plaid", "#E8ECF4"] },
  { id: "g-short-gap-gau", product: "quan-short-gap-gau", slot: "bottom", tier: "xin", price: 5000, art: ["cuffShorts", "#2C3A5E"] },
  { id: "g-day-chuyen-sao", product: "day-chuyen-sao-bac", slot: "neck", tier: "xin", price: 5000, art: ["starNecklace", "#D9DDE3"] },
  { id: "g-khan-len", product: "khan-len-navy", slot: "neck", tier: "xin", price: 5000, art: ["chunkyScarf", "#D8C7A8"] },
  { id: "g-beret", product: "beret-len-dinh-no", slot: "hat", tier: "xin", price: 5000, art: ["beret", "#B5784A", "#C9A27A"] },
  { id: "g-kep-no", product: "kep-toc-no-ruy-bang", slot: "hat", tier: "xin", price: 5000, art: ["hairBows", "#EFE0C8"] },
  { id: "g-kinh-tron", product: "kinh-gong-tron-manh", slot: "glasses", tier: "xin", price: 5000, art: ["roundGlasses", "#C9A23F"] },
  { id: "g-tote", product: "tui-tote-theu-hoa", slot: "bag", tier: "xin", price: 5000, art: ["tote", "#EFE6D2"] },
  { id: "g-bucket", product: "mu-bucket-caro", slot: "hat", tier: "xin", price: 5000, art: ["bucket", "#BFD7EE", "#FFFFFF"] },
  { id: "g-dep-long", product: "dep-long-hong", slot: "shoes", tier: "xin", price: 5000, art: ["slippers", "#F6C4D0"] },
  { id: "g-sandal-no", product: "sandal-quai-no", slot: "shoes", sex: "nu", tier: "xin", price: 5000, art: ["bowSandal", "#232326"] },
  { id: "g-bandana", product: "khan-bandana-hoa-nhi", slot: "neck", tier: "xin", price: 5000, art: ["bandana", "#C9B6DE"] },
  { id: "g-ca-vat", product: "ca-vat-dong-phuc", slot: "neck", tier: "xin", price: 5000, art: ["tie", "#4A78C2"] },
  { id: "g-kep-ngoc", product: "kep-mai-ngoc-trai", slot: "hat", tier: "xin", price: 5000, art: ["pearlPins", "#C98A3A"] },
  { id: "g-bang-do", product: "bang-do-nhung", slot: "hat", tier: "xin", price: 5000, art: ["headband", "#B9A0D6"] },
  { id: "g-so-mi-oversize", product: "so-mi-oversize-trang", slot: "outer", tier: "xin", price: 5500, art: ["openShirt", "#FBF8F2"] },
  { id: "g-vay-xep-ly-den", product: "chan-vay-xep-ly-den", slot: "bottom", sex: "nu", tier: "xin", price: 5500, art: ["pleatSkirt", "#F7F5F0", "", "", "belt"] },
  { id: "g-quan-tui-hop", product: "quan-tui-hop-be", slot: "bottom", tier: "xin", price: 5500, art: ["cargo", "#E5D9C2"] },
  { id: "g-hoodie-canh-doi", product: "hoodie-canh-doi-den", slot: "top", tier: "xin", price: 5500, art: ["batHoodie", "#26262A"] },
  { id: "g-mary-jane", product: "mary-jane-de-banh-mi", slot: "shoes", sex: "nu", tier: "xin", price: 5500, art: ["maryJane", "#1F1F24"] },
  { id: "g-loafer", product: "loafer-dinh-no", slot: "shoes", tier: "xin", price: 5500, art: ["loafer", "#1F1F24"] },
  { id: "g-bup-be", product: "giay-bup-be-satin", slot: "shoes", sex: "nu", tier: "xin", price: 5500, art: ["ballet", "#F4C9D2"] },
  { id: "g-len-tre-vai", product: "ao-len-tre-vai-kem", slot: "top", tier: "xin", price: 6000, art: ["offKnit", "#F4ECDD", "#2E3A5C"] },
  { id: "g-len-phoi-mang", product: "ao-len-phoi-mang", slot: "top", tier: "xin", price: 6000, art: ["blockKnit", "#F3C9CF", "#FBE9EC"] },
  { id: "g-haori", product: "haori-theu-hoa-mint", slot: "outer", tier: "xin", price: 6000, art: ["haori", "#E8735F"] },
  { id: "g-tui-da-den", product: "tui-deo-vai-da-den", slot: "bag", tier: "xin", price: 6000, art: ["moonBag", "#232326"] },
  { id: "g-tui-no", product: "tui-no-trang", slot: "bag", tier: "xin", price: 6000, art: ["bowBag", "#FBF7F0"] },
  { id: "g-sneaker-reu", product: "sneaker-phoi-reu", slot: "shoes", tier: "xin", price: 6000, art: ["sneaker", "#F1EBDD", "#7C8762"] },
  { id: "g-bot-kem", product: "bot-co-ngan-kem", slot: "shoes", tier: "xin", price: 6000, art: ["ankleBoot", "#F4F1EA"] },
  { id: "g-sneaker-day", product: "sneaker-de-day-xam", slot: "shoes", tier: "xin", price: 6000, art: ["chunky", "#B9BEC6"] },
  { id: "g-bot-cao", product: "bot-cao-de-day", slot: "shoes", tier: "xin", price: 6500, art: ["tallBoots", "#1F1F24"] },
];

const itemById = (id) => ITEMS.find((item) => item.id === id);
const fitsSex = (item, sex) => !item.sex || item.sex === sex;

// Tên món: món theo hàng thật lấy tên sản phẩm (đổi theo ngôn ngữ, người bán sửa tên thì đổi theo)
function itemName(item) {
  if (item.product) {
    const p = findProduct(item.product) || SHOP_PRODUCTS.find((x) => x.id === item.product);
    if (p) return pName(p);
  }
  return item.name?.[lang] || item.name?.vi || item.id;
}


// ===== Chữ của trò chơi (3 ngôn ngữ, cùng kiểu với i18n.js) =====

Object.assign(TEXT, {
  "game.title":      { vi: "Vương quốc thời trang", en: "Fashion Kingdom", zh: "时尚王国" },
  "game.intro":      { vi: "Làm nhiệm vụ mỗi ngày để tích điểm, rồi đổi trang phục cho model của bạn.", en: "Complete daily quests to earn points, then dress up your model.", zh: "每天完成任务赚取积分，为你的模特换装。" },
  "game.pointsLabel": { vi: "Điểm của bạn", en: "Your points", zh: "你的积分" },
  "game.badge":      { vi: "{n} phần thưởng đang chờ nhận", en: "{n} reward(s) waiting", zh: "{n} 个奖励待领取" },
  "game.guest":      { vi: "Đăng nhập để lưu model và tích điểm. Chưa đăng nhập bạn vẫn chọn model và mặc thử được mọi trang phục.", en: "Sign in to save your model and earn points. Until then you can still pick a model and try on every outfit.", zh: "登录后可保存模特并赚取积分。未登录也可以选择模特并试穿所有服装。" },
  "game.pickModel":  { vi: "Chọn model", en: "Pick a model", zh: "选择模特" },
  "game.signIn":     { vi: "Đăng nhập", en: "Sign in", zh: "登录" },
  "game.makeModel":  { vi: "Tạo model", en: "Create your model", zh: "创建模特" },
  "game.editModel":  { vi: "Sửa model", en: "Edit model", zh: "编辑模特" },
  "game.undress":    { vi: "Cởi đồ", en: "Take everything off", zh: "全部脱下" },
  "game.modelAlt":   { vi: "Model của bạn đang mặc: {list}", en: "Your model is wearing: {list}", zh: "你的模特正穿着：{list}" },
  "game.nothing":    { vi: "đồ cơ bản", en: "basics", zh: "基础款" },
  "game.rank":       { vi: "Tước hiệu", en: "Title", zh: "头衔" },
  "game.nextRank":   { vi: "Còn {n} điểm nữa lên {r}", en: "{n} more points to {r}", zh: "再得 {n} 积分升为{r}" },
  "game.topRank":    { vi: "Tước hiệu cao nhất vương quốc!", en: "The highest title in the kingdom!", zh: "王国最高头衔！" },
  "game.trying":     { vi: "Đang mặc thử {n} món", en: "Trying on {n} item(s)", zh: "正在试穿 {n} 件" },
  "game.stopTrying": { vi: "Bỏ thử", en: "Stop trying", zh: "取消试穿" },

  "rank.dan":        { vi: "Dân thường", en: "Commoner", zh: "平民" },
  "rank.hiepsi":     { vi: "Hiệp sĩ", en: "Knight", zh: "骑士" },
  "rank.batuoc.nam": { vi: "Bá tước", en: "Count", zh: "伯爵" },
  "rank.batuoc.nu":  { vi: "Nữ bá tước", en: "Countess", zh: "女伯爵" },
  "rank.conguoc.nam": { vi: "Công tước", en: "Duke", zh: "公爵" },
  "rank.conguoc.nu": { vi: "Nữ công tước", en: "Duchess", zh: "女公爵" },
  "rank.hoangtu.nam": { vi: "Hoàng tử", en: "Prince", zh: "王子" },
  "rank.hoangtu.nu": { vi: "Công chúa", en: "Princess", zh: "公主" },
  "rank.vua.nam":    { vi: "Nhà vua", en: "King", zh: "国王" },
  "rank.vua.nu":     { vi: "Nữ hoàng", en: "Queen", zh: "女王" },

  "task.title":      { vi: "Nhiệm vụ hôm nay", en: "Today's quests", zh: "今日任务" },
  "task.login":      { vi: "Đăng nhập", en: "Sign in", zh: "登录" },
  "task.browse":     { vi: "Lướt sản phẩm {s} giây", en: "Browse products for {s} seconds", zh: "浏览商品 {s} 秒" },
  "task.browseNow":  { vi: "Đã lướt {n}/{s} giây", en: "{n}/{s} seconds so far", zh: "已浏览 {n}/{s} 秒" },
  "task.browseGo":   { vi: "Đi lướt", en: "Browse", zh: "去浏览" },
  "timer.label":     { vi: "Thời gian đã lướt hôm nay", en: "Time browsed today", zh: "今日已浏览时间" },
  "timer.running":   { vi: "Đang đếm giờ, cứ xem thoải mái nhé", en: "Counting, take your time", zh: "计时中，慢慢逛吧" },
  "timer.paused":    { vi: "Tạm dừng: cuộn hoặc chạm để đếm tiếp", en: "Paused: scroll or tap to keep counting", zh: "已暂停：滚动或点击继续计时" },
  "timer.close":     { vi: "Tắt đồng hồ", en: "Hide the timer", zh: "关闭计时器" },
  "task.invite":     { vi: "Gửi mã mời cho bạn bè", en: "Send your invite code to a friend", zh: "把邀请码发给朋友" },
  "task.chain":      { vi: "Xong cả chuỗi hôm nay", en: "Finish all of today's quests", zh: "完成今日全部任务" },
  "task.claim":      { vi: "Nhận +{n}", en: "Claim +{n}", zh: "领取 +{n}" },
  "task.claimed":    { vi: "Đã nhận", en: "Claimed", zh: "已领取" },
  "task.signIn":     { vi: "Đăng nhập để nhận điểm", en: "Sign in to earn points", zh: "登录以领取积分" },
  "task.streak":     { vi: "Chuỗi {n}/{d} ngày: đủ {d} ngày liên tiếp thưởng thêm {b} điểm", en: "Streak {n}/{d} days: {d} days in a row earns {b} bonus points", zh: "连续 {n}/{d} 天：连续 {d} 天额外奖励 {b} 积分" },
  "task.streakBonus": { vi: "Hôm nay đủ {d} ngày: +{b} điểm thưởng", en: "{d} days today: +{b} bonus points", zh: "今天满 {d} 天：额外 +{b} 积分" },
  "task.done":       { vi: "Xong nhiệm vụ: {task}. Vào Vương quốc thời trang để nhận {n} điểm.", en: "Quest done: {task}. Open the Fashion Kingdom to claim {n} points.", zh: "任务完成：{task}。前往时尚王国领取 {n} 积分。" },
  "task.open":       { vi: "Mở", en: "Open", zh: "打开" },

  "invite.code":     { vi: "Mã mời của bạn", en: "Your invite code", zh: "你的邀请码" },
  "invite.send":     { vi: "Gửi mã mời", en: "Send invite", zh: "发送邀请" },
  "invite.copied":   { vi: "Đã chép link mời. Dán vào tin nhắn để gửi cho bạn bè.", en: "Invite link copied. Paste it into a message to a friend.", zh: "已复制邀请链接，粘贴到消息里发给朋友吧。" },
  "invite.failed":   { vi: "Chưa chép được link. Bạn hãy gửi mã {code} cho bạn bè nhé.", en: "Couldn't copy the link. Send the code {code} to your friend instead.", zh: "无法复制链接，请直接把邀请码 {code} 发给朋友。" },
  "invite.text":     { vi: "Cùng chơi Vương quốc thời trang ở Veltra Atelier nhé! Mã mời của mình: {code}", en: "Join me in the Fashion Kingdom at Veltra Atelier! My invite code: {code}", zh: "来 Veltra Atelier 一起玩时尚王国吧！我的邀请码：{code}" },
  "invite.welcome":  { vi: "👑 Bạn được bạn bè mời (mã {code}). Đăng ký để cùng chơi Vương quốc thời trang!", en: "👑 A friend invited you (code {code}). Sign up to play the Fashion Kingdom together!", zh: "👑 你的朋友邀请了你（邀请码 {code}）。注册一起玩时尚王国吧！" },

  "order.title":     { vi: "Nhiệm vụ lớn: Mua hàng", en: "Big quest: Shopping", zh: "大任务：购物" },
  "order.desc":      { vi: "1 điểm cho mỗi 1.000đ. Điểm về khi bạn đã nhận hàng và qua {d} ngày đổi trả mà không đổi trả. Món thật có trang phục ảo thì mở khoá luôn món đó.", en: "1 point for every 1,000₫. Points arrive once you have received the order and the {d}-day return window has passed without a return. Real items with a virtual outfit unlock that outfit too.", zh: "每 1,000₫ 得 1 积分。收到货并在 {d} 天退换期内未退换后到账。带虚拟服装的实物同时解锁该服装。" },
  "order.demo":      { vi: "Bản thử: chưa có giao hàng thật nên bạn tự bấm “Tôi đã nhận hàng”. Khi có máy chủ, cửa hàng sẽ xác nhận thay bạn.", en: "Demo: there is no real delivery yet, so you tap “I received it” yourself. With a server, the shop will confirm it for you.", zh: "演示版：暂无真实配送，请自行点击“我已收货”。有服务器后将由商店确认。" },
  "order.none":      { vi: "Chưa có đơn nào. Đặt hàng khi đã đăng nhập để tích điểm.", en: "No orders yet. Order while signed in to earn points.", zh: "暂无订单。登录后下单即可赚取积分。" },
  "order.line":      { vi: "Đơn {code} · {total}", en: "Order {code} · {total}", zh: "订单 {code} · {total}" },
  "order.worth":     { vi: "+{n} điểm", en: "+{n} pts", zh: "+{n} 积分" },
  "order.shipping":  { vi: "Đang giao hàng", en: "On the way", zh: "配送中" },
  "order.window":    { vi: "Đã nhận hàng · còn {n} ngày đổi trả", en: "Received · {n} day(s) left to return", zh: "已收货 · 退换期还剩 {n} 天" },
  "order.ready":     { vi: "Đã qua hạn đổi trả", en: "Return window has passed", zh: "退换期已过" },
  "order.credited":  { vi: "Đã cộng {n} điểm", en: "{n} points added", zh: "已加 {n} 积分" },
  "order.returned":  { vi: "Đã đổi trả · không tính điểm", en: "Returned · no points", zh: "已退换 · 不计积分" },
  "order.received":  { vi: "Tôi đã nhận hàng", en: "I received it", zh: "我已收货" },
  "order.return":    { vi: "Đổi trả", en: "Return", zh: "退换" },
  "order.returnSure": { vi: "Chắc chắn đổi trả?", en: "Confirm return?", zh: "确认退换？" },
  "order.claim":     { vi: "Nhận {n} điểm", en: "Claim {n} points", zh: "领取 {n} 积分" },
  "order.unlocks":   { vi: "Mở khoá: {list}", en: "Unlocks: {list}", zh: "解锁：{list}" },
  "order.placed":    { vi: "👑 Đơn này đáng {n} điểm Vương quốc thời trang: nhận được sau khi bạn nhận hàng và qua {d} ngày đổi trả.", en: "👑 This order is worth {n} Fashion Kingdom points, yours once you've received it and the {d}-day return window has passed.", zh: "👑 本订单价值 {n} 时尚王国积分，收货并过了 {d} 天退换期后到账。" },
  "order.placedUnlock": { vi: "Kèm trang phục ảo: {list}.", en: "Comes with virtual outfit(s): {list}.", zh: "附赠虚拟服装：{list}。" },
  "order.placedGuest": { vi: "👑 Lần sau hãy đăng nhập trước khi đặt hàng để tích điểm Vương quốc thời trang.", en: "👑 Next time, sign in before ordering to earn Fashion Kingdom points.", zh: "👑 下次请先登录再下单，即可赚取时尚王国积分。" },

  "wardrobe.title":  { vi: "Tủ đồ hoàng gia", en: "Royal wardrobe", zh: "皇家衣橱" },
  "wardrobe.desc":   { vi: "Đồ thường đổi bằng ít điểm, đồ hiếm cần tích lâu hơn. Đồ xịn cần rất nhiều điểm, hoặc mua món thật ở cửa hàng để nhận miễn phí.", en: "Common items cost a few points, rare ones take longer. Legendary items need lots of points, or buy the real item in the shop to get them free.", zh: "普通服装积分少，稀有服装需要更久。传奇服装需要大量积分，或在商店购买实物免费获得。" },
  "tab.all":         { vi: "Tất cả", en: "All", zh: "全部" },
  "tab.top":         { vi: "Áo & váy", en: "Tops & dresses", zh: "上衣和连衣裙" },
  "tab.bottom":      { vi: "Quần & chân váy", en: "Bottoms", zh: "下装" },
  "tab.outer":       { vi: "Áo khoác", en: "Outerwear", zh: "外套" },
  "tab.shoes":       { vi: "Giày", en: "Shoes", zh: "鞋" },
  "tab.acc":         { vi: "Phụ kiện", en: "Accessories", zh: "配饰" },
  "tier.thuong":     { vi: "Thường", en: "Common", zh: "普通" },
  "tier.hiem":       { vi: "Hiếm", en: "Rare", zh: "稀有" },
  "tier.xin":        { vi: "Xịn", en: "Legendary", zh: "传奇" },
  "item.try":        { vi: "Mặc thử", en: "Try on", zh: "试穿" },
  "item.untry":      { vi: "Bỏ thử", en: "Stop trying", zh: "取消试穿" },
  "item.buy":        { vi: "Đổi · {n} điểm", en: "Get · {n} pts", zh: "兑换 · {n} 积分" },
  "item.confirm":    { vi: "Bấm lần nữa để đổi", en: "Tap again to confirm", zh: "再点一次确认" },
  "item.short":      { vi: "Thiếu {n} điểm", en: "{n} more points", zh: "还差 {n} 积分" },
  "item.signIn":     { vi: "Đăng nhập để đổi", en: "Sign in to get it", zh: "登录后兑换" },
  "item.wear":       { vi: "Mặc", en: "Wear", zh: "穿上" },
  "item.takeOff":    { vi: "Cởi ra", en: "Take off", zh: "脱下" },
  "item.wearing":    { vi: "Đang mặc", en: "Wearing", zh: "穿着中" },
  "item.owned":      { vi: "Đã có", en: "Owned", zh: "已拥有" },
  "item.real":       { vi: "Hoặc mua món thật để nhận miễn phí", en: "Or buy the real item to get it free", zh: "或购买实物免费获得" },
  "item.price":      { vi: "{n} điểm", en: "{n} pts", zh: "{n} 积分" },
  "item.got":        { vi: "Đã đổi {name}. Model đang mặc món này.", en: "Got {name}. Your model is wearing it now.", zh: "已兑换{name}，模特已穿上。" },

  "model.title":     { vi: "Model của bạn", en: "Your model", zh: "你的模特" },
  "model.close":     { vi: "Đóng", en: "Close", zh: "关闭" },
  "model.sex":       { vi: "Giới tính", en: "Gender", zh: "性别" },
  "model.nu":        { vi: "Nữ", en: "Female", zh: "女" },
  "model.nam":       { vi: "Nam", en: "Male", zh: "男" },
  "model.skin":      { vi: "Màu da", en: "Skin tone", zh: "肤色" },
  "model.hair":      { vi: "Kiểu tóc", en: "Hairstyle", zh: "发型" },
  "model.hairColor": { vi: "Màu tóc", en: "Hair colour", zh: "发色" },
  "model.skinN":     { vi: "Màu da {n}", en: "Skin tone {n}", zh: "肤色 {n}" },
  "model.hairN":     { vi: "Màu tóc {n}", en: "Hair colour {n}", zh: "发色 {n}" },
  "model.save":      { vi: "Lưu model", en: "Save model", zh: "保存模特" },
  "model.note":      { vi: "Đổi giới tính thì những món chỉ dành cho giới tính kia sẽ được cởi ra (vẫn nằm trong tủ đồ).", en: "Switching gender takes off items made for the other gender (they stay in your wardrobe).", zh: "切换性别会脱下另一性别专属的服装（仍保留在衣橱里）。" },
  "hair.bob":        { vi: "Bob mái bằng", en: "Blunt bob", zh: "齐刘海波波头" },
  "hair.wavy":       { vi: "Dài xoăn sóng", en: "Long waves", zh: "长波浪卷发" },
  "hair.pony":       { vi: "Đuôi ngựa cao", en: "High ponytail", zh: "高马尾" },
  "hair.buns":       { vi: "Búi đôi", en: "Double buns", zh: "双丸子头" },
  "hair.undercut":   { vi: "Undercut vuốt", en: "Slicked undercut", zh: "削边背头" },
  "hair.part":       { vi: "Rẽ ngôi giữa", en: "Middle part", zh: "中分" },
  "hair.spiky":      { vi: "Dựng gai", en: "Spiky", zh: "刺猬头" },
  "hair.curly":      { vi: "Xoăn ngắn", en: "Short curls", zh: "短卷发" },

  "game.detailNote": { vi: "Mua món này để nhận trang phục ảo cùng tên trong Vương quốc thời trang.", en: "Buy this to get a matching virtual outfit in the Fashion Kingdom.", zh: "购买此商品，即可在时尚王国获得同款虚拟服装。" },
  "game.detailLink": { vi: "Xem trò chơi", en: "See the game", zh: "查看游戏" },
});

const gameNum = (n) => Number(n).toLocaleString(LANGUAGES[lang].locale);


// ===== Dữ liệu người chơi (mỗi tài khoản một bản) =====

function todayKey(time = Date.now()) {
  const d = new Date(time);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
const yesterdayKey = () => todayKey(Date.now() - DAY_MS);

const playerKey = () => (session ? accountKey(session.id, session.type) : null);

function loadPlayers() {
  const all = loadJSON(GAME_KEY, {});
  return all && typeof all === "object" && !Array.isArray(all) ? all : {};
}

// Mã mời: 6 ký tự dễ đọc (không có 0/O, 1/I)
function newInviteCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = crypto.getRandomValues(new Uint8Array(6));
  return [...bytes].map((b) => chars[b % chars.length]).join("");
}

function freshPlayer() {
  return {
    points: 0,
    earned: 0,
    model: null, // chưa tạo: { sex, skin, hair, hairColor }
    owned: ITEMS.filter((i) => i.starter).map((i) => i.id),
    wearing: Object.fromEntries(ITEMS.filter((i) => i.starter).map((i) => [i.slot, i.id])),
    days: {},
    streak: { count: 0, last: "" },
    orders: [],
    code: newInviteCode(),
  };
}

// Dữ liệu của người đang đăng nhập (chưa đăng nhập: null). Thiếu trường nào thì điền mặc định.
function readPlayer() {
  const key = playerKey();
  if (!key) return null;
  const saved = loadPlayers()[key];
  const player = { ...freshPlayer(), ...(saved && typeof saved === "object" ? saved : {}) };
  if (!saved) {
    // lần đầu vào trò chơi: ghi lại mã của người đã mời (nếu đến từ link mời), giữ mã mời của mình cố định
    const by = invitedCode();
    if (by && by !== player.code) player.invitedBy = by;
    savePlayer(player);
    forgetInvite();
  }
  return player;
}

function savePlayer(player) {
  const key = playerKey();
  if (!key) return false;
  // chỉ giữ 14 ngày gần nhất
  const keep = todayKey(Date.now() - 14 * DAY_MS);
  Object.keys(player.days).forEach((day) => day < keep && delete player.days[day]);
  const all = loadPlayers();
  all[key] = player;
  return saveJSON(GAME_KEY, all);
}

// Đọc - sửa - ghi (luôn đọc lại, để 2 tab cùng mở không ghi đè lên nhau)
function updatePlayer(change) {
  const player = readPlayer();
  if (!player) return null;
  change(player);
  return savePlayer(player) ? player : null;
}

const dayOf = (player, key = todayKey()) => (player.days[key] ||= { login: false, browse: 0, invite: false, claimed: [], chain: false });

function taskDone(day, task) {
  if (task === "login") return day.login;
  if (task === "browse") return day.browse >= BROWSE_GOAL;
  return day.invite;
}

// Chuỗi ngày liên tiếp đang hiện: hôm qua hoặc hôm nay vừa xong chuỗi thì còn giữ; đủ 7 hôm qua thì bắt đầu lại
function streakNow(player) {
  const { count, last } = player.streak;
  if (last === todayKey()) return count;
  if (last === yesterdayKey() && count < STREAK_DAYS) return count;
  return 0;
}

function orderStatus(order, now = Date.now()) {
  if (order.returned) return "returned";
  if (order.credited) return "credited";
  if (!order.received) return "shipping";
  return now - order.received < RETURN_DAYS * DAY_MS ? "window" : "ready";
}

// Các phần thưởng đang chờ bấm nhận (số trên nút menu)
function readyCount(player) {
  if (!player) return 0;
  const day = dayOf(player);
  let n = Object.keys(TASK_POINTS).filter((task) => taskDone(day, task) && !day.claimed.includes(task)).length;
  if (chainReady(day)) n++;
  n += player.orders.filter((o) => orderStatus(o) === "ready").length;
  return n;
}

const chainReady = (day) => !day.chain && Object.keys(TASK_POINTS).every((task) => day.claimed.includes(task));

function rankOf(player) {
  const earned = player ? player.earned : 0;
  let i = 0;
  while (i + 1 < RANKS.length && earned >= RANKS[i + 1].at) i++;
  return { index: i, rank: RANKS[i], next: RANKS[i + 1] };
}

function rankName(rank, sex) {
  return TEXT["rank." + rank.id] ? t("rank." + rank.id) : t(`rank.${rank.id}.${sex}`);
}


// ===== Vẽ model (SVG, khung 240 x 470) =====
// Kiểu chibi: đầu rất to, mắt to, tay ngắn dang nhẹ, chân thẳng (khoảng 3 đầu).
// Mỗi kiểu trang phục là 1 hàm vẽ theo số đo cơ thể; nét viền và bóng mềm do bộ lọc inkFilter thêm vào.

const round1 = (n) => Math.round(n * 10) / 10;

// Đoạn tay / chân từ P0 tới P1, nửa bề rộng theo widths = [[t, w], ...]; lấy đoạn t0..t1, nới thêm e
function limb(P0, P1, widths, t0, t1, e = 0) {
  const dx = P1[0] - P0[0], dy = P1[1] - P0[1], len = Math.hypot(dx, dy);
  const nx = -dy / len, ny = dx / len;
  const width = (t) => {
    if (t <= widths[0][0]) return widths[0][1];
    for (let i = 1; i < widths.length; i++) {
      const [ta, wa] = widths[i - 1], [tb, wb] = widths[i];
      if (t <= tb) return wa + ((wb - wa) * (t - ta)) / (tb - ta);
    }
    return widths[widths.length - 1][1];
  };
  const ts = [t0, ...widths.map(([t]) => t).filter((t) => t > t0 && t < t1), t1];
  const at = (t, sign) => {
    const w = (width(t) + e) * sign;
    return `${round1(P0[0] + dx * t + nx * w)},${round1(P0[1] + dy * t + ny * w)}`;
  };
  return [...ts.map((t) => at(t, 1)), ...ts.reverse().map((t) => at(t, -1))].join(" ");
}

// Số đo cơ thể theo giới tính
function figure(sex) {
  const f = sex === "nu";
  const b = {
    sex, cx: 120,
    hy: 104, hrx: 64, hry: 66,                  // đầu: tâm, bán kính; cằm ở hy + 68
    eyeX: 29, eyeY: 133, eyeRx: 13, eyeRy: 17,  // mắt: tâm ở cx ± eyeX
    hairTop: 30,                                // đỉnh tóc: mũ đội lên đây
    nw: f ? 8 : 9.5, neckTop: 160,              // cổ
    shY: 192, waY: 246, hipY: 268, crotchY: 292, ankleY: 434, soleY: 452,
    sh: f ? 26 : 29, wa: f ? 23 : 26.5, hp: f ? 30 : 28.5,
    legX: f ? 14.5 : 15, thigh: f ? 12.5 : 13, knee: f ? 9.5 : 10, ankle: f ? 7.8 : 8.3,
    armW: f ? 9 : 10, wristW: f ? 7 : 7.8, hand: f ? 8.5 : 9.2,
  };
  b.S = (s) => [b.cx + s * (b.sh - 8), b.shY + 4];       // khớp vai (s: -1 trái, 1 phải)
  b.W = (s) => [b.cx + s * (b.sh + 36), 266];            // cổ tay: tay dang chéo xuống
  b.H = (s) => [b.cx + s * b.legX, b.hipY - 2];           // gốc chân
  b.A = (s) => [b.cx + s * (b.legX + 0.5), b.ankleY];       // mắt cá chân
  b.arm = (s, t0 = 0, t1 = 1, e = 0) => limb(b.S(s), b.W(s), [[0, b.armW], [1, b.wristW]], t0, t1, e);
  b.leg = (s, t0 = 0, t1 = 1, e = 0) => limb(b.H(s), b.A(s), [[0, b.thigh], [0.6, b.knee], [1, b.ankle]], t0, t1, e);
  b.point = (P0, P1, t) => [P0[0] + (P1[0] - P0[0]) * t, P0[1] + (P1[1] - P0[1]) * t];
  // nửa bề rộng thân ở độ cao y
  b.side = (y) => {
    if (y <= b.shY) return b.sh;
    if (y <= b.waY) {
      const t = (y - b.shY) / (b.waY - b.shY);
      return b.sh + (b.wa - b.sh) * t * t * (3 - 2 * t);
    }
    if (y <= b.hipY) return b.wa + (b.hp - b.wa) * Math.sin(((y - b.waY) / (b.hipY - b.waY)) * Math.PI / 2);
    return b.hp + (y - b.hipY) * 0.1;
  };
  return b;
}

// Màu đậm / nhạt hơn: amount âm = tối đi, dương = sáng lên
function shade(hex, amount) {
  const n = parseInt(hex.slice(1), 16);
  const mix = (c) => Math.round(amount < 0 ? c * (1 + amount) : c + (255 - c) * amount);
  return "#" + [n >> 16, (n >> 8) & 255, n & 255].map((c) => mix(c).toString(16).padStart(2, "0")).join("");
}

// Trộn 2 màu hex: t = 0 -> a, t = 1 -> c
function mixColor(a, c, t) {
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const A = rgb(a), C = rgb(c);
  return "#" + A.map((v, i) => Math.round(v + (C[i] - v) * t).toString(16).padStart(2, "0")).join("");
}

const svgPath = (d, fill, more = "") => `<path d="${d}" fill="${fill}" ${more}/>`;
const svgLine = (d, color, width = 1.6, more = "") => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`;
// đa giác cùng màu viền: kín các khe hở nhỏ giữa các mảnh
const svgPoly = (points, fill) => `<polygon points="${points}" fill="${fill}" stroke="${fill}" stroke-width="1.5" stroke-linejoin="round"/>`;
const svgCircle = (x, y, r, fill, more = "") => `<circle cx="${round1(x)}" cy="${round1(y)}" r="${r}" fill="${fill}" ${more}/>`;

// Thân áo (hoặc thân người) từ vai xuống tới y1.
// o.e: nới rộng; o.flare: loe thêm ở gấu; o.neck: "crew" | "v" | "scoop" | "skin"; o.depth: độ sâu cổ áo;
// o.inset: thu vai vào; o.wide: cổ áo rộng thêm
function torsoPath(b, y1, o = {}) {
  const e = o.e || 0, cx = b.cx, top = b.shY - 6;
  const w = (y) => b.side(y) + e + (o.flare || 0) * Math.max(0, (y - b.waY) / Math.max(1, y1 - b.waY)) ** 1.3;
  const ys = [];
  for (let y = b.shY + 12; y < y1; y += 6) ys.push(y);
  ys.push(y1);
  const nw = b.nw + (o.neck === "skin" ? 0 : 4) + (o.wide || 0);
  const sh = b.sh + e - (o.inset || 0);
  const X = (s, dx) => round1(cx + s * dx);
  const neckDepth = o.depth ?? (o.neck === "v" ? 30 : o.neck === "scoop" ? 18 : 8);
  let d = `M${X(-1, nw)},${top} L${X(-1, sh - 9)},${top + 1} Q${X(-1, sh + 2)},${top + 3} ${X(-1, w(b.shY + 12))},${b.shY + 12}`;
  ys.forEach((y) => (d += ` L${X(-1, w(y))},${y}`));
  d += ` Q${cx},${y1 + (o.hem ?? 3)} ${X(1, w(y1))},${y1}`;
  [...ys].reverse().slice(1).forEach((y) => (d += ` L${X(1, w(y))},${y}`));
  d += ` Q${X(1, sh + 2)},${top + 3} ${X(1, sh - 9)},${top + 1} L${X(1, nw)},${top}`;
  if (o.neck === "skin") d += ` Q${cx},${top - 3} ${X(-1, nw)},${top} Z`;
  else if (o.neck === "v") d += ` L${cx},${top + neckDepth} Z`;
  else d += ` Q${cx},${top + neckDepth * 1.6} ${X(-1, nw)},${top} Z`;
  return d;
}

// Thân từ y0 xuống y1 (áo hai dây, chân váy liền thân...), mép trên phẳng hoặc võng (top), mép dưới cong (hem)
function bodyPath(b, y0, y1, o = {}) {
  const e = o.e || 0, f = o.flare || 0, cx = b.cx;
  const w = (y) => b.side(y) + e + f * Math.max(0, (y - Math.max(y0, b.waY)) / Math.max(1, y1 - Math.max(y0, b.waY)));
  const ys = [];
  for (let y = y0; y < y1; y += 6) ys.push(y);
  ys.push(y1);
  const L = ys.map((y) => `${round1(cx - w(y))},${y}`), R = [...ys].reverse().map((y) => `${round1(cx + w(y))},${y}`);
  return `M${L.join(" L")} Q${cx},${y1 + (o.hem ?? 3)} ${R.join(" L")} Q${cx},${y0 + (o.top || 0)} ${L[0]} Z`;
}

// Nửa thân áo khoác (s: -1 trái, 1 phải), chừa khe giữa gap, cổ áo sâu depth
function halfPath(b, s, y1, o = {}) {
  const e = o.e || 0, cx = b.cx, top = b.shY - 6, nw = b.nw + 4, gap = o.gap ?? 3;
  const w = (y) => b.side(y) + e + (o.flare || 0) * Math.max(0, (y - b.waY) / Math.max(1, y1 - b.waY));
  const X = (dx) => round1(cx + s * dx);
  let d = `M${X(nw)},${top} L${X(b.sh + e - 9)},${top + 1} Q${X(b.sh + e + 2)},${top + 3} ${X(w(b.shY + 12))},${b.shY + 12}`;
  for (let y = b.shY + 18; y < y1; y += 6) d += ` L${X(w(y))},${y}`;
  d += ` L${X(w(y1))},${y1} L${X(o.hemGap ?? gap)},${y1 + (o.hemDrop || 0)} L${X(gap)},${top + (o.depth ?? 36)} Z`;
  return d;
}

// Bàn chân (nhìn từ trước): từ mắt cá xuống đế
function footPath(b, s, o = {}) {
  const [ax] = b.A(s);
  const x = ax + s * 1.5, y0 = b.ankleY - (o.up || 3), w0 = b.ankle + 1 + (o.e || 0), w1 = (o.toe || 12) + (o.e || 0), y1 = b.soleY + (o.down || 0);
  return `M${round1(x - w0)},${y0} L${round1(x + w0)},${y0} Q${round1(x + w1)},${y0 + 4} ${round1(x + w1)},${y1 - 5} Q${round1(x + w1)},${y1} ${round1(x + w1 - 5)},${y1} L${round1(x - w1 + 5)},${y1} Q${round1(x - w1)},${y1} ${round1(x - w1)},${y1 - 5} Q${round1(x - w1)},${y0 + 4} ${round1(x - w0)},${y0} Z`;
}
const footX = (b, s) => b.A(s)[0] + s * 1.5;

// Hoạ tiết vải (mỗi lần vẽ có id riêng, vì nhiều hình SVG cùng nằm trên 1 trang)
let patternSeq = 0;
function makePattern(x, kind, ...colors) {
  const id = "gp" + ++patternSeq;
  const [bg, c1 = "#fff", c2 = "#000"] = colors;
  const body = {
    stripe: `<rect width="8" height="8" fill="${bg}"/><rect width="3" height="8" fill="${c1}"/>`,
    dots: `<rect width="10" height="10" fill="${bg}"/><circle cx="2.5" cy="2.5" r="1.4" fill="${c1}"/><circle cx="7.5" cy="7.5" r="1.4" fill="${c1}"/>`,
    floral: `<rect width="18" height="18" fill="${bg}"/><g fill="${c1}"><circle cx="4.5" cy="3" r="1.7"/><circle cx="2.6" cy="5.3" r="1.7"/><circle cx="6.4" cy="5.3" r="1.7"/><circle cx="13.5" cy="12" r="1.7"/><circle cx="11.6" cy="14.3" r="1.7"/><circle cx="15.4" cy="14.3" r="1.7"/></g><circle cx="4.5" cy="4.6" r="1" fill="${c2}"/><circle cx="13.5" cy="13.6" r="1" fill="${c2}"/>`,
    blossom: `<rect width="28" height="28" fill="${bg}"/><g fill="${c1}"><circle cx="7" cy="4.4" r="2.6"/><circle cx="3.6" cy="7" r="2.6"/><circle cx="10.4" cy="7" r="2.6"/><circle cx="4.9" cy="10.8" r="2.6"/><circle cx="9.1" cy="10.8" r="2.6"/><circle cx="21" cy="18.4" r="2.6"/><circle cx="17.6" cy="21" r="2.6"/><circle cx="24.4" cy="21" r="2.6"/><circle cx="18.9" cy="24.8" r="2.6"/><circle cx="23.1" cy="24.8" r="2.6"/></g><circle cx="7" cy="8" r="1.5" fill="${c2}"/><circle cx="21" cy="22" r="1.5" fill="${c2}"/><path d="M19 4 l1 2 2 .3 -1.5 1.4 .4 2 -1.9 -1 -1.9 1 .4 -2 -1.5 -1.4 2 -.3 Z" fill="${c2}" opacity=".8"/>`,
    plaid: `<rect width="16" height="16" fill="${bg}"/><rect y="6" width="16" height="4" fill="${c1}" opacity=".55"/><rect x="6" width="4" height="16" fill="${c1}" opacity=".55"/><rect y="13" width="16" height="1" fill="${c2}" opacity=".55"/><rect x="13" width="1" height="16" fill="${c2}" opacity=".55"/>`,
    gingham: `<rect width="10" height="10" fill="${bg}"/><rect width="5" height="10" fill="${c1}" opacity=".45"/><rect width="10" height="5" fill="${c1}" opacity=".45"/>`,
    crochet: `<rect width="16" height="16" fill="${bg}"/><rect x="2" y="2" width="12" height="12" rx="2" fill="none" stroke="${c1}" stroke-width="1.3"/><circle cx="8" cy="8" r="3" fill="${c2}"/><circle cx="8" cy="8" r="1.2" fill="${bg}"/>`,
    knit: `<rect width="12" height="18" fill="${bg}"/><rect y="6" width="12" height="6" fill="${c1}"/><rect y="12" width="12" height="6" fill="${c2}"/>`,
    ermine: `<rect width="14" height="14" fill="${bg}"/><path d="M4 3 l1.5 3 l-1.5 2 l-1.5 -2 Z M11 9 l1.5 3 l-1.5 2 l-1.5 -2 Z" fill="${c1}"/>`,
  }[kind];
  const size = { stripe: [8, 8], dots: [10, 10], floral: [18, 18], blossom: [28, 28], plaid: [16, 16], gingham: [10, 10], crochet: [16, 16], knit: [12, 18], ermine: [14, 14] }[kind];
  x.defs.push(`<pattern id="${id}" width="${size[0]}" height="${size[1]}" patternUnits="userSpaceOnUse">${body}</pattern>`);
  return `url(#${id})`;
}

function makeGradient(x, stops, angle = 0) {
  const id = "gg" + ++patternSeq;
  x.defs.push(`<linearGradient id="${id}" gradientTransform="rotate(${angle} .5 .5)">${stops.map(([at, c]) => `<stop offset="${at}" stop-color="${c}"/>`).join("")}</linearGradient>`);
  return `url(#${id})`;
}

// Nét viền và bóng: viền mảnh quanh từng lớp, bóng tím mềm ở mép phải / mép dưới
const GAME_INK = "#57404A";      // viền người, tóc
const CLOTH_INK = "#7A5B55";     // viền quần áo: nâu ấm, nhạt hơn
function inkFilter(x, ink = GAME_INK, radius = 1.3) {
  const id = "gi" + ++patternSeq;
  x.defs.push(`<filter id="${id}" filterUnits="userSpaceOnUse" x="-30" y="-30" width="300" height="530" color-interpolation-filters="sRGB">` +
    `<feOffset in="SourceAlpha" dx="-7" dy="-6" result="lit"/>` +
    `<feComposite in="SourceAlpha" in2="lit" operator="out" result="rim"/>` +
    `<feGaussianBlur in="rim" stdDeviation="3" result="soft"/>` +
    `<feComposite in="soft" in2="SourceAlpha" operator="in" result="inside"/>` +
    `<feFlood flood-color="#7A5C9E" flood-opacity=".26"/>` +
    `<feComposite in2="inside" operator="in" result="shade"/>` +
    `<feMorphology in="SourceAlpha" operator="dilate" radius="${radius}" result="fat"/>` +
    `<feFlood flood-color="${ink}"/>` +
    `<feComposite in2="fat" operator="in" result="ink"/>` +
    `<feMerge><feMergeNode in="ink"/><feMergeNode in="SourceGraphic"/><feMergeNode in="shade"/></feMerge></filter>`);
  return id;
}

// ----- Chi tiết dùng chung cho quần áo -----
const seam = (d, c, w = 1.1, more = "") => svgLine(d, shade(c, -0.36), w, more);

// điểm trên tay ở vị trí t (0 vai, 1 cổ tay), lệch ngang off theo pháp tuyến
function armAt(b, s, t, off = 0) {
  const [x0, y0] = b.S(s), [x1, y1] = b.W(s), dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy);
  return [x0 + dx * t - (dy / len) * off, y0 + dy * t + (dx / len) * off];
}
// đường ngang qua tay ở vị trí t (mép tay áo, đường chun)
function armCross(b, s, t, half, color, width = 1.1) {
  const [ax, ay] = armAt(b, s, t, -half), [bx, by] = armAt(b, s, t, half), [mx, my] = armAt(b, s, t + 0.03, 0);
  return svgLine(`M${round1(ax)},${round1(ay)} Q${round1(mx)},${round1(my)} ${round1(bx)},${round1(by)}`, color, width);
}

// Tay áo: puff (ngắn phồng) | cap (rất ngắn) | long | bishop (loe, chun cổ tay) | over (rộng, dài quá cổ tay)
const SLEEVES = {
  puff: (w, ww) => [[[0, w + 4], [0.16, w + 8], [0.34, w + 7]], 0.34],
  cap: (w, ww) => [[[0, w + 2.5], [0.18, w + 3.5]], 0.18],
  long: (w, ww) => [[[0, w + 2.5], [1, ww + 3]], 0.98],
  bishop: (w, ww) => [[[0, w + 3], [0.6, w + 8], [0.84, w + 10], [0.88, ww + 3.5], [1, ww + 3.5]], 1],
  over: (w, ww) => [[[0, w + 6], [0.75, w + 9], [1.05, w + 10]], 1.05],
  wide: (w, ww) => [[[0, w + 6], [0.55, w + 16], [0.9, w + 22]], 0.9],
};
function sleeves(b, fill, kind = "long", e = 0) {
  const [widths, t1] = SLEEVES[kind](b.armW + e, b.wristW + e);
  return [-1, 1].map((s) => svgPoly(limb(b.S(s), b.W(s), widths, 0, t1, 0), fill)).join("");
}
// cổ tay áo / đường bo tay
function cuffs(b, fill, t0, t1, half) {
  return [-1, 1].map((s) => svgPoly(limb(b.S(s), b.W(s), [[0, half], [1, half]], t0, t1, 0), fill)).join("");
}

// Ống quần 2 bên + phần hông. e: nới; flare: loe ở gấu
// gốc và cổ chân của ống quần: ống rộng thì tách ra 2 bên cho thấy khe giữa 2 ống
function trouserLeg(b, s, e = 0, flare = 0) {
  const [hx, hy] = b.H(s), [ax, ay] = b.A(s);
  return [[hx + s * e * 0.4, hy], [ax + s * (e + flare) * 0.62, ay]];
}
function trousers(b, fill, t1, e, waistY = b.waY + 2, flare = 0) {
  const ys = [];
  for (let y = waistY; y <= b.hipY + 10; y += 6) ys.push(y);
  const left = ys.map((y) => `${round1(b.cx - b.side(y) - 1.5)},${y}`);
  const right = ys.slice().reverse().map((y) => `${round1(b.cx + b.side(y) + 1.5)},${y}`);
  const hips = `${left.join(" ")} ${b.cx},${b.crotchY + 4} ${right.join(" ")}`;
  const leg = (s) => limb(...trouserLeg(b, s, e, flare), [[0, b.thigh + e], [0.6, b.knee + e + flare * 0.4], [1, b.ankle + e + flare]], 0, t1, 0);
  // đường may đũng: ống quần dài thì thấy rõ 2 ống
  const inseam = t1 > 0.5 ? svgLine(`M${b.cx},${b.crotchY + 2} L${b.cx},${round1(b.hipY + (b.ankleY - b.hipY) * t1 - 4)}`, shade(fill, -0.32), 1.3, `opacity=".8"`) : "";
  return svgPoly(hips, fill) + svgPoly(leg(-1), fill) + svgPoly(leg(1), fill) + inseam;
}
// điểm trên chân ở vị trí t, lệch ngang off
function legAt(b, s, t, off = 0) {
  const [x0, y0] = b.H(s), [x1, y1] = b.A(s);
  return [x0 + (x1 - x0) * t + off, y0 + (y1 - y0) * t];
}

// dải ngang theo bề rộng w quanh tâm cx, cao h, mép dưới ở y
const bandAt = (cx, w, y, h, fill, more = "") => `<rect x="${round1(cx - w)}" y="${round1(y - h)}" width="${round1(2 * w)}" height="${h}" rx="${round1(Math.min(h / 2.2, 5))}" fill="${fill}" ${more}/>`;

// ren: hàng vòm nhỏ dưới mép y, từ cx - w tới cx + w
function lace(cx, w, y, fill = "#FFFDF8", r = 4) {
  const n = Math.max(3, Math.round(w / r)), step = (2 * w) / n;
  let d = `M${round1(cx - w)},${y - 2} L${round1(cx + w)},${y - 2} L${round1(cx + w)},${y}`;
  for (let i = n - 1; i >= 0; i--) d += ` A${round1(step / 2)},${r} 0 0 1 ${round1(cx - w + i * step)},${y}`;
  let holes = "";
  for (let i = 0; i < n; i++) holes += svgCircle(cx - w + (i + 0.5) * step, y + r * 0.4, 0.9, shade(fill, -0.25));
  return svgPath(d + " Z", fill) + holes;
}
// diềm xếp nếp (tầng váy): mép dưới lượn sóng, có vài nếp gấp
function ruffle(cx, w0, w1, y0, y1, fill) {
  const n = Math.max(4, Math.round(w1 / 7)), step = (2 * w1) / n;
  let d = `M${round1(cx - w0)},${y0} L${round1(cx + w0)},${y0} L${round1(cx + w1)},${y1}`;
  for (let i = n - 1; i >= 0; i--) d += ` Q${round1(cx - w1 + (i + 0.5) * step)},${y1 + 6} ${round1(cx - w1 + i * step)},${y1}`;
  let folds = "";
  for (let i = 1; i < n; i++) folds += `M${round1(cx - w0 + (i * 2 * w0) / n)},${y0 + 2} L${round1(cx - w1 + i * step)},${y1 - 1} `;
  return svgPath(d + " Z", fill) + seam(folds, fill, 0.9, `opacity=".6"`);
}

// Nơ: tâm (x0, y0), cỡ k
function bow(x0, y0, k, c) {
  const dark = shade(c, -0.34), line = `stroke="${dark}" stroke-width="0.9" stroke-linejoin="round"`;
  const loop = (s) => `M${x0},${y0} C${round1(x0 + s * k * 0.35)},${round1(y0 - k * 0.95)} ${round1(x0 + s * k * 1.35)},${round1(y0 - k * 0.75)} ${round1(x0 + s * k * 1.2)},${y0} C${round1(x0 + s * k * 1.3)},${round1(y0 + k * 0.6)} ${round1(x0 + s * k * 0.45)},${round1(y0 + k * 0.5)} ${x0},${y0} Z`;
  const tail = (s) => `M${round1(x0 - s * k * 0.1)},${round1(y0 + k * 0.15)} L${round1(x0 + s * k * 0.5)},${round1(y0 + k * 1.35)} L${round1(x0 + s * k * 0.62)},${round1(y0 + k * 1.12)} L${round1(x0 + s * k * 0.8)},${round1(y0 + k * 1.3)} L${round1(x0 + s * k * 0.3)},${round1(y0 + k * 0.1)} Z`;
  return svgPath(tail(-1) + tail(1), shade(c, -0.08), line) + svgPath(loop(-1) + loop(1), c, line) +
    svgLine(`M${round1(x0 - k * 0.3)},${round1(y0 - k * 0.15)} q${round1(-k * 0.35)},${round1(-k * 0.2)} ${round1(-k * 0.6)},${round1(-k * 0.05)} M${round1(x0 + k * 0.3)},${round1(y0 - k * 0.15)} q${round1(k * 0.35)},${round1(-k * 0.2)} ${round1(k * 0.6)},${round1(-k * 0.05)}`, dark, 0.8, `opacity=".7"`) +
    `<ellipse cx="${x0}" cy="${y0}" rx="${round1(k * 0.26)}" ry="${round1(k * 0.32)}" fill="${shade(c, -0.1)}" ${line}/>`;
}

// Cúc áo
const button = (x, y, r, c) => svgCircle(x, y, r, c, `stroke="${shade(c, -0.35)}" stroke-width=".7"`) +
  svgCircle(x - r * 0.3, y, r * 0.18, shade(c, -0.4)) + svgCircle(x + r * 0.3, y, r * 0.18, shade(c, -0.4));

// Hình thêu nhỏ: star | daisy | clover | moon | note | sparkle | lemon
function motif(kind, x, y, r, c = "#F2C14E") {
  const line = `stroke="${shade(c, -0.35)}" stroke-width=".7" stroke-linejoin="round"`;
  if (kind === "star" || kind === "sparkle") {
    const n = kind === "star" ? 5 : 4, inner = kind === "star" ? 0.45 : 0.32, pts = [];
    for (let i = 0; i < n * 2; i++) {
      const rr = i % 2 ? r * inner : r, a = -Math.PI / 2 + (i * Math.PI) / n;
      pts.push(`${round1(x + rr * Math.cos(a))},${round1(y + rr * Math.sin(a))}`);
    }
    return `<polygon points="${pts.join(" ")}" fill="${c}" ${line}/>`;
  }
  if (kind === "daisy") {
    let s = "";
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      s += `<ellipse cx="${round1(x + Math.cos(a) * r * 0.55)}" cy="${round1(y + Math.sin(a) * r * 0.55)}" rx="${round1(r * 0.42)}" ry="${round1(r * 0.3)}" transform="rotate(${round1((a * 180) / Math.PI)} ${round1(x + Math.cos(a) * r * 0.55)} ${round1(y + Math.sin(a) * r * 0.55)})" fill="#FFFFFF" stroke="#C9BFB4" stroke-width=".6"/>`;
    }
    return s + svgCircle(x, y, round1(r * 0.32), c, line);
  }
  if (kind === "clover") {
    return [0, 1, 2, 3].map((i) => {
      const a = Math.PI / 4 + (i * Math.PI) / 2;
      return svgCircle(x + Math.cos(a) * r * 0.42, y + Math.sin(a) * r * 0.42, round1(r * 0.42), c, line);
    }).join("") + svgLine(`M${x},${y} q${round1(r * 0.3)},${round1(r * 0.6)} ${round1(r * 0.2)},${round1(r * 1.1)}`, shade(c, -0.3), 1);
  }
  if (kind === "moon") return svgPath(`M${round1(x + r * 0.3)},${round1(y - r)} A${r},${r} 0 1 0 ${round1(x + r * 0.3)},${round1(y + r)} A${round1(r * 0.75)},${round1(r * 0.75)} 0 1 1 ${round1(x + r * 0.3)},${round1(y - r)} Z`, c, line);
  if (kind === "note") return svgCircle(x - r * 0.3, y + r * 0.5, round1(r * 0.38), c, line) + svgLine(`M${round1(x + r * 0.05)},${round1(y + r * 0.5)} L${round1(x + r * 0.05)},${round1(y - r * 0.8)} q${round1(r * 0.4)},${round1(r * 0.2)} ${round1(r * 0.6)},${round1(r * 0.7)}`, shade(c, -0.25), 1.4);
  if (kind === "lemon") return `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${round1(r * 0.72)}" fill="${c}" ${line}/>` + `<ellipse cx="${round1(x + r * 0.7)}" cy="${round1(y - r * 0.7)}" rx="${round1(r * 0.45)}" ry="${round1(r * 0.22)}" transform="rotate(-35 ${round1(x + r * 0.7)} ${round1(y - r * 0.7)})" fill="#8DBF7A"/>`;
  return "";
}

// Túi áo: hình chữ nhật bo góc có đường may
const pocket = (x, y, w, h, c) => `<rect x="${round1(x - w / 2)}" y="${round1(y)}" width="${w}" height="${h}" rx="3" fill="${shade(c, -0.04)}" stroke="${shade(c, -0.3)}" stroke-width=".9"/>` +
  `<rect x="${round1(x - w / 2 + 2)}" y="${round1(y + 2)}" width="${w - 4}" height="${h - 4}" rx="2" fill="none" stroke="${shade(c, -0.22)}" stroke-width=".7" stroke-dasharray="2 1.6"/>`;


// vùng cắt theo 1 hình (vẽ mảng phối màu gọn trong thân áo)
function clipTo(x, d) {
  const id = "gc" + ++patternSeq;
  x.defs.push(`<clipPath id="${id}"><path d="${d}"/></clipPath>`);
  return id;
}
// đường khâu nổi: vạch ngắn vuông góc dọc theo đường d
const stitches = (d, c, w = 4) => svgLine(d, c, w, `stroke-dasharray="1.3 4" stroke-linecap="butt"`);
// cổ áo tròn (viền bo)
const crewLine = (b, color, width = 3.5, e = 0) => svgLine(`M${b.cx - b.nw - 4 - e},${b.shY - 6} Q${b.cx},${b.shY + 9} ${b.cx + b.nw + 4 + e},${b.shY - 6}`, color, width);
// cổ sơ mi: 2 vạt nhọn
const shirtCollar = (b, fill, spread = 0) => [-1, 1].map((s) => svgPath(`M${b.cx + s * (b.nw + 2)},${b.shY - 10} L${b.cx + s * (b.nw + 16 + spread)},${b.shY - 4} L${b.cx + s * (10 + spread)},${b.shY + 16} L${b.cx + s * 1},${b.shY + 2} Z`, fill, `stroke="${shade(fill, -0.25)}" stroke-width=".8" stroke-linejoin="round"`)).join("");
// mũ áo nằm sau gáy (lớp sau)
const hoodBack = (b, c) => svgPath(`M${b.cx - 44},${b.shY + 6} C${b.cx - 54},${b.shY - 44} ${b.cx + 54},${b.shY - 44} ${b.cx + 44},${b.shY + 6} Z`, shade(c, -0.14));
// gấu áo lượn (vạt sơ mi)
const BASE_TOP = "#F3F1EE", BASE_BOTTOM = "#D9D4CE";

// Kiểu dáng trang phục: draw(b, colors, x) trả về SVG; back(...) = phần nằm sau người.
// crop: khung cắt cho ảnh nhỏ trong tủ đồ (x y rộng cao); full: váy liền, che ô quần.
const STYLES = {
  // ======== Áo ========
  tee: {
    crop: "62 178 117 104",
    draw: (b, [c, m = "star"]) => {
      const y1 = b.hipY + 4, cx = b.cx;
      return sleeves(b, c, "puff") + svgPath(torsoPath(b, y1, { e: 5, flare: 5 }), c) +
        [-1, 1].map((s) => armCross(b, s, 0.3, b.armW + 7, shade(c, -0.22))).join("") +
        crewLine(b, shade(c, -0.14)) + motif(m, cx - 13, b.shY + 26, 6.5, m === "daisy" ? "#F2C14E" : "#F5D06A") +
        seam(`M${cx - b.side(y1) - 3},${y1 - 6} Q${cx},${y1 - 2} ${cx + b.side(y1) + 3},${y1 - 6}`, c, 0.9, `opacity=".5"`);
    },
  },
  cami: {
    crop: "76 179 88 105",
    draw: (b, [c]) => {
      const y0 = b.shY + 10, y1 = b.hipY + 2, cx = b.cx;
      return svgLine(`M${cx - 13},${y0} L${cx - 14},${b.shY - 5} M${cx + 13},${y0} L${cx + 14},${b.shY - 5}`, c, 2.6) +
        svgPath(bodyPath(b, y0, y1, { e: 2, flare: 4, top: 5 }), c) +
        lace(cx, b.side(y0) + 2, y0 + 4, "#FFFDF8", 3) + lace(cx, b.side(y1) + 6, y1 + 3, "#FFFDF8", 3) + bow(cx, y0 + 9, 5, "#F2A3B6");
    },
  },
  blouse: {
    crop: "37 176 166 108",
    draw: (b, [c, kind, c2, bowC = "#D9475A"], x) => {
      const fill = kind ? makePattern(x, kind, c, c2) : c, y1 = b.hipY + 6, cx = b.cx, top = b.shY - 6;
      return sleeves(b, fill, "bishop") + cuffs(b, "#FFFDF8", 0.88, 1, b.wristW + 4) +
        svgPath(torsoPath(b, y1, { e: 4, flare: 5 }), fill) +
        seam(`M${cx},${top + 16} L${cx},${y1}`, c) + [0, 1, 2].map((i) => button(cx, top + 32 + i * 22, 2.3, "#FFFFFF")).join("") +
        [-1, 1].map((s) => svgPath(`M${cx},${top + 3} C${cx + s * 3},${top + 19} ${cx + s * 22},${top + 21} ${cx + s * 26},${top + 8} C${cx + s * 25},${top - 1} ${cx + s * 16},${top - 2} ${cx + s * (b.nw + 3)},${top - 2} Z`, "#FFFDF8", `stroke="#D8CFC4" stroke-width=".8"`)).join("") +
        bow(cx, top + 12, 7, bowC);
    },
  },
  sweater: {
    crop: "27 178 186 111",
    draw: (b, [c, m = "clover"]) => {
      const rib = shade(c, -0.1), y1 = b.hipY + 8, cx = b.cx;
      let knit = "";
      for (let i = -3; i <= 3; i++) knit += `M${cx + i * 9},${b.shY + 12} L${cx + i * 10},${y1 - 10} `;
      return sleeves(b, c, "over", 1) + cuffs(b, rib, 0.9, 1.06, b.wristW + 7) +
        svgPath(torsoPath(b, y1, { e: 7, flare: 4 }), c) + seam(knit, c, 0.8, `opacity=".35"`) +
        bandAt(cx, b.side(y1) + 10, y1 + 3, 11, rib) + crewLine(b, rib, 6) +
        motif(m, cx - 18, b.shY + 30, 7, m === "clover" ? "#7DBE7A" : "#F5D06A");
    },
  },
  hoodie: {
    crop: "26 153 188 137",
    back: (b, [c]) => hoodBack(b, c),
    draw: (b, [c, m = "moon"]) => {
      const rib = shade(c, -0.12), y1 = b.hipY + 10, cx = b.cx, top = b.shY - 6;
      return sleeves(b, c, "over", 2) + cuffs(b, rib, 0.92, 1.06, b.wristW + 7) +
        svgPath(torsoPath(b, y1, { e: 8, flare: 3, wide: 4 }), c) + bandAt(cx, b.side(y1) + 11, y1 + 3, 11, rib) +
        svgPath(`M${cx - b.nw - 16},${top - 2} Q${cx - b.nw - 6},${top + 18} ${cx},${top + 20} Q${cx + b.nw + 6},${top + 18} ${cx + b.nw + 16},${top - 2} Q${cx},${top + 8} ${cx - b.nw - 16},${top - 2} Z`, rib) +
        svgPath(`M${cx - 26},${b.waY + 2} L${cx + 26},${b.waY + 2} L${cx + 32},${y1 - 12} L${cx - 32},${y1 - 12} Z`, shade(c, -0.05), `stroke="${shade(c, -0.3)}" stroke-width=".9"`) +
        motif(m, cx, b.waY + 18, 7, "#F5D06A") +
        svgLine(`M${cx - 7},${top + 14} l-1 32 M${cx + 7},${top + 14} l1 32`, "#FFFDF8", 1.8) + motif("star", cx - 8, top + 48, 3, "#FFFDF8") + motif("star", cx + 8, top + 48, 3, "#FFFDF8");
    },
  },
  sailor: {
    crop: "38 176 164 108",
    draw: (b, [c, collar, scarf]) => {
      const y1 = b.hipY + 6, cx = b.cx, top = b.shY - 6;
      return sleeves(b, c, "long", 1) + cuffs(b, collar, 0.86, 0.98, b.wristW + 4) +
        [-1, 1].map((s) => armCross(b, s, 0.9, b.wristW + 4, "#FFFFFF", 1.2)).join("") +
        svgPath(torsoPath(b, y1, { e: 4, flare: 4, neck: "v", depth: 40 }), c) +
        [-1, 1].map((s) => svgPath(`M${cx + s * (b.nw + 3)},${top - 2} L${cx + s * (b.sh + 6)},${top + 2} L${cx + s * (b.sh + 2)},${top + 24} L${cx + s * 2},${top + 46} Z`, collar) +
          svgLine(`M${cx + s * (b.sh + 1)},${top + 7} L${cx + s * (b.sh - 2)},${top + 20} L${cx + s * 7},${top + 38}`, "#FFFFFF", 1.4)).join("") +
        bow(cx, top + 44, 9, scarf);
    },
  },
  dress: {
    full: true,
    crop: "48 178 144 188",
    draw: (b, [c, flower, center], x) => {
      const fill = makePattern(x, "floral", c, flower, center), cx = b.cx, y0 = b.waY + 2, w0 = b.side(y0) + 3;
      return sleeves(b, fill, "puff") + [-1, 1].map((s) => armCross(b, s, 0.3, b.armW + 7, shade(c, -0.25))).join("") +
        svgPath(torsoPath(b, y0 + 2, { e: 2, neck: "scoop", depth: 12, wide: 8 }), fill) +
        svgPath(`M${round1(cx - w0)},${y0} C${round1(cx - w0 - 8)},${y0 + 30} ${cx - 46},${y0 + 62} ${cx - 50},${y0 + 74} L${cx + 50},${y0 + 74} C${cx + 46},${y0 + 62} ${round1(cx + w0 + 8)},${y0 + 30} ${round1(cx + w0)},${y0} Z`, fill) +
        ruffle(cx, 50, 64, y0 + 70, y0 + 104, fill) + lace(cx, 64, y0 + 106, "#FFFDF8", 4) +
        bandAt(cx, w0 + 1, y0 + 4, 8, flower) + bow(cx + w0 - 4, y0, 7, flower) +
        lace(cx, b.nw + 14, b.shY + 8, "#FFFDF8", 2.6);
    },
  },
  gown: {
    full: true,
    crop: "4 178 232 281",
    draw: (b, [c, gold], x) => {
      const cx = b.cx, wy = b.waY, light = shade(c, 0.3), dark = shade(c, -0.12);
      return sleeves(b, light, "puff", 1) + [-1, 1].map((s) => armCross(b, s, 0.3, b.armW + 8, gold, 1.6)).join("") +
        svgPath(torsoPath(b, wy + 2, { e: 2, neck: "scoop", depth: 10, wide: 10 }), c) +
        ruffle(cx, b.side(wy) + 3, 72, wy, 330, light) + ruffle(cx, 66, 92, 324, 390, c) + ruffle(cx, 86, 108, 384, 448, dark) +
        bandAt(cx, b.side(wy) + 4, wy + 4, 8, gold) + svgLine(`M${cx - b.nw - 14},${b.shY - 2} Q${cx},${b.shY + 14} ${cx + b.nw + 14},${b.shY - 2}`, gold, 2.4) +
        bow(cx - 40, 330, 7, gold) + bow(cx + 40, 330, 7, gold) + bow(cx, 390, 8, gold) + bow(cx - 66, 392, 6, gold) + bow(cx + 66, 392, 6, gold) +
        [[-50, 360], [44, 352], [70, 420], [-20, 420], [-84, 430], [16, 300], [-30, 296]].map(([dx, y]) => motif("sparkle", cx + dx, y, 4, "#FFFFFF")).join("");
    },
  },
  aoDai: {
    crop: "39 166 163 272",
    back: (b, [c]) => svgPath(`M${b.cx - 30},${b.hipY - 8} L${b.cx - 38},428 Q${b.cx},432 ${b.cx + 38},428 L${b.cx + 30},${b.hipY - 8} Z`, shade(c, -0.18)),
    draw: (b, [c, gold], x) => {
      const fill = makePattern(x, "blossom", c, shade(c, 0.22), gold), cx = b.cx, top = b.shY - 6, y1 = b.hipY - 8, w1 = b.side(y1) + 1;
      return sleeves(b, fill, "long") + svgPath(torsoPath(b, y1, { e: 1 }), fill) +
        svgPath(`M${round1(cx - w1)},${y1 - 2} L${cx - 26},424 Q${cx},428 ${cx + 26},424 L${round1(cx + w1)},${y1 - 2} Z`, fill) +
        `<rect x="${cx - b.nw - 3}" y="${top - 12}" width="${2 * b.nw + 6}" height="14" rx="4" fill="${gold}"/>` +
        svgLine(`M${cx + 2},${top + 2} Q${cx + 18},${top + 6} ${cx + b.sh - 2},${b.shY + 16}`, gold, 2.2) +
        [0, 1, 2].map((i) => button(cx + 6 + i * 7, top + 4 + i * 4, 1.8, gold)).join("") +
        [-1, 1].map((s) => armCross(b, s, 0.92, b.wristW + 3, gold, 1.6)).join("");
    },
  },
  ribTank: {
    crop: "78 166 84 114",
    draw: (b, [c]) => {
      const y1 = b.hipY + 2, cx = b.cx, top = b.shY - 6;
      let rib = "";
      for (let i = -4; i <= 4; i++) rib += `M${cx + i * 6},${top + 10} L${cx + i * 6.6},${y1 - 2} `;
      return svgPath(torsoPath(b, y1, { e: 1, inset: 9, depth: 3 }), c) + svgLine(rib, shade(c, 0.2), 0.8, `opacity=".6"`) +
        `<rect x="${cx - b.nw - 3}" y="${top - 12}" width="${2 * b.nw + 6}" height="15" rx="5" fill="${c}"/>` +
        svgLine(`M${cx - b.nw - 1},${top - 8} l0 9 M${cx},${top - 9} l0 10 M${cx + b.nw + 1},${top - 8} l0 9`, shade(c, 0.2), 0.8, `opacity=".6"`);
    },
  },
  offKnit: {
    crop: "35 180 169 103",
    draw: (b, [c, bowC = "#2E3A5C"]) => {
      const rib = shade(c, -0.08), y1 = b.hipY + 4, cx = b.cx, y0 = b.shY + 2;
      let ribs = "";
      for (let i = -6; i <= 6; i++) ribs += `M${cx + i * 7},${y0 + 1} l0 12 `;
      return sleeves(b, c, "bishop", 2) + cuffs(b, rib, 0.88, 1, b.wristW + 5) +
        svgPath(bodyPath(b, y0, y1, { e: 6, flare: 4 }), c) + bandAt(cx, b.side(y1) + 9, y1 + 3, 10, rib) +
        svgPath(`M${cx - b.sh - 16},${y0 - 4} Q${cx},${y0 + 4} ${cx + b.sh + 16},${y0 - 4} L${cx + b.sh + 14},${y0 + 13} Q${cx},${y0 + 21} ${cx - b.sh - 14},${y0 + 13} Z`, shade(c, -0.03)) +
        seam(ribs, c, 0.8, `opacity=".4"`) +
        svgLine(`M${cx - 17},${y0 + 40} c-6,-6 -9,0 0,2 c9,2 6,-8 0,-2 M${cx - 17},${y0 + 41} l-4,8 M${cx - 17},${y0 + 41} l4,8`, bowC, 1.6);
    },
  },
  blockKnit: {
    crop: "35 174 171 122",
    draw: (b, [c, c2], x) => {
      const rib = shade(c, -0.1), y1 = b.hipY + 10, cx = b.cx, top = b.shY - 6, stitch = shade(c2, -0.3);
      const body = torsoPath(b, y1, { e: 8, flare: 3 });
      const clip = clipTo(x, body);
      const edgeA = `M${cx - 30},${top - 4} C${cx - 4},${top + 30} ${cx + 30},${b.waY - 10} ${cx + 52},${b.waY + 4}`;
      const edgeB = `M${cx - 60},${b.shY + 40} C${cx - 20},${b.shY + 50} ${cx + 6},${y1 - 20} ${cx + 30},${y1 + 4}`;
      const block = `${edgeA} L${cx + 60},${y1 + 10} L${cx + 30},${y1 + 10} C${cx + 6},${y1 - 20} ${cx - 20},${b.shY + 50} ${cx - 60},${b.shY + 40} Z`;
      const tie = (s) => {
        const [tx, ty] = armAt(b, s, 0.55, 0);
        return bow(round1(tx), round1(ty), 7, c) + svgLine(`M${round1(tx)},${round1(ty + 6)} l${s * 3},24 M${round1(tx)},${round1(ty + 6)} l${-s * 4},22`, c, 2.2);
      };
      return svgPoly(limb(b.S(-1), b.W(-1), SLEEVES.bishop(b.armW + 3, b.wristW + 3)[0], 0, 1, 0), c2) +
        svgPoly(limb(b.S(1), b.W(1), SLEEVES.bishop(b.armW + 3, b.wristW + 3)[0], 0, 1, 0), c) +
        cuffs(b, rib, 0.88, 1, b.wristW + 5) + svgPath(body, c) +
        `<g clip-path="url(#${clip})">${svgPath(block, c2)}${stitches(edgeA, stitch)}${stitches(edgeB, stitch)}</g>` +
        bandAt(cx, b.side(y1) + 11, y1 + 3, 10, rib) + crewLine(b, rib, 5, 1) +
        [0, 1, 2, 3].map((i) => button(cx + b.sh - 4 - i * 2, top + 10 + i * 14, 2.6, "#9A6B45")).join("") + tie(-1) + tie(1);
    },
  },
  batHoodie: {
    crop: "23 153 195 152",
    back: (b, [c]) => hoodBack(b, c),
    draw: (b, [c]) => {
      const y1 = b.hipY + 22, cx = b.cx, top = b.shY - 6, line = shade(c, 0.22);
      return `<rect x="${cx - b.side(y1) - 4}" y="${y1 - 4}" width="${2 * b.side(y1) + 8}" height="10" rx="2" fill="#F4F2EE"/>` +
        sleeves(b, c, "wide", 2) + svgPath(torsoPath(b, y1, { e: 12, flare: 4, neck: "v", depth: 22 }), c) +
        svgPath(`M${cx - b.nw - 14},${top - 2} Q${cx - b.nw - 4},${top + 12} ${cx},${top + 24} Q${cx + b.nw + 4},${top + 12} ${cx + b.nw + 14},${top - 2} Q${cx},${top + 6} ${cx - b.nw - 14},${top - 2} Z`, shade(c, 0.1)) +
        `<rect x="${cx - 4}" y="${top + 14}" width="9" height="18" rx="1.5" fill="${c}" stroke="${line}" stroke-width=".8"/>` + button(cx + 0.5, top + 24, 2.2, "#3A3A40") +
        svgLine(`M${cx - 30},${b.shY + 30} Q${cx},${b.shY + 34} ${cx + 30},${b.shY + 30} M${cx + 12},${b.shY + 32} l0 22 l20 0`, line, 0.9) +
        svgLine(`M${cx - 6},${top + 18} l-2 70 M${cx + 8},${top + 18} l2 58`, line, 1.1);
    },
  },

  // ======== Áo khoác ========
  denim: {
    crop: "26 178 188 111",
    draw: (b, [c]) => {
      const dark = shade(c, -0.2), light = shade(c, 0.22), stitch = "#E3B65E", y1 = b.hipY - 2, cx = b.cx, top = b.shY - 6;
      let s = sleeves(b, c, "over", 2) + cuffs(b, light, 0.94, 1.06, b.armW + 10);
      [-1, 1].forEach((side) => {
        s += svgPath(halfPath(b, side, y1, { e: 7, gap: 5, depth: 44, flare: 2 }), c);
        s += svgPath(`M${cx + side * (b.nw + 4)},${top} L${cx + side * (b.nw + 24)},${top + 2} L${cx + side * 16},${top + 32} L${cx + side * 6},${top + 42} Z`, dark);
        s += pocket(cx + side * 22, b.shY + 26, 16, 14, c) + svgPath(`M${cx + side * 22 - 9},${b.shY + 24} l18 0 l-1 7 l-8 3 l-8 -3 Z`, dark) + button(cx + side * 22, b.shY + 30, 1.8, stitch);
      });
      return s + bandAt(cx, b.side(y1) + 9, y1 + 1, 10, dark) +
        stitches(`M${cx - 6},${top + 46} L${cx - 6},${y1 - 10} M${cx + 6},${top + 46} L${cx + 6},${y1 - 10}`, stitch, 1.2) +
        motif("star", cx + 26, b.waY - 2, 7, "#F5D06A") + motif("daisy", ...armAt(b, -1, 0.5, 0), 7, "#F2C14E");
    },
  },
  trench: {
    crop: "36 178 168 216",
    draw: (b, [c]) => {
      const dark = shade(c, -0.18), y1 = 386, cx = b.cx, top = b.shY - 6;
      let s = sleeves(b, c, "long", 3) + cuffs(b, dark, 0.8, 0.85, b.wristW + 6);
      [-1, 1].forEach((side) => (s += svgPath(halfPath(b, side, y1, { e: 6, gap: side < 0 ? -10 : 3, flare: 16, depth: 46 }), c)));
      s += svgPath(`M${cx - b.sh - 12},${b.shY} C${cx - b.sh - 14},${b.shY + 30} ${cx - 20},${b.shY + 44} ${cx},${b.shY + 46} C${cx + 20},${b.shY + 44} ${cx + b.sh + 14},${b.shY + 30} ${cx + b.sh + 12},${b.shY} Z`, shade(c, 0.05));
      [-1, 1].forEach((side) => (s += svgPath(`M${cx + side * (b.nw + 4)},${top} L${cx + side * (b.nw + 26)},${top + 4} L${cx + side * 18},${top + 38} L${cx + side * 4},${top + 48} Z`, shade(c, 0.1), `stroke="${dark}" stroke-width=".8"`)));
      [0, 1].forEach((i) => (s += button(cx - 12, b.waY + 18 + i * 34, 2.6, dark) + button(cx + 14, b.waY + 18 + i * 34, 2.6, dark)));
      const wy = b.waY;
      return s + bandAt(cx, b.side(wy) + 8, wy + 5, 10, dark) + bow(cx + 18, wy, 8, dark);
    },
  },
  cape: {
    crop: "14 176 212 287",
    back: (b, [c]) => svgPath(`M${b.cx - b.sh - 6},${b.shY - 2} C${b.cx - b.sh - 34},${b.shY + 90} ${b.cx - 92},${b.soleY - 60} ${b.cx - 98},${b.soleY - 2} Q${b.cx},${b.soleY + 8} ${b.cx + 98},${b.soleY - 2} C${b.cx + 92},${b.soleY - 60} ${b.cx + b.sh + 34},${b.shY + 90} ${b.cx + b.sh + 6},${b.shY - 2} Z`, shade(c, -0.18)),
    draw: (b, [c], x) => {
      const fur = makePattern(x, "ermine", "#FBFAF6", "#1E1E1E"), cx = b.cx, top = b.shY - 6;
      const capelet = `M${cx - b.nw - 4},${top - 2} C${cx - b.sh - 20},${top} ${cx - b.sh - 28},${b.shY + 30} ${cx - b.sh - 26},${b.shY + 50} Q${cx},${b.shY + 74} ${cx + b.sh + 26},${b.shY + 50} C${cx + b.sh + 28},${b.shY + 30} ${cx + b.sh + 20},${top} ${cx + b.nw + 4},${top - 2} Q${cx},${top + 8} ${cx - b.nw - 4},${top - 2} Z`;
      const sides = [-1, 1].map((s) => svgPath(`M${cx + s * (b.sh + 22)},${b.shY + 40} C${cx + s * (b.sh + 36)},${b.shY + 120} ${cx + s * 88},${b.soleY - 70} ${cx + s * 94},${b.soleY - 4} L${cx + s * (b.sh + 26)},${b.soleY - 4} C${cx + s * (b.sh + 22)},${b.shY + 150} ${cx + s * (b.sh + 16)},${b.shY + 90} ${cx + s * (b.sh + 8)},${b.shY + 50} Z`, c)).join("");
      return sides + svgPath(capelet, fur) + svgCircle(cx, top + 8, 5.5, "#E2B33C", `stroke="#9C7A22"`) +
        svgLine(`M${cx - 5},${top + 8} Q${cx - 18},${top + 18} ${cx - 26},${top + 10} M${cx + 5},${top + 8} Q${cx + 18},${top + 18} ${cx + 26},${top + 10}`, "#E2B33C", 1.6);
    },
  },
  tailcoat: {
    crop: "37 176 166 212",
    back: (b, [c]) => [-1, 1].map((s) => svgPath(`M${b.cx + s * 4},${b.waY} L${b.cx + s * (b.side(b.waY) + 8)},${b.waY} L${b.cx + s * (b.hp + 16)},372 L${b.cx + s * 10},380 Z`, shade(c, -0.1))).join(""),
    draw: (b, [c]) => {
      const satin = shade(c, 0.26), cx = b.cx, top = b.shY - 6;
      let s = sleeves(b, c, "long", 2) + cuffs(b, "#FFFFFF", 0.95, 1, b.wristW + 3);
      s += svgPath(`M${cx - b.nw - 3},${top - 2} L${cx + b.nw + 3},${top - 2} L${cx + 12},${b.waY} L${cx - 12},${b.waY} Z`, "#FFFFFF");
      [-1, 1].forEach((side) => {
        s += svgPath(halfPath(b, side, b.waY + 16, { e: 5, gap: 12, depth: 66, hemGap: 5, hemDrop: -4 }), c);
        s += svgPath(`M${cx + side * (b.nw + 4)},${top} L${cx + side * (b.nw + 22)},${top + 6} L${cx + side * 14},${top + 62} L${cx + side * 12},${top + 66} Z`, satin);
      });
      return s + bow(cx, top + 4, 6, "#1C1C22") + button(cx - 13, b.waY + 4, 2.2, satin) + button(cx + 13, b.waY + 4, 2.2, satin);
    },
  },
  cardigan: {
    crop: "27 178 186 116",
    draw: (b, [c]) => {
      const rib = shade(c, -0.1), y1 = b.hipY + 2, cx = b.cx;
      let s = sleeves(b, c, "over", 1) + cuffs(b, rib, 0.92, 1.06, b.wristW + 7);
      [-1, 1].forEach((side) => (s += svgPath(halfPath(b, side, y1, { e: 6, gap: 2, depth: 56 }), c)));
      return s + bandAt(cx, b.side(y1) + 8, y1 + 2, 9, rib) +
        svgLine(`M${cx - b.nw - 4},${b.shY - 6} L${cx - 3},${b.shY + 50} L${cx - 3},${y1} M${cx + b.nw + 4},${b.shY - 6} L${cx + 3},${b.shY + 50} L${cx + 3},${y1}`, rib, 4) +
        [0, 1, 2, 3].map((i) => button(cx + 5, b.shY + 56 + i * 12, 2.2, "#FFFDF8")).join("") +
        pocket(cx - 20, b.waY + 6, 16, 14, c) + motif("daisy", cx + 22, b.shY + 30, 6.5, "#F2C14E");
    },
  },
  openShirt: {
    crop: "25 172 191 150",
    draw: (b, [c]) => {
      const dark = shade(c, -0.16), y1 = b.hipY + 30, cx = b.cx, top = b.shY - 6;
      let s = sleeves(b, c, "over", 4);
      s += [-1, 1].map((sd) => svgPoly(limb(b.S(sd), b.W(sd), [[0, b.armW + 8], [1, b.armW + 8]], 0.9, 1.08, 0), "#FFFFFF") + armCross(b, sd, 0.92, b.armW + 8, dark) + (() => {
        const [bx, by] = armAt(b, sd, 1, 0);
        return button(round1(bx), round1(by), 1.8, "#FFFFFF");
      })()).join("");
      [-1, 1].forEach((side) => (s += svgPath(halfPath(b, side, y1, { e: 9, gap: 16, depth: 14, flare: 5, hemDrop: -8 }), c)));
      s += [-1, 1].map((side) => svgPath(`M${cx + side * (b.nw + 3)},${top - 6} L${cx + side * (b.nw + 26)},${top} L${cx + side * 22},${top + 26} L${cx + side * 15},${top + 12} Z`, c, `stroke="${dark}" stroke-width=".8"`)).join("");
      s += [0, 1, 2, 3, 4].map((i) => button(cx - 19 - i * 0.4, top + 30 + i * 24, 2, "#FFFFFF")).join("");
      return s + pocket(cx + 30, b.shY + 22, 16, 18, c) + seam(`M${cx - b.sh - 9},${b.shY + 6} q4 30 0 60 M${cx + b.sh + 9},${b.shY + 6} q-4 30 0 60`, c, 0.8, `opacity=".5"`);
    },
  },
  haori: {
    crop: "23 178 195 122",
    draw: (b, [c]) => {
      const band = shade(c, -0.08), y1 = b.hipY + 24, cx = b.cx, top = b.shY - 6;
      let s = sleeves(b, c, "wide", 2);
      [-1, 1].forEach((side) => {
        s += svgPath(halfPath(b, side, y1, { e: 9, gap: 9, depth: 16, flare: 4 }), c);
        s += svgLine(`M${cx + side * (b.nw + 4)},${top} L${cx + side * 12},${top + 20} L${cx + side * 12},${y1}`, band, 5);
        s += pocket(cx + side * 34, b.waY + 4, 22, 22, c);
        const [mx, my] = armAt(b, side, 0.62, side * 6);
        s += motif("daisy", round1(mx), round1(my), 5, "#F2C14E") + motif("daisy", round1(mx + side * 7), round1(my + 9), 3.6, "#F2C14E");
      });
      // dây tua rua đỏ trắng từ cổ áo xuống túi
      s += [-1, 1].map((side) => svgLine(`M${cx + side * 16},${top + 22} L${cx + side * 22},${b.waY + 2}`, "#FFFFFF", 2.4) +
        svgLine(`M${cx + side * 16},${top + 22} L${cx + side * 22},${b.waY + 2}`, "#D9475A", 2.4, `stroke-dasharray="3 3"`) +
        svgPath(`M${cx + side * 22 - 3},${b.waY + 2} l6 0 l2 14 l-10 0 Z`, "#FFFFFF") + bandAt(cx + side * 22, 3.5, b.waY + 6, 4, "#D9475A")).join("");
      return s;
    },
  },

  // ======== Quần, chân váy ========
  wideTrousers: {
    crop: "71 239 98 202",
    draw: (b, [c]) => {
      const dark = shade(c, -0.18), cx = b.cx;
      return trousers(b, c, 0.99, 3, b.waY + 2, 7) + bandAt(cx, b.side(b.waY + 6) + 3, b.waY + 11, 9, dark) +
        [-1, 1].map((s) => svgLine(`M${round1(b.H(s)[0] + s * 4)},${b.hipY + 4} L${round1(b.A(s)[0] + s * 9)},${b.ankleY - 14}`, shade(c, -0.12), 1) +
          svgPoly(limb(...trouserLeg(b, s, 3, 7), [[0, b.ankle + 11], [1, b.ankle + 11]], 0.93, 0.99, 0), shade(c, 0.08))).join("") +
        [-1, 1].map((s) => `<rect x="${cx + s * 14 - 2}" y="${b.waY + 1}" width="4" height="12" rx="1" fill="${dark}"/>`).join("");
    },
  },
  shorts: {
    crop: "77 239 86 94",
    draw: (b, [c]) => {
      const dark = shade(c, -0.2), cx = b.cx;
      return trousers(b, c, 0.34, 5) + [-1, 1].map((s) => svgPoly(limb(b.H(s), b.A(s), [[0, b.thigh + 6], [1, b.thigh + 6]], 0.27, 0.35, 0), shade(c, 0.08))).join("") +
        bandAt(cx, b.side(b.waY + 6) + 3, b.waY + 10, 8, "#6B4A36") + `<rect x="${cx - 5}" y="${b.waY + 1}" width="10" height="10" rx="2" fill="none" stroke="#C9A23F" stroke-width="1.8"/>` +
        seam(`M${cx},${b.waY + 12} l0 18`, c);
    },
  },
  pleatSkirt: {
    crop: "50 236 140 107",
    draw: (b, [c, kind, c2, extra], x) => {
      const fill = kind ? makePattern(x, kind, c, c2, shade(c, -0.3)) : c, cx = b.cx, y0 = b.waY + 2, hem = 332, wt = b.side(y0) + 2;
      let s = svgPath(`M${round1(cx - wt)},${y0} L${cx - 62},${hem} Q${cx},${hem + 6} ${cx + 62},${hem} L${round1(cx + wt)},${y0} Z`, fill);
      for (let i = -5; i <= 5; i++) s += svgLine(`M${round1(cx + (i * wt) / 5.5)},${y0 + 8} L${round1(cx + i * 11.5)},${hem + 2}`, shade(c, kind ? -0.4 : 0.25), 1, `opacity=".55"`);
      s += bandAt(cx, wt + 1, y0 + 6, 9, kind ? shade(c, -0.2) : c);
      if (extra === "belt") s += bandAt(cx, wt + 3, y0 + 5, 7, "#1A1A1D") + `<rect x="${cx - 6}" y="${y0 - 4}" width="12" height="11" rx="1.5" fill="none" stroke="#C9CDD2" stroke-width="2"/>`;
      return s;
    },
  },
  longSkirt: {
    crop: "50 237 140 203",
    draw: (b, [c], x) => {
      const sheen = makeGradient(x, [[0, shade(c, -0.15)], [0.35, shade(c, 0.25)], [0.6, c], [1, shade(c, -0.2)]]), cx = b.cx, y0 = b.waY + 2, hem = 420, wt = b.side(y0) + 2;
      return lace(cx, 62, hem + 8, "#FFFDF8", 4) +
        svgPath(`M${round1(cx - wt)},${y0} C${round1(cx - wt - 10)},${y0 + 80} ${cx - 54},${hem - 60} ${cx - 60},${hem} Q${cx},${hem + 8} ${cx + 60},${hem} C${cx + 54},${hem - 60} ${round1(cx + wt + 10)},${y0 + 80} ${round1(cx + wt)},${y0} Z`, sheen) +
        bandAt(cx, wt + 1, y0 + 6, 9, shade(c, -0.2)) + bow(cx - wt + 2, y0 + 2, 7, shade(c, -0.1)) +
        svgLine(`M${cx - 16},${y0 + 30} Q${cx - 24},${hem - 80} ${cx - 32},${hem - 4} M${cx + 14},${y0 + 40} Q${cx + 20},${hem - 80} ${cx + 28},${hem - 4}`, shade(c, 0.32), 1.2, `opacity=".6"`);
    },
  },
  cargo: {
    crop: "64 240 112 201",
    draw: (b, [c]) => {
      const dark = shade(c, -0.2), cx = b.cx;
      let s = trousers(b, c, 0.99, 5, b.waY + 2, 10) + bandAt(cx, b.side(b.waY + 6) + 3, b.waY + 11, 9, shade(c, -0.06)) + button(cx, b.waY + 6, 2.4, "#B79F74");
      [-1, 1].forEach((side) => {
        [[0.3, 22], [0.62, 20]].forEach(([t, h]) => {
          const [px, py] = legAt(b, side, t, side * 10);
          s += pocket(round1(px), round1(py), 18, h, c) + `<rect x="${round1(px - 10)}" y="${round1(py - 2)}" width="20" height="7" rx="2" fill="${shade(c, -0.06)}" stroke="${dark}" stroke-width=".8"/>`;
        });
        const [sx, sy] = legAt(b, side, 0.42, side * 21);
        s += svgLine(`M${round1(sx)},${round1(sy)} l${side * 1},46`, shade(c, -0.08), 4) + svgLine(`M${round1(sx)},${round1(sy)} l${side * 1},46`, dark, 0.7);
      });
      return s + seam(`M${cx},${b.waY + 12} l0 22`, c);
    },
  },
  cuffShorts: {
    crop: "74 240 92 90",
    draw: (b, [c]) => {
      const cx = b.cx;
      let gathers = "";
      for (let i = -4; i <= 4; i++) gathers += `M${cx + i * 6},${b.waY + 3} l0 7 `;
      return trousers(b, c, 0.32, 7) + [-1, 1].map((s) => svgPoly(limb(b.H(s), b.A(s), [[0, b.thigh + 9], [1, b.thigh + 9]], 0.24, 0.33, 0), shade(c, 0.1))).join("") +
        bandAt(cx, b.side(b.waY + 6) + 3, b.waY + 11, 9, c) + seam(gathers, c, 0.9) + motif("star", ...legAt(b, -1, 0.17, -4), 5, "#FFFDF8");
    },
  },

  // ======== Giày ========
  canvas: {
    crop: "78 409 84 63",
    draw: (b, [c, toe = "#F6F4EF"]) => [-1, 1].map((s) => {
      const x = footX(b, s);
      return svgPath(footPath(b, s, { e: 2.5, up: 6, toe: 13 }), c) +
        svgPath(`M${round1(x - 14)},${b.soleY - 8} Q${x},${b.soleY - 18} ${round1(x + 14)},${b.soleY - 8} L${round1(x + 15)},${b.soleY - 4} L${round1(x - 15)},${b.soleY - 4} Z`, toe) +
        bandAt(x, 15.5, b.soleY + 1, 6, "#FFFFFF") + svgLine(`M${round1(x - 4)},${b.ankleY + 2} l8 0 M${round1(x - 4)},${b.ankleY + 6} l8 0`, shade(c, -0.3), 1.2);
    }).join(""),
  },
  sneaker: {
    crop: "78 410 84 63",
    draw: (b, [c, c2]) => [-1, 1].map((s) => {
      const x = footX(b, s);
      return svgPath(footPath(b, s, { e: 3, up: 5, toe: 14, down: -3 }), c) +
        svgPath(`M${round1(x - 15)},${b.soleY - 10} Q${round1(x - 6)},${b.ankleY + 6} ${round1(x + 6)},${b.soleY - 12} L${round1(x + 15)},${b.soleY - 6} L${round1(x - 15)},${b.soleY - 5} Z`, c2) +
        bandAt(x, 16.5, b.soleY + 2, 8, "#FAF7F0", `stroke="#CFC8BA" stroke-width=".8"`) + svgLine(`M${round1(x - 4)},${b.ankleY + 1} l8 0 M${round1(x - 4)},${b.ankleY + 5} l8 0`, c2, 1.4);
    }).join(""),
  },
  chunky: {
    crop: "76 410 88 63",
    draw: (b, [c]) => [-1, 1].map((s) => {
      const x = footX(b, s);
      return svgPath(footPath(b, s, { e: 4, up: 7, toe: 15, down: -6 }), c) +
        svgPath(`M${round1(x - 18)},${b.soleY - 10} Q${round1(x - 9)},${b.soleY - 14} ${x},${b.soleY - 10} Q${round1(x + 9)},${b.soleY - 6} ${round1(x + 18)},${b.soleY - 10} L${round1(x + 18)},${b.soleY + 3} Q${x},${b.soleY + 6} ${round1(x - 18)},${b.soleY + 3} Z`, "#F7F7F5") +
        svgLine(`M${round1(x - 16)},${b.soleY - 3} Q${x},${b.soleY} ${round1(x + 16)},${b.soleY - 3}`, shade(c, -0.25), 1.6) +
        svgPath(`M${round1(x - 12)},${b.ankleY + 4} Q${x},${b.ankleY + 12} ${round1(x + 12)},${b.ankleY + 2} L${round1(x + 12)},${b.ankleY + 8} Q${x},${b.ankleY + 16} ${round1(x - 12)},${b.ankleY + 10} Z`, "#FFFFFF");
    }).join(""),
  },
  maryJane: {
    crop: "78 412 84 63",
    draw: (b, [c]) => [-1, 1].map((s) => {
      const x = footX(b, s);
      return lace(x, b.ankle + 3, b.ankleY - 2, "#FFFFFF", 2.6) +
        svgPath(footPath(b, s, { e: 2, up: -6, toe: 13, down: -4 }), c) +
        svgLine(`M${round1(x - 12)},${b.ankleY + 2} Q${x},${b.ankleY - 2} ${round1(x + 12)},${b.ankleY + 2}`, c, 3.2) + button(x + s * 9, b.ankleY + 1.5, 1.6, "#D9DDE3") +
        bandAt(x, 15, b.soleY + 4, 8, shade(c, 0.12)) + svgLine(`M${round1(x - 8)},${b.soleY - 12} q4 -3 8 -2`, "#FFFFFF", 1.4, `opacity=".55"`);
    }).join(""),
  },
  loafer: {
    crop: "78 415 84 63",
    draw: (b, [c]) => [-1, 1].map((s) => {
      const x = footX(b, s);
      return svgPath(footPath(b, s, { e: 2, up: -4, toe: 13 }), c) + svgLine(`M${round1(x - 10)},${b.ankleY + 8} Q${x},${b.ankleY + 4} ${round1(x + 10)},${b.ankleY + 8}`, shade(c, -0.3), 1.2) +
        bow(x, b.ankleY + 9, 5, shade(c, -0.12)) + bandAt(x, 14, b.soleY + 2, 4, "#3B2A1E");
    }).join(""),
  },
  ankleBoot: {
    crop: "78 399 84 63",
    draw: (b, [c]) => [-1, 1].map((s) => svgPoly(b.leg(s, 0.84, 1, 3), c) + svgPath(footPath(b, s, { e: 3, up: 2, toe: 13 }), c) +
      bandAt(footX(b, s), 14, b.soleY + 2, 4, shade(c, -0.35)) + svgLine(`M${round1(b.point(b.H(s), b.A(s), 0.85)[0] - 13)},${round1(b.point(b.H(s), b.A(s), 0.85)[1] + 2)} l26 0`, shade(c, -0.15), 1.4)).join(""),
  },
  slippers: {
    crop: "77 415 86 63",
    draw: (b, [c]) => [-1, 1].map((s) => {
      const x = footX(b, s);
      let fluff = "";
      for (let i = 0; i < 7; i++) fluff += svgCircle(x - 13 + i * 4.3, b.ankleY + 8 + Math.abs(3 - i) * 0.8, 4.6, c);
      return svgPath(footPath(b, s, { e: 3, up: -8, toe: 15, down: -2 }), mixColor(c, "#FFFFFF", 0.4)) + fluff + bandAt(x, 16, b.soleY + 3, 6, shade(c, 0.25));
    }).join(""),
  },
  bowSandal: {
    crop: "78 411 84 63",
    draw: (b, [c]) => [-1, 1].map((s) => {
      const x = footX(b, s);
      return svgLine(`M${round1(x - 12)},${b.soleY - 8} L${round1(x + 12)},${b.soleY - 12} M${round1(x - 12)},${b.soleY - 14} L${round1(x + 12)},${b.soleY - 8}`, c, 3) +
        svgLine(`M${round1(x - b.ankle - 1)},${b.ankleY - 2} Q${x},${b.ankleY + 3} ${round1(x + b.ankle + 1)},${b.ankleY - 2}`, c, 3) + bow(x + s * 8, b.ankleY - 1, 5, c) +
        bandAt(x, 14, b.soleY + 3, 4, shade(c, -0.25));
    }).join(""),
  },
  ballet: {
    crop: "78 405 84 63",
    draw: (b, [c]) => [-1, 1].map((s) => {
      const x = footX(b, s);
      return svgLine(`M${round1(x - 9)},${b.ankleY + 6} L${round1(x + 9)},${b.ankleY - 12} M${round1(x + 9)},${b.ankleY + 6} L${round1(x - 9)},${b.ankleY - 12} M${round1(x - 10)},${b.ankleY - 14} Q${x},${b.ankleY - 10} ${round1(x + 10)},${b.ankleY - 14}`, c, 2.4) +
        svgPath(footPath(b, s, { e: 2, up: -8, toe: 12 }), c) + bow(x, b.ankleY + 10, 4.5, shade(c, -0.08)) +
        svgLine(`M${round1(x - 7)},${b.soleY - 11} q4 -3 8 -2`, "#FFFFFF", 1.3, `opacity=".6"`);
    }).join(""),
  },
  tallBoots: {
    crop: "78 342 85 122",
    draw: (b, [c]) => [-1, 1].map((s) => {
      const x = footX(b, s), [kx, ky] = b.point(b.H(s), b.A(s), 0.5);
      return svgPoly(b.leg(s, 0.5, 1, 3.5), c) + svgPath(footPath(b, s, { e: 3.5, up: 2, toe: 14, down: -4 }), c) +
        svgPath(`M${round1(x - 16)},${b.soleY - 6} L${round1(x + 16)},${b.soleY - 6} L${round1(x + 16)},${b.soleY + 4} L${round1(x + 10)},${b.soleY + 2} L${round1(x + 4)},${b.soleY + 4} L${round1(x - 2)},${b.soleY + 2} L${round1(x - 8)},${b.soleY + 4} L${round1(x - 16)},${b.soleY + 4} Z`, "#2A2A2E") +
        svgLine(`M${round1(kx + s * 9)},${round1(ky + 4)} L${round1(x + s * 9)},${b.ankleY}`, shade(c, 0.35), 1) + svgLine(`M${round1(kx - 14)},${round1(ky)} l28 0`, shade(c, 0.25), 1.6);
    }).join(""),
  },

  // ======== Mũ, phụ kiện tóc ========
  beanie: {
    crop: "28 -13 184 102",
    draw: (b, [c]) => {
      const cx = b.cx, y = b.hy - 32, w = b.hrx + 18;
      let ribs = "";
      for (let i = -6; i <= 6; i++) ribs += `M${cx + i * 11},${y - 6} l0 12 `;
      return svgCircle(cx, 8, 13, shade(c, 0.22)) + svgPath(`M${cx - w},${y} C${cx - w},-2 ${cx + w},-2 ${cx + w},${y} Z`, c) +
        seam(`M${cx - 28},${y - 12} Q${cx - 26},${y - 36} ${cx - 10},${y - 50} M${cx + 28},${y - 12} Q${cx + 26},${y - 36} ${cx + 10},${y - 50}`, c, 1) +
        bandAt(cx, w + 2, y + 9, 18, shade(c, -0.08)) + seam(ribs, c, 1) + motif("star", cx + 40, y, 6, "#FFFDF8");
    },
  },
  crown: {
    crop: "71 -3 98 63",
    draw: (b, [c]) => {
      const cx = b.cx, y = b.hairTop + 18, w = 34, dark = shade(c, -0.35);
      return svgPath(`M${cx - w},${y} L${cx - w - 4},${y - 30} L${cx - w / 2},${y - 14} L${cx},${y - 38} L${cx + w / 2},${y - 14} L${cx + w + 4},${y - 30} L${cx + w},${y} Z`, c, `stroke="${dark}" stroke-width="1" stroke-linejoin="round"`) +
        `<rect x="${cx - w - 1}" y="${y - 8}" width="${2 * w + 2}" height="10" rx="2" fill="${shade(c, -0.12)}"/>` +
        svgCircle(cx, y - 3, 4, "#C8323C") + svgCircle(cx - w + 8, y - 3, 3, "#3D5BA8") + svgCircle(cx + w - 8, y - 3, 3, "#3D5BA8") +
        svgCircle(cx, y - 38, 3.4, "#FFFFFF") + svgCircle(cx - w - 4, y - 30, 2.8, "#FFFFFF") + svgCircle(cx + w + 4, y - 30, 2.8, "#FFFFFF");
    },
  },
  beret: {
    crop: "33 3 194 93",
    draw: (b, [c, pin = "#C9A27A"]) => {
      const cx = b.cx, y = b.hairTop + 20;
      return `<ellipse cx="${cx + 10}" cy="${y}" rx="${b.hrx + 22}" ry="27" fill="${c}" transform="rotate(-8 ${cx + 10} ${y})"/>` +
        svgLine(`M${cx - b.hrx - 4},${y + 18} Q${cx},${y + 28} ${cx + b.hrx + 10},${y + 8}`, shade(c, -0.18), 3.5) +
        svgLine(`M${cx + 8},${y - 26} l2 -8`, shade(c, -0.15), 3) + bow(cx + b.hrx - 4, y + 10, 9, pin) +
        svgLine(`M${cx - 36},${y - 8} Q${cx},${y - 22} ${cx + 44},${y - 16}`, shade(c, 0.3), 2.4, `opacity=".6"`);
    },
  },
  bucket: {
    crop: "20 17 200 77",
    draw: (b, [c, c2], x) => {
      const fill = makePattern(x, "plaid", c, c2, shade(c, -0.35)), cx = b.cx, y = b.hy - 40;
      return svgPath(`M${cx - b.hrx - 28},${y + 12} Q${cx},${y - 8} ${cx + b.hrx + 28},${y + 12} Q${cx},${y + 30} ${cx - b.hrx - 28},${y + 12} Z`, fill) +
        svgPath(`M${cx - b.hrx - 4},${y + 4} C${cx - b.hrx},${10} ${cx + b.hrx},${10} ${cx + b.hrx + 4},${y + 4} Q${cx},${y + 14} ${cx - b.hrx - 4},${y + 4} Z`, fill) +
        svgLine(`M${cx - b.hrx - 2},${y + 2} Q${cx},${y + 12} ${cx + b.hrx + 2},${y + 2}`, shade(c, -0.3), 1.2);
    },
  },
  hairBows: {
    crop: "33 37 174 63",
    draw: (b, [c]) => bow(b.cx - b.hrx + 2, b.hy - 40, 14, c) + bow(b.cx + b.hrx - 2, b.hy - 40, 14, c),
  },
  pearlPins: {
    crop: "115 45 84 63",
    draw: (b, [c]) => [0, 1, 2].map((i) => {
      const x0 = b.cx + 26 + i * 11, y0 = b.hy - 34 + i * 6;
      return `<g transform="rotate(-30 ${x0} ${y0})"><rect x="${x0 - 12}" y="${y0 - 2}" width="24" height="4" rx="2" fill="${c}"/>${svgCircle(x0 - 5, y0, 3.6, "#FBF8F0", `stroke="#D9D0C0" stroke-width=".7"`)}${svgCircle(x0 + 4, y0, 3, "#FBF8F0", `stroke="#D9D0C0" stroke-width=".7"`)}</g>`;
    }).join(""),
  },
  headband: {
    crop: "44 32 152 63",
    draw: (b, [c]) => svgLine(`M${b.cx - b.hrx - 4},${b.hy - 20} C${b.cx - b.hrx - 2},${b.hairTop} ${b.cx + b.hrx + 2},${b.hairTop} ${b.cx + b.hrx + 4},${b.hy - 20}`, c, 11) +
      svgLine(`M${b.cx - b.hrx + 2},${b.hy - 26} C${b.cx - b.hrx + 4},${b.hairTop + 2} ${b.cx + b.hrx - 4},${b.hairTop + 2} ${b.cx + b.hrx - 2},${b.hy - 26}`, shade(c, 0.3), 2.2, `opacity=".55"`),
  },

  // ======== Kính ========
  roundGlasses: {
    crop: "49 102 142 63",
    draw: (b, [c]) => {
      const y = b.eyeY, cx = b.cx, ex = b.eyeX;
      return [-1, 1].map((s) => svgCircle(cx + s * ex, y, 18, "#FFFFFF", `fill-opacity=".18" stroke="${c}" stroke-width="2"`)).join("") +
        svgLine(`M${cx - 11},${y - 4} q11 -6 22 0 M${cx - ex - 18},${y - 2} L${cx - b.hrx + 1},${y - 6} M${cx + ex + 18},${y - 2} L${cx + b.hrx - 1},${y - 6}`, c, 1.8) +
        svgLine(`M${cx - ex - 9},${y - 9} l5 -4 M${cx + ex - 9},${y - 9} l5 -4`, "#FFFFFF", 2, `opacity=".8"`);
    },
  },
  starGlasses: {
    crop: "61 101 118 63",
    draw: (b, [c]) => {
      const y = b.eyeY, cx = b.cx;
      return [-1, 1].map((s) => motif("star", cx + s * b.eyeX, y + 2, 23, "#FFD3E6").replace("<polygon", `<polygon fill-opacity=".7" stroke-width="2.2"`).replace(/stroke="[^"]*"/, `stroke="${c}"`)).join("") +
        svgLine(`M${cx - 8},${y - 2} l16 0`, c, 2.2);
    },
  },

  // ======== Cổ ========
  neckBow: { crop: "78 163 84 63", draw: (b, [c]) => bow(b.cx, b.shY - 2, 13, c) },
  pearls: {
    crop: "78 164 84 63",
    draw: (b, [c]) => {
      let s = "";
      const cx = b.cx, y0 = b.shY - 6;
      for (let i = 0; i <= 14; i++) {
        const t = i / 14, x = (1 - t) * (1 - t) * (cx - 20) + 2 * (1 - t) * t * cx + t * t * (cx + 20);
        const y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * (b.shY + 32) + t * t * y0;
        s += svgCircle(x, y, 3, c, `stroke="#B9B2A3" stroke-width=".6"`);
      }
      return s;
    },
  },
  starNecklace: {
    crop: "78 178 84 72",
    draw: (b, [c]) => {
      const cx = b.cx, y0 = b.shY - 6, py = b.shY + 34;
      let star = "";
      for (let i = 0; i < 16; i++) {
        const r = i % 2 ? 2.4 : i % 4 ? 6 : 9.5, a = -Math.PI / 2 + (i * Math.PI) / 8;
        star += `${round1(cx + r * Math.cos(a))},${round1(py + 6 + r * Math.sin(a))} `;
      }
      return svgLine(`M${cx - b.nw - 5},${y0} Q${cx - 4},${py - 6} ${cx},${py - 3} Q${cx + 4},${py - 6} ${cx + b.nw + 5},${y0}`, c, 1.2) +
        `<polygon points="${star}" fill="${c}" stroke="${shade(c, -0.35)}" stroke-width=".7"/>` + svgCircle(cx, py + 6, 1.6, "#FFFFFF");
    },
  },
  chunkyScarf: {
    crop: "78 170 84 136",
    draw: (b, [c]) => {
      const cx = b.cx, y = b.shY - 8, dark = shade(c, -0.25);
      let fringe = "", knit = "";
      for (let i = 0; i < 6; i++) fringe += svgLine(`M${cx - 30 + i * 4},${b.hipY + 18} l${i % 2},12`, c, 2.4);
      for (let i = 0; i < 7; i++) knit += `M${cx - 30},${b.shY + 18 + i * 11} l20 0 `;
      return svgPath(`M${cx - 8},${y + 10} L${cx - 14},${y + 22} L${cx - 34},${b.hipY + 18} L${cx - 8},${b.hipY + 18} L${cx + 4},${y + 18} Z`, c) + fringe + seam(knit, c, 0.9, `opacity=".5"`) +
        svgPath(`M${cx - b.nw - 22},${y + 2} Q${cx},${y - 14} ${cx + b.nw + 22},${y + 2} L${cx + b.nw + 24},${y + 22} Q${cx},${y + 32} ${cx - b.nw - 24},${y + 22} Z`, c) +
        svgLine(`M${cx - b.nw - 18},${y + 10} Q${cx},${y + 2} ${cx + b.nw + 18},${y + 10}`, dark, 1, `opacity=".6"`);
    },
  },
  bandana: {
    crop: "82 167 84 63",
    draw: (b, [c], x) => {
      const fill = makePattern(x, "floral", c, "#FFFFFF", "#F2C14E"), cx = b.cx, top = b.shY - 8;
      return svgPath(`M${cx - b.nw - 12},${top} Q${cx},${top + 6} ${cx + b.nw + 12},${top} L${cx},${top + 34} Z`, fill) +
        svgPath(`M${cx + b.nw + 8},${top - 2} l10 -4 l-2 10 Z M${cx + b.nw + 8},${top - 2} l12 6 l-8 4 Z`, fill) + svgCircle(cx + b.nw + 8, top - 1, 3, c);
    },
  },
  tie: {
    crop: "78 174 84 98",
    draw: (b, [c]) => {
      const cx = b.cx, top = b.shY - 6;
      return shirtCollar(b, "#FFFFFF", -4) + svgPath(`M${cx - 5},${top + 4} L${cx + 5},${top + 4} L${cx + 3},${top + 12} L${cx - 3},${top + 12} Z`, shade(c, -0.1)) +
        svgPath(`M${cx - 3},${top + 12} L${cx + 3},${top + 12} L${cx + 7},${top + 70} L${cx},${top + 78} L${cx - 7},${top + 70} Z`, c) + motif("star", cx, top + 66, 3.6, "#FFFDF8");
    },
  },

  // ======== Túi ========
  moonBag: {
    crop: "112 178 84 106",
    draw: (b, [c]) => {
      const cx = b.cx, bx = cx + b.sh + 6, by = b.shY + 62;
      return svgLine(`M${cx + 15},${b.shY - 6} L${bx - 4},${by - 6}`, c, 3.6) + `<rect x="${cx + 21}" y="${b.shY + 12}" width="8" height="9" rx="1.5" fill="none" stroke="#C9CDD2" stroke-width="1.8" transform="rotate(-20 ${cx + 25} ${b.shY + 16})"/>` +
        svgPath(`M${bx - 18},${by - 6} Q${bx},${by - 12} ${bx + 18},${by - 6} Q${bx + 18},${by + 22} ${bx},${by + 22} Q${bx - 18},${by + 22} ${bx - 18},${by - 6} Z`, c) +
        svgLine(`M${bx - 16},${by + 2} Q${bx},${by + 6} ${bx + 16},${by + 2}`, shade(c, 0.25), 1) + svgCircle(bx, by + 4, 2, "#C9CDD2");
    },
  },
  bowBag: {
    crop: "114 178 84 106",
    draw: (b, [c]) => {
      const cx = b.cx, bx = cx + b.sh + 8, by = b.shY + 60;
      return svgLine(`M${cx + 15},${b.shY - 6} Q${bx + 6},${b.shY + 6} ${bx + 6},${by - 8}`, "#D9DDE3", 1.8, `stroke-dasharray="3 2"`) +
        svgPath(`M${bx - 20},${by - 4} Q${bx - 22},${by + 22} ${bx},${by + 24} Q${bx + 22},${by + 22} ${bx + 20},${by - 4} Q${bx},${by - 12} ${bx - 20},${by - 4} Z`, c) +
        svgLine(`M${bx - 18},${by + 2} Q${bx},${by - 4} ${bx + 18},${by + 2}`, shade(c, -0.15), 1) + bow(bx + 6, by - 8, 8, c);
    },
  },
  tote: {
    crop: "117 178 84 110",
    draw: (b, [c]) => {
      const cx = b.cx, bx = cx + b.side(b.hipY) + 12, by = b.hipY - 34;
      return svgLine(`M${bx - 10},${by} L${cx + 15},${b.shY - 6} M${bx + 8},${by} L${cx + 22},${b.shY - 4}`, shade(c, -0.12), 3) +
        svgPath(`M${bx - 18},${by} L${bx + 18},${by} L${bx + 21},${by + 46} L${bx - 21},${by + 46} Z`, c) +
        motif("daisy", bx - 8, by + 32, 5, "#F2C14E") + motif("daisy", bx + 2, by + 38, 4, "#F2C14E") + motif("daisy", bx + 9, by + 30, 3.4, "#F2C14E");
    },
  },
};


// ===== Tóc =====

// Mép tóc nhọn (mái, đuôi tóc): đi qua các điểm [x, y], mỗi đoạn hơi cong như một lọn tóc
function jag(points, bend = 0.22) {
  return points.slice(1).map(([x, y], i) => {
    const [px, py] = points[i];
    const dx = x - px, dy = y - py;
    return ` Q${round1((px + x) / 2 - dy * bend)},${round1((py + y) / 2 + dx * bend)} ${round1(x)},${round1(y)}`;
  }).join("");
}

// Dải tóc thuôn chạy theo các điểm (đường cong mềm): rộng w0 ở đầu, w1 ở cuối
function strandPath(points, w0, w1) {
  const pts = [];
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[Math.max(0, i - 1)], p1 = points[i], p2 = points[i + 1], p3 = points[Math.min(points.length - 1, i + 2)];
    for (let k = 0; k < 8; k++) {
      const t = k / 8, t2 = t * t, t3 = t2 * t;
      pts.push([0, 1].map((j) => 0.5 * (2 * p1[j] + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3)));
    }
  }
  pts.push(points[points.length - 1]);
  const left = [], right = [];
  pts.forEach((p, i) => {
    const a = pts[Math.max(0, i - 1)], c = pts[Math.min(pts.length - 1, i + 1)];
    const dx = c[0] - a[0], dy = c[1] - a[1], len = Math.hypot(dx, dy) || 1;
    const w = w0 + (w1 - w0) * (i / (pts.length - 1));
    left.push(`${round1(p[0] - (dy / len) * w)},${round1(p[1] + (dx / len) * w)}`);
    right.push(`${round1(p[0] + (dy / len) * w)},${round1(p[1] - (dx / len) * w)}`);
  });
  return `M${left.join(" L")} L${right.reverse().join(" L")} Z`;
}

const HAIR_RIBBON = "#F2A3B6";   // nơ buộc tóc

// Tóc: back = phần sau đầu (nằm sau người), front = vòm, mái, tóc mai, đuôi tóc
function hairSVG(b, style, color) {
  const cx = b.cx, y = b.hy, rx = b.hrx, dark = shade(color, -0.3), deep = shade(color, -0.14), light = shade(color, 0.4);
  const L = cx - rx - 8, R = cx + rx + 8;
  const cap = (side = 18, lift = 0) => `M${L},${y + side} C${cx - rx - 18},${-6 - lift} ${cx + rx + 18},${-6 - lift} ${R},${y + side}`;
  const fringe = (tips, side = 18) => jag([[R, y + side], ...tips.map(([dx, dy]) => [cx + dx, y + dy]), [L, y + side]]) + " Z";
  // vệt sáng răng cưa trên đỉnh tóc
  const shine = (dy = -40, w = 40) => {
    const zig = [];
    for (let i = 0; i <= 10; i++) zig.push([cx + w - (i * w) / 5, y + dy + 6 + (i % 2 ? 7 : 0) - Math.abs(5 - i) * 1.1]);
    return svgPath(`M${cx - w},${y + dy + 2} Q${cx},${y + dy - 14} ${cx + w},${y + dy + 2}` + zig.map(([px, py]) => ` L${round1(px)},${round1(py)}`).join("") + " Z", light, `opacity=".55"`);
  };
  const lines = (d) => svgLine(d, dark, 1.2, `opacity=".6"`);
  // sợi mái mảnh vắt qua đường ngôi
  const partWisps = lines(`M${cx + 1},${y - 34} Q${cx + 9},${y - 14} ${cx + 6},${y + 8} M${cx - 1},${y - 34} Q${cx - 9},${y - 14} ${cx - 6},${y + 8} M${cx + 4},${y - 50} Q${cx + 2},${y - 38} ${cx},${y - 30}`);
  // mái chia ngôi giữa của nữ (theo bản vẽ): nhiều sợi nhọn, hở trán hình chữ V ở giữa
  const girlBangs = fringe([[56, 6], [48, -8], [40, 8], [30, -10], [20, 7], [12, -8], [5, 10], [0, -28], [-5, 10], [-12, -8], [-20, 7], [-30, -10], [-40, 8], [-48, -8], [-56, 6]]);
  const crownLines = lines(`M${cx},${y - 58} Q${cx + 16},${y - 40} ${cx + 30},${y - 12} M${cx},${y - 58} Q${cx - 16},${y - 40} ${cx - 30},${y - 12} M${cx + 6},${y - 56} Q${cx + 34},${y - 44} ${cx + 50},${y - 10} M${cx - 6},${y - 56} Q${cx - 34},${y - 44} ${cx - 50},${y - 10}`);
  // tóc mai rủ hai bên má, dài tới y + len, đầu hơi hất ra ngoài (flick)
  const curtains = (len, out = 0, flick = 0) => [-1, 1].map((s) => svgPath(
    `M${cx + s * (rx + 7)},${y + 4} C${cx + s * (rx + 13 + out)},${y + len * 0.42} ${cx + s * (rx + 8 + out)},${y + len * 0.74} ${cx + s * (rx + flick)},${y + len}` +
    jag([[cx + s * (rx + flick), y + len], [cx + s * (rx - 6), y + len - 12], [cx + s * (rx - 9), y + len - 2], [cx + s * (rx - 14), y + len * 0.62]], 0.12) +
    ` C${cx + s * (rx - 14)},${y + len * 0.4} ${cx + s * (rx - 12)},${y + 22} ${cx + s * (rx - 10)},${y + 8} Z`, color) +
    lines(`M${cx + s * (rx + 4)},${y + 14} Q${cx + s * (rx + 8)},${y + len * 0.5} ${cx + s * (rx + 1)},${y + len - 8}`)).join("");
  const bowAt = (x0, y0, k = 11) => bow(x0, y0, k, HAIR_RIBBON);
  const backMass = (len, spread = 16) => svgPath(`M${cx - rx - 8},${y - 10} C${cx - rx - spread - 6},${y + len * 0.45} ${cx - rx - spread},${y + len * 0.8} ${cx - rx - 10},${y + len}` +
    jag([[cx - rx - 10, y + len], [cx - 40, y + len - 10], [cx - 26, y + len + 6], [cx - 8, y + len - 8], [cx + 8, y + len + 6], [cx + 26, y + len - 8], [cx + 40, y + len + 4], [cx + rx + 10, y + len]], 0.1) +
    ` C${cx + rx + spread},${y + len * 0.8} ${cx + rx + spread + 6},${y + len * 0.45} ${cx + rx + 8},${y - 10} Z`, deep);

  // mái bằng (bob, búi đôi): mép dưới gần như thẳng, chỉ hơi răng cưa
  const bluntBangs = (dy = 4) => fringe([[60, dy - 1], [52, dy + 3], [47, dy - 3], [38, dy + 3], [31, dy - 2], [22, dy + 4], [15, dy - 3], [6, dy + 3], [-1, dy - 3], [-10, dy + 4], [-17, dy - 2], [-26, dy + 3], [-33, dy - 3], [-42, dy + 3], [-49, dy - 2], [-60, dy - 1]]);
  const bangStrands = (dy = 4) => lines(`M${cx - 38},${y - 28} Q${cx - 40},${y - 10} ${cx - 36},${y + dy} M${cx - 13},${y - 36} Q${cx - 14},${y - 14} ${cx - 12},${y + dy} M${cx + 13},${y - 36} Q${cx + 14},${y - 14} ${cx + 12},${y + dy} M${cx + 38},${y - 28} Q${cx + 40},${y - 10} ${cx + 36},${y + dy}`);
  // khối tóc nhọn (dựng gai, undercut): các điểm [dx, dy] nối bằng đoạn hơi cong
  const spikes = (pts, bend = 0.06) => `M${cx + pts[0][0]},${y + pts[0][1]}` + jag(pts.map(([dx, dy]) => [cx + dx, y + dy]), bend) + " Z";

  const styles = {
    // ----- Nữ -----
    // 1. Bob mái bằng: tóc thẳng ngang cằm, mái bằng chạm mi mắt
    bob: {
      back: svgPath(`M${cx - rx - 8},${y - 10} C${cx - rx - 20},${y + 30} ${cx - rx - 18},${y + 60} ${cx - rx - 14},${y + 80} L${cx + rx + 14},${y + 80} C${cx + rx + 18},${y + 60} ${cx + rx + 20},${y + 30} ${cx + rx + 8},${y - 10} Z`, deep),
      front: [-1, 1].map((s) => svgPath(`M${cx + s * (rx + 8)},${y - 2} C${cx + s * (rx + 17)},${y + 24} ${cx + s * (rx + 17)},${y + 54} ${cx + s * (rx + 14)},${y + 80}` +
          ` L${cx + s * (rx - 1)},${y + 82} L${cx + s * (rx - 7)},${y + 76} C${cx + s * (rx - 10)},${y + 52} ${cx + s * (rx - 10)},${y + 26} ${cx + s * (rx - 7)},${y + 6} Z`, color) +
          lines(`M${cx + s * (rx + 5)},${y + 12} Q${cx + s * (rx + 10)},${y + 46} ${cx + s * (rx + 7)},${y + 76} M${cx + s * (rx - 2)},${y + 20} Q${cx + s * (rx + 1)},${y + 50} ${cx + s * (rx - 1)},${y + 76}`)).join("") +
        svgPath(cap() + bluntBangs(4), color) + bangStrands(4) + shine(-40, 44),
    },
    // 2. Dài xoăn sóng: lọn dài uốn sóng tới ngực, mái chia ngôi giữa
    wavy: {
      back: svgPath(`M${cx - rx - 8},${y - 10} C${cx - rx - 30},${y + 60} ${cx - rx - 32},${y + 130} ${cx - rx - 22},${y + 186}` +
        jag([[cx - rx - 22, y + 186], [cx - 50, y + 176], [cx - 30, y + 190], [cx, y + 178], [cx + 30, y + 190], [cx + 50, y + 176], [cx + rx + 22, y + 186]], 0.14) +
        ` C${cx + rx + 32},${y + 130} ${cx + rx + 30},${y + 60} ${cx + rx + 8},${y - 10} Z`, deep),
      front: [-1, 1].map((s) => svgPath(strandPath([[cx + s * (rx + 2), y - 8], [cx + s * (rx + 18), y + 40], [cx + s * (rx + 6), y + 86], [cx + s * (rx + 24), y + 130], [cx + s * (rx + 12), y + 172], [cx + s * (rx + 22), y + 192]], 17, 4), color) +
          svgPath(strandPath([[cx + s * (rx - 6), y + 8], [cx + s * (rx + 2), y + 50], [cx + s * (rx - 6), y + 94], [cx + s * (rx + 6), y + 132], [cx + s * (rx + 1), y + 158]], 9, 2), color) +
          svgLine(`M${cx + s * (rx + 10)},${y + 30} Q${cx + s * (rx + 16)},${y + 50} ${cx + s * (rx + 10)},${y + 74} M${cx + s * (rx + 18)},${y + 120} Q${cx + s * (rx + 22)},${y + 134} ${cx + s * (rx + 16)},${y + 152}`, light, 2.4, `opacity=".7" stroke-linecap="round"`)).join("") +
        svgPath(cap() + girlBangs, color) + crownLines + partWisps + shine(),
    },
    // 3. Đuôi ngựa cao buộc nơ, tóc mai rủ hai bên
    pony: {
      back: backMass(54, 14) +
        svgPath(strandPath([[cx + 30, y - 60], [cx + rx + 14, y - 74], [cx + rx + 38, y - 40], [cx + rx + 42, y + 20], [cx + rx + 32, y + 90], [cx + rx + 38, y + 142]], 19, 2), color) +
        svgLine(`M${cx + rx + 24},${y - 50} Q${cx + rx + 38},${y + 10} ${cx + rx + 28},${y + 80} M${cx + rx + 34},${y - 34} Q${cx + rx + 44},${y + 20} ${cx + rx + 36},${y + 100}`, dark, 1.2, `opacity=".55"`) +
        svgLine(`M${cx + rx + 30},${y - 30} Q${cx + rx + 36},${y} ${cx + rx + 34},${y + 30}`, light, 3, `opacity=".6" stroke-linecap="round"`),
      front: svgPath(cap() + girlBangs, color) + crownLines + partWisps + shine() + curtains(60, 0, 2) + bow(cx + rx - 12, y - 58, 12, "#4C7BD9"),
    },
    // 4. Búi đôi trên đỉnh, hai lọn thẳng dài hai bên
    buns: {
      back: backMass(60, 14),
      front: [-1, 1].map((s) => {
        const bx = cx + s * (rx - 4), by = y - 52;
        return svgCircle(bx, by, 24, color) +
          svgLine(`M${bx - s * 12},${by + 4} A13 13 0 1 ${s > 0 ? 1 : 0} ${bx + s * 2},${by - 12}`, dark, 1.3, `opacity=".6"`) +
          svgLine(`M${bx - s * 10},${by - 10} A14 14 0 0 ${s > 0 ? 1 : 0} ${bx + s * 6},${by - 16}`, light, 3, `opacity=".7" stroke-linecap="round"`) +
          svgPath(strandPath([[cx + s * (rx + 4), y], [cx + s * (rx + 12), y + 50], [cx + s * (rx + 10), y + 100], [cx + s * (rx + 8), y + 138]], 9, 2), color) +
          lines(`M${cx + s * (rx + 6)},${y + 20} Q${cx + s * (rx + 11)},${y + 60} ${cx + s * (rx + 9)},${y + 120}`);
      }).join("") +
        svgPath(cap() + fringe([[58, 2], [48, -6], [40, 8], [30, -8], [22, 6], [12, -8], [4, 8], [-4, -8], [-12, 6], [-22, -8], [-30, 8], [-40, -6], [-48, 6], [-58, 2]]), color) + crownLines + shine(),
    },

    // ----- Nam -----
    // 1. Undercut vuốt: hai bên cạo ngắn, phần đỉnh vuốt dựng nhọn
    undercut: {
      back: svgPath(`M${cx - rx - 6},${y - 6} C${cx - rx - 10},${y + 22} ${cx - rx - 6},${y + 36} ${cx - rx + 4},${y + 42} L${cx + rx - 4},${y + 42} C${cx + rx + 6},${y + 36} ${cx + rx + 10},${y + 22} ${cx + rx + 6},${y - 6} Z`, shade(color, 0.22)),
      // phần cạo ôm kín đầu, xuống tới mang tai; chỉ chừa trán dưới chân tóc
      front: svgPath(`M${cx - rx - 5},${y + 28} C${cx - rx - 9},${y - 40} ${cx - 40},${y - 76} ${cx},${y - 76} C${cx + 40},${y - 76} ${cx + rx + 9},${y - 40} ${cx + rx + 5},${y + 28}` +
          ` L${cx + rx - 5},${y + 26} C${cx + rx - 8},${y + 10} ${cx + rx - 10},${y - 2} ${cx + rx - 20},${y - 8} Q${cx + 24},${y - 18} ${cx},${y - 17} Q${cx - 24},${y - 18} ${cx - rx + 20},${y - 8}` +
          ` C${cx - rx + 10},${y - 2} ${cx - rx + 8},${y + 10} ${cx - rx + 5},${y + 26} Z`, shade(color, 0.22)) +
        lines(`M${cx - rx},${y + 2} l2 14 M${cx - rx + 6},${y - 4} l2 12 M${cx + rx},${y + 2} l-2 14 M${cx + rx - 6},${y - 4} l-2 12`) +
        // phần đỉnh vuốt dựng: chân tóc phủ ngang trán, hai bên vẫn lộ phần cạo
        svgPath(spikes([[-rx + 10, -8], [-rx - 4, -34], [-rx + 4, -42], [-rx - 2, -70], [-34, -64], [-28, -96], [-10, -74], [4, -104], [16, -76], [36, -98], [38, -68], [rx + 8, -80], [rx - 2, -48], [rx + 8, -36], [rx - 10, -8], [30, -14], [6, -11], [-20, -14]]), color) +
        lines(`M${cx - 22},${y - 22} Q${cx - 24},${y - 58} ${cx - 26},${y - 88} M${cx + 4},${y - 18} Q${cx + 4},${y - 62} ${cx + 4},${y - 96} M${cx + 30},${y - 22} Q${cx + 34},${y - 56} ${cx + 34},${y - 90}`) +
        svgPath(spikes([[-40, -50], [-30, -66], [-18, -54], [-4, -72], [8, -56], [24, -70], [34, -54], [20, -48], [0, -52]], 0.04), light, `opacity=".55"`),
    },
    // 2. Rẽ ngôi giữa: mái rèm dài tới mắt, tóc mai tới cằm, một lọn dựng trên đỉnh
    part: {
      back: svgPath(`M${cx - rx - 8},${y - 6} C${cx - rx - 14},${y + 26} ${cx - rx - 8},${y + 48} ${cx - rx + 4},${y + 56} L${cx + rx - 4},${y + 56} C${cx + rx + 8},${y + 48} ${cx + rx + 14},${y + 26} ${cx + rx + 8},${y - 6} Z`, deep),
      front: svgPath(`M${cx - 2},${y - 60} C${cx - 8},${y - 82} ${cx + 4},${y - 96} ${cx + 16},${y - 88} C${cx + 6},${y - 88} ${cx + 1},${y - 78} ${cx + 5},${y - 60} Z`, color) +
        svgPath(cap(26) + fringe([[62, 44], [55, 24], [50, 36], [42, 10], [35, 22], [25, -4], [17, 6], [7, -20], [0, -36], [-7, -20], [-17, 6], [-25, -4], [-35, 22], [-42, 10], [-50, 36], [-55, 24], [-62, 44]], 26), color) +
        [-1, 1].map((s) => svgPath(`M${cx + s * (rx + 8)},${y + 20} C${cx + s * (rx + 12)},${y + 38} ${cx + s * (rx + 10)},${y + 50} ${cx + s * (rx + 4)},${y + 58} L${cx + s * (rx - 4)},${y + 46} L${cx + s * (rx - 6)},${y + 22} Z`, color)).join("") +
        lines(`M${cx},${y - 56} Q${cx + 20},${y - 36} ${cx + 30},${y + 4} M${cx},${y - 56} Q${cx - 20},${y - 36} ${cx - 30},${y + 4} M${cx + 4},${y - 54} Q${cx + 36},${y - 40} ${cx + 48},${y + 14} M${cx - 4},${y - 54} Q${cx - 36},${y - 40} ${cx - 48},${y + 14}`) +
        shine(-44, 40),
    },
    // 3. Dựng gai: các mảng tóc nhọn chĩa ra mọi phía, mái nhọn rủ xuống trán
    spiky: {
      back: svgPath(`M${cx - rx - 8},${y - 6} C${cx - rx - 14},${y + 22} ${cx - rx - 8},${y + 40} ${cx - rx + 4},${y + 46} L${cx + rx - 4},${y + 46} C${cx + rx + 8},${y + 40} ${cx + rx + 14},${y + 22} ${cx + rx + 8},${y - 6} Z`, deep),
      front: svgPath(spikes([[-rx - 6, 12], [-rx - 40, -4], [-rx - 4, -14], [-rx - 32, -44], [-rx + 2, -40], [-rx - 12, -78], [-30, -62], [-26, -100], [-8, -72], [6, -106], [16, -74], [36, -98], [38, -64], [rx + 14, -80], [rx - 2, -42], [rx + 36, -46], [rx + 4, -16], [rx + 42, -4], [rx + 6, 12],
          [56, -4], [48, 24], [40, -6], [30, 22], [20, -10], [10, 24], [2, -12], [-8, 26], [-18, -10], [-28, 20], [-38, -6], [-48, 22], [-56, -4]]), color) +
        lines(`M${cx - 10},${y - 40} L${cx - 22},${y - 86} M${cx + 8},${y - 42} L${cx + 6},${y - 94} M${cx + 26},${y - 38} L${cx + 34},${y - 84} M${cx - 30},${y - 30} L${cx - rx - 6},${y - 62} M${cx + 40},${y - 26} L${cx + rx + 10},${y - 64}`) +
        [-1, 1].map((s) => svgPath(`M${cx + s * (rx + 2)},${y - 26} L${cx + s * (rx + 30)},${y - 42} L${cx + s * (rx + 8)},${y - 12} Z M${cx + s * (rx + 4)},${y - 2} L${cx + s * (rx + 34)},${y - 4} L${cx + s * (rx + 6)},${y + 8} Z`, shade(color, -0.2), `opacity=".5"`)).join("") +
        shine(-50, 32),
    },
    // 4. Xoăn ngắn: khối xoăn bồng trên đỉnh, lọn xoăn rủ trán và hai bên tai
    curly: {
      back: [[-1, 18], [-1, 42], [1, 18], [1, 42]].map(([s, dy]) => svgCircle(cx + s * (rx + 4), y + dy, 15, deep)).join(""),
      front: svgPath(cap(20, 4) + ` L${cx + rx - 4},${y - 4} L${cx - rx + 4},${y - 4} Z`, color) +
        Array.from({ length: 11 }, (_, i) => {
          const a = Math.PI * (1.02 + (i * 0.96) / 10), r = rx + 6;
          return svgCircle(cx + r * Math.cos(a), y - 4 + (b.hry + 10) * Math.sin(a), 17, color);
        }).join("") +
        [-44, -28, -12, 4, 20, 36].map((dx, i) => svgCircle(cx + dx + 4, y - 12 + (i % 2) * 4, 11, color)).join("") +
        svgLine(`M${cx - 52},${y - 52} a7 7 0 1 1 8 8 M${cx - 18},${y - 72} a7 7 0 1 1 8 8 M${cx + 20},${y - 70} a7 7 0 1 1 8 8 M${cx + 46},${y - 46} a7 7 0 1 1 8 8 M${cx - 30},${y - 34} a6 6 0 1 1 7 7 M${cx + 6},${y - 40} a6 6 0 1 1 7 7 M${cx + 34},${y - 22} a6 6 0 1 1 7 7`, light, 2.2, `opacity=".75" stroke-linecap="round"`) +
        svgLine(`M${cx - 30},${y - 16} q5 6 10 0 M${cx - 2},${y - 14} q5 6 10 0 M${cx + 26},${y - 16} q5 6 10 0`, dark, 1.3, `opacity=".6"`),
    },
  };
  return styles[style] || styles.bob;
}

// Màu mống mắt theo màu tóc
const IRIS_COLORS = ["#6A4C7E", "#8C5A3B", "#B07A3C", "#4E7DB0", "#C0607E", "#7A62B0", "#C0404E", "#B8702C"];

// Khuôn mặt chibi: mắt rất to, mi trên dày, 2 đốm sáng, lông mày ngắn trên cao, má hồng, miệng nhỏ
function faceSVG(b, model, skin, x) {
  const { cx, hy, eyeX, eyeY: ey, eyeRx: rx, eyeRy: ry } = b, f = b.sex === "nu";
  const iris = IRIS_COLORS[model.hairColor] || IRIS_COLORS[0];
  const grad = makeGradient(x, [[0, shade(iris, -0.35)], [0.5, iris], [1, mixColor(iris, "#FFFFFF", 0.55)]], 90);
  const brow = shade(HAIR_COLORS[model.hairColor] || HAIR_COLORS[0], -0.15);
  const eyeRy = f ? ry : ry - 1.5;
  return [-1, 1].map((s) => {
    const ex = cx + s * eyeX, inner = ex - s * (rx + 0.5), outer = ex + s * (rx + 2);
    return `<ellipse cx="${ex}" cy="${ey}" rx="${rx}" ry="${eyeRy}" fill="#FFFFFF"/>` +
      `<ellipse cx="${ex}" cy="${ey + 1.5}" rx="${round1(rx - 1.2)}" ry="${round1(eyeRy - 1.8)}" fill="${grad}"/>` +
      `<ellipse cx="${ex}" cy="${ey + 1}" rx="${round1(rx * 0.42)}" ry="${round1(eyeRy * 0.46)}" fill="${shade(iris, -0.55)}"/>` +
      svgCircle(ex - 4, ey - eyeRy * 0.34, 4.4, "#FFFFFF") + svgCircle(ex + 4.5, ey + eyeRy * 0.42, 2, "#FFFFFF", `opacity=".9"`) +
      svgCircle(ex - 6.5, ey + eyeRy * 0.2, 1, "#FFFFFF", `opacity=".8"`) +
      svgLine(`M${round1(inner)},${round1(ey - eyeRy * 0.3)} Q${round1(ex - s * 2)},${round1(ey - eyeRy - 5)} ${round1(outer)},${round1(ey - eyeRy * 0.5)}`, GAME_INK, f ? 4.2 : 3.4) +
      (f ? svgLine(`M${round1(outer)},${round1(ey - eyeRy * 0.5)} l${s * 5},-4 M${round1(outer - s * 1)},${round1(ey - eyeRy * 0.15)} l${s * 4.5},-1`, GAME_INK, 2.2) : "") +
      svgLine(`M${round1(ex + s * 2)},${round1(ey + eyeRy + 1.8)} q${s * 4},-0.6 ${s * 7},-3.6`, GAME_INK, 1.3, `opacity=".5"`) +
      svgLine(f ? `M${round1(ex - s * 7)},${round1(ey - eyeRy - 14)} Q${ex},${round1(ey - eyeRy - 18)} ${round1(ex + s * 8)},${round1(ey - eyeRy - 15)}`
        : `M${round1(ex - s * 9)},${round1(ey - eyeRy - 13)} L${round1(ex + s * 8)},${round1(ey - eyeRy - 16)}`, brow, f ? 2.2 : 3) +
      `<ellipse cx="${cx + s * 44}" cy="${ey + 20}" rx="10" ry="5.5" fill="#F7A1B5" opacity=".42"/>`;
  }).join("") +
    svgCircle(cx, ey + 19, 1.1, shade(skin, -0.3)) +
    svgLine(f ? `M${cx - 3.5},${hy + 54} Q${cx},${hy + 57.5} ${cx + 3.5},${hy + 54}` : `M${cx - 4},${hy + 55} Q${cx},${hy + 57} ${cx + 4},${hy + 55}`, GAME_INK, 1.6);
}

// Vẽ model. wear: { ô: id món }; o.mannequin: ma-nơ-canh không mặt (ảnh nhỏ trong tủ đồ)
function dollSVG(model, wear, o = {}) {
  const sex = model.sex === "nam" ? "nam" : "nu";
  const b = figure(sex);
  const skin = o.mannequin ? MANNEQUIN : SKINS[model.skin] || SKINS[1];
  const x = { defs: [] };
  const ink = inkFilter(x, GAME_INK, 1.4), cloth = inkFilter(x, CLOTH_INK, 1.2);
  const layer = (svg, id = ink) => (svg ? `<g filter="url(#${id})">${svg}</g>` : "");
  const hairColor = HAIR_COLORS[model.hairColor] || HAIR_COLORS[0];
  const hairStyle = HAIR_ALIAS[model.hair] || model.hair;
  // ma-nơ-canh: vòm tóc xám trơn để mũ và kẹp tóc vẫn nằm đúng chỗ
  const hair = o.mannequin
    ? { back: "", front: svgPath(`M${b.cx - b.hrx - 8},${b.hy + 18} C${b.cx - b.hrx - 18},-6 ${b.cx + b.hrx + 18},-6 ${b.cx + b.hrx + 8},${b.hy + 18} Q${b.cx},${b.hy - 26} ${b.cx - b.hrx - 8},${b.hy + 18} Z`, shade(MANNEQUIN, -0.08)) }
    : hairSVG(b, HAIRS[sex].includes(hairStyle) ? hairStyle : HAIRS[sex][0], hairColor);
  const items = {};
  SLOTS.forEach((slot) => {
    const item = itemById(wear[slot]);
    if (item && item.slot === slot && fitsSex(item, sex)) items[slot] = item;
  });
  const style = (item) => STYLES[item.art[0]];
  const draw = (slot) => (items[slot] ? style(items[slot]).draw(b, items[slot].art.slice(1), x) : "");
  const full = items.top && style(items.top).full;
  const cx = b.cx;

  let back = "";
  ["outer", "top", "bag"].forEach((slot) => {
    if (items[slot] && style(items[slot]).back) back += style(items[slot]).back(b, items[slot].art.slice(1), x);
  });

  // cơ thể: chân chuyển dần sang tím hồng ở cổ chân
  const lilac = mixColor(skin, "#B9A0D6", 0.4);
  const legFill = o.mannequin ? skin : makeGradient(x, [[0, skin], [0.4, skin], [1, lilac]], 90);
  let body = svgPoly(b.leg(-1, 0, 1), legFill) + svgPoly(b.leg(1, 0, 1), legFill);
  if (!items.shoes) body += svgPath(footPath(b, -1, { toe: 11 }), o.mannequin ? skin : lilac) + svgPath(footPath(b, 1, { toe: 11 }), o.mannequin ? skin : lilac);
  body += svgPath(torsoPath(b, b.crotchY, { neck: "skin" }), skin);
  body += svgPoly(b.arm(-1), skin) + svgPoly(b.arm(1), skin);
  body += `<rect x="${cx - b.nw}" y="${b.neckTop}" width="${2 * b.nw}" height="${b.shY - b.neckTop}" fill="${skin}"/>`;
  if (!o.mannequin) body += svgPath(`M${cx - b.nw},${b.hy + 62} Q${cx},${b.hy + 74} ${cx + b.nw},${b.hy + 62} L${cx + b.nw},${b.neckTop} L${cx - b.nw},${b.neckTop} Z`, shade(skin, -0.12), `opacity=".6"`);

  // đồ lót khi ô đang trống (không vẽ trên ma-nơ-canh)
  let base = "";
  if (!o.mannequin) {
    if (!items.top) base += svgPath(bodyPath(b, b.shY + 8, b.hipY - 2, { e: 1, top: 4 }), BASE_TOP) +
      svgLine(`M${cx - 12},${b.shY + 9} L${cx - 13},${b.shY - 4} M${cx + 12},${b.shY + 9} L${cx + 13},${b.shY - 4}`, BASE_TOP, 2.4);
    if (!items.bottom && !full) base += trousers(b, BASE_BOTTOM, 0.12, 2);
  }

  // bàn tay tròn kiểu găng, có vạch ngón nhỏ
  const hands = [-1, 1].map((s) => {
    const [hx, hy2] = armAt(b, s, 1.1), angle = round1((Math.atan2(b.W(s)[1] - b.S(s)[1], b.W(s)[0] - b.S(s)[0]) * 180) / Math.PI - 90);
    return `<ellipse cx="${round1(hx)}" cy="${round1(hy2)}" rx="${b.hand}" ry="${round1(b.hand * 1.15)}" transform="rotate(${angle} ${round1(hx)} ${round1(hy2)})" fill="${skin}"/>` +
      (o.mannequin ? "" : svgLine(`M${round1(hx - 3)},${round1(hy2 + 5)} l-0.6,3.4 M${round1(hx + 1)},${round1(hy2 + 6)} l0,3.4 M${round1(hx + 4.5)},${round1(hy2 + 4.5)} l0.6,3.2`, shade(skin, -0.3), 1, `opacity=".7"`));
  }).join("");

  // đầu: vòm tròn to, má phúng phính, cằm nhỏ; tai tròn hồng
  const { hy, hrx, hry } = b, top = round1(hy - hry * 1.34);
  let head = [-1, 1].map((s) => `<ellipse cx="${cx + s * (hrx - 2)}" cy="${hy + 30}" rx="9" ry="11" fill="${skin}"/>` +
    (o.mannequin ? "" : `<ellipse cx="${cx + s * (hrx + 1)}" cy="${hy + 30}" rx="3.5" ry="6" fill="#F2A7B5" opacity=".55"/>`)).join("") +
    svgPath(`M${cx - hrx},${hy} C${cx - hrx},${top} ${cx + hrx},${top} ${cx + hrx},${hy} C${cx + hrx},${hy + 38} ${cx + 34},${hy + 66} ${cx},${hy + 68} C${cx - 34},${hy + 66} ${cx - hrx},${hy + 38} ${cx - hrx},${hy} Z`, skin);
  if (!o.mannequin) head += faceSVG(b, model, skin, x);

  const art = [
    `<ellipse cx="${cx}" cy="${b.soleY + 4}" rx="46" ry="6" fill="#000" opacity=".1"/>`,
    layer(back, cloth),
    layer(hair.back),
    layer(body),
    layer(base, cloth),
    layer(full ? "" : draw("bottom"), cloth),
    layer(draw("shoes"), cloth),
    layer(draw("top"), cloth),
    layer(draw("outer"), cloth),
    layer(draw("neck"), cloth),
    layer(draw("bag"), cloth),
    layer(hands),
    layer(head),
    layer(draw("glasses"), cloth),
    layer(hair.front),
    layer(draw("hat"), cloth),
  ].join("");
  const view = o.crop || "0 -12 240 482";
  const label = o.label ? `role="img" aria-label="${escapeHTML(o.label)}"` : `aria-hidden="true"`;
  return `<svg class="${o.className || "doll"}" viewBox="${view}" ${label}><defs>${x.defs.join("")}</defs>${art}</svg>`;
}

// Ảnh nhỏ của 1 món: ma-nơ-canh mặc riêng món đó, cắt khung quanh món
function itemThumb(item, sex) {
  return dollSVG({ sex: item.sex || sex }, { [item.slot]: item.id }, { mannequin: true, crop: STYLES[item.art[0]].crop, className: "game-thumb" });
}


// ===== Trang trò chơi =====

const DEFAULT_MODEL = { sex: "nu", skin: 1, hair: "bob", hairColor: 1 };
let gameTab = "all";
let trying = {};           // món đang mặc thử (chưa lưu): { ô: id }; "" = cởi tạm (thử quần khi đang mặc váy liền)
let confirming = null;     // nút đang chờ bấm lần 2: { key, timer }
let guestModel = null;     // khách chưa đăng nhập chọn model: chỉ giữ tới khi tải lại trang
let lastPlayer;            // đổi tài khoản thì bỏ các món đang thử

// Món đang mặc thật + món đang thử
let guestBare = false;   // khách chưa đăng nhập đã bấm "Cởi đồ"
function wearNow(player) {
  return { ...(player ? player.wearing : guestBare ? {} : Object.fromEntries(ITEMS.filter((i) => i.starter).map((i) => [i.slot, i.id]))), ...trying };
}

function modelOf(player) {
  const m = (player ? player.model : guestModel) || DEFAULT_MODEL;
  return HAIR_ALIAS[m.hair] ? { ...m, hair: HAIR_ALIAS[m.hair] } : m;
}

function pointsHTML(player) {
  return `<span class="game-points-label">${t("game.pointsLabel")}</span>
    <strong id="game-points-value">${gameNum(player ? player.points : 0)}</strong>`;
}

function stageHTML(player) {
  const model = modelOf(player);
  const wear = wearNow(player);
  const names = SLOTS.map((slot) => itemById(wear[slot])).filter((i) => i && fitsSex(i, model.sex)).map(itemName);
  const { rank, next } = rankOf(player);
  const sex = model.sex;
  const triedCount = Object.values(trying).filter(Boolean).length;
  const earned = player ? player.earned : 0;
  const progress = next ? Math.round(((earned - rank.at) / (next.at - rank.at)) * 100) : 100;
  const undressButton = `<button type="button" class="btn-secondary game-undress-button" data-game="undress" ${SLOTS.some((slot) => wear[slot]) ? "" : "disabled"}>${t("game.undress")}</button>`;
  return `
    <div class="game-stage">${dollSVG(model, wear, { label: t("game.modelAlt", { list: names.join(", ") || t("game.nothing") }) })}</div>
    <div class="game-rank">
      <p><span>${t("game.rank")}</span> <strong>${escapeHTML(rankName(rank, sex))}</strong></p>
      <div class="game-rank-bar" aria-hidden="true"><span style="width:${progress}%"></span></div>
      <p class="game-rank-next">${next ? t("game.nextRank", { n: gameNum(next.at - earned), r: escapeHTML(rankName(next, sex)) }) : t("game.topRank")}</p>
    </div>
    ${triedCount ? `<p class="game-trying"><span>${t("game.trying", { n: triedCount })}</span>
      <button type="button" class="btn-secondary" data-game="untry-all">${t("game.stopTrying")}</button></p>` : ""}
    ${player
      ? `<button type="button" class="${player.model ? "btn-secondary" : "btn-primary"} game-model-button" data-game="model">${t(player.model ? "game.editModel" : "game.makeModel")}</button>` + undressButton
      : `<p class="game-guest">${t("game.guest")}</p>
        <div class="game-guest-actions">
          <a class="btn-primary" href="#tai-khoan">${t("game.signIn")}</a>
          <button type="button" class="btn-secondary game-model-button" data-game="model">${t("game.pickModel")}</button>
        </div>${undressButton}`}`;
}

function claimButton(key, points, done, claimed, player) {
  if (!player) return `<span class="task-state">+${points}</span>`;
  if (claimed) return `<span class="task-state is-done">✓ ${t("task.claimed")}</span>`;
  return `<button type="button" class="btn-primary task-claim" data-game="claim" data-id="${key}" ${done ? "" : "disabled"}>${t("task.claim", { n: points })}</button>`;
}

function tasksHTML(player) {
  const day = player ? dayOf(player) : { login: false, browse: 0, invite: false, claimed: [], chain: false };
  const rows = [
    { key: "login", label: t("task.login") },
    { key: "browse", label: t("task.browse", { s: BROWSE_GOAL }), note: day.browse < BROWSE_GOAL && player ? t("task.browseNow", { n: day.browse, s: BROWSE_GOAL }) : "", go: player && day.browse < BROWSE_GOAL },
    { key: "invite", label: t("task.invite") },
  ];
  const streak = player ? streakNow(player) : 0;
  const allClaimed = Object.keys(TASK_POINTS).every((task) => day.claimed.includes(task));
  const willReach = streak + (day.chain ? 0 : 1) === STREAK_DAYS && !day.chain && player && player.streak.last !== todayKey();
  const chainPoints = CHAIN_BONUS + (willReach ? STREAK_BONUS : 0);
  return `
    <h2 class="shop-title">${t("task.title")}</h2>
    <ol class="task-list">
      ${rows.map((row) => {
        const done = taskDone(day, row.key);
        return `<li class="task${done ? " is-done" : ""}">
          <span class="task-check" aria-hidden="true">${done ? "✓" : ""}</span>
          <span class="task-text">${row.label}${row.note ? `<small>${row.note}</small>` : ""}</span>
          ${row.key === "invite" && player && !day.invite ? `<button type="button" class="btn-secondary task-go" data-game="invite">${t("invite.send")}</button>` : ""}
          ${row.go ? `<a class="btn-secondary task-go" href="#san-pham" data-browse-go>${t("task.browseGo")}</a>` : ""}
          ${claimButton(row.key, TASK_POINTS[row.key], done, day.claimed.includes(row.key), player)}
        </li>`;
      }).join("")}
      <li class="task task-chain${allClaimed ? " is-done" : ""}">
        <span class="task-check" aria-hidden="true">${allClaimed ? "✓" : "★"}</span>
        <span class="task-text">${t("task.chain")}${willReach && allClaimed ? `<small>${t("task.streakBonus", { d: STREAK_DAYS, b: STREAK_BONUS })}</small>` : ""}</span>
        ${player
          ? day.chain
            ? `<span class="task-state is-done">✓ ${t("task.claimed")}</span>`
            : `<button type="button" class="btn-primary task-claim" data-game="chain" ${allClaimed ? "" : "disabled"}>${t("task.claim", { n: chainPoints })}</button>`
          : `<span class="task-state">+${CHAIN_BONUS}</span>`}
      </li>
    </ol>
    <div class="streak" aria-label="${escapeHTML(t("task.streak", { n: streak, d: STREAK_DAYS, b: STREAK_BONUS }))}">
      <ol class="streak-days" aria-hidden="true">${Array.from({ length: STREAK_DAYS }, (_, i) => `<li class="${i < streak ? "is-on" : ""}">${i + 1}</li>`).join("")}</ol>
      <p>${t("task.streak", { n: streak, d: STREAK_DAYS, b: STREAK_BONUS })}</p>
    </div>
    ${player ? `<div class="invite-row">
      <span>${t("invite.code")}</span>
      ${copyButton(player.code, "invite-code")}
    </div>` : `<a class="btn-primary task-sign-in" href="#tai-khoan">${t("task.signIn")}</a>`}`;
}

function ordersHTML(player) {
  const list = player ? player.orders.filter((o) => Date.now() - o.at < 90 * DAY_MS).slice(-6).reverse() : [];
  const rows = list.map((o) => {
    const status = orderStatus(o);
    const left = Math.max(1, Math.ceil((o.received + RETURN_DAYS * DAY_MS - Date.now()) / DAY_MS));
    const unlocks = (o.unlocks || []).map((id) => itemById(id)).filter(Boolean).map(itemName);
    const label = {
      shipping: t("order.shipping"),
      window: t("order.window", { n: left }),
      ready: t("order.ready"),
      credited: t("order.credited", { n: gameNum(o.points) }),
      returned: t("order.returned"),
    }[status];
    const key = "return:" + o.code;
    let actions = "";
    if (status === "shipping") actions = `<button type="button" class="btn-secondary" data-game="received" data-id="${o.code}">${t("order.received")}</button>`;
    if (status === "window") actions = `<button type="button" class="btn-secondary" data-game="return" data-id="${o.code}">${confirming?.key === key ? t("order.returnSure") : t("order.return")}</button>`;
    if (status === "ready") actions = `<button type="button" class="btn-primary" data-game="claim-order" data-id="${o.code}">${t("order.claim", { n: gameNum(o.points) })}</button>`;
    return `<li class="order order-${status}">
      <div class="order-main">
        <strong>${t("order.line", { code: escapeHTML(o.code), total: formatPrice(o.total) })}</strong>
        <span class="order-status">${label}</span>
        ${unlocks.length && status !== "returned" ? `<small>${t("order.unlocks", { list: unlocks.map(escapeHTML).join(", ") })}</small>` : ""}
      </div>
      <span class="order-worth">${t("order.worth", { n: gameNum(o.points) })}</span>
      ${actions ? `<div class="order-actions">${actions}</div>` : ""}
    </li>`;
  }).join("");
  return `
    <h2 class="shop-title">${t("order.title")}</h2>
    <p class="game-note">${t("order.desc", { d: RETURN_DAYS })}</p>
    ${rows ? `<ul class="order-list">${rows}</ul><p class="game-note game-demo">${t("order.demo")}</p>` : `<p class="game-empty">${t("order.none")}</p>`}`;
}

function itemCard(item, player, sex) {
  const owned = player ? player.owned.includes(item.id) : Boolean(item.starter);
  const wearing = player && player.wearing[item.slot] === item.id;
  const tried = trying[item.slot] === item.id;
  const product = item.product ? findProduct(item.product) : null;
  const name = escapeHTML(itemName(item));
  const buyKey = "buy:" + item.id;
  let main;
  if (owned) {
    main = wearing
      ? `<button type="button" class="btn-secondary" data-game="take-off" data-id="${item.id}">${t("item.takeOff")}</button>`
      : `<button type="button" class="btn-primary" data-game="wear" data-id="${item.id}">${t("item.wear")}</button>`;
  } else if (!player) {
    main = `<a class="btn-secondary" href="#tai-khoan">${t("item.signIn")}</a>`;
  } else if (player.points < item.price) {
    main = `<button type="button" class="btn-primary" disabled>${t("item.short", { n: gameNum(item.price - player.points) })}</button>`;
  } else {
    main = `<button type="button" class="btn-primary${confirming?.key === buyKey ? " is-confirming" : ""}" data-game="buy" data-id="${item.id}">${confirming?.key === buyKey ? t("item.confirm") : t("item.buy", { n: gameNum(item.price) })}</button>`;
  }
  return `<li class="item-card tier-${item.tier}${wearing ? " is-wearing" : ""}${tried ? " is-trying" : ""}">
    <div class="item-thumb">${itemThumb(item, sex)}</div>
    <div class="item-info">
      <p class="item-tags"><span class="item-tier">${t("tier." + item.tier)}</span>${wearing ? `<span class="item-flag">${t("item.wearing")}</span>` : owned ? `<span class="item-flag">${t("item.owned")}</span>` : ""}</p>
      <h3 class="item-name">${name}</h3>
      ${owned ? "" : `<p class="item-price">${t("item.price", { n: gameNum(item.price) })}</p>`}
      ${product && !owned ? `<a class="item-real" href="#san-pham/${product.id}">${t("item.real")}</a>` : ""}
    </div>
    <div class="item-actions">
      ${owned && wearing ? "" : `<button type="button" class="btn-secondary" data-game="try" data-id="${item.id}" aria-pressed="${tried}">${tried ? t("item.untry") : t("item.try")}</button>`}
      ${main}
    </div>
  </li>`;
}

function wardrobeHTML(player) {
  const sex = modelOf(player).sex;
  const slots = TABS[gameTab] || TABS.all;
  const list = ITEMS.filter((i) => slots.includes(i.slot) && fitsSex(i, sex))
    .sort((a, b) => TIER_ORDER[a.tier] - TIER_ORDER[b.tier] || a.price - b.price);
  return `
    <div class="wardrobe-head">
      <h2 class="shop-title">${t("wardrobe.title")}</h2>
      <p class="game-note">${t("wardrobe.desc")}</p>
    </div>
    <div class="wardrobe-tabs" role="group" aria-label="${escapeHTML(t("wardrobe.title"))}">
      ${Object.keys(TABS).map((tab) => `<button type="button" class="wardrobe-tab" data-game="tab" data-id="${tab}" aria-pressed="${tab === gameTab}">${t("tab." + tab)}</button>`).join("")}
    </div>
    <ul class="item-grid">${list.map((item) => itemCard(item, player, sex)).join("")}</ul>`;
}

function renderGamePage() {
  const player = readPlayer();
  // nhớ nút đang được chọn bằng bàn phím để chọn lại sau khi vẽ lại
  const active = document.activeElement?.closest?.("[data-game]");
  const focusKey = active && viewGame.contains(active) ? `${active.dataset.game}|${active.dataset.id || ""}` : null;

  viewGame.innerHTML = `
    <section class="panel game-head">
      <div>
        <h1 class="shop-title game-title">${t("game.title")}</h1>
        <p class="game-intro">${t("game.intro")}</p>
      </div>
      <p class="game-points" id="game-points">${pointsHTML(player)}</p>
    </section>
    <div class="game-layout">
      <section class="panel game-model-panel" aria-label="${escapeHTML(t("model.title"))}">${stageHTML(player)}</section>
      <div class="game-side">
        <section class="panel game-tasks">${tasksHTML(player)}</section>
        <section class="panel game-orders">${ordersHTML(player)}</section>
      </div>
    </div>
    <section class="panel game-wardrobe">${wardrobeHTML(player)}</section>`;

  if (focusKey) {
    const [action, id] = focusKey.split("|");
    const again = [...viewGame.querySelectorAll(`[data-game="${action}"]`)].find((el) => (el.dataset.id || "") === id);
    (again && !again.disabled ? again : viewGame.querySelector(".game-title"))?.focus({ preventScroll: true });
  }
}

// Điểm vừa cộng: số "+20" bay lên cạnh ô điểm
function showGain(points) {
  const box = document.getElementById("game-points");
  if (!box || !points) return;
  const gain = document.createElement("span");
  gain.className = "game-gain";
  gain.textContent = "+" + gameNum(points);
  gain.setAttribute("aria-hidden", "true");
  box.append(gain);
  gain.addEventListener("animationend", () => gain.remove());
}

// Thông báo nhỏ ở cuối màn hình (nhiệm vụ xong, đã chép link mời...)
let gameToastTimer = null;
function gameToast(message, link = null) {
  let toast = document.getElementById("game-toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "game-toast";
    toast.className = "game-toast";
    toast.setAttribute("role", "status");
    document.body.append(toast);
  }
  toast.innerHTML = `<span>${escapeHTML(message)}</span>${link ? `<a href="${link.href}">${escapeHTML(link.label)}</a>` : ""}`;
  toast.classList.add("is-shown");
  clearTimeout(gameToastTimer);
  gameToastTimer = setTimeout(() => toast.classList.remove("is-shown"), 6000);
}

// Vẽ lại sau khi đổi dữ liệu
function refreshGame() {
  renderBadge();
  if (!viewGame.hidden) renderGamePage();
}

function claimTask(task) {
  let gained = 0;
  updatePlayer((player) => {
    const day = dayOf(player);
    if (!taskDone(day, task) || day.claimed.includes(task)) return;
    day.claimed.push(task);
    gained = TASK_POINTS[task];
    player.points += gained;
    player.earned += gained;
  });
  refreshGame();
  showGain(gained);
}

function claimChain() {
  let gained = 0;
  updatePlayer((player) => {
    const day = dayOf(player);
    if (!chainReady(day)) return;
    day.chain = true;
    const count = (player.streak.last === yesterdayKey() && player.streak.count < STREAK_DAYS ? player.streak.count : 0) + 1;
    player.streak = { count, last: todayKey() };
    gained = CHAIN_BONUS + (count === STREAK_DAYS ? STREAK_BONUS : 0);
    player.points += gained;
    player.earned += gained;
  });
  refreshGame();
  showGain(gained);
}

async function sendInvite() {
  const player = readPlayer();
  if (!player) return;
  const url = `${location.origin}${location.pathname}?moi=${player.code}#tai-khoan`;
  const text = t("invite.text", { code: player.code });
  let sent = false;
  if (navigator.share && matchMedia("(pointer: coarse)").matches) {
    try {
      await navigator.share({ title: t("game.title"), text, url });
      sent = true;
    } catch (error) {
      if (error.name === "AbortError") return; // khách tự huỷ
    }
  }
  if (!sent) {
    // chép không được (trình duyệt chặn) thì nhắc khách tự gửi mã: vẫn tính là đã mời
    const copied = await copyText(`${text}\n${url}`);
    gameToast(copied ? t("invite.copied") : t("invite.failed", { code: player.code }));
  }
  updatePlayer((p) => (dayOf(p).invite = true));
  refreshGame();
}

// Nút cần bấm 2 lần (đổi đồ bằng điểm, đổi trả): lần 1 đổi chữ, 4 giây không bấm thì thôi
function askTwice(key) {
  if (confirming?.key === key) {
    clearTimeout(confirming.timer);
    confirming = null;
    return true;
  }
  if (confirming) clearTimeout(confirming.timer);
  confirming = {
    key,
    timer: setTimeout(() => {
      confirming = null;
      refreshGame();
    }, 4000),
  };
  refreshGame();
  return false;
}

function buyItem(id) {
  const item = itemById(id);
  if (!item || !askTwice("buy:" + id)) return;
  let ok = false;
  updatePlayer((player) => {
    if (player.owned.includes(id) || player.points < item.price) return;
    player.points -= item.price;
    player.owned.push(id);
    wearItem(player, item);
    ok = true;
  });
  if (ok) {
    delete trying[item.slot];
    gameToast(t("item.got", { name: itemName(item) }));
  }
  refreshGame();
}

// Mặc 1 món: váy liền thì cởi quần; mặc quần khi đang mặc váy liền thì cởi váy
function wearItem(player, item) {
  player.wearing[item.slot] = item.id;
  const top = itemById(player.wearing.top);
  if (item.slot === "bottom" && top && STYLES[top.art[0]].full) delete player.wearing.top;
}

// Cởi hết đồ đang mặc và đồ đang mặc thử
function undressAll() {
  if (playerKey()) updatePlayer((player) => { player.wearing = {}; });
  else guestBare = true;
  trying = {};
  refreshGame();
}

function setWear(id, on) {
  const item = itemById(id);
  if (!item) return;
  updatePlayer((player) => {
    if (!player.owned.includes(id)) return;
    if (on) wearItem(player, item);
    else if (player.wearing[item.slot] === id) delete player.wearing[item.slot];
  });
  delete trying[item.slot];
  refreshGame();
}

function toggleTry(id) {
  const item = itemById(id);
  if (!item) return;
  if (trying[item.slot] === id) delete trying[item.slot];
  else {
    trying[item.slot] = id;
    if (item.slot === "bottom") {
      const top = itemById(trying.top || readPlayer()?.wearing.top);
      if (top && STYLES[top.art[0]].full) trying.top = "";
    }
  }
  refreshGame();
}

function orderAction(action, code) {
  if (action === "return" && !askTwice("return:" + code)) return;
  let gained = 0;
  updatePlayer((player) => {
    const order = player.orders.find((o) => o.code === code);
    if (!order) return;
    const status = orderStatus(order);
    if (action === "received" && status === "shipping") order.received = Date.now();
    if (action === "return" && status === "window") order.returned = true;
    if (action === "claim-order" && status === "ready") {
      order.credited = true;
      gained = order.points;
      player.points += gained;
      player.earned += gained;
      (order.unlocks || []).forEach((id) => !player.owned.includes(id) && player.owned.push(id));
    }
  });
  refreshGame();
  showGain(gained);
}

viewGame.addEventListener("click", (event) => {
  const button = event.target.closest("[data-game]");
  if (!button || button.disabled) return;
  const { game: action, id } = button.dataset;
  if (action === "model") openModelDialog();
  else if (action === "undress") undressAll();
  else if (action === "claim") claimTask(id);
  else if (action === "chain") claimChain();
  else if (action === "invite") sendInvite();
  else if (action === "tab") {
    gameTab = id;
    refreshGame();
  } else if (action === "try") toggleTry(id);
  else if (action === "untry-all") {
    trying = {};
    refreshGame();
  } else if (action === "buy") buyItem(id);
  else if (action === "wear") setWear(id, true);
  else if (action === "take-off") setWear(id, false);
  else if (["received", "return", "claim-order"].includes(action)) orderAction(action, id);
});

// Nút sao chép mã mời dùng chung kiểu nút chép mã voucher (script.js)
viewGame.addEventListener("click", onVoucherCopy);


// ===== Cửa sổ "Model của bạn" =====

const modelDialog = document.createElement("dialog");
modelDialog.className = "dialog game-model-dialog";
modelDialog.setAttribute("aria-labelledby", "game-model-title");
document.body.append(modelDialog);
let draftModel = null;

function modelFormHTML() {
  const m = draftModel;
  const radio = (name, value, label, checked, swatch = "") => `
    <label class="chip"><input type="radio" name="${name}" value="${value}" ${checked ? "checked" : ""}>
      <span>${swatch ? `<i class="swatch" style="background:${swatch}"></i>` : ""}${label}</span></label>`;
  return `
    <div class="dialog-header">
      <h2 id="game-model-title">${t("model.title")}</h2>
      <button type="button" class="icon-button" data-close aria-label="${escapeHTML(t("model.close"))}">✕</button>
    </div>
    <form class="game-model-form">
      <div class="game-model-preview">${dollSVG(m, wearNow(readPlayer()))}</div>
      <div class="game-model-fields">
        <fieldset><legend>${t("model.sex")}</legend><div class="chips">
          ${["nu", "nam"].map((sex) => radio("sex", sex, t("model." + sex), m.sex === sex)).join("")}</div></fieldset>
        <fieldset><legend>${t("model.skin")}</legend><div class="chips">
          ${SKINS.map((c, i) => radio("skin", i, `<span class="visually-hidden">${t("model.skinN", { n: i + 1 })}</span>`, m.skin === i, c)).join("")}</div></fieldset>
        <fieldset><legend>${t("model.hair")}</legend><div class="chips">
          ${HAIRS[m.sex].map((h) => radio("hair", h, t("hair." + h), m.hair === h)).join("")}</div></fieldset>
        <fieldset><legend>${t("model.hairColor")}</legend><div class="chips">
          ${HAIR_COLORS.map((c, i) => radio("hairColor", i, `<span class="visually-hidden">${t("model.hairN", { n: i + 1 })}</span>`, m.hairColor === i, c)).join("")}</div></fieldset>
        <p class="profile-note">${t("model.note")}</p>
        <button type="submit" class="btn-primary">${t("model.save")}</button>
      </div>
    </form>`;
}

function openModelDialog() {
  draftModel = { ...modelOf(readPlayer()) };
  modelDialog.innerHTML = modelFormHTML();
  modelDialog.showModal();
}

modelDialog.addEventListener("change", (event) => {
  const { name, value } = event.target;
  if (!name) return;
  if (name === "sex") {
    draftModel.sex = value;
    if (!HAIRS[value].includes(draftModel.hair)) draftModel.hair = HAIRS[value][0];
  } else draftModel[name] = name === "hair" ? value : Number(value);
  const focus = name;
  modelDialog.innerHTML = modelFormHTML();
  modelDialog.querySelector(`input[name="${focus}"]:checked`)?.focus();
});

modelDialog.addEventListener("submit", (event) => {
  event.preventDefault();
  const model = { ...draftModel };
  if (!session) guestModel = model;
  updatePlayer((player) => {
    player.model = model;
    // cởi các món chỉ dành cho giới tính kia
    Object.entries(player.wearing).forEach(([slot, id]) => {
      const item = itemById(id);
      if (item && !fitsSex(item, model.sex)) delete player.wearing[slot];
    });
  });
  Object.entries(trying).forEach(([slot, id]) => {
    const item = itemById(id);
    if (item && !fitsSex(item, model.sex)) delete trying[slot];
  });
  modelDialog.close();
  refreshGame();
});

modelDialog.addEventListener("click", (event) => {
  if (event.target.closest("[data-close]")) {
    modelDialog.close();
    return;
  }
  if (event.target !== modelDialog) return;
  const box = modelDialog.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) modelDialog.close();
});


// ===== Theo dõi nhiệm vụ trên toàn website =====

const gameBadge = document.getElementById("game-badge");
function renderBadge() {
  const n = readyCount(readPlayer());
  gameBadge.hidden = n === 0;
  gameBadge.textContent = n;
  gameBadge.setAttribute("aria-label", n ? t("game.badge", { n }) : "");
}

// Đăng nhập trong ngày = xong nhiệm vụ "Đăng nhập"
function markLogin() {
  const player = readPlayer();
  if (!player || dayOf(player).login) return;
  updatePlayer((p) => (dayOf(p).login = true));
}

// Lướt sản phẩm: đếm giây khi đang mở trang danh sách / chi tiết / voucher, trang đang hiện
// và khách vừa thao tác (cuộn, chạm, rê chuột, gõ phím) trong 15 giây qua
let lastActive = 0;
let browseBuffer = 0;
let browseSaved = 0;   // số giây đã lưu hôm nay (đọc lại khi lưu)
let browseDay = "";
["scroll", "pointermove", "pointerdown", "keydown", "touchstart", "wheel"].forEach((type) =>
  addEventListener(type, () => (lastActive = Date.now()), { capture: true, passive: true })
);

function browsing() {
  return session && !document.hidden && Date.now() - lastActive < 15000 && (!viewShop.hidden || !viewDetail.hidden || !viewVoucher.hidden);
}

function flushBrowse() {
  if (!browseBuffer) return;
  const add = browseBuffer;
  browseBuffer = 0;
  let finished = false;
  updatePlayer((player) => {
    const day = dayOf(player);
    const before = day.browse;
    day.browse = Math.min(BROWSE_GOAL, day.browse + add);
    browseSaved = day.browse;
    finished = before < BROWSE_GOAL && day.browse >= BROWSE_GOAL;
  });
  if (finished) {
    renderBadge();
    sessionStorage.removeItem(TIMER_KEY);
    renderBrowseTimer();
    gameToast(t("task.done", { task: t("task.browse", { s: BROWSE_GOAL }), n: TASK_POINTS.browse }), { href: "#vuong-quoc", label: t("task.open") });
  }
  if (!viewGame.hidden) renderGamePage();
}

setInterval(() => {
  const today = todayKey();
  if (today !== browseDay) {
    // ngày mới (hoặc lần đầu): đọc lại số giây đã lướt, ghi nhận đăng nhập của ngày mới
    browseDay = today;
    const player = readPlayer();
    browseSaved = player ? dayOf(player).browse : 0;
    markLogin();
    renderBadge();
  }
  if (browseSaved + browseBuffer >= BROWSE_GOAL) return flushBrowse(); // đủ giờ: lưu phần còn chờ
  if (!browsing()) return;
  browseBuffer++;
  if (browseBuffer >= 5 || browseSaved + browseBuffer >= BROWSE_GOAL) flushBrowse();
}, 1000);
addEventListener("pagehide", flushBrowse);
document.addEventListener("visibilitychange", () => document.hidden && flushBrowse());

// Đồng hồ lướt ở đáy màn hình: hiện sau khi bấm "Đi lướt", trên trang danh sách / chi tiết / voucher,
// tới khi xong nhiệm vụ hôm nay hoặc khách tắt (nhớ trong phiên của tab này)
const TIMER_KEY = "veltra-browse-timer";
const browseTimer = document.createElement("div");
browseTimer.className = "browse-timer";
browseTimer.hidden = true;
browseTimer.innerHTML = `
  <svg class="browse-timer-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="13.5" r="7.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 13.5V9.5M10 2.5h4M18.5 6.5l1.5-1.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
  <div class="browse-timer-body">
    <p class="browse-timer-head"><span class="browse-timer-label"></span><strong class="browse-timer-time" role="timer"></strong></p>
    <div class="browse-timer-bar" aria-hidden="true"><i></i></div>
    <p class="browse-timer-note"></p>
  </div>
  <button type="button" class="browse-timer-close">✕</button>`;
document.body.append(browseTimer);
const clock = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

function renderBrowseTimer() {
  const seconds = Math.min(BROWSE_GOAL, browseSaved + browseBuffer);
  const show = sessionStorage.getItem(TIMER_KEY) === "1" && !!session && seconds < BROWSE_GOAL &&
    (!viewShop.hidden || !viewDetail.hidden || !viewVoucher.hidden);
  browseTimer.hidden = !show;
  document.body.classList.toggle("has-browse-timer", show);
  if (!show) return;
  const running = browsing();
  browseTimer.classList.toggle("is-paused", !running);
  browseTimer.querySelector(".browse-timer-label").textContent = t("timer.label");
  browseTimer.querySelector(".browse-timer-time").textContent = `${clock(seconds)} / ${clock(BROWSE_GOAL)}`;
  browseTimer.querySelector(".browse-timer-bar i").style.width = `${(seconds / BROWSE_GOAL) * 100}%`;
  browseTimer.querySelector(".browse-timer-note").textContent = t(running ? "timer.running" : "timer.paused");
  const close = browseTimer.querySelector(".browse-timer-close");
  close.setAttribute("aria-label", t("timer.close"));
  close.title = t("timer.close");
}
setInterval(renderBrowseTimer, 500);
addEventListener("hashchange", () => setTimeout(renderBrowseTimer));

document.addEventListener("click", (event) => {
  if (event.target.closest("[data-browse-go]")) {
    sessionStorage.setItem(TIMER_KEY, "1");
    lastActive = Date.now(); // bấm nút là đã thao tác: bắt đầu đếm ngay
  } else if (event.target.closest(".browse-timer-close")) {
    sessionStorage.removeItem(TIMER_KEY);
    renderBrowseTimer();
  }
});
setInterval(renderBadge, 60 * 1000); // đơn hàng vừa qua hạn đổi trả

// 2 tab cùng mở: tab kia đổi điểm / đồ thì vẽ lại
addEventListener("storage", (event) => {
  if (event.key === GAME_KEY || event.key === null) refreshGame();
});


// ===== Link mời: ...?moi=MÃ#tai-khoan =====
// Nhớ mã trong phiên này (sessionStorage), xoá khỏi thanh địa chỉ, form đăng ký hiện lời chào.
// Bản thử chưa thưởng gì cho người mời: chưa có máy chủ để biết bạn bè đăng ký thật.
const INVITE_KEY = "veltra-invite";

function invitedCode() {
  try {
    return sessionStorage.getItem(INVITE_KEY);
  } catch {
    return null;
  }
}

function forgetInvite() {
  try {
    sessionStorage.removeItem(INVITE_KEY);
  } catch {}
  renderInviteNote();
}

const inviteNote = document.createElement("p");
inviteNote.className = "profile-note invite-note";
inviteNote.hidden = true;
registerForm.prepend(inviteNote);

function renderInviteNote() {
  const code = !session && invitedCode();
  inviteNote.hidden = !code;
  inviteNote.textContent = code ? t("invite.welcome", { code }) : "";
}

(() => {
  const code = new URLSearchParams(location.search).get("moi");
  if (code === null) return;
  history.replaceState(null, "", location.pathname + location.hash);
  if (!/^[A-Z2-9]{6}$/.test(code.toUpperCase())) return;
  try {
    sessionStorage.setItem(INVITE_KEY, code.toUpperCase());
  } catch {}
  if (!session && location.hash === "#tai-khoan") switchAuth("register");
})();


// ===== Nối với script.js =====

// Gọi khi: mở trang trò chơi, đổi ngôn ngữ, đăng nhập / đăng xuất
renderGame = () => {
  if (playerKey() !== lastPlayer) {
    lastPlayer = playerKey();
    trying = {};
  }
  markLogin();
  const player = readPlayer();
  browseSaved = player ? dayOf(player).browse : 0;
  browseDay = todayKey();
  renderInviteNote();
  refreshGame();
};

gameOrderPlaced = ({ code, total, lines }) => {
  if (!session) return `<p class="order-game">${t("order.placedGuest")}</p>`;
  const points = Math.floor(total / POINT_MONEY);
  const ids = [...new Set(lines.map((l) => l.id))];
  const unlocks = ITEMS.filter((item) => item.product && ids.includes(item.product)).map((item) => item.id);
  updatePlayer((player) => player.orders.push({ code, at: Date.now(), total, points, unlocks, received: null, returned: false, credited: false }));
  renderBadge();
  const names = unlocks.map((id) => escapeHTML(itemName(itemById(id))));
  return `<p class="order-game">${t("order.placed", { n: gameNum(points), d: RETURN_DAYS })}${names.length ? " " + t("order.placedUnlock", { list: names.join(", ") }) : ""}</p>`;
};

gameDetailNote = (p) => {
  const item = ITEMS.find((i) => i.product === p.id);
  if (!item) return "";
  return `<span class="detail-game-thumb">${itemThumb(item, modelOf(readPlayer()).sex)}</span>
    <span>${t("game.detailNote")} <a href="#vuong-quoc">${t("game.detailLink")}</a></span>`;
};

renderGame();
if (!viewDetail.hidden && buyProduct) renderDetailText(buyProduct);
