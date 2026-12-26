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

const SKINS = ["#F6D7C3", "#EDC09F", "#D49C74", "#AE7550", "#7A4E33"];
const HAIR_COLORS = ["#2A1D18", "#5B3A26", "#9A6A43", "#D9B26A"];
const HAIRS = { nu: ["long", "bob", "bun"], nam: ["short", "side", "curly"] };
const MANNEQUIN = "#DCE1E6"; // ma-nơ-canh trong ảnh nhỏ của từng món

// Các ô trên người model. Món "full" (váy liền) ở ô top thì che luôn ô bottom.
const SLOTS = ["top", "bottom", "outer", "shoes", "hat", "glasses", "neck", "bag"];
const TABS = { all: SLOTS, top: ["top"], bottom: ["bottom"], outer: ["outer"], shoes: ["shoes"], acc: ["hat", "glasses", "neck", "bag"] };
const TIER_ORDER = { thuong: 0, hiem: 1, xin: 2 };

// Trang phục. tier: thuong (100–400 điểm) | hiem (600–1.500) | xin (từ 5.000, hoặc mua món thật)
// sex: chỉ dành cho "nu" / "nam" (bỏ trống = cả hai). starter: có sẵn từ đầu.
const ITEMS = [
  { id: "tee-xam", slot: "top", tier: "thuong", price: 0, starter: true, art: ["tee", "#D5DBE1"], name: { vi: "Áo thun xám nhạt", en: "Light grey tee", zh: "浅灰色T恤" } },
  { id: "quan-xanh-than", slot: "bottom", tier: "thuong", price: 0, starter: true, art: ["pants", "#34425F"], name: { vi: "Quần dài xanh than", en: "Navy trousers", zh: "藏青色长裤" } },
  { id: "giay-vai-trang", slot: "shoes", tier: "thuong", price: 0, starter: true, art: ["sneaker", "#F4F4F2", "#DADAD6"], name: { vi: "Giày vải trắng", en: "White canvas shoes", zh: "白色帆布鞋" } },

  { id: "ba-lo-den", slot: "top", tier: "thuong", price: 100, art: ["tank", "#2B2B2E"], name: { vi: "Áo ba lỗ đen", en: "Black tank top", zh: "黑色背心" } },
  { id: "tee-hong", slot: "top", tier: "thuong", price: 120, art: ["tee", "#F2B8C6"], name: { vi: "Áo thun hồng phấn", en: "Pastel pink tee", zh: "粉色T恤" } },
  { id: "short-be", slot: "bottom", tier: "thuong", price: 150, art: ["shorts", "#D8C3A0"], name: { vi: "Quần short be", en: "Beige shorts", zh: "米色短裤" } },
  { id: "mu-len", slot: "hat", tier: "thuong", price: 150, art: ["beanie", "#D4A23A"], name: { vi: "Mũ len vàng mù tạt", en: "Mustard beanie", zh: "芥末黄毛线帽" } },
  { id: "no-co", slot: "neck", tier: "thuong", price: 180, art: ["bowtie", "#B3202E"], name: { vi: "Nơ cổ đỏ", en: "Red bow tie", zh: "红色领结" } },
  { id: "kaki", slot: "bottom", tier: "thuong", price: 200, art: ["pants", "#B79F74"], name: { vi: "Quần kaki", en: "Khaki chinos", zh: "卡其裤" } },
  { id: "so-mi-soc", slot: "top", tier: "thuong", price: 250, art: ["shirt", "#EEF3FA", "stripe", "#86A8D6"], name: { vi: "Sơ mi kẻ sọc", en: "Striped shirt", zh: "条纹衬衫" } },
  { id: "vay-xep-ly", slot: "bottom", sex: "nu", tier: "thuong", price: 280, art: ["skirtPleat", "#9E2B32", "#1F2A44"], name: { vi: "Chân váy xếp ly kẻ ô", en: "Plaid pleated skirt", zh: "格纹百褶裙" } },
  { id: "len-bac-ha", slot: "top", tier: "thuong", price: 300, art: ["sweater", "#A8D5C2"], name: { vi: "Áo len xanh bạc hà", en: "Mint sweater", zh: "薄荷绿毛衣" } },
  { id: "giay-do", slot: "shoes", tier: "thuong", price: 300, art: ["sneaker", "#C8323C", "#F4F4F2"], name: { vi: "Giày thể thao đỏ", en: "Red sneakers", zh: "红色运动鞋" } },

  { id: "ngoc-trai", slot: "neck", tier: "hiem", price: 600, art: ["pearls", "#F7F3EA"], name: { vi: "Vòng ngọc trai", en: "Pearl necklace", zh: "珍珠项链" } },
  { id: "kinh-sao", slot: "glasses", tier: "hiem", price: 650, art: ["starGlasses", "#E85A9B"], name: { vi: "Kính ngôi sao", en: "Star glasses", zh: "星星眼镜" } },
  { id: "hoodie-tim", slot: "top", tier: "hiem", price: 700, art: ["hoodie", "#B9A6DA"], name: { vi: "Áo hoodie tím oải hương", en: "Lavender hoodie", zh: "薰衣草紫连帽衫" } },
  { id: "bot-den", slot: "shoes", tier: "hiem", price: 800, art: ["boots", "#25221F"], name: { vi: "Bốt cổ cao đen", en: "Black tall boots", zh: "黑色高筒靴" } },
  { id: "khoac-jean", slot: "outer", tier: "hiem", price: 900, art: ["denim", "#5B7FA6"], name: { vi: "Áo khoác jean", en: "Denim jacket", zh: "牛仔夹克" } },
  { id: "vay-lua", slot: "bottom", sex: "nu", tier: "hiem", price: 1000, art: ["skirtLong", "#7A5AA6"], name: { vi: "Chân váy lụa dài", en: "Long satin skirt", zh: "缎面长裙" } },
  { id: "vay-hoa", slot: "top", sex: "nu", tier: "hiem", price: 1200, art: ["dress", "#F6E7C8", "#E07A7A", "#F2C14E"], name: { vi: "Váy hoa nhí", en: "Ditsy floral dress", zh: "碎花连衣裙" } },
  { id: "mang-to", slot: "outer", tier: "hiem", price: 1500, art: ["trench", "#C8AE84"], name: { vi: "Áo măng tô be", en: "Beige trench coat", zh: "米色风衣" } },

  { id: "vuong-mien", slot: "hat", tier: "xin", price: 6000, art: ["crown", "#E2B33C"], name: { vi: "Vương miện vàng", en: "Golden crown", zh: "金色王冠" } },
  { id: "choang-hoang-gia", slot: "outer", tier: "xin", price: 8000, art: ["cape", "#9E1B32"], name: { vi: "Áo choàng hoàng gia", en: "Royal cape", zh: "皇家斗篷" } },
  { id: "vay-da-hoi", slot: "top", sex: "nu", tier: "xin", price: 9000, art: ["gown", "#3D5BA8", "#E2B33C"], name: { vi: "Váy dạ hội hoàng gia", en: "Royal ball gown", zh: "皇家舞会礼服" } },
  { id: "duoi-tom", slot: "outer", sex: "nam", tier: "xin", price: 9000, art: ["tailcoat", "#1C1C22"], name: { vi: "Áo đuôi tôm", en: "Tailcoat", zh: "燕尾服" } },

  // Lấy cảm hứng từ hàng đang bán: mua món thật (đã nhận hàng, qua hạn đổi trả) là có
  { id: "g-ao-len-moc", product: "ao-len-moc", slot: "outer", tier: "xin", price: 5000, art: ["poncho", "#EFE6D2"] },
  { id: "g-so-mi-denim", product: "so-mi-denim", slot: "top", tier: "xin", price: 5000, art: ["shirt", "#5E7FA3", "dots", "#E8EEF5"] },
  { id: "g-quan-jogger", product: "quan-jogger", slot: "bottom", tier: "xin", price: 5000, art: ["jogger", "#E8B4A6"] },
  { id: "g-quan-jean", product: "quan-jean-dung", slot: "bottom", tier: "xin", price: 5000, art: ["jeans", "#4A6E8F"] },
  { id: "g-kinh-ram", product: "kinh-ram-tron", slot: "glasses", tier: "xin", price: 5000, art: ["roundGlasses", "#C9A23F"] },
  { id: "g-kinh-meo", product: "kinh-mat-meo", slot: "glasses", tier: "xin", price: 5000, art: ["catGlasses", "#1F1F1F"] },
  { id: "g-mu-luoi-trai", product: "mu-luoi-trai", slot: "hat", tier: "xin", price: 5000, art: ["cap", "#8A9099"] },
  { id: "g-beret", product: "mu-beret-do", slot: "hat", tier: "xin", price: 5000, art: ["beret", "#B3202E"] },
  { id: "g-khan-len", product: "khan-len-soc", slot: "neck", tier: "xin", price: 5000, art: ["scarf", "#B3202E", "#2F3E5C", "#EFE6D2"] },
  { id: "g-bomber", product: "ao-bomber", slot: "outer", tier: "xin", price: 5500, art: ["bomber", "#B8643F"] },
  { id: "g-kimono", product: "ao-kimono-hoa", slot: "outer", tier: "xin", price: 5500, art: ["kimono", "#B3202E"] },
  { id: "g-fedora", product: "mu-fedora", slot: "hat", tier: "xin", price: 5500, art: ["fedora", "#8B6B4A"] },
  { id: "g-cao-got", product: "cao-got-den", slot: "shoes", sex: "nu", tier: "xin", price: 5500, art: ["heels", "#1B1B1D"] },
  { id: "g-khoac-da", product: "ao-khoac-da", slot: "outer", tier: "xin", price: 6000, art: ["biker", "#1F1F1F"] },
  { id: "g-blazer", product: "blazer-den", slot: "outer", tier: "xin", price: 6000, art: ["blazer", "#1F1F1F"] },
  { id: "g-sneaker", product: "sneaker-chunky", slot: "shoes", tier: "xin", price: 6000, art: ["chunky", "#ECECEA"] },
  { id: "g-chelsea", product: "chelsea-da-lon", slot: "shoes", tier: "xin", price: 6000, art: ["chelsea", "#A86A3D"] },
  { id: "g-deo-cheo", product: "tui-deo-cheo-den", slot: "bag", tier: "xin", price: 6000, art: ["crossbody", "#1F1F1F"] },
  { id: "g-tui-do", product: "tui-xach-do", slot: "bag", tier: "xin", price: 6500, art: ["handbag", "#B3202E"] },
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
  "hair.long":       { vi: "Tóc dài", en: "Long", zh: "长发" },
  "hair.bob":        { vi: "Tóc bob", en: "Bob", zh: "波波头" },
  "hair.bun":        { vi: "Búi cao", en: "Top bun", zh: "丸子头" },
  "hair.short":      { vi: "Tóc ngắn", en: "Short", zh: "短发" },
  "hair.side":       { vi: "Rẽ ngôi", en: "Side part", zh: "侧分" },
  "hair.curly":      { vi: "Tóc xoăn", en: "Curly", zh: "卷发" },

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
// Mặt trước, đứng thẳng, hai tay buông. Mỗi kiểu trang phục là 1 hàm vẽ theo số đo của cơ thể.

const round1 = (n) => Math.round(n * 10) / 10;

// Đoạn tay / chân từ P0 tới P1, nửa bề rộng theo widths = [[t, w], ...]; lấy đoạn t0..t1, nới thêm e
function limb(P0, P1, widths, t0, t1, e = 0) {
  const dx = P1[0] - P0[0], dy = P1[1] - P0[1], len = Math.hypot(dx, dy);
  const nx = -dy / len, ny = dx / len;
  const width = (t) => {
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
    hy: 70, hrx: 26, hry: 30,               // đầu
    nw: f ? 7.5 : 9.5, neckTop: 92,          // cổ
    shY: 130, waY: 216, hipY: 256, crotchY: 292, ankleY: 430, soleY: 450,
    sh: f ? 39 : 46, wa: f ? 27 : 34, hp: f ? 40 : 38,
    legX: f ? 16.5 : 18, thigh: f ? 18.5 : 19, knee: f ? 11 : 12, ankle: f ? 7 : 8,
    armW: f ? 7.5 : 9, wristW: f ? 5 : 6, hand: f ? 7.5 : 8.5,
  };
  b.S = (s) => [b.cx + s * (b.sh - 7), b.shY + 8];       // khớp vai (s: -1 trái, 1 phải)
  b.W = (s) => [b.cx + s * (b.sh + 11), 288];            // cổ tay
  b.H = (s) => [b.cx + s * b.legX, b.hipY - 4];           // gốc chân
  b.A = (s) => [b.cx + s * (b.legX - 3), b.ankleY];       // mắt cá chân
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

const svgPath = (d, fill, more = "") => `<path d="${d}" fill="${fill}" ${more}/>`;
const svgLine = (d, color, width = 1.6, more = "") => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`;
// đa giác cùng màu viền: kín các khe hở nhỏ giữa các mảnh
const svgPoly = (points, fill) => `<polygon points="${points}" fill="${fill}" stroke="${fill}" stroke-width="1.5" stroke-linejoin="round"/>`;

// Thân áo (hoặc thân người) từ vai xuống tới y1.
// o.e: nới rộng; o.flare: loe thêm ở gấu; o.neck: "crew" | "v" | "scoop" | "skin"; o.depth: độ sâu cổ áo;
// o.inset: thu vai vào (áo ba lỗ)
function torsoPath(b, y1, o = {}) {
  const e = o.e || 0, cx = b.cx, top = b.shY - 6;
  const w = (y) => b.side(y) + e + (o.flare || 0) * Math.max(0, (y - b.waY) / Math.max(1, y1 - b.waY)) ** 1.3;
  const ys = [];
  for (let y = b.shY + 14; y < y1; y += 8) ys.push(y);
  ys.push(y1);
  const nw = b.nw + (o.neck === "skin" ? 0 : 5) + (o.wide || 0);
  const sh = b.sh + e - (o.inset || 0);
  const X = (s, dx) => round1(cx + s * dx);
  const neckDepth = o.depth ?? (o.neck === "v" ? 34 : o.neck === "scoop" ? 22 : 9);
  let d = `M${X(-1, nw)},${top} L${X(-1, sh - 10)},${top + 1} Q${X(-1, sh + 1)},${top + 3} ${X(-1, w(b.shY + 14))},${b.shY + 14}`;
  ys.forEach((y) => (d += ` L${X(-1, w(y))},${y}`));
  [...ys].reverse().forEach((y) => (d += ` L${X(1, w(y))},${y}`));
  d += ` Q${X(1, sh + 1)},${top + 3} ${X(1, sh - 10)},${top + 1} L${X(1, nw)},${top}`;
  if (o.neck === "skin") d += ` Q${cx},${top - 3} ${X(-1, nw)},${top} Z`;
  else if (o.neck === "v") d += ` L${cx},${top + neckDepth} Z`;
  else d += ` Q${cx},${top + neckDepth * 1.6} ${X(-1, nw)},${top} Z`;
  return d;
}

// Nửa thân áo khoác (s: -1 trái, 1 phải), chừa khe giữa gap, cổ áo sâu depth
function halfPath(b, s, y1, o = {}) {
  const e = o.e || 0, cx = b.cx, top = b.shY - 6, nw = b.nw + 5, gap = o.gap ?? 3;
  const w = (y) => b.side(y) + e + (o.flare || 0) * Math.max(0, (y - b.waY) / Math.max(1, y1 - b.waY));
  const X = (dx) => round1(cx + s * dx);
  let d = `M${X(nw)},${top} L${X(b.sh + e - 10)},${top + 1} Q${X(b.sh + e + 1)},${top + 3} ${X(w(b.shY + 14))},${b.shY + 14}`;
  for (let y = b.shY + 22; y < y1; y += 8) d += ` L${X(w(y))},${y}`;
  d += ` L${X(w(y1))},${y1} L${X(o.hemGap ?? gap)},${y1 + (o.hemDrop || 0)} L${X(gap)},${top + (o.depth ?? 40)} Z`;
  return d;
}

// Bàn chân (nhìn từ trước): từ mắt cá xuống đế
function footPath(b, s, o = {}) {
  const [ax] = b.A(s);
  const x = ax + s * 2, y0 = b.ankleY - (o.up || 3), w0 = b.ankle + 1 + (o.e || 0), w1 = (o.toe || 12) + (o.e || 0), y1 = b.soleY + (o.down || 0);
  return `M${round1(x - w0)},${y0} L${round1(x + w0)},${y0} Q${round1(x + w1)},${y0 + 4} ${round1(x + w1)},${y1 - 4} Q${round1(x + w1)},${y1} ${round1(x + w1 - 4)},${y1} L${round1(x - w1 + 4)},${y1} Q${round1(x - w1)},${y1} ${round1(x - w1)},${y1 - 4} Q${round1(x - w1)},${y0 + 4} ${round1(x - w0)},${y0} Z`;
}
const footX = (b, s) => b.A(s)[0] + s * 2;

// Hoạ tiết vải (mỗi lần vẽ có id riêng, vì nhiều hình SVG cùng nằm trên 1 trang)
let patternSeq = 0;
function makePattern(x, kind, ...colors) {
  const id = "gp" + ++patternSeq;
  const [bg, c1 = "#fff", c2 = "#000"] = colors;
  const body = {
    stripe: `<rect width="8" height="8" fill="${bg}"/><rect width="3" height="8" fill="${c1}"/>`,
    dots: `<rect width="9" height="9" fill="${bg}"/><circle cx="2.5" cy="2.5" r="1.1" fill="${c1}"/><circle cx="7" cy="7" r="1.1" fill="${c1}"/>`,
    floral: `<rect width="16" height="16" fill="${bg}"/><g fill="${c1}"><circle cx="4" cy="2.6" r="1.5"/><circle cx="2.4" cy="4.6" r="1.5"/><circle cx="5.6" cy="4.6" r="1.5"/><circle cx="12" cy="10.6" r="1.5"/><circle cx="10.4" cy="12.6" r="1.5"/><circle cx="13.6" cy="12.6" r="1.5"/></g><circle cx="4" cy="4" r="0.9" fill="${c2}"/><circle cx="12" cy="12" r="0.9" fill="${c2}"/>`,
    bigfloral: `<rect width="26" height="26" fill="${bg}"/><g fill="${c1}"><circle cx="7" cy="4" r="3"/><circle cx="3.4" cy="8.6" r="3"/><circle cx="10.6" cy="8.6" r="3"/><circle cx="20" cy="17" r="3"/><circle cx="16.4" cy="21.6" r="3"/><circle cx="23.6" cy="21.6" r="3"/></g><circle cx="7" cy="7" r="1.8" fill="${c2}"/><circle cx="20" cy="20" r="1.8" fill="${c2}"/>`,
    plaid: `<rect width="14" height="14" fill="${bg}"/><rect y="5" width="14" height="4" fill="${c1}" opacity=".55"/><rect x="5" width="4" height="14" fill="${c1}" opacity=".55"/><rect y="11" width="14" height="1" fill="${c2}" opacity=".5"/><rect x="11" width="1" height="14" fill="${c2}" opacity=".5"/>`,
    crochet: `<rect width="10" height="10" fill="${bg}"/><circle cx="5" cy="5" r="2.2" fill="${c1}"/><circle cx="0" cy="0" r="1.2" fill="${c1}"/><circle cx="10" cy="0" r="1.2" fill="${c1}"/><circle cx="0" cy="10" r="1.2" fill="${c1}"/><circle cx="10" cy="10" r="1.2" fill="${c1}"/>`,
    knit: `<rect width="12" height="18" fill="${bg}"/><rect y="6" width="12" height="6" fill="${c1}"/><rect y="12" width="12" height="6" fill="${c2}"/>`,
    ermine: `<rect width="14" height="14" fill="${bg}"/><path d="M4 3 l1.5 3 l-1.5 2 l-1.5 -2 Z M11 9 l1.5 3 l-1.5 2 l-1.5 -2 Z" fill="${c1}"/>`,
  }[kind];
  const size = { stripe: [8, 8], dots: [9, 9], floral: [16, 16], bigfloral: [26, 26], plaid: [14, 14], crochet: [10, 10], knit: [12, 18], ermine: [14, 14] }[kind];
  x.defs.push(`<pattern id="${id}" width="${size[0]}" height="${size[1]}" patternUnits="userSpaceOnUse">${body}</pattern>`);
  return `url(#${id})`;
}

function makeGradient(x, stops, angle = 0) {
  const id = "gg" + ++patternSeq;
  x.defs.push(`<linearGradient id="${id}" gradientTransform="rotate(${angle} .5 .5)">${stops.map(([at, c]) => `<stop offset="${at}" stop-color="${c}"/>`).join("")}</linearGradient>`);
  return `url(#${id})`;
}

// Tay áo 2 bên
const sleeves = (b, fill, t1, e) => svgPoly(b.arm(-1, 0, t1, e), fill) + svgPoly(b.arm(1, 0, t1, e), fill);
// Ống quần 2 bên + phần hông
function trousers(b, fill, t1, e, waistY = b.waY + 4) {
  const ys = [];
  for (let y = waistY; y <= b.hipY + 10; y += 8) ys.push(y);
  const left = ys.map((y) => `${round1(b.cx - b.side(y) - 1.5)},${y}`);
  const right = ys.slice().reverse().map((y) => `${round1(b.cx + b.side(y) + 1.5)},${y}`);
  const hips = `${left.join(" ")} ${b.cx},${b.crotchY + 2} ${right.join(" ")}`;
  return svgPoly(hips, fill) + svgPoly(b.leg(-1, 0, t1, e), fill) + svgPoly(b.leg(1, 0, t1, e), fill);
}
// Đường viền cổ áo tròn
const crewLine = (b, color, width = 2.4, e = 0) => svgLine(`M${b.cx - b.nw - 5 - e},${b.shY - 6} Q${b.cx},${b.shY + 8} ${b.cx + b.nw + 5 + e},${b.shY - 6}`, color, width);
// Cổ tay áo (đoạn cuối tay áo)
const cuffs = (b, fill, t0, t1, e) => svgPoly(b.arm(-1, t0, t1, e), fill) + svgPoly(b.arm(1, t0, t1, e), fill);

// Kiểu dáng trang phục: draw(b, colors, x) trả về SVG; back(...) = phần nằm sau người (đuôi áo, áo choàng).
// crop: khung cắt cho ảnh nhỏ trong tủ đồ (x y rộng cao); full: váy liền, che ô quần.
const STYLES = {
  // ----- Áo -----
  tee: {
    crop: "40 96 160 200",
    draw: (b, [c]) => sleeves(b, c, 0.3, 4) + svgPath(torsoPath(b, b.hipY + 10, { e: 2 }), c) + crewLine(b, shade(c, -0.18)) +
      cuffs(b, shade(c, -0.08), 0.26, 0.3, 4.2),
  },
  tank: {
    crop: "40 96 160 200",
    draw: (b, [c]) => svgPath(torsoPath(b, b.hipY + 8, { e: 1, neck: "scoop", depth: 26, inset: 13, wide: 3 }), c) +
      svgLine(`M${b.cx - b.sh + 16},${b.shY - 4} Q${b.cx - b.sh + 6},${b.shY + 24} ${b.cx - b.side(b.shY + 40) - 1},${b.shY + 40}`, shade(c, 0.25), 1.2) +
      svgLine(`M${b.cx + b.sh - 16},${b.shY - 4} Q${b.cx + b.sh - 6},${b.shY + 24} ${b.cx + b.side(b.shY + 40) + 1},${b.shY + 40}`, shade(c, 0.25), 1.2),
  },
  shirt: {
    crop: "40 96 160 210",
    draw: (b, [c, kind, c2], x) => {
      const fill = kind ? makePattern(x, kind, c, c2) : c;
      const dark = shade(c, -0.25), cx = b.cx, top = b.shY - 6;
      return sleeves(b, fill, 0.97, 3.5) + cuffs(b, kind ? c2 : shade(c, -0.08), 0.86, 0.97, 4) +
        svgPath(torsoPath(b, b.hipY + 14, { e: 2.5, neck: "v", depth: 16 }), fill) +
        svgLine(`M${cx},${top + 16} L${cx},${b.hipY + 13}`, dark, 1.2) +
        [0, 1, 2, 3, 4].map((i) => `<circle cx="${cx + 3}" cy="${top + 28 + i * 24}" r="1.6" fill="${dark}"/>`).join("") +
        svgPath(`M${cx - b.nw - 5},${top} L${cx - b.nw - 12},${top + 14} L${cx - 1},${top + 17} Z`, kind ? c2 : shade(c, 0.1), `stroke="${dark}" stroke-width=".8"`) +
        svgPath(`M${cx + b.nw + 5},${top} L${cx + b.nw + 12},${top + 14} L${cx + 1},${top + 17} Z`, kind ? c2 : shade(c, 0.1), `stroke="${dark}" stroke-width=".8"`);
    },
  },
  sweater: {
    crop: "40 96 160 210",
    draw: (b, [c]) => {
      const rib = shade(c, -0.12), ys = b.hipY + 12;
      return sleeves(b, c, 0.98, 5) + cuffs(b, rib, 0.86, 0.98, 4.4) +
        svgPath(torsoPath(b, ys, { e: 3.5 }), c) +
        `<rect x="${round1(b.cx - b.side(ys) - 3.5)}" y="${ys - 10}" width="${round1(2 * (b.side(ys) + 3.5))}" height="10" rx="3" fill="${rib}"/>` +
        crewLine(b, rib, 5) +
        svgLine(`M${b.cx - 12},${b.shY + 16} q4 12 0 24 q-4 12 0 24 q4 12 0 24 M${b.cx + 12},${b.shY + 16} q-4 12 0 24 q4 12 0 24 q-4 12 0 24`, rib, 1.6);
    },
  },
  hoodie: {
    crop: "30 70 180 240",
    draw: (b, [c]) => {
      const dark = shade(c, -0.16), ys = b.hipY + 14, cx = b.cx;
      // mũ áo nằm sau gáy, chữ V ở giữa để thấy cổ
      const hood = svgPath(`M${cx - b.nw - 20},${b.shY - 2} C${cx - b.nw - 24},${b.hy + 34} ${cx - 14},${b.hy + 30} ${cx},${b.shY - 12} C${cx + 14},${b.hy + 30} ${cx + b.nw + 24},${b.hy + 34} ${cx + b.nw + 20},${b.shY - 2} Z`, dark);
      return hood + sleeves(b, c, 0.98, 6) + cuffs(b, dark, 0.88, 0.98, 5) +
        svgPath(torsoPath(b, ys, { e: 5, wide: 4 }), c) +
        `<rect x="${round1(cx - b.side(ys) - 5)}" y="${ys - 9}" width="${round1(2 * (b.side(ys) + 5))}" height="9" rx="3" fill="${dark}"/>` +
        svgPath(`M${cx - 26},${b.waY + 6} L${cx + 26},${b.waY + 6} L${cx + 32},${ys - 12} L${cx - 32},${ys - 12} Z`, shade(c, -0.06), `stroke="${dark}" stroke-width="1"`) +
        svgLine(`M${cx - 7},${b.shY + 2} l-1 34 M${cx + 7},${b.shY + 2} l1 34`, "#F4F4F2", 1.8);
    },
  },
  dress: {
    full: true,
    crop: "20 96 200 300",
    draw: (b, [c, flower, center], x) => {
      const fill = makePattern(x, "floral", c, flower, center), cx = b.cx, y0 = b.waY + 2, hem = 372;
      const skirt = `M${round1(cx - b.side(y0) - 2)},${y0} C${round1(cx - b.side(y0) - 12)},${y0 + 60} ${cx - 62},${hem - 40} ${cx - 68},${hem} Q${cx},${hem + 14} ${cx + 68},${hem} C${cx + 62},${hem - 40} ${round1(cx + b.side(y0) + 12)},${y0 + 60} ${round1(cx + b.side(y0) + 2)},${y0} Z`;
      return svgPoly(b.arm(-1, 0, 0.2, 7), fill) + svgPoly(b.arm(1, 0, 0.2, 7), fill) +
        svgPath(torsoPath(b, y0 + 2, { e: 1.5, neck: "scoop", depth: 18, wide: 2 }), fill) + svgPath(skirt, fill) +
        `<rect x="${round1(cx - b.side(y0) - 2)}" y="${y0 - 4}" width="${round1(2 * (b.side(y0) + 2))}" height="7" rx="3" fill="${flower}"/>` +
        svgLine(`M${cx - b.nw - 7},${b.shY - 6} Q${cx},${b.shY + 30} ${cx + b.nw + 7},${b.shY - 6}`, shade(c, -0.2), 1.4);
    },
  },
  gown: {
    full: true,
    crop: "4 96 232 370",
    draw: (b, [c, gold], x) => {
      const cx = b.cx, y0 = b.shY + 14, wy = b.waY, hem = 456;
      const sheen = makeGradient(x, [[0, shade(c, -0.15)], [0.45, shade(c, 0.18)], [1, shade(c, -0.2)]]);
      const bodice = `M${round1(cx - b.side(y0) - 2)},${y0} Q${cx},${y0 + 10} ${round1(cx + b.side(y0) + 2)},${y0} L${round1(cx + b.side(wy) + 1)},${wy} L${round1(cx - b.side(wy) - 1)},${wy} Z`;
      const skirt = `M${round1(cx - b.side(wy) - 1)},${wy} C${cx - 70},${wy + 40} ${cx - 104},${hem - 70} ${cx - 106},${hem} Q${cx},${hem + 10} ${cx + 106},${hem} C${cx + 104},${hem - 70} ${cx + 70},${wy + 40} ${round1(cx + b.side(wy) + 1)},${wy} Z`;
      const ruffles = [0, 1].map((i) => svgLine(`M${cx - 104 + i * 6},${hem - 46 - i * 60} Q${cx - 52},${hem - 30 - i * 60} ${cx},${hem - 44 - i * 60} Q${cx + 52},${hem - 30 - i * 60} ${cx + 104 - i * 6},${hem - 46 - i * 60}`, gold, 2)).join("");
      const sparkles = [[-60, 380], [40, 330], [70, 410], [-20, 300], [-84, 430], [10, 420]].map(([dx, y]) => `<circle cx="${cx + dx}" cy="${y}" r="1.8" fill="#fff" opacity=".9"/>`).join("");
      return svgPoly(b.arm(-1, 0.1, 0.32, 7), shade(c, 0.12)) + svgPoly(b.arm(1, 0.1, 0.32, 7), shade(c, 0.12)) +
        svgPath(skirt, sheen) + svgPath(bodice, c) + ruffles + sparkles +
        svgLine(`M${round1(cx - b.side(y0) - 2)},${y0} Q${cx},${y0 + 10} ${round1(cx + b.side(y0) + 2)},${y0}`, gold, 2.4) +
        `<rect x="${round1(cx - b.side(wy) - 1)}" y="${wy - 3}" width="${round1(2 * (b.side(wy) + 1))}" height="6" rx="3" fill="${gold}"/>` +
        `<circle cx="${cx}" cy="${wy}" r="4.5" fill="${gold}" stroke="${shade(gold, -0.3)}"/>`;
    },
  },

  // ----- Áo khoác -----
  denim: {
    crop: "30 96 180 210",
    draw: (b, [c]) => {
      const dark = shade(c, -0.22), stitch = "#E0B35A", y1 = b.hipY + 6, cx = b.cx, top = b.shY - 6;
      let s = sleeves(b, c, 0.97, 5.5) + cuffs(b, dark, 0.88, 0.97, 5.8);
      [-1, 1].forEach((side) => {
        s += svgPath(halfPath(b, side, y1, { e: 4.5, gap: 3, depth: 44 }), c);
        s += svgPath(`M${cx + side * (b.nw + 5)},${top} L${cx + side * (b.nw + 22)},${top + 2} L${cx + side * 14},${top + 34} L${cx + side * 4},${top + 44} Z`, dark);
        s += `<rect x="${cx + side * 30 - 9}" y="${b.shY + 30}" width="18" height="16" rx="2" fill="none" stroke="${stitch}" stroke-width="1" stroke-dasharray="2 2"/>`;
        s += `<circle cx="${cx + side * 7}" cy="${b.shY + 64}" r="1.8" fill="${stitch}"/><circle cx="${cx + side * 7}" cy="${b.shY + 94}" r="1.8" fill="${stitch}"/>`;
      });
      return s + `<rect x="${round1(cx - b.side(y1) - 4.5)}" y="${y1 - 10}" width="${round1(2 * (b.side(y1) + 4.5))}" height="10" fill="${dark}"/>` +
        `<rect x="${cx - 3}" y="${y1 - 10}" width="6" height="10" fill="none"/>`;
    },
  },
  trench: {
    crop: "10 96 220 290",
    draw: (b, [c]) => {
      const dark = shade(c, -0.2), y1 = 368, cx = b.cx, top = b.shY - 6;
      let s = sleeves(b, c, 0.97, 6) + cuffs(b, dark, 0.84, 0.88, 6.2);
      [-1, 1].forEach((side) => {
        s += svgPath(halfPath(b, side, y1, { e: 5, gap: side < 0 ? -10 : 3, flare: 12, depth: 50 }), c);
        s += svgPath(`M${cx + side * (b.nw + 5)},${top} L${cx + side * (b.nw + 26)},${top + 4} L${cx + side * 18},${top + 40} L${cx + side * 4},${top + 50} Z`, shade(c, 0.08), `stroke="${dark}" stroke-width=".8"`);
      });
      s += svgLine(`M${cx + 3},${top + 50} L${cx + 3},${y1}`, dark, 1);
      [0, 1, 2].forEach((i) => (s += `<circle cx="${cx - 10}" cy="${b.shY + 50 + i * 26}" r="2.4" fill="${dark}"/><circle cx="${cx + 14}" cy="${b.shY + 50 + i * 26}" r="2.4" fill="${dark}"/>`));
      const wy = b.waY;
      return s + `<rect x="${round1(cx - b.side(wy) - 6)}" y="${wy - 5}" width="${round1(2 * (b.side(wy) + 6))}" height="10" rx="2" fill="${dark}"/>` +
        `<rect x="${cx - 7}" y="${wy - 7}" width="14" height="14" rx="2" fill="none" stroke="#3B2F22" stroke-width="2"/>`;
    },
  },
  cape: {
    crop: "0 90 240 370",
    back: (b, [c]) => svgPath(`M${b.cx - b.sh - 4},${b.shY - 2} C${b.cx - b.sh - 30},${b.shY + 80} ${b.cx - 90},${b.soleY - 60} ${b.cx - 96},${b.soleY - 2} Q${b.cx},${b.soleY + 8} ${b.cx + 96},${b.soleY - 2} C${b.cx + 90},${b.soleY - 60} ${b.cx + b.sh + 30},${b.shY + 80} ${b.cx + b.sh + 4},${b.shY - 2} Z`, shade(c, -0.18)),
    draw: (b, [c], x) => {
      const fur = makePattern(x, "ermine", "#FBFAF6", "#1E1E1E"), cx = b.cx, top = b.shY - 6;
      const capelet = `M${cx - b.nw - 4},${top - 2} C${cx - b.sh - 16},${top} ${cx - b.sh - 22},${b.shY + 30} ${cx - b.sh - 20},${b.shY + 48} Q${cx},${b.shY + 70} ${cx + b.sh + 20},${b.shY + 48} C${cx + b.sh + 22},${b.shY + 30} ${cx + b.sh + 16},${top} ${cx + b.nw + 4},${top - 2} Q${cx},${top + 8} ${cx - b.nw - 4},${top - 2} Z`;
      const sides = [-1, 1].map((s) => svgPath(`M${cx + s * (b.sh + 18)},${b.shY + 40} C${cx + s * (b.sh + 32)},${b.shY + 120} ${cx + s * 86},${b.soleY - 70} ${cx + s * 92},${b.soleY - 4} L${cx + s * (b.sh + 22)},${b.soleY - 4} C${cx + s * (b.sh + 20)},${b.shY + 150} ${cx + s * (b.sh + 14)},${b.shY + 90} ${cx + s * (b.sh + 6)},${b.shY + 50} Z`, c)).join("");
      return sides + svgPath(capelet, fur) + svgLine(capelet.replace(/ Q[^Z]*Z$/, ""), "#C9C2B2", 1) +
        `<circle cx="${cx}" cy="${top + 8}" r="5" fill="#E2B33C" stroke="#9C7A22"/>`;
    },
  },
  tailcoat: {
    crop: "20 96 200 300",
    back: (b, [c]) => [-1, 1].map((s) => svgPath(`M${b.cx + s * 4},${b.waY} L${b.cx + s * (b.side(b.waY) + 6)},${b.waY} L${b.cx + s * (b.hp + 14)},${b.kneeY || 372} L${b.cx + s * 10},${380} Z`, shade(c, -0.1))).join(""),
    draw: (b, [c]) => {
      const satin = shade(c, 0.22), cx = b.cx, top = b.shY - 6;
      let s = sleeves(b, c, 0.97, 4.5) + cuffs(b, "#F4F4F2", 0.95, 1, 3);
      [-1, 1].forEach((side) => {
        s += svgPath(halfPath(b, side, b.waY + 18, { e: 4, gap: 10, depth: 70, hemGap: 4, hemDrop: -4 }), c);
        s += svgPath(`M${cx + side * (b.nw + 5)},${top} L${cx + side * (b.nw + 20)},${top + 6} L${cx + side * 12},${top + 66} L${cx + side * 10},${top + 70} Z`, satin);
      });
      return s + `<circle cx="${cx - 12}" cy="${b.waY + 6}" r="2.2" fill="${satin}"/><circle cx="${cx + 12}" cy="${b.waY + 6}" r="2.2" fill="${satin}"/>`;
    },
  },
  poncho: {
    crop: "20 96 200 230",
    draw: (b, [c], x) => {
      const fill = makePattern(x, "crochet", c, shade(c, -0.18)), cx = b.cx, top = b.shY - 6, edge = b.sh + 34;
      const shape = `M${cx - b.nw - 6},${top} C${cx - b.sh},${top} ${cx - edge + 6},${b.shY + 60} ${cx - edge},${b.shY + 112} L${cx - edge + 16},${b.shY + 124} L${cx},${b.shY + 176} L${cx + edge - 16},${b.shY + 124} L${cx + edge},${b.shY + 112} C${cx + edge - 6},${b.shY + 60} ${cx + b.sh},${top} ${cx + b.nw + 6},${top} L${cx},${top + 26} Z`;
      let fringe = "";
      for (let i = 0; i <= 12; i++) {
        const t = i / 12;
        [-1, 1].forEach((s) => {
          const x0 = cx + s * (edge - 16) * (1 - t), y0 = b.shY + 124 + 52 * t;
          fringe += svgLine(`M${round1(x0)},${round1(y0)} l${round1(s * 2)},12`, shade(c, -0.1), 1.6);
        });
      }
      return fringe + svgPath(shape, fill) + svgLine(`M${cx - b.nw - 6},${top} L${cx},${top + 26} L${cx + b.nw + 6},${top}`, shade(c, -0.15), 2.4);
    },
  },
  biker: {
    crop: "30 96 180 200",
    draw: (b, [c]) => {
      const hi = shade(c, 0.28), silver = "#C9CDD2", y1 = b.hipY + 2, cx = b.cx, top = b.shY - 6;
      let s = sleeves(b, c, 0.97, 4.5) + svgPath(torsoPath(b, y1, { e: 4, neck: "v", depth: 30 }), c);
      s += svgPath(`M${cx - b.nw - 5},${top} L${cx - b.nw - 24},${top + 6} L${cx - 12},${top + 52} L${cx + 6},${top + 30} Z`, hi);
      s += svgPath(`M${cx + b.nw + 5},${top} L${cx + b.nw + 24},${top + 6} L${cx + 22},${top + 46} L${cx + 6},${top + 30} Z`, hi);
      s += svgLine(`M${cx + 14},${top + 40} L${cx + 6},${y1}`, silver, 1.8);
      s += [[-24, top + 8], [-14, top + 30], [24, top + 8], [20, top + 34]].map(([dx, y]) => `<circle cx="${cx + dx}" cy="${y}" r="1.6" fill="${silver}"/>`).join("");
      s += svgLine(`M${cx - 30},${b.shY + 70} l16 0 M${cx + 18},${b.shY + 64} l14 -4`, silver, 1.6);
      return s + `<rect x="${round1(cx - b.side(y1) - 4)}" y="${y1 - 9}" width="${round1(2 * (b.side(y1) + 4))}" height="9" fill="${shade(c, 0.1)}"/>` +
        `<rect x="${cx - 18}" y="${y1 - 11}" width="12" height="12" rx="1" fill="none" stroke="${silver}" stroke-width="1.8"/>`;
    },
  },
  bomber: {
    crop: "30 96 180 200",
    draw: (b, [c]) => {
      const rib = shade(c, -0.3), y1 = b.hipY + 4, cx = b.cx;
      return sleeves(b, c, 0.98, 7) + cuffs(b, rib, 0.88, 0.98, 5) +
        svgPath(torsoPath(b, y1, { e: 6, wide: 2 }), c) +
        `<rect x="${round1(cx - b.side(y1) - 5)}" y="${y1 - 11}" width="${round1(2 * (b.side(y1) + 5))}" height="11" rx="4" fill="${rib}"/>` +
        crewLine(b, rib, 6, 2) + svgLine(`M${cx},${b.shY + 2} L${cx},${y1 - 11}`, "#C9CDD2", 1.8) +
        svgLine(`M${cx - 30},${b.shY + 74} q8 4 16 0 M${cx + 14},${b.shY + 74} q8 4 16 0`, shade(c, -0.15), 1.6) +
        `<rect x="${round1(b.point(b.S(-1), b.W(-1), 0.25)[0] - 6)}" y="${round1(b.point(b.S(-1), b.W(-1), 0.25)[1] - 4)}" width="12" height="8" rx="1" fill="${shade(c, -0.12)}"/>`;
    },
  },
  blazer: {
    crop: "30 96 180 220",
    draw: (b, [c]) => {
      const dark = shade(c, 0.18), y1 = b.hipY + 22, cx = b.cx, top = b.shY - 6;
      let s = sleeves(b, c, 0.97, 4.5);
      [-1, 1].forEach((side) => {
        s += svgPath(halfPath(b, side, y1, { e: 4, gap: side < 0 ? -4 : 2, depth: 72 }), c);
        s += svgPath(`M${cx + side * (b.nw + 5)},${top} L${cx + side * (b.nw + 20)},${top + 4} L${cx + side * (b.nw + 16)},${top + 20} L${cx + side * (b.nw + 22)},${top + 26} L${cx + side * 4},${top + 72} Z`, dark);
        s += svgLine(`M${cx + side * 18},${b.hipY - 6} l${side * 20} 0`, dark, 2);
      });
      return s + `<circle cx="${cx}" cy="${top + 80}" r="2.6" fill="${dark}"/>` + svgLine(`M${cx + 26},${b.shY + 30} l12 0`, dark, 1.6);
    },
  },
  kimono: {
    crop: "10 96 220 250",
    draw: (b, [c], x) => {
      const fill = makePattern(x, "bigfloral", c, "#F2C9C0", "#F2C14E"), band = "#2A1A1A", y1 = 330, cx = b.cx, top = b.shY - 6;
      const bell = (s) => svgPoly(limb(b.S(s), b.W(s), [[0, b.armW + 6], [1, b.armW + 22]], 0, 0.78, 0), fill);
      let k = bell(-1) + bell(1);
      [-1, 1].forEach((side) => {
        k += svgPath(halfPath(b, side, y1, { e: 6, gap: 6, depth: 30, flare: 6 }), fill);
        k += svgLine(`M${cx + side * (b.nw + 5)},${top} L${cx + side * 7},${top + 30} L${cx + side * 7},${y1}`, band, 4);
      });
      return k;
    },
  },

  // ----- Quần, chân váy -----
  pants: {
    crop: "52 196 136 250",
    draw: (b, [c]) => {
      const dark = shade(c, -0.2);
      return trousers(b, c, 0.99, 3.5) + `<rect x="${round1(b.cx - b.side(b.waY + 4) - 2)}" y="${b.waY + 2}" width="${round1(2 * (b.side(b.waY + 4) + 2))}" height="8" rx="2" fill="${dark}"/>` +
        svgLine(`M${b.cx},${b.waY + 10} l0 26`, dark, 1.2) +
        [-1, 1].map((s) => svgLine(`M${round1(b.H(s)[0])},${b.hipY + 6} L${round1(b.A(s)[0])},${b.ankleY - 6}`, shade(c, -0.1), 1)).join("");
    },
  },
  jeans: {
    crop: "52 196 136 250",
    draw: (b, [c]) => {
      const stitch = "#E0B35A", cx = b.cx;
      return trousers(b, c, 0.99, 3.5) + `<rect x="${round1(cx - b.side(b.waY + 4) - 2)}" y="${b.waY + 2}" width="${round1(2 * (b.side(b.waY + 4) + 2))}" height="8" rx="2" fill="${shade(c, -0.12)}"/>` +
        svgLine(`M${cx - b.side(b.waY + 10) + 4},${b.waY + 12} q10 2 14 18 M${cx + b.side(b.waY + 10) - 4},${b.waY + 12} q-10 2 -14 18 M${cx},${b.waY + 10} l0 28`, stitch, 1, `stroke-dasharray="2 2"`) +
        [-1, 1].map((s) => svgLine(`M${round1(b.H(s)[0] + s * 14)},${b.hipY + 10} L${round1(b.A(s)[0] + s * 8)},${b.ankleY - 4}`, stitch, 0.9, `stroke-dasharray="2 2"`)).join("") +
        `<circle cx="${cx}" cy="${b.waY + 6}" r="2" fill="${stitch}"/>`;
    },
  },
  jogger: {
    crop: "52 196 136 250",
    draw: (b, [c]) => {
      const rib = shade(c, -0.16), cx = b.cx;
      return trousers(b, c, 0.93, 4.5) + svgPoly(b.leg(-1, 0.9, 0.99, 2), rib) + svgPoly(b.leg(1, 0.9, 0.99, 2), rib) +
        `<rect x="${round1(cx - b.side(b.waY + 4) - 2)}" y="${b.waY + 1}" width="${round1(2 * (b.side(b.waY + 4) + 2))}" height="10" rx="3" fill="${rib}"/>` +
        svgLine(`M${cx - 3},${b.waY + 8} l-3 16 M${cx + 3},${b.waY + 8} l3 16`, "#F4F4F2", 1.6);
    },
  },
  shorts: {
    crop: "52 196 136 140",
    draw: (b, [c]) => trousers(b, c, 0.34, 5) + `<rect x="${round1(b.cx - b.side(b.waY + 4) - 2)}" y="${b.waY + 2}" width="${round1(2 * (b.side(b.waY + 4) + 2))}" height="8" rx="2" fill="${shade(c, -0.18)}"/>` +
      svgLine(`M${b.cx},${b.waY + 10} l0 22`, shade(c, -0.2), 1.2),
  },
  skirtPleat: {
    crop: "40 196 160 150",
    draw: (b, [c, c2], x) => {
      const fill = makePattern(x, "plaid", c, c2, "#F2E6C9"), cx = b.cx, y0 = b.waY + 3, hem = 326, wt = b.side(y0) + 1.5;
      let s = svgPath(`M${round1(cx - wt)},${y0} L${cx - 60},${hem} L${cx + 60},${hem} L${round1(cx + wt)},${y0} Z`, fill);
      for (let i = -4; i <= 4; i++) s += svgLine(`M${round1(cx + (i * wt) / 4.5)},${y0 + 8} L${cx + i * 13},${hem}`, shade(c, -0.3), 1, `opacity=".5"`);
      return s + `<rect x="${round1(cx - wt - 1)}" y="${y0 - 3}" width="${round1(2 * wt + 2)}" height="8" rx="2" fill="${shade(c, -0.25)}"/>`;
    },
  },
  skirtLong: {
    crop: "36 196 168 250",
    draw: (b, [c], x) => {
      const sheen = makeGradient(x, [[0, shade(c, -0.15)], [0.35, shade(c, 0.22)], [0.6, c], [1, shade(c, -0.2)]]), cx = b.cx, y0 = b.waY + 3, hem = 428, wt = b.side(y0) + 1.5;
      return svgPath(`M${round1(cx - wt)},${y0} C${round1(cx - wt - 10)},${y0 + 80} ${cx - 56},${hem - 60} ${cx - 62},${hem} Q${cx},${hem + 8} ${cx + 62},${hem} C${cx + 56},${hem - 60} ${round1(cx + wt + 10)},${y0 + 80} ${round1(cx + wt)},${y0} Z`, sheen) +
        `<rect x="${round1(cx - wt - 1)}" y="${y0 - 3}" width="${round1(2 * wt + 2)}" height="8" rx="3" fill="${shade(c, -0.2)}"/>` +
        svgLine(`M${cx - 18},${y0 + 30} Q${cx - 26},${hem - 80} ${cx - 34},${hem - 4} M${cx + 14},${y0 + 40} Q${cx + 20},${hem - 80} ${cx + 28},${hem - 4}`, shade(c, 0.3), 1.2, `opacity=".6"`);
    },
  },

  // ----- Giày -----
  sneaker: {
    crop: "62 396 116 64",
    draw: (b, [c, accent]) => [-1, 1].map((s) => {
      const x = footX(b, s);
      return svgPath(footPath(b, s, { e: 2, up: 4 }), c, `stroke="${shade(c, -0.25)}" stroke-width=".8"`) +
        `<rect x="${round1(x - 14)}" y="${b.soleY - 5}" width="28" height="6" rx="3" fill="#FFFFFF" stroke="#BDBDB8" stroke-width=".8"/>` +
        svgLine(`M${round1(x - 4)},${b.ankleY + 2} l8 0 M${round1(x - 4)},${b.ankleY + 6} l8 0`, accent, 1.6);
    }).join(""),
  },
  chunky: {
    crop: "62 392 116 68",
    draw: (b, [c]) => [-1, 1].map((s) => {
      const x = footX(b, s);
      return svgPath(footPath(b, s, { e: 3, up: 6, down: -4 }), c, `stroke="#9A9A96" stroke-width=".8"`) +
        `<rect x="${round1(x - 16)}" y="${b.soleY - 9}" width="32" height="11" rx="4" fill="#F7F7F5" stroke="#A9A9A4" stroke-width=".8"/>` +
        svgLine(`M${round1(x - 14)},${b.soleY - 4} l28 0`, "#3FB5A8", 2) + svgLine(`M${round1(x - 10)},${b.ankleY + 2} q10 6 20 -2`, "#D9534F", 2.2) +
        svgLine(`M${round1(x - 12)},${b.ankleY + 8} l8 0`, "#F0A04B", 2);
    }).join(""),
  },
  boots: {
    crop: "58 330 124 130",
    draw: (b, [c]) => [-1, 1].map((s) => svgPoly(b.leg(s, 0.56, 1, 3), c) + svgPath(footPath(b, s, { e: 2, up: 2 }), c) +
      svgLine(`M${round1(b.point(b.H(s), b.A(s), 0.58)[0] - 15)},${round1(b.point(b.H(s), b.A(s), 0.58)[1])} l30 0`, shade(c, 0.25), 1.4) +
      `<rect x="${round1(footX(b, s) - 13)}" y="${b.soleY - 3}" width="26" height="4" rx="2" fill="${shade(c, 0.15)}"/>`).join(""),
  },
  chelsea: {
    crop: "60 380 120 80",
    draw: (b, [c]) => [-1, 1].map((s) => {
      const [x, y] = b.point(b.H(s), b.A(s), 0.86);
      return svgPoly(b.leg(s, 0.86, 1, 3), c) + svgPath(footPath(b, s, { e: 2, up: 2 }), c) +
        svgPath(`M${round1(x - s * 11)},${round1(y + 2)} l${s * 6} 0 l${s * 1} 14 l${-s * 6} 0 Z`, shade(c, -0.35)) +
        `<rect x="${round1(footX(b, s) - 13)}" y="${b.soleY - 3}" width="26" height="4" rx="2" fill="#3B2A1E"/>`;
    }).join(""),
  },
  heels: {
    crop: "62 396 116 64",
    draw: (b, [c]) => [-1, 1].map((s) => {
      const x = footX(b, s);
      return svgPath(`M${round1(x - 8)},${b.ankleY + 4} Q${round1(x - 11)},${b.soleY - 4} ${round1(x)},${b.soleY + 2} Q${round1(x + 11)},${b.soleY - 4} ${round1(x + 8)},${b.ankleY + 4} Z`, c) +
        svgLine(`M${round1(x - 8)},${b.ankleY} l16 0`, c, 2.2) + svgLine(`M${round1(x - 3)},${b.ankleY + 10} q3 6 6 0`, "#FFFFFF", 1, `opacity=".45"`);
    }).join(""),
  },

  // ----- Mũ -----
  beanie: {
    crop: "64 4 112 96",
    draw: (b, [c]) => {
      const cx = b.cx, y = b.hy - b.hry + 14;
      return `<circle cx="${cx}" cy="${y - 34}" r="8" fill="${shade(c, 0.2)}"/>` +
        svgPath(`M${cx - b.hrx - 3},${y} C${cx - b.hrx - 3},${y - 44} ${cx + b.hrx + 3},${y - 44} ${cx + b.hrx + 3},${y} Z`, c) +
        `<rect x="${cx - b.hrx - 5}" y="${y - 6}" width="${2 * b.hrx + 10}" height="13" rx="5" fill="${shade(c, -0.12)}"/>` +
        svgLine(`M${cx - 16},${y - 4} l0 9 M${cx - 6},${y - 4} l0 9 M${cx + 6},${y - 4} l0 9 M${cx + 16},${y - 4} l0 9`, shade(c, -0.28), 1);
    },
  },
  crown: {
    crop: "64 0 112 90",
    draw: (b, [c]) => {
      const cx = b.cx, y = b.hy - b.hry + 6, w = b.hrx - 2, dark = shade(c, -0.35);
      return svgPath(`M${cx - w},${y} L${cx - w - 3},${y - 26} L${cx - w / 2},${y - 12} L${cx},${y - 32} L${cx + w / 2},${y - 12} L${cx + w + 3},${y - 26} L${cx + w},${y} Z`, c, `stroke="${dark}" stroke-width="1.2" stroke-linejoin="round"`) +
        `<rect x="${cx - w - 1}" y="${y - 6}" width="${2 * w + 2}" height="8" rx="2" fill="${shade(c, -0.12)}" stroke="${dark}" stroke-width="1"/>` +
        `<circle cx="${cx}" cy="${y - 2}" r="3" fill="#C8323C"/><circle cx="${cx - w + 6}" cy="${y - 2}" r="2.2" fill="#3D5BA8"/><circle cx="${cx + w - 6}" cy="${y - 2}" r="2.2" fill="#3D5BA8"/>` +
        `<circle cx="${cx}" cy="${y - 32}" r="2.6" fill="#FFFFFF"/><circle cx="${cx - w - 3}" cy="${y - 26}" r="2.2" fill="#FFFFFF"/><circle cx="${cx + w + 3}" cy="${y - 26}" r="2.2" fill="#FFFFFF"/>`;
    },
  },
  beret: {
    crop: "60 6 120 90",
    draw: (b, [c]) => {
      const cx = b.cx, y = b.hy - b.hry + 6;
      return `<ellipse cx="${cx + 6}" cy="${y}" rx="${b.hrx + 11}" ry="13" fill="${c}" transform="rotate(-9 ${cx + 6} ${y})"/>` +
        svgLine(`M${cx - b.hrx + 2},${y + 8} Q${cx},${y + 14} ${cx + b.hrx + 4},${y + 4}`, shade(c, -0.25), 2.4) +
        svgLine(`M${cx + 4},${y - 12} l2 -6`, shade(c, -0.2), 2.4);
    },
  },
  fedora: {
    crop: "52 4 136 96",
    draw: (b, [c]) => {
      const cx = b.cx, y = b.hy - b.hry + 12;
      return `<ellipse cx="${cx}" cy="${y}" rx="${b.hrx + 22}" ry="8" fill="${shade(c, -0.1)}"/>` +
        svgPath(`M${cx - b.hrx + 2},${y} L${cx - b.hrx + 5},${y - 30} Q${cx},${y - 38} ${cx + b.hrx - 5},${y - 30} L${cx + b.hrx - 2},${y} Z`, c) +
        svgLine(`M${cx - 8},${y - 34} q8 8 16 0`, shade(c, -0.3), 1.4) +
        `<rect x="${cx - b.hrx + 3}" y="${y - 10}" width="${2 * b.hrx - 6}" height="7" fill="#2A2522"/>`;
    },
  },
  cap: {
    crop: "60 6 120 96",
    draw: (b, [c]) => {
      const cx = b.cx, y = b.hy - b.hry + 16;
      return svgPath(`M${cx - b.hrx - 2},${y} C${cx - b.hrx - 2},${y - 40} ${cx + b.hrx + 2},${y - 40} ${cx + b.hrx + 2},${y} Z`, c) +
        svgPath(`M${cx - b.hrx - 4},${y - 2} Q${cx},${y + 14} ${cx + b.hrx + 4},${y - 2} Q${cx},${y + 4} ${cx - b.hrx - 4},${y - 2} Z`, shade(c, -0.2)) +
        `<circle cx="${cx}" cy="${y - 30}" r="2.6" fill="${shade(c, -0.25)}"/>` + svgLine(`M${cx},${y - 29} L${cx},${y - 2}`, shade(c, -0.15), 1);
    },
  },

  // ----- Kính -----
  roundGlasses: {
    crop: "84 48 72 44",
    draw: (b, [c]) => {
      const y = b.hy + 5, cx = b.cx;
      return [-1, 1].map((s) => `<circle cx="${cx + s * 11}" cy="${y}" r="8.5" fill="#2B2B2B" fill-opacity=".85" stroke="${c}" stroke-width="1.8"/>`).join("") +
        svgLine(`M${cx - 3},${y - 2} q3 -3 6 0 M${cx - 19.5},${y - 1} L${cx - b.hrx},${y - 3} M${cx + 19.5},${y - 1} L${cx + b.hrx},${y - 3}`, c, 1.6) +
        `<circle cx="${cx - 14}" cy="${y - 3}" r="1.6" fill="#fff" opacity=".7"/><circle cx="${cx + 8}" cy="${y - 3}" r="1.6" fill="#fff" opacity=".7"/>`;
    },
  },
  catGlasses: {
    crop: "84 48 72 44",
    draw: (b, [c]) => {
      const y = b.hy + 5, cx = b.cx;
      return [-1, 1].map((s) => svgPath(`M${cx + s * 3},${y - 4} Q${cx + s * 12},${y - 8} ${cx + s * 22},${y - 9} Q${cx + s * 20},${y + 8} ${cx + s * 11},${y + 7} Q${cx + s * 3},${y + 6} ${cx + s * 3},${y - 4} Z`, "#2B2B2B", `fill-opacity=".85" stroke="${c}" stroke-width="2.2" stroke-linejoin="round"`)).join("") +
        svgLine(`M${cx - 3},${y - 3} l6 0`, c, 1.8);
    },
  },
  starGlasses: {
    crop: "80 44 80 50",
    draw: (b, [c]) => {
      const y = b.hy + 5, cx = b.cx;
      const star = (sx) => {
        const pts = [];
        for (let i = 0; i < 10; i++) {
          const r = i % 2 ? 4.4 : 10.5, a = -Math.PI / 2 + (i * Math.PI) / 5;
          pts.push(`${round1(sx + r * Math.cos(a))},${round1(y + r * Math.sin(a))}`);
        }
        return `<polygon points="${pts.join(" ")}" fill="#FFD3E6" fill-opacity=".75" stroke="${c}" stroke-width="2" stroke-linejoin="round"/>`;
      };
      return star(cx - 12) + star(cx + 12) + svgLine(`M${cx - 3},${y - 1} l6 0`, c, 1.8);
    },
  },

  // ----- Cổ -----
  bowtie: {
    crop: "84 104 72 50",
    draw: (b, [c]) => {
      const cx = b.cx, y = b.shY - 2;
      return svgPath(`M${cx},${y} L${cx - 15},${y - 8} L${cx - 15},${y + 8} Z M${cx},${y} L${cx + 15},${y - 8} L${cx + 15},${y + 8} Z`, c, `stroke="${shade(c, -0.25)}" stroke-width="1" stroke-linejoin="round"`) +
        `<rect x="${cx - 4}" y="${y - 5}" width="8" height="10" rx="2" fill="${shade(c, -0.15)}"/>`;
    },
  },
  pearls: {
    crop: "76 100 88 70",
    draw: (b, [c]) => {
      let s = "";
      const cx = b.cx, y0 = b.shY - 6;
      for (let i = 0; i <= 14; i++) {
        const t = i / 14, x = (1 - t) * (1 - t) * (cx - 19) + 2 * (1 - t) * t * cx + t * t * (cx + 19);
        const y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * (b.shY + 30) + t * t * y0;
        s += `<circle cx="${round1(x)}" cy="${round1(y)}" r="2.7" fill="${c}" stroke="#B9B2A3" stroke-width=".6"/>`;
      }
      return s;
    },
  },
  scarf: {
    crop: "60 96 120 170",
    draw: (b, [c1, c2, c3], x) => {
      const fill = makePattern(x, "knit", c1, c2, c3), cx = b.cx, y = b.shY - 8;
      const wrap = `M${cx - b.nw - 16},${y + 2} Q${cx},${y - 12} ${cx + b.nw + 16},${y + 2} L${cx + b.nw + 18},${y + 18} Q${cx},${y + 26} ${cx - b.nw - 18},${y + 18} Z`;
      const tail = `M${cx + 4},${y + 14} L${cx + 22},${y + 16} L${cx + 26},${y + 118} L${cx + 8},${y + 118} Z`;
      let fringe = "";
      for (let i = 0; i < 5; i++) fringe += svgLine(`M${cx + 9 + i * 4},${y + 118} l0 9`, c1, 1.6);
      return svgPath(tail, fill) + fringe + svgPath(wrap, fill);
    },
  },

  // ----- Túi -----
  handbag: {
    crop: "120 250 100 120",
    draw: (b, [c]) => {
      const [wx, wy] = b.W(1), x = wx + 2, y = wy + 18;
      return svgLine(`M${round1(x - 10)},${y} Q${round1(x)},${y - 24} ${round1(x + 10)},${y}`, shade(c, -0.25), 3) +
        svgPath(`M${round1(x - 18)},${y} L${round1(x + 18)},${y} L${round1(x + 22)},${y + 36} Q${round1(x)},${y + 40} ${round1(x - 22)},${y + 36} Z`, c) +
        svgLine(`M${round1(x - 18)},${y + 10} L${round1(x + 18)},${y + 10}`, shade(c, -0.2), 1.4) +
        `<rect x="${round1(x - 3.5)}" y="${y + 7}" width="7" height="7" rx="1.5" fill="#E2B33C"/>`;
    },
  },
  crossbody: {
    crop: "40 110 170 200",
    draw: (b, [c]) => {
      const cx = b.cx, bx = cx + b.side(b.hipY) - 6, by = b.hipY - 16;
      return svgLine(`M${cx - b.sh + 10},${b.shY - 4} L${round1(bx + 4)},${by}`, shade(c, 0.25), 3.2) +
        `<rect x="${round1(bx - 14)}" y="${by}" width="30" height="24" rx="5" fill="${c}"/>` +
        svgPath(`M${round1(bx - 14)},${by + 5} Q${round1(bx - 14)},${by} ${round1(bx - 9)},${by} L${round1(bx + 11)},${by} Q${round1(bx + 16)},${by} ${round1(bx + 16)},${by + 5} L${round1(bx + 16)},${by + 12} L${round1(bx - 14)},${by + 12} Z`, shade(c, 0.18)) +
        `<rect x="${round1(bx - 2)}" y="${by + 9}" width="6" height="6" rx="1" fill="#C9A23F"/>`;
    },
  },
};

// Đồ lót mặc định khi ô áo / quần đang trống (để model không bị trống trơn)
const BASE_TOP = "#EDEFF1", BASE_BOTTOM = "#C9CED4";

// Tóc: back = phần sau đầu (sau người), front = mái và phần trên đầu
function hairSVG(b, style, color) {
  const cx = b.cx, y = b.hy, rx = b.hrx, ry = b.hry, dark = shade(color, -0.25);
  const cap = (extra = 0) => `M${cx - rx - 3},${y + 4} C${cx - rx - 5},${y - ry - 10 - extra} ${cx + rx + 5},${y - ry - 10 - extra} ${cx + rx + 3},${y + 4}`;
  const styles = {
    long: {
      back: svgPath(`M${cx - rx - 3},${y - 6} C${cx - rx - 10},${y + 50} ${cx - rx - 16},${y + 104} ${cx - rx - 8},${y + 140} L${cx + rx + 8},${y + 140} C${cx + rx + 16},${y + 104} ${cx + rx + 10},${y + 50} ${cx + rx + 3},${y - 6} Z`, color),
      front: svgPath(`${cap()} C${cx + rx + 2},${y - 8} ${cx + 14},${y - ry + 4} ${cx + 4},${y - ry + 2} C${cx - 8},${y - 12} ${cx - rx + 2},${y - 10} ${cx - rx - 3},${y + 4} Z`, color) +
        svgPath(`M${cx - rx - 3},${y} C${cx - rx - 6},${y + 40} ${cx - rx - 4},${y + 70} ${cx - rx + 4},${y + 92} L${cx - rx + 8},${y + 30} Z`, color) +
        svgPath(`M${cx + rx + 3},${y} C${cx + rx + 6},${y + 40} ${cx + rx + 4},${y + 70} ${cx + rx - 4},${y + 92} L${cx + rx - 8},${y + 30} Z`, color),
    },
    bob: {
      back: svgPath(`M${cx - rx - 5},${y - 4} C${cx - rx - 8},${y + 22} ${cx - rx - 6},${y + 36} ${cx - rx + 2},${y + 40} L${cx + rx - 2},${y + 40} C${cx + rx + 6},${y + 36} ${cx + rx + 8},${y + 22} ${cx + rx + 5},${y - 4} Z`, color),
      front: svgPath(`${cap(2)} L${cx + rx + 5},${y + 34} C${cx + rx},${y + 22} ${cx + rx - 4},${y - 6} ${cx + rx - 6},${y - 10} C${cx + 6},${y - 14} ${cx - 14},${y - 12} ${cx - rx + 6},${y - 10} C${cx - rx + 4},${y - 6} ${cx - rx},${y + 22} ${cx - rx - 5},${y + 34} Z`, color),
    },
    bun: {
      back: `<circle cx="${cx}" cy="${y - ry - 10}" r="15" fill="${color}"/>` + svgLine(`M${cx - 10},${y - ry - 8} q10 6 20 0`, dark, 1.4),
      front: svgPath(`${cap(-2)} C${cx + rx - 2},${y - 14} ${cx + 10},${y - ry + 6} ${cx},${y - ry + 4} C${cx - 10},${y - ry + 6} ${cx - rx + 2},${y - 14} ${cx - rx - 3},${y + 4} Z`, color),
    },
    short: {
      back: "",
      front: svgPath(`M${cx - rx - 3},${y + 4} C${cx - rx - 7},${y - ry - 22} ${cx + rx + 7},${y - ry - 22} ${cx + rx + 3},${y + 4} L${cx + rx},${y - 6} C${cx + 12},${y - ry + 8} ${cx - 12},${y - ry + 8} ${cx - rx},${y - 6} Z`, color) +
        svgLine(`M${cx - 6},${y - ry - 8} q6 -3 12 0`, dark, 1.4),
    },
    side: {
      back: "",
      front: svgPath(`M${cx - rx - 3},${y + 4} C${cx - rx - 8},${y - ry - 22} ${cx + rx + 10},${y - ry - 20} ${cx + rx + 3},${y + 4} L${cx + rx},${y - 8} C${cx + 8},${y - ry + 2} ${cx - 2},${y - ry + 10} ${cx - 8},${y - ry + 16} C${cx - 14},${y - 12} ${cx - rx},${y - 10} ${cx - rx},${y - 4} Z`, color) +
        svgLine(`M${cx - 8},${y - ry - 6} q6 2 10 16`, dark, 1.4),
    },
    curly: {
      back: "",
      front: [[-22, -10], [-14, -24], [0, -30], [14, -24], [22, -10], [-26, 4], [26, 4], [-7, -20], [7, -20]].map(([dx, dy]) => `<circle cx="${cx + dx}" cy="${y + dy}" r="${dy > 0 ? 7 : 10}" fill="${color}"/>`).join("") +
        svgLine(`M${cx - 16},${y - 14} q4 4 8 0 M${cx + 6},${y - 18} q4 4 8 0`, dark, 1.4),
    },
  };
  return styles[style] || styles.short;
}

// Vẽ model. wear: { ô: id món }; o.mannequin: ma-nơ-canh không mặt, không tóc (ảnh nhỏ trong tủ đồ)
function dollSVG(model, wear, o = {}) {
  const sex = model.sex === "nam" ? "nam" : "nu";
  const b = figure(sex);
  const skin = o.mannequin ? MANNEQUIN : SKINS[model.skin] || SKINS[1];
  const skinDark = shade(skin, -0.12);
  const hair = o.mannequin ? null : hairSVG(b, HAIRS[sex].includes(model.hair) ? model.hair : HAIRS[sex][0], HAIR_COLORS[model.hairColor] || HAIR_COLORS[0]);
  const x = { defs: [] };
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
  ["outer", "top"].forEach((slot) => {
    if (items[slot] && style(items[slot]).back) back += style(items[slot]).back(b, items[slot].art.slice(1), x);
  });

  // cơ thể
  let body = svgPoly(b.leg(-1, 0, 1), skin) + svgPoly(b.leg(1, 0, 1), skin);
  if (!items.shoes) body += svgPath(footPath(b, -1, { toe: 10 }), skin) + svgPath(footPath(b, 1, { toe: 10 }), skin);
  body += svgPath(torsoPath(b, b.crotchY, { neck: "skin" }), skin);
  body += svgPoly(b.arm(-1), skin) + svgPoly(b.arm(1), skin);
  body += `<rect x="${cx - b.nw}" y="${b.neckTop}" width="${2 * b.nw}" height="${b.shY - b.neckTop}" fill="${skin}"/>`;
  if (!o.mannequin) body += svgPath(`M${cx - b.nw},${b.neckTop + 8} Q${cx},${b.neckTop + 16} ${cx + b.nw},${b.neckTop + 8} L${cx + b.nw},${b.neckTop + 4} L${cx - b.nw},${b.neckTop + 4} Z`, skinDark, `opacity=".5"`);

  // đồ lót khi ô đang trống (không vẽ trên ma-nơ-canh)
  let base = "";
  if (!o.mannequin) {
    if (!items.top) base += svgPath(torsoPath(b, b.hipY - 4, { e: 0.5, neck: "scoop", depth: 20, inset: 14, wide: 2 }), BASE_TOP);
    if (!items.bottom && !full) base += trousers(b, BASE_BOTTOM, 0.18, 1.5);
  }

  const hands = [-1, 1].map((s) => {
    const [wx, wy] = b.W(s);
    return `<ellipse cx="${round1(wx + s * 1)}" cy="${round1(wy + b.hand)}" rx="${b.hand - 1}" ry="${b.hand + 1}" fill="${skin}"/>`;
  }).join("");

  // đầu
  const { hy, hrx, hry } = b;
  let head = `<circle cx="${cx - hrx + 1}" cy="${hy + 5}" r="6" fill="${skin}"/><circle cx="${cx + hrx - 1}" cy="${hy + 5}" r="6" fill="${skin}"/>` +
    `<ellipse cx="${cx}" cy="${hy}" rx="${hrx}" ry="${hry}" fill="${skin}"/>`;
  if (!o.mannequin) {
    const ink = "#2B2220", brow = shade(HAIR_COLORS[model.hairColor] || HAIR_COLORS[0], -0.2);
    head += [-1, 1].map((s) => `<ellipse cx="${cx + s * 10}" cy="${hy + 5}" rx="3.2" ry="4.2" fill="${ink}"/><circle cx="${cx + s * 10 + 1.1}" cy="${hy + 3.4}" r="1.2" fill="#fff"/>` +
      svgLine(`M${cx + s * 5.5},${hy - 4} Q${cx + s * 10},${hy - 7.5} ${cx + s * 14.5},${hy - 4.5}`, brow, 2) +
      `<ellipse cx="${cx + s * 16}" cy="${hy + 14}" rx="4.6" ry="2.8" fill="#F08A8A" opacity=".35"/>` +
      (sex === "nu" ? svgLine(`M${cx + s * 13},${hy + 1.6} l${s * 2.6} -2`, ink, 1.3) : "")).join("") +
      svgLine(`M${cx},${hy + 9} q-1.6 4 1 5`, shade(skin, -0.3), 1.2) +
      svgLine(`M${cx - 6},${hy + 18} Q${cx},${hy + 23} ${cx + 6},${hy + 18}`, "#A4474F", 2);
  }

  const art = [
    `<ellipse cx="${cx}" cy="${b.soleY + 4}" rx="58" ry="7" fill="#000" opacity=".1"/>`,
    back,
    hair ? hair.back : "",
    body,
    base,
    full ? "" : draw("bottom"),
    draw("shoes"),
    draw("top"),
    draw("outer"),
    draw("neck"),
    draw("bag"),
    hands,
    head,
    draw("glasses"),
    hair ? hair.front : "",
    draw("hat"),
  ].join("");
  const view = o.crop || "0 0 240 470";
  const label = o.label ? `role="img" aria-label="${escapeHTML(o.label)}"` : `aria-hidden="true"`;
  return `<svg class="${o.className || "doll"}" viewBox="${view}" ${label}>${x.defs.length ? `<defs>${x.defs.join("")}</defs>` : ""}${art}</svg>`;
}

// Ảnh nhỏ của 1 món: ma-nơ-canh mặc riêng món đó, cắt khung quanh món
function itemThumb(item, sex) {
  return dollSVG({ sex: item.sex || sex }, { [item.slot]: item.id }, { mannequin: true, crop: STYLES[item.art[0]].crop, className: "game-thumb" });
}


// ===== Trang trò chơi =====

const DEFAULT_MODEL = { sex: "nu", skin: 1, hair: "long", hairColor: 1 };
let gameTab = "all";
let trying = {};           // món đang mặc thử (chưa lưu): { ô: id }; "" = cởi tạm (thử quần khi đang mặc váy liền)
let confirming = null;     // nút đang chờ bấm lần 2: { key, timer }
let guestModel = null;     // khách chưa đăng nhập chọn model: chỉ giữ tới khi tải lại trang
let lastPlayer;            // đổi tài khoản thì bỏ các món đang thử

// Món đang mặc thật + món đang thử
function wearNow(player) {
  return { ...(player ? player.wearing : Object.fromEntries(ITEMS.filter((i) => i.starter).map((i) => [i.slot, i.id]))), ...trying };
}

function modelOf(player) {
  return (player ? player.model : guestModel) || DEFAULT_MODEL;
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
      ? `<button type="button" class="${player.model ? "btn-secondary" : "btn-primary"} game-model-button" data-game="model">${t(player.model ? "game.editModel" : "game.makeModel")}</button>`
      : `<p class="game-guest">${t("game.guest")}</p>
        <div class="game-guest-actions">
          <a class="btn-primary" href="#tai-khoan">${t("game.signIn")}</a>
          <button type="button" class="btn-secondary game-model-button" data-game="model">${t("game.pickModel")}</button>
        </div>`}`;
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
          ${row.go ? `<a class="btn-secondary task-go" href="#san-pham">${t("task.browseGo")}</a>` : ""}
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
  if (!browsing() || browseSaved + browseBuffer >= BROWSE_GOAL) return;
  browseBuffer++;
  if (browseBuffer >= 5 || browseSaved + browseBuffer >= BROWSE_GOAL) flushBrowse();
}, 1000);
addEventListener("pagehide", flushBrowse);
document.addEventListener("visibilitychange", () => document.hidden && flushBrowse());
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
