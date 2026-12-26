// =========================================================
// Veltra Atelier – products.js: toàn bộ sản phẩm của shop
//
// Khách thấy đúng những gì có trong file này. Trang người bán (#nguoi-ban, admin.js) chỉ lưu thay đổi
// trên trình duyệt của người bán, không ghi vào đây.
//
//   id:       mã sản phẩm, nằm trong link #san-pham/<id> (không đổi sau khi đã bán)
//   category: mã danh mục (CATEGORIES trong script.js)
//   price:    giá gốc, đồng
//   isNew:    true = có nhãn "Mới" và hiện ở "Hàng mới về"
//   sold:     số đã bán (không hiện cho khách): trang Sản phẩm (#san-pham) xếp món bán chạy lên đầu; bỏ trường này = 0
//   color:    mã màu (COLORS trong script.js)
//   kind:     loại ("kind.<mã>" trong i18n.js, hoặc tên loại tự đặt)
//   sizes:    các size; bỏ trường này = sản phẩm không có size
//   image:    tên ảnh trong images/products/ và images/products/large/; bỏ trường này = dùng id
//   name, alt (mô tả ảnh), desc: chữ theo ngôn ngữ; thiếu en / zh thì hiện bản tiếng Việt
// =========================================================
const SHOP_PRODUCTS = [
  {
    "id": "ao-len-moc",
    "category": "quan-ao",
    "price": 359000,
    "isNew": true,
    "sold": 412,
    "color": "kem",
    "sizes": ["S","M","L"],
    "name": {"vi":"Áo choàng len móc","en":"Crochet knit poncho","zh":"钩针针织披肩"},
    "alt": {"vi":"Áo choàng len móc màu kem treo trên móc gỗ","en":"Cream crochet knit poncho on a wooden hanger","zh":"挂在木衣架上的米色钩针针织披肩"},
    "desc": {"vi":"Áo choàng len móc tay dáng poncho, sợi cotton mềm màu kem. Khoác ngoài áo thun hay váy hai dây đều xinh, hợp những ngày se lạnh.","en":"Hand-crocheted poncho in soft cream cotton yarn. Lovely over a tee or a slip dress, perfect for cool days.","zh":"手工钩织斗篷式披肩，采用柔软的米色棉线。搭配T恤或吊带裙都很好看，适合微凉的日子。"}
  },
  {
    "id": "ao-thun-trang",
    "category": "quan-ao",
    "price": 149000,
    "isNew": false,
    "sold": 1846,
    "color": "trang",
    "sizes": ["S","M","L","XL"],
    "name": {"vi":"Áo thun trắng basic","en":"Basic white tee","zh":"基础款白色T恤"},
    "alt": {"vi":"Người mặc áo thun trắng trơn","en":"Person wearing a plain white T-shirt","zh":"身穿纯白T恤的人"},
    "desc": {"vi":"Áo thun cotton 100% dày dặn, cổ tròn bo gọn, form vừa vặn. Món cơ bản dễ phối nhất trong tủ đồ.","en":"Heavyweight 100% cotton tee with a neat crew neck and a regular fit. The easiest basic to style in your wardrobe.","zh":"100% 纯棉厚实面料，圆领利落，版型合身。衣橱里最百搭的基础单品。"}
  },
  {
    "id": "ao-khoac-da",
    "category": "quan-ao",
    "price": 899000,
    "isNew": false,
    "sold": 238,
    "color": "den",
    "sizes": ["M","L","XL"],
    "name": {"vi":"Áo khoác da biker","en":"Leather biker jacket","zh":"机车皮夹克"},
    "alt": {"vi":"Áo khoác da đen kiểu biker treo trên móc","en":"Black leather biker jacket on a hanger","zh":"挂在衣架上的黑色机车皮夹克"},
    "desc": {"vi":"Áo khoác da kiểu biker với khóa kéo lệch và đinh tán bạc. Da mềm, lót trong thoáng, mặc cá tính quanh năm.","en":"Biker-style leather jacket with an asymmetric zip and silver studs. Soft leather and a breathable lining – bold all year round.","zh":"机车风格皮夹克，斜拉链搭配银色铆钉。皮质柔软，内衬透气，一年四季都很有个性。"}
  },
  {
    "id": "ao-bomber",
    "category": "quan-ao",
    "price": 549000,
    "isNew": true,
    "sold": 365,
    "color": "cam",
    "sizes": ["S","M","L"],
    "name": {"vi":"Áo bomber cam đất","en":"Terracotta bomber jacket","zh":"赭橙色飞行员夹克"},
    "alt": {"vi":"Áo bomber màu cam đất treo trên móc","en":"Terracotta bomber jacket on a hanger","zh":"挂在衣架上的赭橙色飞行员夹克"},
    "desc": {"vi":"Áo bomber vải dù nhẹ màu cam đất, bo cổ và tay áo co giãn. Có túi trong tiện lợi, chống gió nhẹ.","en":"Lightweight nylon bomber in terracotta with stretch rib collar and cuffs. Handy inner pocket and light wind protection.","zh":"轻薄尼龙面料飞行员夹克，赭橙色，领口和袖口为弹力罗纹。带实用内袋，可轻度防风。"}
  },
  {
    "id": "so-mi-denim",
    "category": "quan-ao",
    "price": 329000,
    "isNew": false,
    "sold": 521,
    "color": "xanh",
    "sizes": ["S","M","L","XL"],
    "name": {"vi":"Sơ mi denim chấm bi","en":"Polka-dot denim shirt","zh":"波点牛仔衬衫"},
    "alt": {"vi":"Áo sơ mi denim xanh họa tiết chấm nhỏ treo trên tường","en":"Blue denim shirt with a small dot print hanging on a wall","zh":"挂在墙上的蓝色小波点牛仔衬衫"},
    "desc": {"vi":"Sơ mi denim mỏng họa tiết chấm nhỏ, tay dài có thể xắn. Mặc riêng hoặc khoác ngoài đều hợp.","en":"Lightweight denim shirt with a small dot print and long sleeves you can roll up. Wear it on its own or as a light layer.","zh":"轻薄牛仔衬衫，小波点印花，长袖可卷起。单穿或当外搭都合适。"}
  },
  {
    "id": "quan-jogger",
    "category": "quan-ao",
    "price": 279000,
    "isNew": true,
    "sold": 978,
    "color": "hong",
    "sizes": ["S","M"],
    "name": {"vi":"Quần jogger hồng phấn","en":"Blush pink joggers","zh":"浅粉色束脚裤"},
    "alt": {"vi":"Quần jogger màu hồng phấn bo gấu","en":"Blush pink joggers with cuffed ankles","zh":"裤脚收口的浅粉色束脚裤"},
    "desc": {"vi":"Quần jogger vải lụa mềm màu hồng phấn, lưng chun thoải mái, bo gấu gọn gàng. Thanh lịch mà vẫn dễ chịu.","en":"Soft silky joggers in blush pink with a comfy elastic waist and neat cuffed ankles. Elegant yet relaxed.","zh":"柔滑面料束脚裤，浅粉色，松紧腰舒适，裤脚收口利落。优雅又自在。"}
  },
  {
    "id": "ao-len-nau",
    "category": "quan-ao",
    "price": 399000,
    "isNew": true,
    "sold": 447,
    "color": "nau",
    "sizes": ["S","M","L"],
    "name": {"vi":"Áo len dệt kim nâu","en":"Brown knit sweater","zh":"棕色针织毛衣"},
    "alt": {"vi":"Áo len dệt kim màu nâu treo trên móc trắng","en":"Brown knit sweater on a white hanger","zh":"挂在白色衣架上的棕色针织毛衣"},
    "desc": {"vi":"Áo len cổ tròn dáng rộng, sợi len pha mềm và ấm màu nâu hạt dẻ. Mặc riêng hay khoác ngoài sơ mi đều đẹp những ngày se lạnh.","en":"Relaxed crew-neck sweater in a soft, warm chestnut-brown wool blend. Wear it alone or over a shirt on chilly days.","zh":"宽松圆领毛衣，栗棕色混纺羊毛柔软保暖。单穿或叠穿衬衫都好看，适合微凉的日子。"}
  },
  {
    "id": "ao-kimono-hoa",
    "category": "quan-ao",
    "price": 489000,
    "isNew": true,
    "sold": 189,
    "color": "do",
    "sizes": ["S","M","L"],
    "name": {"vi":"Áo khoác kimono hoa đỏ","en":"Red floral kimono jacket","zh":"红色印花和服外套"},
    "alt": {"vi":"Áo kimono nền đỏ in hoa trắng hồng, tay rộng","en":"Red kimono with white and pink flowers and wide sleeves","zh":"红底白粉花卉宽袖和服"},
    "desc": {"vi":"Áo khoác kimono vải mềm rủ, nền đỏ in hoa lớn, tay rộng thoải mái. Khoác ngoài áo hai dây và quần jean là có ngay bộ đồ dạo phố nổi bật.","en":"Soft, flowing kimono jacket with large flowers on red and roomy sleeves. Throw it over a cami and jeans for a standout street look.","zh":"垂坠柔软的和服外套，红底大花图案，宽松袖型。搭配吊带和牛仔裤，就是吸睛的街头造型。"}
  },
  {
    "id": "quan-jean-dung",
    "category": "quan-ao",
    "price": 429000,
    "isNew": false,
    "sold": 734,
    "color": "xanh",
    "sizes": ["S","M","L","XL"],
    "name": {"vi":"Quần jean ống đứng","en":"Straight-leg jeans","zh":"直筒牛仔裤"},
    "alt": {"vi":"Quần jean xanh đậm ống đứng trải phẳng trên vải trắng","en":"Dark blue straight-leg jeans laid flat on white fabric","zh":"平铺在白布上的深蓝色直筒牛仔裤"},
    "desc": {"vi":"Quần jean denim xanh đậm, cạp vừa, ống đứng không bó. Vải dày dặn mà vẫn mềm, mặc càng lâu càng đẹp màu.","en":"Dark blue denim with a mid rise and a straight, relaxed leg. Sturdy yet soft, and the colour only gets better with wear.","zh":"深蓝色丹宁，中腰直筒不紧身。面料厚实又柔软，越穿颜色越有味道。"}
  },
  {
    "id": "blazer-den",
    "category": "quan-ao",
    "price": 790000,
    "isNew": false,
    "sold": 156,
    "color": "den",
    "sizes": ["S","M","L","XL"],
    "name": {"vi":"Áo blazer đen","en":"Black blazer","zh":"黑色西装外套"},
    "alt": {"vi":"Áo blazer đen treo trên móc trước vách gỗ","en":"Black blazer on a hanger against a log wall","zh":"挂在木墙前的黑色西装外套"},
    "desc": {"vi":"Blazer đen hai khuy, vai đứng dáng, lót trong mượt. Đi làm mặc cùng quần tây, đi chơi khoác ngoài áo thun và jean đều hợp.","en":"Two-button black blazer with structured shoulders and a smooth lining. Pair it with trousers for work or throw it over a tee and jeans.","zh":"双扣黑色西装外套，肩线挺括，内衬顺滑。上班配西裤，休闲搭T恤牛仔裤都合适。"}
  },
  {
    "id": "kinh-ram-tron",
    "category": "phu-kien",
    "price": 289000,
    "isNew": true,
    "sold": 612,
    "color": "vang",
    "kind": "kinh",
    "name": {"vi":"Kính râm gọng tròn","en":"Round sunglasses","zh":"圆框太阳镜"},
    "alt": {"vi":"Kính râm gọng tròn mảnh màu vàng, tròng xanh rêu","en":"Round sunglasses with a thin gold frame and moss-green lenses","zh":"细金色圆框、墨绿色镜片的太阳镜"},
    "desc": {"vi":"Kính râm gọng kim loại mảnh màu vàng, tròng xanh rêu chống tia UV400. Dáng tròn cổ điển hợp nhiều khuôn mặt.","en":"Thin gold metal frame with moss-green UV400 lenses. A classic round shape that suits many face types.","zh":"纤细金色金属镜框，墨绿色 UV400 防紫外线镜片。经典圆框，适合多种脸型。"}
  },
  {
    "id": "mu-luoi-trai",
    "category": "phu-kien",
    "price": 159000,
    "isNew": false,
    "sold": 1105,
    "color": "xam",
    "kind": "mu",
    "name": {"vi":"Mũ lưỡi trai wash","en":"Washed baseball cap","zh":"水洗棒球帽"},
    "alt": {"vi":"Mũ lưỡi trai vải màu xám bạc","en":"Silver-gray cotton baseball cap","zh":"银灰色棉质棒球帽"},
    "desc": {"vi":"Mũ lưỡi trai vải cotton wash màu xám bạc, khóa điều chỉnh phía sau. Mang lại vẻ phóng khoáng, bụi bặm.","en":"Washed cotton cap in silver gray with an adjustable back strap. Easygoing and effortlessly cool.","zh":"水洗棉棒球帽，银灰色，后部可调节。随性又酷感十足。"}
  },
  {
    "id": "dong-ho-day-da",
    "category": "phu-kien",
    "price": 1290000,
    "isNew": false,
    "sold": 97,
    "color": "nau",
    "kind": "dong-ho",
    "name": {"vi":"Đồng hồ dây da tối giản","en":"Minimalist leather watch","zh":"极简皮带手表"},
    "alt": {"vi":"Tay cầm đồng hồ mặt trắng dây da nâu","en":"Hand holding a white-dial watch with a brown leather strap","zh":"手持白色表盘、棕色皮表带的手表"},
    "desc": {"vi":"Đồng hồ mặt trắng tối giản, máy quartz, dây da thật mềm. Mặt kính chống trầy, chống nước nhẹ.","en":"Minimalist white dial, quartz movement and a soft genuine leather strap. Scratch-resistant glass and light water resistance.","zh":"极简白色表盘，石英机芯，柔软真皮表带。表镜耐刮，日常防水。"}
  },
  {
    "id": "balo-xanh-navy",
    "category": "phu-kien",
    "price": 459000,
    "isNew": false,
    "sold": 288,
    "color": "xanh",
    "kind": "tui",
    "name": {"vi":"Balo vải xanh navy","en":"Navy canvas backpack","zh":"藏青色帆布双肩包"},
    "alt": {"vi":"Balo vải màu xanh navy dựng trên sàn","en":"Navy canvas backpack standing on the floor","zh":"立在地上的藏青色帆布双肩包"},
    "desc": {"vi":"Balo vải canvas chống thấm màu xanh navy, có ngăn đựng laptop 14 inch. Gọn nhẹ cho đi học, đi làm.","en":"Water-resistant navy canvas backpack with a 14-inch laptop sleeve. Light and compact for school or work.","zh":"防泼水藏青色帆布双肩包，内设 14 英寸电脑隔层。轻便小巧，上学上班都适合。"}
  },
  {
    "id": "tui-xach-do",
    "category": "phu-kien",
    "price": 989000,
    "isNew": true,
    "sold": 143,
    "color": "do",
    "kind": "tui",
    "name": {"vi":"Túi xách da đỏ","en":"Red leather handbag","zh":"红色皮革手提包"},
    "alt": {"vi":"Túi xách da màu đỏ cam có quai cầm","en":"Red-orange leather handbag with a top handle","zh":"带提手的橙红色皮革手提包"},
    "desc": {"vi":"Túi xách da màu đỏ cam, khóa kim loại sang trọng, kèm dây đeo chéo. Điểm nhấn nổi bật cho trang phục tối màu.","en":"Red-orange leather handbag with an elegant metal clasp and a crossbody strap. A standout accent for darker outfits.","zh":"橙红色皮革手提包，配精致金属扣，附斜挎肩带。为深色穿搭增添亮点。"}
  },
  {
    "id": "tui-may-cam",
    "category": "phu-kien",
    "price": 529000,
    "isNew": false,
    "sold": 201,
    "color": "cam",
    "kind": "tui",
    "name": {"vi":"Túi mây quai da","en":"Rattan bag with leather strap","zh":"皮带藤编包"},
    "alt": {"vi":"Túi đan mây màu cam đất với nắp da","en":"Terracotta woven rattan bag with a leather flap","zh":"带皮革翻盖的赭橙色藤编包"},
    "desc": {"vi":"Túi đan mây thủ công phối nắp và quai da, mang hơi thở mùa hè. Đủ rộng cho điện thoại, ví và son.","en":"Handwoven rattan bag with a leather flap and strap – a breath of summer. Roomy enough for your phone, wallet and lipstick.","zh":"手工藤编包，搭配皮革翻盖和背带，满满夏日气息。可放下手机、钱包和口红。"}
  },
  {
    "id": "kinh-mat-meo",
    "category": "phu-kien",
    "price": 319000,
    "isNew": true,
    "sold": 336,
    "color": "den",
    "kind": "kinh",
    "name": {"vi":"Kính mắt mèo kèm tròng râm","en":"Cat-eye glasses with clip-on shades","zh":"猫眼框眼镜（附夹片墨镜）"},
    "alt": {"vi":"Gọng kính mắt mèo màu đen và miếng tròng râm kẹp rời","en":"Black cat-eye frames with a separate clip-on sun lens","zh":"黑色猫眼镜框和可拆卸夹片墨镜"},
    "desc": {"vi":"Gọng kính mắt mèo nhựa đen bóng, đi kèm miếng tròng râm kẹp nam châm. Trong nhà đeo kính thường, ra nắng gắn tròng râm vào là xong.","en":"Glossy black cat-eye frames with a magnetic clip-on sun lens. Wear them plain indoors and snap on the shades when you step into the sun.","zh":"亮黑色猫眼镜框，附磁吸夹片墨镜。室内当普通眼镜，出门晒太阳时夹上墨镜片即可。"}
  },
  {
    "id": "mu-beret-do",
    "category": "phu-kien",
    "price": 189000,
    "isNew": true,
    "sold": 274,
    "color": "do",
    "kind": "mu",
    "name": {"vi":"Mũ beret dạ đỏ","en":"Red felt beret","zh":"红色呢料贝雷帽"},
    "alt": {"vi":"Mũ beret màu đỏ đội trên đầu ma-nơ-canh đen","en":"Red beret on a black mannequin head","zh":"戴在黑色模特头上的红色贝雷帽"},
    "desc": {"vi":"Mũ beret dạ len mềm màu đỏ tươi, viền trong êm. Điểm một chút màu cho bộ đồ mùa lạnh, đội lệch kiểu Pháp rất xinh.","en":"Soft wool-felt beret in bright red with a comfortable inner band. Adds a pop of colour to winter outfits; wear it tilted for a French touch.","zh":"柔软的鲜红色羊毛呢贝雷帽，内圈舒适。为冬日穿搭增添一抹亮色，斜戴更有法式味道。"}
  },
  {
    "id": "dong-ho-mat-xanh",
    "category": "phu-kien",
    "price": 1590000,
    "isNew": false,
    "sold": 64,
    "color": "vang",
    "kind": "dong-ho",
    "name": {"vi":"Đồng hồ mặt xanh lục","en":"Emerald-dial watch","zh":"祖母绿表盘手表"},
    "alt": {"vi":"Đồng hồ dây kim loại vàng, mặt số xanh lục, đặt trên đế đá","en":"Gold-tone watch with an emerald dial on a stone stand","zh":"放在石质表座上的金色钢带祖母绿表盘手表"},
    "desc": {"vi":"Đồng hồ dây kim loại mạ vàng, mặt số xanh lục ánh kim với viền đính đá. Máy quartz chính xác, hợp cả đi làm lẫn dự tiệc.","en":"Gold-tone bracelet watch with a shimmering emerald dial and a stone-set bezel. Precise quartz movement, right for the office or a party.","zh":"金色钢带腕表，祖母绿光泽表盘配镶钻表圈。石英机芯走时精准，上班赴宴都适合。"}
  },
  {
    "id": "tui-deo-cheo-den",
    "category": "phu-kien",
    "price": 690000,
    "isNew": false,
    "sold": 219,
    "color": "den",
    "kind": "tui",
    "name": {"vi":"Túi đeo chéo da đen","en":"Black leather crossbody bag","zh":"黑色皮质斜挎包"},
    "alt": {"vi":"Túi đeo chéo nhỏ màu đen có khóa kéo, nền trắng","en":"Small black zip-top crossbody bag on a white background","zh":"白色背景上的黑色拉链小斜挎包"},
    "desc": {"vi":"Túi đeo chéo da đen gọn nhẹ, hai ngăn khóa kéo, dây đeo chỉnh được độ dài. Vừa điện thoại, ví và chìa khóa cho những ngày ra ngoài.","en":"Compact black leather crossbody with two zip compartments and an adjustable strap. Fits your phone, wallet and keys for days out.","zh":"小巧的黑色皮质斜挎包，两个拉链隔层，肩带长度可调。装得下手机、钱包和钥匙，出门很方便。"}
  },
  {
    "id": "sneaker-chunky",
    "category": "giay-dep",
    "price": 790000,
    "isNew": true,
    "sold": 503,
    "color": "xam",
    "sizes": ["36","37","38","39","40","41","42"],
    "name": {"vi":"Sneaker đế chunky","en":"Chunky sneakers","zh":"厚底运动鞋"},
    "alt": {"vi":"Đôi sneaker đế dày phối màu đặt trên bục trắng","en":"Chunky color-block sneakers on a white stand","zh":"放在白色展台上的拼色厚底运动鞋"},
    "desc": {"vi":"Sneaker đế chunky phối màu trẻ trung, đệm êm, tăng chiều cao khoảng 5cm. Hợp với jogger hay chân váy ngắn.","en":"Chunky-sole sneakers in youthful colors with soft cushioning and about 5 cm of extra height. Great with joggers or a short skirt.","zh":"厚底运动鞋，配色年轻，缓震舒适，增高约 5 厘米。搭配束脚裤或短裙都很合适。"}
  },
  {
    "id": "sneaker-trang-be",
    "category": "giay-dep",
    "price": 650000,
    "isNew": false,
    "sold": 688,
    "color": "trang",
    "sizes": ["36","37","38","39","40","41","42","43"],
    "name": {"vi":"Sneaker trắng phối be","en":"White & beige sneakers","zh":"白色拼米色运动鞋"},
    "alt": {"vi":"Sneaker trắng phối da lộn màu be trên nền cam","en":"White sneakers with beige suede on an orange background","zh":"橙色背景上的白色拼米色麂皮运动鞋"},
    "desc": {"vi":"Sneaker da trắng phối da lộn màu be, đế cao su bám tốt. Kiểu dáng tối giản, đi cả ngày không mỏi.","en":"White leather sneakers with beige suede panels and a grippy rubber sole. Minimal design, comfy all day.","zh":"白色皮革拼米色麂皮运动鞋，橡胶鞋底抓地力强。设计简约，久穿不累。"}
  },
  {
    "id": "boots-da-nau",
    "category": "giay-dep",
    "price": 1190000,
    "isNew": false,
    "sold": 132,
    "color": "nau",
    "sizes": ["39","40","41","42","43"],
    "name": {"vi":"Boots da cổ lửng","en":"Leather ankle boots","zh":"皮革短靴"},
    "alt": {"vi":"Đôi boots da nâu sẫm cổ lửng trên nền tối","en":"Dark brown leather ankle boots on a dark background","zh":"深色背景上的深棕色皮革短靴"},
    "desc": {"vi":"Boots da bò cổ lửng màu nâu sẫm, buộc dây, đế chống trơn. Bền bỉ và càng mang càng đẹp.","en":"Dark brown cowhide ankle boots with laces and a non-slip sole. Durable, and they only get better with wear.","zh":"深棕色牛皮系带短靴，防滑鞋底。经久耐穿，越穿越有味道。"}
  },
  {
    "id": "cao-got-den",
    "category": "giay-dep",
    "price": 690000,
    "isNew": true,
    "sold": 267,
    "color": "den",
    "sizes": ["35","36","37","38","39"],
    "name": {"vi":"Giày cao gót mũi nhọn","en":"Pointed-toe heels","zh":"尖头高跟鞋"},
    "alt": {"vi":"Tay cầm chiếc giày cao gót đen mũi nhọn","en":"Hand holding a black pointed-toe high heel","zh":"手持一只黑色尖头高跟鞋"},
    "desc": {"vi":"Giày cao gót mũi nhọn da đen bóng, gót 8cm thanh mảnh. Món không thể thiếu cho những dịp quan trọng.","en":"Glossy black leather pointed-toe heels with a slim 8 cm heel. A must-have for special occasions.","zh":"黑色亮面皮革尖头高跟鞋，8 厘米细跟。重要场合必备单品。"}
  },
  {
    "id": "giay-monk-nau",
    "category": "giay-dep",
    "price": 1090000,
    "isNew": false,
    "sold": 88,
    "color": "nau",
    "sizes": ["39","40","41","42","43"],
    "name": {"vi":"Giày monk strap da","en":"Leather monk-strap shoes","zh":"皮革孟克鞋"},
    "alt": {"vi":"Đôi giày da nâu khóa monk strap trên sàn gỗ","en":"Brown leather monk-strap shoes on a wooden floor","zh":"木地板上的棕色皮革孟克鞋"},
    "desc": {"vi":"Giày monk strap da nâu với hai khóa cài, đế da thủ công. Lịch lãm cho công sở và tiệc tối.","en":"Brown leather monk-strap shoes with double buckles and a handcrafted leather sole. Smart for the office and evening events.","zh":"棕色皮革双扣孟克鞋，手工皮革鞋底。适合通勤和晚宴，绅士有型。"}
  },
  {
    "id": "cao-got-hoa-tiet",
    "category": "giay-dep",
    "price": 750000,
    "isNew": false,
    "sold": 121,
    "color": "xanh",
    "sizes": ["35","36","37","38","39"],
    "name": {"vi":"Cao gót họa tiết nhiệt đới","en":"Tropical print heels","zh":"热带印花高跟鞋"},
    "alt": {"vi":"Đôi giày cao gót họa tiết lá nhiệt đới trên nền xanh","en":"Tropical leaf print high heels on a green background","zh":"绿色背景上的热带叶片印花高跟鞋"},
    "desc": {"vi":"Giày cao gót họa tiết lá nhiệt đới rực rỡ, gót 9cm. Làm bừng sáng một bộ trang phục đơn sắc.","en":"Vibrant tropical leaf print heels with a 9 cm heel. Brightens up any monochrome outfit.","zh":"鲜艳的热带叶片印花高跟鞋，9 厘米鞋跟。为单色穿搭瞬间增色。"}
  },
  {
    "id": "chelsea-da-lon",
    "category": "giay-dep",
    "price": 1250000,
    "isNew": true,
    "sold": 109,
    "color": "cam",
    "sizes": ["39","40","41","42","43"],
    "name": {"vi":"Chelsea boots da lộn","en":"Suede Chelsea boots","zh":"麂皮切尔西靴"},
    "alt": {"vi":"Đôi chelsea boots da lộn màu bò trên nền vải xanh navy","en":"Tan suede Chelsea boots on navy fabric","zh":"深蓝布面上的驼色麂皮切尔西靴"},
    "desc": {"vi":"Chelsea boots da lộn màu bò, thun co giãn hai bên, đế crepe sáng màu êm chân. Xỏ vào là đi, hợp quần jean lẫn quần tây.","en":"Tan suede Chelsea boots with elastic side panels and a light, cushioned crepe sole. Slip on and go; great with jeans or trousers.","zh":"驼色麂皮切尔西靴，两侧松紧设计，浅色绉胶底柔软舒适。一穿即走，配牛仔裤或西裤都好看。"}
  },
  {
    "id": "dep-xo-ngon-da",
    "category": "giay-dep",
    "price": 420000,
    "isNew": false,
    "sold": 395,
    "color": "den",
    "sizes": ["36","37","38","39","40","41","42","43"],
    "name": {"vi":"Dép xỏ ngón da","en":"Leather toe-post sandals","zh":"皮质夹趾凉鞋"},
    "alt": {"vi":"Đôi dép xỏ ngón da đen có quai nâu trên băng ghế sọc trắng","en":"Black leather toe-post sandals with brown straps on a white slatted bench","zh":"白色条纹长凳上的黑色棕带皮质夹趾凉鞋"},
    "desc": {"vi":"Dép xỏ ngón da đen, quai ngang phối da nâu, đế lót êm ôm chân. Đi biển hay dạo phố mùa hè đều thoải mái.","en":"Black leather toe-post sandals with a brown leather cross strap and a cushioned, contoured footbed. Comfortable for the beach or summer strolls.","zh":"黑色皮质夹趾凉鞋，横带拼接棕色皮革，鞋垫柔软贴脚。海边度假或夏日逛街都很舒适。"}
  },
  {
    "id": "giay-luoi-nhung",
    "category": "giay-dep",
    "price": 890000,
    "isNew": true,
    "sold": 76,
    "color": "den",
    "sizes": ["38","39","40","41","42","43"],
    "name": {"vi":"Giày lười nhung dệt","en":"Woven velvet loafers","zh":"编织丝绒乐福鞋"},
    "alt": {"vi":"Đôi giày lười nhung đen dệt họa tiết trên mặt bàn trắng","en":"Black patterned velvet loafers on a white surface","zh":"白色桌面上的黑色提花丝绒乐福鞋"},
    "desc": {"vi":"Giày lười nhung đen dệt họa tiết nổi, viền da bóng, lót trong mềm. Một đôi là đủ sang cho tiệc tối và những dịp đặc biệt.","en":"Black velvet loafers with a raised woven pattern, glossy leather trim and a soft lining. Instantly dressy for evenings and special occasions.","zh":"黑色提花丝绒乐福鞋，亮面皮革包边，内里柔软。晚宴和特别场合，一双就足够出彩。"}
  },
  {
    "id": "sneaker-canvas-xam",
    "category": "giay-dep",
    "price": 450000,
    "isNew": false,
    "sold": 842,
    "color": "xam",
    "sizes": ["36","37","38","39","40","41","42","43"],
    "name": {"vi":"Sneaker vải xám viền đỏ","en":"Gray canvas sneakers","zh":"灰色帆布运动鞋"},
    "alt": {"vi":"Một chiếc sneaker vải xám có sọc đỏ trắng ở gót, nền trắng","en":"Gray canvas sneaker with a red and white heel stripe on a white background","zh":"白色背景上的灰色帆布运动鞋，鞋跟有红白条纹"},
    "desc": {"vi":"Sneaker cổ thấp vải canvas xám, gót phối sọc đỏ trắng, đế cao su trắng bám tốt. Nhẹ, thoáng, mang cả ngày không mỏi.","en":"Low-top gray canvas sneakers with a red and white heel stripe and a grippy white rubber sole. Light and breathable for all-day wear.","zh":"灰色低帮帆布鞋，鞋跟红白条纹拼接，白色橡胶底防滑。轻盈透气，穿一整天也不累。"}
  },
  {
    "id": "khan-len-soc",
    "category": "nhieu-hon",
    "price": 249000,
    "isNew": true,
    "sold": 563,
    "color": "nhieu",
    "kind": "khan",
    "name": {"vi":"Khăn len sọc tua rua","en":"Striped fringe scarf","zh":"条纹流苏围巾"},
    "alt": {"vi":"Khăn len sọc nhiều màu có tua rua trên nền tối","en":"Multicolor striped knit scarf with fringe on a dark background","zh":"深色背景上的多色条纹流苏针织围巾"},
    "desc": {"vi":"Khăn len đan sọc nhiều màu với tua rua hai đầu, dài 180cm. Ấm áp mà vẫn nổi bật trong những ngày se lạnh.","en":"Multicolor striped knit scarf with fringe at both ends, 180 cm long. Warm and eye-catching on chilly days.","zh":"多色条纹针织围巾，两端带流苏，长 180 厘米。微凉天气里温暖又出众。"}
  },
  {
    "id": "that-lung-da",
    "category": "nhieu-hon",
    "price": 390000,
    "isNew": false,
    "sold": 476,
    "color": "nau",
    "kind": "that-lung",
    "name": {"vi":"Thắt lưng da bò","en":"Cowhide leather belt","zh":"牛皮腰带"},
    "alt": {"vi":"Thắt lưng da màu nâu bò với khóa kim loại bạc","en":"Brown cowhide leather belt with a silver metal buckle","zh":"带银色金属扣的棕色牛皮腰带"},
    "desc": {"vi":"Thắt lưng da bò nguyên tấm bản 3,5cm, khóa kim loại không gỉ. Hợp với quần jean lẫn quần tây.","en":"Full-grain cowhide belt, 3.5 cm wide, with a stainless metal buckle. Works with jeans and trousers alike.","zh":"整张牛皮腰带，宽 3.5 厘米，不锈钢金属扣。牛仔裤和西裤都能搭。"}
  },
  {
    "id": "vi-da-nau",
    "category": "nhieu-hon",
    "price": 450000,
    "isNew": false,
    "sold": 318,
    "color": "nau",
    "kind": "vi",
    "name": {"vi":"Ví da gập đôi","en":"Bifold leather wallet","zh":"对折皮夹"},
    "alt": {"vi":"Ví da nâu gập đôi trên nền xanh xám","en":"Brown bifold leather wallet on a gray-blue background","zh":"灰蓝色背景上的棕色对折皮夹"},
    "desc": {"vi":"Ví da gập đôi mỏng gọn, 6 ngăn thẻ và 1 ngăn tiền. Da càng dùng càng lên màu đẹp.","en":"Slim bifold leather wallet with 6 card slots and 1 bill compartment. The leather develops a beautiful patina with use.","zh":"轻薄对折皮夹，6 个卡位和 1 个钞票夹层。皮革越用越有光泽。"}
  },
  {
    "id": "tat-hoa-tiet",
    "category": "nhieu-hon",
    "price": 89000,
    "isNew": true,
    "sold": 1327,
    "color": "trang",
    "kind": "tat",
    "name": {"vi":"Tất họa tiết môi đỏ","en":"Red-lips print socks","zh":"红唇印花袜"},
    "alt": {"vi":"Đôi chân mang tất trắng họa tiết đôi môi đỏ","en":"Feet in white socks with a red-lips print","zh":"穿着红唇印花白袜的双脚"},
    "desc": {"vi":"Tất cotton cổ cao họa tiết đôi môi đỏ vui nhộn, co giãn tốt, thấm hút mồ hôi. Free size.","en":"Fun cotton crew socks with a red-lips print, nicely stretchy and sweat-absorbing. One size.","zh":"趣味红唇印花中筒棉袜，弹性好，吸汗透气。均码。"}
  },
  {
    "id": "tui-tote-canvas",
    "category": "nhieu-hon",
    "price": 129000,
    "isNew": false,
    "sold": 1214,
    "color": "kem",
    "kind": "tui",
    "name": {"vi":"Túi tote màu kraft","en":"Kraft tote bag","zh":"牛皮纸色托特包"},
    "alt": {"vi":"Túi tote màu nâu kraft quai dài trên nền trắng","en":"Kraft-brown tote bag with long handles on a white background","zh":"白色背景上的长提手牛皮纸色托特包"},
    "desc": {"vi":"Túi tote màu kraft tối giản, quai dài đeo vai, đựng vừa laptop 13 inch. Nhẹ và tiện cho đi học, đi chợ.","en":"Minimal kraft-colored tote with long shoulder straps that fits a 13-inch laptop. Light and handy for school or errands.","zh":"极简牛皮纸色托特包，长肩带，可放 13 英寸笔记本电脑。轻便实用，上学买菜都方便。"}
  },
  {
    "id": "mu-fedora",
    "category": "nhieu-hon",
    "price": 320000,
    "isNew": false,
    "sold": 152,
    "color": "nhieu",
    "kind": "mu",
    "name": {"vi":"Mũ fedora vành rộng","en":"Wide-brim fedora","zh":"宽檐爵士帽"},
    "alt": {"vi":"Nhiều chiếc mũ fedora vành rộng đủ màu treo trên tường","en":"Colorful wide-brim fedora hats hanging on a wall","zh":"挂在墙上的多款彩色宽檐爵士帽"},
    "desc": {"vi":"Mũ fedora vành rộng đan cói, có nhiều màu để chọn. Che nắng tốt, hợp đi biển và dạo phố.","en":"Woven wide-brim fedora available in many colors. Great sun protection for the beach or a stroll in town.","zh":"草编宽檐爵士帽，多种颜色可选。遮阳效果好，适合海边度假和逛街。"}
  },
  {
    "id": "khan-lua-hoa-tiet",
    "category": "nhieu-hon",
    "price": 279000,
    "isNew": true,
    "sold": 241,
    "color": "nhieu",
    "kind": "khan",
    "name": {"vi":"Khăn lụa họa tiết xích","en":"Chain-print silk scarf","zh":"链条印花丝巾"},
    "alt": {"vi":"Khăn lụa màu tím in họa tiết dây xích vàng","en":"Purple silk scarf printed with gold chains","zh":"印有金色链条图案的紫色丝巾"},
    "desc": {"vi":"Khăn lụa satin màu tím đậm in họa tiết dây xích vàng. Quàng cổ, buộc tóc hay thắt lên quai túi đều sang.","en":"Deep purple satin silk scarf with a gold chain print. Wear it at the neck, in your hair or tied to a bag handle.","zh":"深紫色缎面丝巾，印有金色链条图案。系在颈间、扎头发或绑在包带上都很有格调。"}
  },
  {
    "id": "that-lung-xanh-reu",
    "category": "nhieu-hon",
    "price": 290000,
    "isNew": false,
    "sold": 183,
    "color": "reu",
    "kind": "that-lung",
    "name": {"vi":"Thắt lưng da lộn xanh rêu","en":"Olive suede belt","zh":"橄榄绿麂皮腰带"},
    "alt": {"vi":"Thắt lưng da lộn xanh rêu khóa đồng cuộn tròn trên nền trắng","en":"Coiled olive suede belt with a brass buckle on white","zh":"白色背景上卷起的橄榄绿麂皮铜扣腰带"},
    "desc": {"vi":"Thắt lưng da lộn màu xanh rêu, khóa đồng cổ điển, bản vừa 3,5 cm. Hợp quần jean, chinos và cả váy dáng dài.","en":"Olive suede belt with a classic brass buckle and a 3.5 cm width. Works with jeans, chinos and even long dresses.","zh":"橄榄绿麂皮腰带，经典黄铜扣，宽 3.5 厘米。适合牛仔裤、休闲裤，甚至长裙。"}
  },
  {
    "id": "tui-xep-ly-kem",
    "category": "nhieu-hon",
    "price": 590000,
    "isNew": true,
    "sold": 167,
    "color": "kem",
    "kind": "tui",
    "name": {"vi":"Túi xếp ly dáng tròn","en":"Pleated round handbag","zh":"褶皱圆形手提包"},
    "alt": {"vi":"Túi xách tròn xếp ly màu kem có quai cong","en":"Cream pleated round handbag with a curved handle","zh":"带弧形提手的米色褶皱圆形手提包"},
    "desc": {"vi":"Túi xách dáng tròn xếp ly màu kem, quai cầm cong mảnh. Nhỏ xinh như một món trang sức, hợp đi tiệc và dạo phố cuối tuần.","en":"Cream round handbag with sculpted pleats and a slim curved handle. As pretty as jewellery, perfect for parties and weekend outings.","zh":"米色圆形褶皱手提包，配纤细弧形提手。小巧精致如饰品，适合派对和周末出游。"}
  },
  {
    "id": "tat-len-van-thung",
    "category": "nhieu-hon",
    "price": 99000,
    "isNew": false,
    "sold": 902,
    "color": "xam",
    "kind": "tat",
    "name": {"vi":"Tất len vặn thừng","en":"Cable-knit wool socks","zh":"麻花针织羊毛袜"},
    "alt": {"vi":"Đôi tất len xám đan vặn thừng trên tấm vải trắng","en":"Gray cable-knit wool socks on a white sheet","zh":"白色床单上的灰色麻花羊毛袜"},
    "desc": {"vi":"Tất len cổ cao màu xám, đan vặn thừng dày và ấm. Mang ở nhà hay cùng boots đều êm chân suốt mùa lạnh.","en":"Gray crew-length wool socks in a thick, warm cable knit. Cosy at home or under boots all winter long.","zh":"灰色中筒羊毛袜，麻花针织厚实保暖。居家或搭配靴子，整个冬天都舒适。"}
  }
];
