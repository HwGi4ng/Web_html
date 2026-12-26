// =========================================================
// Veltra Atelier – i18n.js: chữ hiển thị bằng 3 ngôn ngữ
//
// Sửa / thêm chữ giao diện: tìm khoá trong TEXT, sửa cả 3 bản vi / en / zh nằm cạnh nhau.
// Chữ của sản phẩm (tên, mô tả) nằm trong products.js, sửa bằng trang người bán (#nguoi-ban).
//
// Cách dùng trong index.html:
//   data-i18n="khoá"            -> thay chữ của thẻ
//   data-i18n-html="khoá"       -> thay nội dung có định dạng (<strong>...)
//   data-i18n-attr="placeholder:khoá; aria-label:khoá"  -> thay thuộc tính
// Trong script.js: t("khoá") hoặc t("khoá", { n: 3 }) để điền {n}.
// =========================================================

const LANGUAGES = {
  vi: { name: "Tiếng Việt", short: "VI", locale: "vi-VN", htmlLang: "vi" },
  en: { name: "English", short: "EN", locale: "en-US", htmlLang: "en" },
  zh: { name: "简体中文", short: "中文", locale: "zh-CN", htmlLang: "zh-Hans" },
};

const LANG_KEY = "veltra-lang";

// Mặc định tiếng Việt; chỉ đổi khi khách đã tự chọn ngôn ngữ khác
let lang = (() => {
  try {
    const saved = localStorage.getItem(LANG_KEY);
    return LANGUAGES[saved] ? saved : "vi";
  } catch {
    return "vi";
  }
})();

const TEXT = {
  // ----- Menu, thanh trên -----
  "nav.aria":       { vi: "Menu chính", en: "Main menu", zh: "主菜单" },
  "nav.home":       { vi: "Trang chủ", en: "Home", zh: "首页" },
  "nav.products":   { vi: "Sản phẩm", en: "Products", zh: "商品" },
  "nav.game":       { vi: "Vương quốc thời trang", en: "Fashion Kingdom", zh: "时尚王国" },
  "nav.support":    { vi: "Hỗ trợ", en: "Help", zh: "帮助" },
  "nav.account":    { vi: "Tài khoản", en: "Account", zh: "账户" },
  "cat.quan-ao":    { vi: "Quần áo", en: "Clothing", zh: "服装" },
  "cat.phu-kien":   { vi: "Phụ kiện", en: "Accessories", zh: "配饰" },
  "cat.giay-dep":   { vi: "Giày dép", en: "Shoes", zh: "鞋履" },
  "cat.nhieu-hon":  { vi: "Nhiều hơn thế", en: "And more", zh: "更多好物" },

  "greeting.hello": { vi: "Xin chào, ", en: "Hi, ", zh: "你好，" },
  "greeting.you":   { vi: "bạn", en: "there", zh: "朋友" },
  "profile.title":  { vi: "Hồ sơ của bạn", en: "Your profile", zh: "我的资料" },
  "profile.named":  { vi: "Hồ sơ của {name}", en: "{name}'s profile", zh: "{name} 的资料" },

  "search.placeholder": {
    vi: "Tìm trong tất cả sản phẩm... (ví dụ: túi, giày)",
    en: "Search all products… (e.g. bag, shoes)",
    zh: "搜索全部商品…（例如：包、鞋）",
  },
  "search.aria":    { vi: "Tìm sản phẩm", en: "Search products", zh: "搜索商品" },
  "theme.menu":     { vi: "Giao diện", en: "Theme", zh: "主题" },
  "theme.choose":   { vi: "Chọn giao diện", en: "Choose a theme", zh: "选择主题" },
  "theme.auto":     { vi: "Tự động", en: "Automatic", zh: "自动" },
  "theme.autoHint": { vi: "Sáng/tối theo máy, tự trang trí mùa lễ", en: "Follows your device, decorates for the holidays", zh: "跟随设备，节日自动装饰" },
  "theme.light":    { vi: "Sáng", en: "Light", zh: "浅色" },
  "theme.dark":     { vi: "Tối", en: "Dark", zh: "深色" },
  "theme.xmas-light": { vi: "Giáng sinh – Rừng thông", en: "Christmas – Pine forest", zh: "圣诞 · 松林" },
  "theme.xmas-dark":  { vi: "Giáng sinh – Đêm tuyết", en: "Christmas – Snowy night", zh: "圣诞 · 雪夜" },
  "lang.label":     { vi: "Ngôn ngữ:", en: "Language:", zh: "语言：" },
  "lang.menu":      { vi: "Chọn ngôn ngữ", en: "Choose language", zh: "选择语言" },
  "cart.aria": {
    vi: ({ n }) => `Giỏ hàng, ${n} sản phẩm`,
    en: ({ n }) => `Cart, ${n} ${n === 1 ? "item" : "items"}`,
    zh: ({ n }) => `购物车，${n} 件商品`,
  },

  // ----- Trang chủ -----
  "home.intro": {
    vi: "Chào mừng bạn đến với <strong>Veltra Atelier</strong> – nơi mỗi bộ trang phục là một buổi trình diễn của riêng bạn. Quần áo, giày dép, phụ kiện và nhiều món đồ xinh xắn khác được chọn lọc để bạn đẹp mỗi ngày mà vẫn luôn thoải mái.",
    en: "Welcome to <strong>Veltra Atelier</strong> – where every outfit is your own fashion show. Clothing, shoes, accessories and many more lovely pieces, hand-picked so you look great every day and stay comfortable.",
    zh: "欢迎来到 <strong>Veltra Atelier</strong>——在这里，每一套穿搭都是属于你的时装秀。服装、鞋履、配饰以及更多精致好物，均经过精心挑选，让你每天都美丽又舒适。",
  },
  "home.new":       { vi: "Hàng mới về", en: "New arrivals", zh: "新品上架" },
  "outfit.title":   { vi: "Hôm nay mặc gì?", en: "What to wear today?", zh: "今天穿什么？" },
  "outfit.desc": {
    vi: "Bấm nút để Veltra phối cho bạn một bộ đồ từ các món đang bán.",
    en: "Tap the button and Veltra will put together an outfit from items in stock.",
    zh: "点击按钮，Veltra 会用在售单品为你搭配一套造型。",
  },
  "outfit.button":  { vi: "✦ Gợi ý outfit", en: "✦ Suggest an outfit", zh: "✦ 推荐穿搭" },
  "outfit.again":   { vi: "✦ Gợi ý bộ khác", en: "✦ Try another look", zh: "✦ 换一套" },
  "outfit.total":   { vi: "Cả bộ:", en: "Full look:", zh: "整套：" },
  "outfit.addAll":  { vi: "Thêm cả bộ vào giỏ", en: "Add the whole look", zh: "整套加入购物车" },
  "outfit.added":   { vi: "Đã thêm cả bộ ✓", en: "Whole look added ✓", zh: "已整套加入 ✓" },
  "outfit.c0":      { vi: "Thanh lịch mà vẫn thoải mái – đúng chất Veltra.", en: "Elegant yet comfortable – pure Veltra.", zh: "优雅又舒适——这就是 Veltra。" },
  "outfit.c1":      { vi: "Hôm nay là buổi trình diễn của riêng bạn.", en: "Today is your own fashion show.", zh: "今天是属于你的时装秀。" },
  "outfit.c2":      { vi: "Đơn giản nhưng đầy cuốn hút.", en: "Simple, yet captivating.", zh: "简约却魅力十足。" },
  "outfit.c3":      { vi: "Tự tin bước ra phố thôi!", en: "Step out with confidence!", zh: "自信地出门吧！" },
  "outfit.c4":      { vi: "Phối thế này thì ai cũng phải ngoái nhìn.", en: "A look like this turns every head.", zh: "这样搭配，回头率满分。" },

  // ----- Voucher: cột phải Trang chủ + ô nhắc trên thẻ sản phẩm -----
  "voucher.title":    { vi: "Voucher", en: "Vouchers", zh: "优惠券" },
  "voucher.desc":     { vi: "Bấm vào mã để sao chép, bấm vào vé để xem sản phẩm dùng được.", en: "Tap a code to copy it, or a ticket to see what it works on.", zh: "点击优惠码即可复制，点击优惠券查看可用商品。" },
  "voucher.view":     { vi: "Xem sản phẩm", en: "See products", zh: "查看可用商品" },
  "voucher.off":      { vi: "GIẢM", en: "OFF", zh: "立减" },
  "voucher.percent":  { vi: "Giảm {p}%, tối đa {max}", en: "{p}% off, up to {max}", zh: "立减 {p}%，最高 {max}" },
  "voucher.percentShort": { vi: "Giảm {p}%", en: "{p}% off", zh: "立减 {p}%" },
  "voucher.amount":   { vi: "Giảm {v}", en: "{v} off", zh: "立减 {v}" },
  "voucher.min":      { vi: "Đơn từ {v}", en: "Orders from {v}", zh: "满 {v} 可用" },
  "voucher.only":     { vi: "Chỉ cho {cat}", en: "{cat} only", zh: "仅限{cat}" },
  "voucher.until":    { vi: "HSD: {d}", en: "Valid until {d}", zh: "有效期至 {d}" },
  "voucher.copy":     { vi: "Sao chép mã", en: "Copy code", zh: "复制优惠码" },
  "voucher.done":     { vi: "Đã chép", en: "Copied", zh: "已复制" },
  "voucher.copied":   { vi: "Đã sao chép mã {code}.", en: "Code {code} copied.", zh: "已复制优惠码 {code}。" },
  "voucher.copyFail": {
    vi: "Không sao chép được, bạn hãy ghi lại mã {code}.",
    en: "Couldn't copy. Please note down the code {code}.",
    zh: "复制失败，请记下优惠码 {code}。",
  },

  // ----- Trang voucher (#voucher/<mã>): sản phẩm dùng được 1 mã -----
  "vpage.tab":        { vi: "Mã {code}", en: "Code {code}", zh: "优惠码 {code}" },
  "vpage.title":      { vi: "Sản phẩm dùng được mã {code}", en: "Products for code {code}", zh: "可用 {code} 的商品" },
  "vpage.all":        { vi: "Mã dùng được cho mọi sản phẩm.", en: "This code works on every product.", zh: "此优惠码适用于全部商品。" },
  "vpage.cat": {
    vi: "Mã chỉ dùng cho {cat}: món thuộc danh mục khác trong giỏ không được tính.",
    en: "This code is for {cat} only: other items in your cart don't count.",
    zh: "此优惠码仅限{cat}，购物车中的其他商品不计入。",
  },
  "vpage.badges": {
    vi: "Nhãn trên ảnh cho biết mua riêng món đó được giảm bao nhiêu, hoặc cần mua thêm bao nhiêu nữa.",
    en: "The label on each photo shows what you save buying that item alone, or how much more you need to add.",
    zh: "图片上的标签显示单买该商品可省多少，或还需再买多少。",
  },
  "vpage.how":        { vi: "Thêm món ưng ý vào giỏ, rồi dán mã khi thanh toán.", en: "Add what you like to your cart, then paste the code at checkout.", zh: "将喜欢的商品加入购物车，结账时粘贴优惠码。" },
  "vpage.save":       { vi: "Giảm {v}", en: "Save {v}", zh: "立减 {v}" },
  "vpage.more":       { vi: "Mua thêm {v}", en: "Add {v} more", zh: "再买 {v}" },
  "vpage.cartEmpty":  { vi: "Giỏ hàng chưa có món nào dùng được mã này.", en: "Nothing in your cart qualifies for this code yet.", zh: "购物车中还没有可用此码的商品。" },
  "vpage.cartMore":   { vi: "Giỏ hàng: mua thêm {v} nữa là dùng được mã.", en: "Your cart: add {v} more to use this code.", zh: "购物车：再买 {v} 即可使用此码。" },
  "vpage.cartOk":     { vi: "Giỏ hàng đã đủ điều kiện: được giảm {v}.", en: "Your cart qualifies: you save {v}.", zh: "购物车已满足条件：立减 {v}。" },
  "vpage.missing":    { vi: "Mã này hiện không dùng được", en: "This code isn't available", zh: "此优惠码暂不可用" },
  "vpage.missingDesc": {
    vi: "Mã không tồn tại, chưa tới ngày dùng hoặc đã hết hạn.",
    en: "It doesn't exist, hasn't started yet or has expired.",
    zh: "优惠码不存在、尚未开始或已过期。",
  },
  "vpage.home":       { vi: "Xem voucher ở Trang chủ", en: "See vouchers on Home", zh: "去首页看优惠券" },
  "gift.title":       { vi: "Quà Giáng sinh", en: "Christmas gift", zh: "圣诞礼物" },
  "gift.desc":        { vi: "Có {n} voucher đang chờ bạn trong hộp quà này.", en: "{n} vouchers are waiting for you inside.", zh: "礼盒里有 {n} 张优惠券等你领取。" },
  "gift.open":        { vi: "Mở quà", en: "Open the gift", zh: "打开礼物" },
  "xmas.snowOff":     { vi: "Tắt tuyết rơi", en: "Turn off snow", zh: "关闭飘雪" },
  "xmas.snowOn":      { vi: "Bật tuyết rơi", en: "Turn on snow", zh: "开启飘雪" },

  // ----- Lịch Advent (Trang chủ, 1–25/12) -----
  "advent.title":     { vi: "Lịch Advent", en: "Advent calendar", zh: "降临节日历" },
  "advent.desc": {
    vi: "Từ 1 đến 24/12, mỗi ngày mở thêm một ô: voucher bí mật, mẹo phối đồ hoặc món quà gợi ý.",
    en: "From December 1 to 24, open one more door each day: secret vouchers, styling tips or gift ideas.",
    zh: "12月1日至24日，每天多开一格：神秘优惠券、穿搭小贴士或礼物推荐。",
  },
  "advent.progress":  { vi: "Đã mở {n}/24", en: "{n}/24 opened", zh: "已开启 {n}/24" },
  "advent.door.locked": { vi: "Ô ngày {d}, mở vào {date}", en: "Door {d}, opens on {date}", zh: "第 {d} 格，{date} 开启" },
  "advent.door.ready":  { vi: "Ô ngày {d}, bấm để mở", en: "Door {d}, click to open", zh: "第 {d} 格，点击打开" },
  "advent.door.open":   { vi: "Ô ngày {d}, đã mở, xem lại", en: "Door {d}, opened, view again", zh: "第 {d} 格，已打开，再看一次" },
  "advent.hint": {
    vi: "Hôm nay là {d}/12: tìm ô số {d} đang phát sáng và mở quà nhé!",
    en: "Today is December {d}: find the glowing door {d} and open your gift!",
    zh: "今天是12月{d}日：找到闪闪发光的第 {d} 格，打开你的礼物吧！",
  },
  "advent.hintEnd": {
    vi: "Giáng sinh vui vẻ! Ô nào còn đóng, bạn vẫn mở được tới hết hôm nay.",
    en: "Merry Christmas! Any door still closed can be opened until the end of today.",
    zh: "圣诞快乐！还没打开的格子，今天结束前都还能打开。",
  },
  "advent.locked": {
    vi: "Ô số {d} chưa mở được đâu, hẹn bạn ngày {date} nhé!",
    en: "Door {d} isn't ready yet. See you on {date}!",
    zh: "第 {d} 格还不能打开，{date} 见！",
  },
  "advent.day":       { vi: "Ngày {d}/12", en: "December {d}", zh: "12月{d}日" },
  "advent.voucher":   { vi: "Voucher bí mật", en: "Secret voucher", zh: "神秘优惠券" },
  "advent.tip":       { vi: "Mẹo phối đồ", en: "Styling tip", zh: "穿搭小贴士" },
  "advent.pick":      { vi: "Gợi ý của ngày", en: "Pick of the day", zh: "今日推荐" },
  "advent.voucherNote": {
    vi: "Mã chỉ có trong lịch Advent. Bấm vào mã để sao chép rồi dán khi đặt hàng.",
    en: "This code only lives in the Advent calendar. Tap it to copy, then paste it at checkout.",
    zh: "此优惠码仅在降临节日历中出现。点击复制，下单时粘贴使用。",
  },
  "advent.pickNote": {
    vi: "Món này rất hợp mùa lễ, bấm vào ảnh để xem chi tiết.",
    en: "Perfect for the holidays. Tap the photo for details.",
    zh: "非常适合节日，点击图片查看详情。",
  },
  "advent.next":      { vi: "Mai quay lại mở ô số {d} nhé!", en: "Come back tomorrow for door {d}!", zh: "明天再来打开第 {d} 格吧！" },
  "advent.done":      { vi: "Bạn đã đi hết lịch Advent. Giáng sinh an lành! 🎄", en: "That's the whole calendar. Merry Christmas! 🎄", zh: "日历已全部打开。圣诞快乐！🎄" },
  "advent.tip1": {
    vi: "Áo len đỏ + quần jean xanh đậm: combo Noel kinh điển, mặc năm nào cũng đẹp.",
    en: "Red knit + dark-wash jeans: the classic Christmas combo that never goes out of style.",
    zh: "红色毛衣配深色牛仔裤：经典圣诞搭配，年年穿都好看。",
  },
  "advent.tip2": {
    vi: "Đi tiệc Giáng sinh? Chỉ cần một món ánh kim như khuyên tai, túi nhỏ hay thắt lưng là đủ lấp lánh.",
    en: "Off to a Christmas party? One metallic piece, like earrings, a small bag or a belt, is all the sparkle you need.",
    zh: "去圣诞派对？一件金属光泽单品，比如耳环、小包或腰带，就足够闪耀。",
  },
  "advent.tip3": {
    vi: "Mặc nhiều lớp: áo thun mỏng, áo len, rồi áo khoác. Vào phòng ấm chỉ cần cởi bớt một lớp.",
    en: "Layer up: a thin tee, a knit, then a jacket. Step inside somewhere warm and just drop a layer.",
    zh: "叠穿：薄T恤、毛衣再加外套。进到温暖的室内，脱掉一层就好。",
  },
  "advent.tip4": {
    vi: "Xanh rừng + kem + vàng đồng: bảng màu Noel sang trọng mà không bị rối mắt.",
    en: "Forest green + cream + antique gold: a festive palette that feels elegant, not loud.",
    zh: "森林绿 + 奶油白 + 古铜金：有节日感又高级的配色。",
  },
  "advent.tip5": {
    vi: "Khăn len to bản vừa ấm vừa là điểm nhấn. Chọn màu đỏ berry hoặc kẻ caro cho đúng mùa.",
    en: "A chunky scarf keeps you warm and steals the show. Go berry red or plaid for the season.",
    zh: "宽大的毛线围巾既保暖又吸睛，选莓果红或格纹最应景。",
  },
  "advent.tip6": {
    vi: "Psst… nghe đồn ông già Noel hay đậu xe trên ngọn cây thông. Thử bấm vào ngôi sao trên đỉnh cây xem!",
    en: "Psst… word is Santa likes to park on the treetops. Try clicking a star on top of a pine tree!",
    zh: "嘘……听说圣诞老人喜欢把雪橇停在松树顶上。试试点击树顶的星星！",
  },
  "advent.tip7": {
    vi: "Sneaker trắng làm dịu bộ đồ Noel nhiều màu, đi chơi phố cả ngày vẫn êm chân.",
    en: "White sneakers calm down a colorful holiday outfit and stay comfy through a full day out.",
    zh: "白色运动鞋能中和多彩的节日穿搭，逛街一整天也舒适。",
  },
  "advent.tip8": {
    vi: "Chụp ảnh cạnh cây thông: mặc màu trơn sáng như kem hay trắng để nổi bật trên nền xanh.",
    en: "Taking photos by the tree? Wear a light solid color like cream or white to pop against the green.",
    zh: "在圣诞树旁拍照？穿奶油色或白色等浅色纯色，在绿色背景前更出片。",
  },
  "advent.tip9": {
    vi: "Đêm Noel trời lạnh: thêm đôi tất cao cổ màu nổi lộ ra dưới quần ống lửng, vừa ấm vừa vui mắt.",
    en: "Chilly Christmas Eve? Let bright crew socks peek out under cropped trousers: warm and playful.",
    zh: "平安夜天冷？在九分裤下露出一双亮色中筒袜，保暖又俏皮。",
  },

  // ----- Easter egg: ông già Noel bay qua, thả voucher bí mật -----
  "egg.title":        { vi: "Ho ho ho! Ông già Noel vừa bay qua", en: "Ho ho ho! Santa just flew by", zh: "Ho ho ho！圣诞老人刚刚飞过" },
  "egg.desc": {
    vi: "Ông đánh rơi một voucher bí mật cho người tinh mắt như bạn:",
    en: "He dropped a secret voucher for sharp eyes like yours:",
    zh: "他给眼尖的你掉下了一张神秘优惠券：",
  },
  // giá có voucher: chữ ẩn cho trình đọc màn hình + dòng mã ở trang chi tiết
  "price.old":        { vi: "Giá gốc:", en: "Original price:", zh: "原价：" },
  "price.with":       { vi: "Giá với mã {code}:", en: "Price with code {code}:", zh: "使用 {code} 后：" },
  "deal.note":        { vi: "Tiết kiệm {v} với mã", en: "Save {v} with code", zh: "立省 {v}，使用优惠码" },
  "tip.title":        { vi: "🎟 Voucher cho món này", en: "🎟 Vouchers for this item", zh: "🎟 本商品可用优惠券" },
  "tip.save":         { vi: "Mua riêng món này đã dùng được {code}: giảm {v}", en: "This item alone qualifies for {code}: save {v}", zh: "单买此商品即可用 {code}，立省 {v}" },
  "tip.more":         { vi: "Mua thêm {v} để dùng {code}", en: "Add {v} more to use {code}", zh: "再买 {v} 即可使用 {code}" },

  // ----- Cửa hàng, bộ lọc -----
  "shop.count": {
    vi: ({ n }) => `${n} sản phẩm`,
    en: ({ n }) => `${n} ${n === 1 ? "product" : "products"}`,
    zh: ({ n }) => `${n} 件商品`,
  },
  "shop.bestFirst": { vi: "bán chạy nhất xếp trước", en: "best sellers first", zh: "按销量排序" },
  "filter.category": { vi: "Danh mục", en: "Category", zh: "分类" },
  "shop.results":   { vi: "Kết quả cho “{q}”", en: "Results for “{q}”", zh: "“{q}”的搜索结果" },
  "shop.noResult":  { vi: "Không tìm thấy sản phẩm phù hợp.", en: "No matching products found.", zh: "没有找到相关商品。" },
  "filter.title":   { vi: "Bộ lọc", en: "Filters", zh: "筛选" },
  "filter.apply":   { vi: "Áp dụng", en: "Apply", zh: "应用" },
  "filter.reset":   { vi: "Xóa lọc", en: "Clear", zh: "清除" },
  "filter.sizes":   { vi: "Size", en: "Size", zh: "尺码" },
  "filter.color":   { vi: "Màu", en: "Color", zh: "颜色" },
  "filter.kind":    { vi: "Loại", en: "Type", zh: "类型" },
  "card.new":       { vi: "Mới", en: "New", zh: "新品" },
  "card.add":       { vi: "Thêm {name} vào giỏ", en: "Add {name} to cart", zh: "将{name}加入购物车" },

  "color.kem":      { vi: "Kem", en: "Cream", zh: "米色" },
  "color.trang":    { vi: "Trắng", en: "White", zh: "白色" },
  "color.den":      { vi: "Đen", en: "Black", zh: "黑色" },
  "color.xam":      { vi: "Xám", en: "Gray", zh: "灰色" },
  "color.nau":      { vi: "Nâu", en: "Brown", zh: "棕色" },
  "color.cam":      { vi: "Cam đất", en: "Terracotta", zh: "赭橙色" },
  "color.do":       { vi: "Đỏ", en: "Red", zh: "红色" },
  "color.hong":     { vi: "Hồng", en: "Pink", zh: "粉色" },
  "color.vang":     { vi: "Vàng", en: "Yellow", zh: "黄色" },
  "color.xanh":     { vi: "Xanh", en: "Blue", zh: "蓝色" },
  "color.reu":      { vi: "Xanh rêu", en: "Olive", zh: "橄榄绿" },
  "color.la":       { vi: "Xanh lá", en: "Green", zh: "绿色" },
  "color.tim":      { vi: "Tím", en: "Purple", zh: "紫色" },
  "color.nhieu":    { vi: "Nhiều màu", en: "Multicolor", zh: "多色" },

  "kind.kinh":      { vi: "Kính", en: "Eyewear", zh: "眼镜" },
  "kind.mu":        { vi: "Mũ", en: "Hat", zh: "帽子" },
  "kind.dong-ho":   { vi: "Đồng hồ", en: "Watch", zh: "手表" },
  "kind.tui":       { vi: "Túi", en: "Bag", zh: "包袋" },
  "kind.khan":      { vi: "Khăn", en: "Scarf", zh: "围巾" },
  "kind.that-lung": { vi: "Thắt lưng", en: "Belt", zh: "腰带" },
  "kind.vi":        { vi: "Ví", en: "Wallet", zh: "钱包" },
  "kind.tat":       { vi: "Tất", en: "Socks", zh: "袜子" },
  "kind.trang-suc": { vi: "Trang sức", en: "Jewellery", zh: "首饰" },
  "kind.phu-kien-toc": { vi: "Phụ kiện tóc", en: "Hair accessories", zh: "发饰" },
  "kind.ca-vat":    { vi: "Cà vạt", en: "Tie", zh: "领带" },
  "kind.moc-khoa":  { vi: "Móc khoá", en: "Keychain", zh: "钥匙扣" },
  "kind.gang-tay":  { vi: "Găng tay", en: "Gloves", zh: "手套" },

  // ----- Chi tiết sản phẩm -----
  "detail.back":     { vi: "← Quay lại", en: "← Back", zh: "← 返回" },
  "detail.category": { vi: "Danh mục", en: "Category", zh: "分类" },
  "detail.kind":     { vi: "Loại", en: "Type", zh: "类型" },
  "detail.sizes":    { vi: "Size", en: "Sizes", zh: "尺码" },
  "detail.color":    { vi: "Màu", en: "Color", zh: "颜色" },
  "detail.suggest":  { vi: "Gợi ý cho bạn", en: "You may also like", zh: "为你推荐" },
  "buy.chooseSize":  { vi: "Chọn size", en: "Choose a size", zh: "选择尺码" },
  "buy.sizeGuide":   { vi: "Không chắc size? Xem bảng size", en: "Not sure? See the size guide", zh: "不确定尺码？查看尺码表" },
  "buy.qty":         { vi: "Số lượng", en: "Quantity", zh: "数量" },
  "buy.less":        { vi: "Giảm số lượng", en: "Decrease quantity", zh: "减少数量" },
  "buy.more":        { vi: "Tăng số lượng", en: "Increase quantity", zh: "增加数量" },
  "buy.addCart":     { vi: "Thêm vào giỏ", en: "Add to cart", zh: "加入购物车" },
  "buy.now":         { vi: "Mua ngay", en: "Buy now", zh: "立即购买" },
  "buy.added":       { vi: "Đã thêm ✓", en: "Added ✓", zh: "已加入 ✓" },
  "buy.needSize":    { vi: "Vui lòng chọn size trước khi mua.", en: "Please choose a size first.", zh: "请先选择尺码。" },

  // ----- Hỗ trợ -----
  "support.intro": {
    vi: "Thông tin giao hàng, đổi trả, câu hỏi thường gặp và bảng size của Veltra Atelier.",
    en: "Shipping, returns, FAQs and size guides from Veltra Atelier.",
    zh: "Veltra Atelier 的配送、退换货、常见问题和尺码表。",
  },
  "ship.title":    { vi: "Chính sách giao hàng & đổi trả", en: "Shipping & returns", zh: "配送与退换货政策" },
  "ship.delivery": { vi: "🚚 Giao hàng", en: "🚚 Shipping", zh: "🚚 配送" },
  "ship.d1": {
    vi: "<strong>Miễn phí giao hàng</strong> cho đơn từ 500.000đ. Đơn dưới 500.000đ phí 30.000đ.",
    en: "<strong>Free shipping</strong> on orders from 500,000₫. Orders under 500,000₫ have a 30,000₫ fee.",
    zh: "订单满 500,000₫ <strong>免运费</strong>，不满 500,000₫ 收取 30,000₫ 运费。",
  },
  "ship.d2": {
    vi: "Nội thành: nhận hàng trong <strong>1–2 ngày</strong>.",
    en: "Within the city: delivered in <strong>1–2 days</strong>.",
    zh: "市内：<strong>1–2 天</strong>送达。",
  },
  "ship.d3": {
    vi: "Các tỉnh khác: nhận hàng trong <strong>3–5 ngày</strong>.",
    en: "Other provinces: delivered in <strong>3–5 days</strong>.",
    zh: "其他省份：<strong>3–5 天</strong>送达。",
  },
  "ship.d4": {
    vi: "Được kiểm tra hàng trước khi thanh toán (COD).",
    en: "Check your order before paying (cash on delivery).",
    zh: "货到付款（COD）可先验货再付款。",
  },
  "ship.returns": { vi: "↺ Đổi trả", en: "↺ Returns", zh: "↺ 退换货" },
  "ship.r1": {
    vi: "Đổi hoặc trả trong <strong>7 ngày</strong> kể từ khi nhận hàng.",
    en: "Exchange or return within <strong>7 days</strong> of delivery.",
    zh: "收货后 <strong>7 天</strong>内可退换。",
  },
  "ship.r2": {
    vi: "Sản phẩm còn nguyên tem mác, chưa qua sử dụng hay giặt.",
    en: "Items must keep their original tags and be unworn and unwashed.",
    zh: "商品需保留原吊牌，未穿着、未洗涤。",
  },
  "ship.r3": {
    vi: "<strong>Đổi size miễn phí 1 lần</strong> cho mỗi đơn.",
    en: "<strong>One free size exchange</strong> per order.",
    zh: "每笔订单可<strong>免费换码 1 次</strong>。",
  },
  "ship.r4": {
    vi: "Không áp dụng đổi trả với tất và hàng giảm giá trên 50%.",
    en: "Socks and items discounted by more than 50% cannot be returned or exchanged.",
    zh: "袜子及折扣超过 50% 的商品不支持退换。",
  },

  "faq.title": { vi: "Câu hỏi thường gặp", en: "Frequently asked questions", zh: "常见问题" },
  "faq.q1": { vi: "Làm sao để đặt hàng?", en: "How do I place an order?", zh: "如何下单？" },
  "faq.a1": {
    vi: "Bấm vào sản phẩm bạn thích, chọn size và số lượng rồi bấm <strong>Mua ngay</strong>. Hoặc bấm <strong>Thêm vào giỏ</strong> để mua nhiều món cùng lúc, sau đó mở giỏ hàng và bấm <strong>Đặt hàng</strong>.",
    en: "Tap a product you like, choose a size and quantity, then tap <strong>Buy now</strong>. Or tap <strong>Add to cart</strong> to buy several items at once, then open your cart and tap <strong>Place order</strong>.",
    zh: "点击喜欢的商品，选择尺码和数量后点击<strong>立即购买</strong>。也可以点击<strong>加入购物车</strong>一次购买多件，然后打开购物车点击<strong>下单</strong>。",
  },
  "faq.q2": { vi: "Tôi nên chọn size nào?", en: "Which size should I choose?", zh: "我该选哪个尺码？" },
  "faq.a2": {
    vi: "Bạn xem <strong>bảng size</strong> ngay bên dưới. Nếu số đo nằm giữa hai size, hãy chọn size lớn hơn để mặc thoải mái.",
    en: "Check the <strong>size guide</strong> below. If you're between two sizes, choose the larger one for a comfortable fit.",
    zh: "请查看下方的<strong>尺码表</strong>。如果介于两个尺码之间，建议选大一码，穿着更舒适。",
  },
  "faq.q3": { vi: "Bao lâu thì tôi nhận được hàng?", en: "How long does delivery take?", zh: "多久能收到货？" },
  "faq.a3": {
    vi: "Nội thành 1–2 ngày, các tỉnh khác 3–5 ngày kể từ khi đơn được xác nhận.",
    en: "1–2 days within the city and 3–5 days to other provinces, counted from order confirmation.",
    zh: "订单确认后，市内 1–2 天、其他省份 3–5 天送达。",
  },
  "faq.q4": { vi: "Tôi có được kiểm tra hàng trước khi trả tiền không?", en: "Can I check my order before paying?", zh: "付款前可以验货吗？" },
  "faq.a4": {
    vi: "Có. Với đơn thanh toán khi nhận hàng (COD), bạn được mở hộp kiểm tra trước khi thanh toán.",
    en: "Yes. With cash on delivery (COD), you can open the package and check it before paying.",
    zh: "可以。选择货到付款（COD）时，你可以先开箱检查再付款。",
  },
  "faq.q5": { vi: "Tôi muốn hủy hoặc sửa đơn hàng thì làm thế nào?", en: "How do I cancel or change an order?", zh: "如何取消或修改订单？" },
  "faq.a5": {
    vi: "Bạn liên hệ với shop trong vòng 24 giờ sau khi đặt, kèm mã đơn hàng (ví dụ VLT-090DRG) để được hỗ trợ.",
    en: "Contact the shop within 24 hours of ordering and include your order code (e.g. VLT-090DRG) so we can help.",
    zh: "请在下单后 24 小时内联系店铺，并提供订单号（例如 VLT-090DRG），我们会为你处理。",
  },
  "faq.q6": { vi: "Tắt trang thì giỏ hàng có bị mất không?", en: "Will my cart be lost if I close the page?", zh: "关闭页面后购物车会清空吗？" },
  "faq.a6": {
    vi: "Không. Giỏ hàng được lưu trên trình duyệt của bạn, mở lại trang vẫn còn. Nếu bạn dùng tab ẩn danh hoặc đổi máy thì giỏ sẽ trống.",
    en: "No. Your cart is saved in your browser and will still be there when you come back. In a private tab or on another device, the cart will be empty.",
    zh: "不会。购物车保存在你的浏览器中，重新打开页面仍然在。如果使用无痕模式或更换设备，购物车将为空。",
  },

  "chat.title":     { vi: "Chat với shop", en: "Chat with us", zh: "联系客服" },
  "chat.desc": {
    vi: "Không tìm thấy câu trả lời? Nhắn tin cho fanpage của Veltra trên Facebook nhé.",
    en: "Can't find an answer? Send Veltra a message on our Facebook page.",
    zh: "没找到答案？欢迎通过 Facebook 主页给 Veltra 发消息。",
  },
  "chat.messenger": { vi: "Nhắn tin qua Messenger", en: "Message us on Messenger", zh: "通过 Messenger 发消息" },
  "chat.page":      { vi: "Fanpage của shop trên Facebook", en: "Our Facebook page", zh: "店铺的 Facebook 主页" },
  "chat.button": {
    vi: "Chat với shop qua Messenger (mở trong tab mới)",
    en: "Chat with us on Messenger (opens in a new tab)",
    zh: "通过 Messenger 联系客服（在新标签页中打开）",
  },
  "common.newTab":  { vi: "(mở trong tab mới)", en: "(opens in a new tab)", zh: "（在新标签页中打开）" },

  "size.title":   { vi: "Bảng size", en: "Size guide", zh: "尺码表" },
  "size.size":    { vi: "Size", en: "Size", zh: "尺码" },
  "size.height":  { vi: "Chiều cao (cm)", en: "Height (cm)", zh: "身高 (cm)" },
  "size.weight":  { vi: "Cân nặng (kg)", en: "Weight (kg)", zh: "体重 (kg)" },
  "size.chest":   { vi: "Vòng ngực (cm)", en: "Chest (cm)", zh: "胸围 (cm)" },
  "size.waist":   { vi: "Vòng eo (cm)", en: "Waist (cm)", zh: "腰围 (cm)" },
  // Cả hàng "dài bàn chân": tiếng Việt viết số thập phân bằng dấu phẩy, tiếng Anh / Trung bằng dấu chấm
  "size.footRow": {
    vi: '<th scope="row">Dài bàn chân (cm)</th><td>22,0</td><td>22,5</td><td>23,5</td><td>24,0</td><td>24,5</td><td>25,5</td><td>26,0</td><td>26,5</td><td>27,5</td>',
    en: '<th scope="row">Foot length (cm)</th><td>22.0</td><td>22.5</td><td>23.5</td><td>24.0</td><td>24.5</td><td>25.5</td><td>26.0</td><td>26.5</td><td>27.5</td>',
    zh: '<th scope="row">脚长 (cm)</th><td>22.0</td><td>22.5</td><td>23.5</td><td>24.0</td><td>24.5</td><td>25.5</td><td>26.0</td><td>26.5</td><td>27.5</td>',
  },
  "size.tip": {
    vi: "Cách đo chân: đặt bàn chân lên tờ giấy, đánh dấu điểm gót và đầu ngón dài nhất rồi đo khoảng cách giữa hai điểm.",
    en: "How to measure: stand on a sheet of paper, mark your heel and the tip of your longest toe, then measure the distance between the two marks.",
    zh: "测量方法：将脚踩在纸上，标出脚跟和最长脚趾的位置，再量出两点之间的距离。",
  },

  // ----- Tài khoản -----
  "auth.tagline":   { vi: "Mỗi bộ trang phục là một buổi trình diễn của riêng bạn.", en: "Every outfit is your own fashion show.", zh: "每一套穿搭，都是你的专属时装秀。" },
  "auth.type":      { vi: "Chọn loại tài khoản", en: "Choose account type", zh: "选择账户类型" },
  "auth.customer":  { vi: "Khách hàng", en: "Customer", zh: "顾客" },
  "auth.business":  { vi: "Kinh doanh", en: "Business", zh: "商家" },
  "auth.businessNote": {
    vi: "Tài khoản kinh doanh có thêm nút Người bán để thêm, sửa, xoá sản phẩm và voucher.",
    en: "Business accounts get an extra Seller button for adding, editing and removing products and vouchers.",
    zh: "商家账户多一个“卖家入口”按钮，可以添加、编辑和删除商品与优惠券。",
  },
  "auth.switch":    { vi: "Chọn đăng nhập hoặc đăng ký", en: "Choose sign in or sign up", zh: "选择登录或注册" },
  "auth.login":     { vi: "Đăng nhập", en: "Sign in", zh: "登录" },
  "auth.register":  { vi: "Đăng ký", en: "Sign up", zh: "注册" },
  "auth.id":        { vi: "Email hoặc số điện thoại", en: "Email or phone number", zh: "邮箱或手机号" },
  "auth.idExample": { vi: "Ví dụ: lananh@gmail.com", en: "e.g. lananh@gmail.com", zh: "例如：lananh@gmail.com" },
  "auth.phoneExample": { vi: "Ví dụ: 0912345678", en: "e.g. 0912345678", zh: "例如：0912345678" },
  "auth.password":  { vi: "Mật khẩu", en: "Password", zh: "密码" },
  "auth.passwordHint": {
    vi: "Mật khẩu <small>(ít nhất 8 ký tự, có chữ và số)</small>",
    en: "Password <small>(at least 8 characters, letters and numbers)</small>",
    zh: "密码 <small>（至少 8 个字符，含字母和数字）</small>",
  },
  "auth.checking":  { vi: "Đang kiểm tra...", en: "Checking...", zh: "正在验证..." },
  "auth.expired": {
    vi: "Bạn đã được tự động đăng xuất vì lâu không dùng.",
    en: "You were signed out automatically after a period of inactivity.",
    zh: "由于长时间未操作，你已自动退出登录。",
  },
  "auth.changePassword":  { vi: "Đổi mật khẩu", en: "Change password", zh: "修改密码" },
  "auth.currentPassword": { vi: "Mật khẩu hiện tại", en: "Current password", zh: "当前密码" },
  "auth.newPassword": {
    vi: "Mật khẩu mới <small>(ít nhất 8 ký tự, có chữ và số)</small>",
    en: "New password <small>(at least 8 characters, letters and numbers)</small>",
    zh: "新密码 <small>（至少 8 个字符，含字母和数字）</small>",
  },
  "auth.savePassword":    { vi: "Lưu mật khẩu mới", en: "Save new password", zh: "保存新密码" },
  "auth.passwordChanged": { vi: "Đã đổi mật khẩu.", en: "Password changed.", zh: "密码已修改。" },
  "auth.show":      { vi: "Hiện", en: "Show", zh: "显示" },
  "auth.hide":      { vi: "Ẩn", en: "Hide", zh: "隐藏" },
  "auth.showAria":  { vi: "Hiện mật khẩu", en: "Show password", zh: "显示密码" },
  "auth.hideAria":  { vi: "Ẩn mật khẩu", en: "Hide password", zh: "隐藏密码" },
  "auth.remember":  { vi: "Ghi nhớ đăng nhập", en: "Keep me signed in", zh: "保持登录" },
  "auth.forgot":    { vi: "Quên mật khẩu?", en: "Forgot password?", zh: "忘记密码？" },
  "auth.forgotNote": {
    vi: "Bản thử nghiệm chưa gửi được email đặt lại mật khẩu. Bạn có thể tạo tài khoản mới ở thẻ <strong>Đăng ký</strong>.",
    en: "This demo can't send password reset emails yet. You can create a new account on the <strong>Sign up</strong> tab.",
    zh: "演示版暂时无法发送重置密码邮件。你可以在<strong>注册</strong>标签中创建新账户。",
  },
  "auth.noAccount":   { vi: "Chưa có tài khoản?", en: "No account yet?", zh: "还没有账户？" },
  "auth.registerNow": { vi: "Đăng ký ngay", en: "Sign up now", zh: "立即注册" },
  "auth.name":        { vi: "Họ và tên", en: "Full name", zh: "姓名" },
  "auth.nameExample": { vi: "Ví dụ: Lan Anh", en: "e.g. Lan Anh", zh: "例如：Lan Anh" },
  "auth.confirm":     { vi: "Nhập lại mật khẩu", en: "Confirm password", zh: "确认密码" },
  "auth.create":      { vi: "Tạo tài khoản", en: "Create account", zh: "创建账户" },
  "auth.haveAccount": { vi: "Đã có tài khoản?", en: "Already have an account?", zh: "已有账户？" },
  "account.helloEnd": { vi: "!", en: "!", zh: "！" },
  "account.type":     { vi: "Loại tài khoản", en: "Account type", zh: "账户类型" },
  "account.via":      { vi: "Đăng nhập bằng", en: "Signed in with", zh: "登录方式" },
  "account.since":    { vi: "Thành viên từ", en: "Member since", zh: "注册时间" },
  "account.logout":   { vi: "Đăng xuất", en: "Sign out", zh: "退出登录" },
  "account.note": {
    vi: "Bản thử nghiệm: tài khoản chỉ được lưu trên trình duyệt này, mật khẩu được mã hoá (băm) trước khi lưu và không gửi đi đâu cả.",
    en: "Demo: accounts are stored only in this browser. Passwords are hashed before saving and never sent anywhere.",
    zh: "演示版：账户仅保存在当前浏览器中，密码在保存前经过哈希加密，不会发送到任何地方。",
  },
  "common.continue":  { vi: "Tiếp tục mua sắm", en: "Continue shopping", zh: "继续购物" },

  "err.loginEmpty":   { vi: "Vui lòng nhập email/số điện thoại và mật khẩu.", en: "Please enter your email/phone number and password.", zh: "请输入邮箱/手机号和密码。" },
  "err.loginWrong":   { vi: "Email/số điện thoại hoặc mật khẩu không đúng.", en: "Incorrect email/phone number or password.", zh: "邮箱/手机号或密码不正确。" },
  "err.noBusiness": {
    vi: "Email/số điện thoại này chưa có tài khoản kinh doanh. Bạn hãy bấm Đăng ký để tạo.",
    en: "This email/phone number has no business account yet. Press Sign up to create one.",
    zh: "该邮箱/手机号还没有商家账户，请点击“注册”创建。",
  },
  "err.noCustomer": {
    vi: "Email/số điện thoại này chỉ có tài khoản kinh doanh. Bạn hãy chọn thẻ Kinh doanh.",
    en: "This email/phone number only has a business account. Please choose the Business tab.",
    zh: "该邮箱/手机号只有商家账户，请选择“商家”标签。",
  },
  "err.nameEmpty":    { vi: "Vui lòng nhập họ và tên.", en: "Please enter your full name.", zh: "请输入姓名。" },
  "err.idInvalid": {
    vi: "Email chưa đúng, hoặc số điện thoại chưa đủ 10 chữ số (bắt đầu bằng 0).",
    en: "Invalid email, or the phone number isn't 10 digits starting with 0.",
    zh: "邮箱格式不正确，或手机号不是以 0 开头的 10 位数字。",
  },
  "err.idTaken": {
    vi: "Email/số điện thoại này đã có tài khoản. Bạn hãy đăng nhập.",
    en: "This email/phone number already has an account. Please sign in.",
    zh: "该邮箱/手机号已注册，请直接登录。",
  },
  "err.passShort":    { vi: "Mật khẩu cần ít nhất 8 ký tự.", en: "Password must be at least 8 characters.", zh: "密码至少需要 8 个字符。" },
  "err.passWeak":     { vi: "Mật khẩu cần có cả chữ và số.", en: "Password must contain both letters and numbers.", zh: "密码必须同时包含字母和数字。" },
  "err.passHasId": {
    vi: "Mật khẩu không được chứa email hoặc số điện thoại của bạn.",
    en: "Password must not contain your email or phone number.",
    zh: "密码不能包含你的邮箱或手机号。",
  },
  "err.passCommon":   { vi: "Mật khẩu này quá dễ đoán. Bạn hãy chọn mật khẩu khác.", en: "This password is too easy to guess. Please choose another.", zh: "该密码太容易被猜到，请换一个。" },
  "err.passSame":     { vi: "Mật khẩu mới phải khác mật khẩu hiện tại.", en: "The new password must differ from the current one.", zh: "新密码不能与当前密码相同。" },
  "err.passEmpty":    { vi: "Vui lòng nhập mật khẩu hiện tại.", en: "Please enter your current password.", zh: "请输入当前密码。" },
  "err.currentWrong": { vi: "Mật khẩu hiện tại không đúng.", en: "Current password is incorrect.", zh: "当前密码不正确。" },
  "err.triesLeft":    { vi: "Còn {n} lần thử.", en: "Tries left: {n}.", zh: "还可尝试 {n} 次。" },
  "err.locked": {
    vi: "Bạn đã nhập sai quá nhiều lần. Hãy thử lại sau {m} phút.",
    en: "Too many wrong attempts. Try again in {m} min.",
    zh: "错误次数过多，请在 {m} 分钟后重试。",
  },
  "err.passMismatch": { vi: "Mật khẩu nhập lại không khớp.", en: "Passwords don't match.", zh: "两次输入的密码不一致。" },
  "err.storage": {
    vi: "Trình duyệt đang chặn lưu dữ liệu (ví dụ tab ẩn danh), chưa tạo được tài khoản.",
    en: "Your browser is blocking storage (e.g. a private tab), so the account couldn't be created.",
    zh: "浏览器禁止保存数据（例如无痕模式），无法创建账户。",
  },
  "err.crypto": {
    vi: "Trình duyệt chưa hỗ trợ mã hoá mật khẩu. Hãy mở trang qua https hoặc localhost.",
    en: "This browser can't encrypt passwords here. Please open the site over https or localhost.",
    zh: "当前浏览器无法加密密码，请通过 https 或 localhost 打开网站。",
  },

  // ----- Footer -----
  "footer.love":    { vi: "yêu thương", en: "love", zh: "爱" },
  "footer.seller":  { vi: "Người bán", en: "Seller", zh: "卖家入口" },
  "seller.loading": { vi: "Đang mở trang người bán...", en: "Opening the seller page...", zh: "正在打开卖家页面..." },
  "seller.loadError": {
    vi: "Không tải được trang người bán. Hãy kiểm tra mạng rồi tải lại trang.",
    en: "Couldn't load the seller page. Check your connection and reload.",
    zh: "无法加载卖家页面，请检查网络后刷新。",
  },
  "footer.photos":  { vi: "Ảnh:", en: "Photos:", zh: "图片：" },

  // ----- Giỏ hàng -----
  "cart.title":       { vi: "Giỏ hàng", en: "Cart", zh: "购物车" },
  "cart.close":       { vi: "Đóng giỏ hàng", en: "Close cart", zh: "关闭购物车" },
  "cart.empty":       { vi: "Giỏ hàng đang trống.", en: "Your cart is empty.", zh: "购物车是空的。" },
  "cart.checkout":    { vi: "Đặt hàng", en: "Place order", zh: "下单" },
  "cart.sizeOption":  { vi: "Size {s}", en: "Size {s}", zh: "{s} 码" },
  "cart.sizeOf":      { vi: "Size của {name}", en: "Size for {name}", zh: "{name}的尺码" },
  "cart.less":        { vi: "Bớt 1 {name}", en: "Remove one {name}", zh: "减少一件{name}" },
  "cart.more":        { vi: "Thêm 1 {name}", en: "Add one {name}", zh: "增加一件{name}" },
  "cart.missingSize": { vi: "Vui lòng chọn size cho: {items}.", en: "Please choose a size for: {items}.", zh: "请为以下商品选择尺码：{items}。" },
  "common.total":     { vi: "Tổng cộng", en: "Total", zh: "合计" },
  "common.close":     { vi: "Đóng", en: "Close", zh: "关闭" },

  // ----- Đặt hàng -----
  "checkout.title":   { vi: "Đặt hàng", en: "Checkout", zh: "提交订单" },
  "checkout.name":    { vi: "Họ và tên *", en: "Full name *", zh: "姓名 *" },
  "checkout.phone":   { vi: "Số điện thoại *", en: "Phone number *", zh: "手机号 *" },
  "checkout.phoneRule": { vi: "Số điện thoại gồm 10 chữ số, bắt đầu bằng 0", en: "10-digit phone number starting with 0", zh: "以 0 开头的 10 位手机号" },
  "checkout.address": { vi: "Địa chỉ giao hàng *", en: "Shipping address *", zh: "收货地址 *" },
  "checkout.note":    { vi: "Ghi chú", en: "Note", zh: "备注" },
  "checkout.noteExample": { vi: "Ví dụ: giao giờ hành chính", en: "e.g. deliver during office hours", zh: "例如：工作时间送货" },
  "checkout.payment": { vi: "Thanh toán", en: "Payment", zh: "支付方式" },
  "pay.cod":          { vi: "Thanh toán khi nhận hàng (COD)", en: "Cash on delivery (COD)", zh: "货到付款（COD）" },
  "pay.bank":         { vi: "Chuyển khoản ngân hàng", en: "Bank transfer", zh: "银行转账" },
  "checkout.voucher": { vi: "Mã voucher", en: "Voucher code", zh: "优惠码" },
  "checkout.voucherHint": { vi: "Nhập hoặc dán mã", en: "Enter or paste a code", zh: "输入或粘贴优惠码" },
  "checkout.apply":   { vi: "Áp dụng", en: "Apply", zh: "使用" },
  "checkout.removeVoucher": { vi: "Bỏ mã", en: "Remove", zh: "取消使用" },
  "checkout.voucherEmpty": { vi: "Bạn chưa nhập mã.", en: "Please enter a code.", zh: "请输入优惠码。" },
  "checkout.voucherWrong": { vi: "Mã không đúng, bạn kiểm tra lại nhé.", en: "That code isn't valid. Please check it.", zh: "优惠码无效，请检查后重试。" },
  "checkout.voucherExpired": { vi: "Mã này đã hết hạn.", en: "This code has expired.", zh: "该优惠码已过期。" },
  "checkout.voucherCategory": {
    vi: "Mã này chỉ dùng cho {cat}, đơn của bạn chưa có món nào thuộc mục này.",
    en: "This code is for {cat} only, and your order has none.",
    zh: "该优惠码仅限{cat}，你的订单中没有此类商品。",
  },
  "checkout.voucherMin": {
    vi: "Mã này cần đơn từ {min}, bạn mua thêm {gap} nữa nhé.",
    en: "This code needs an order of {min} or more. Add {gap} more to use it.",
    zh: "该优惠码需订单满 {min}，再买 {gap} 即可使用。",
  },
  "checkout.voucherMinCat": {
    vi: "Mã này cần {cat} trong đơn từ {min}, bạn mua thêm {gap} nữa nhé.",
    en: "This code needs {min} or more of {cat}. Add {gap} more to use it.",
    zh: "该优惠码需{cat}满 {min}，再买 {gap} 即可使用。",
  },
  "checkout.voucherOk": { vi: "Đã áp dụng {code}: giảm {v}.", en: "{code} applied: {v} off.", zh: "已使用 {code}，立减 {v}。" },
  "checkout.subtotal": { vi: "Tạm tính", en: "Subtotal", zh: "小计" },
  "checkout.discount": { vi: "Voucher {code}", en: "Voucher {code}", zh: "优惠券 {code}" },
  "checkout.confirm":{ vi: "Xác nhận đặt hàng", en: "Confirm order", zh: "确认下单" },
  "checkout.success": { vi: "Đặt hàng thành công!", en: "Order placed!", zh: "下单成功！" },
  "checkout.code":    { vi: "Mã đơn hàng:", en: "Order code:", zh: "订单号：" },
  "checkout.demo": {
    vi: "Đây là bản thử nghiệm: đơn hàng chưa được gửi tới cửa hàng.",
    en: "This is a demo: the order has not been sent to the shop.",
    zh: "这是演示版：订单尚未发送给店铺。",
  },
  "order.size":       { vi: " (size {s})", en: " (size {s})", zh: "（{s} 码）" },
  "order.voucher":    { vi: "Voucher {code}: −{v}", en: "Voucher {code}: −{v}", zh: "优惠券 {code}：−{v}" },
  "order.total":      { vi: "Tổng cộng: {v}", en: "Total: {v}", zh: "合计：{v}" },
  "order.recipient":  { vi: "Người nhận: {v}", en: "Recipient: {v}", zh: "收货人：{v}" },
  "order.address":    { vi: "Địa chỉ: {v}", en: "Address: {v}", zh: "地址：{v}" },
  "order.note":       { vi: "Ghi chú: {v}", en: "Note: {v}", zh: "备注：{v}" },
  "order.payment":    { vi: "Thanh toán: {v}", en: "Payment: {v}", zh: "支付方式：{v}" },

  // ----- Hồ sơ -----
  "profile.close":    { vi: "Đóng hồ sơ", en: "Close profile", zh: "关闭资料" },
  "profile.photoAlt": { vi: "Ảnh đại diện", en: "Profile photo", zh: "头像" },
  "profile.choose":   { vi: "Chọn ảnh", en: "Choose photo", zh: "选择照片" },
  "profile.remove":   { vi: "Xóa ảnh", en: "Remove photo", zh: "删除照片" },
  "profile.name":     { vi: "Tên hiển thị", en: "Display name", zh: "显示名称" },
  "profile.note": {
    vi: "Ảnh và tên chỉ được lưu trên trình duyệt của bạn, không gửi đi đâu cả.",
    en: "Your photo and name are saved only in your browser and never sent anywhere.",
    zh: "照片和名称仅保存在你的浏览器中，不会发送到任何地方。",
  },
  "profile.save":     { vi: "Lưu hồ sơ", en: "Save profile", zh: "保存资料" },
};

// Lấy chữ theo ngôn ngữ đang chọn (thiếu bản dịch thì dùng tiếng Việt)
function t(key, vars = {}) {
  const entry = TEXT[key];
  if (!entry) {
    console.warn("i18n: thiếu chữ cho khoá", key);
    return key;
  }
  const value = entry[lang] ?? entry.vi;
  if (typeof value === "function") return value(vars);
  return value.replace(/\{(\w+)\}/g, (_, name) => vars[name] ?? "");
}

// Chữ của sản phẩm p: field = "name" | "alt" | "desc"; code = mã ngôn ngữ (mặc định: đang chọn)
function productText(p, field, code = lang) {
  return p[field]?.[code] || p[field]?.vi || "";
}
