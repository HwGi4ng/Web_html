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
//             "cho-anh" = ảnh tạm (móc áo), dùng cho tới khi có ảnh chụp thật của món đó
//   name, alt (mô tả ảnh), desc: chữ theo ngôn ngữ; thiếu en / zh thì hiện bản tiếng Việt
// =========================================================
const SHOP_PRODUCTS = [
  // ----- Quần áo -----
  {
    "id": "so-mi-oversize-trang",
    "category": "quan-ao", "price": 329000, "isNew": true, "sold": 1620, "color": "trang",
    "sizes": ["S","M","L"], "image": "cho-anh",
    "name": {"vi":"Sơ mi trắng oversize","en":"Oversized white shirt","zh":"白色宽松衬衫"},
    "alt": {"vi":"Áo sơ mi trắng dáng rộng, tay dài bo măng sét","en":"Loose white long-sleeve shirt with buttoned cuffs","zh":"白色宽松长袖衬衫，带纽扣袖口"},
    "desc": {"vi":"Sơ mi cotton trắng dáng rộng, vai rơi, tay dài bồng nhẹ. Mặc khoác ngoài áo gân hay cài kín đều xinh, phối được với chân váy lẫn quần ống rộng.","en":"Loose white cotton shirt with dropped shoulders and softly full sleeves. Wear it open over a ribbed top or buttoned up, with a skirt or wide trousers.","zh":"白色纯棉宽松衬衫，落肩设计，长袖微蓬。敞开搭配罗纹背心或扣起来穿都好看，配半裙或阔腿裤皆宜。"}
  },
  {
    "id": "ao-gan-co-lo-den",
    "category": "quan-ao", "price": 189000, "isNew": false, "sold": 1480, "color": "den",
    "sizes": ["S","M","L"], "image": "cho-anh",
    "name": {"vi":"Áo gân cổ lọ sát nách","en":"Ribbed mock-neck tank","zh":"罗纹半高领背心"},
    "alt": {"vi":"Áo thun gân đen cổ lọ, không tay","en":"Black ribbed sleeveless top with a mock neck","zh":"黑色罗纹半高领无袖上衣"},
    "desc": {"vi":"Áo thun gân co giãn ôm vừa người, cổ lọ thấp. Món nền dễ phối nhất tủ đồ: mặc riêng, lồng trong sơ mi hay áo khoác đều gọn gàng.","en":"Stretchy ribbed top with a neat fit and a low mock neck. The easiest base layer: on its own, under a shirt or a jacket.","zh":"弹力罗纹上衣，合身剪裁，低半高领。最百搭的打底单品：单穿、内搭衬衫或外套都利落。"}
  },
  {
    "id": "chan-vay-xep-ly-den",
    "category": "quan-ao", "price": 289000, "isNew": false, "sold": 1390, "color": "den",
    "sizes": ["XS","S","M","L"], "image": "cho-anh",
    "name": {"vi":"Chân váy xếp ly kèm đai","en":"Pleated skirt with belt","zh":"百褶短裙（附腰带）"},
    "alt": {"vi":"Chân váy xếp ly đen ngắn, kèm thắt lưng da khoá bạc","en":"Short black pleated skirt with a silver-buckle leather belt","zh":"黑色百褶短裙，配银扣皮带"},
    "desc": {"vi":"Chân váy xếp ly to bản, lưng cao, có quần lót trong. Tặng kèm đai da khoá bạc để thắt ngang eo cho dáng gọn hơn.","en":"High-waisted skirt with wide pleats and built-in shorts. Comes with a silver-buckle belt to define the waist.","zh":"高腰宽褶短裙，内含安全裤。附赠银扣皮带，系在腰间更显身形。"}
  },
  {
    "id": "ao-len-tre-vai-kem",
    "category": "quan-ao", "price": 429000, "isNew": true, "sold": 1250, "color": "kem",
    "sizes": ["S","M","L"], "image": "cho-anh",
    "name": {"vi":"Áo len trễ vai thêu nơ","en":"Off-shoulder knit with bow","zh":"一字肩刺绣蝴蝶结毛衣"},
    "alt": {"vi":"Áo len màu kem cổ bẻ trễ vai, tay phồng, thêu nơ nhỏ trên ngực","en":"Cream off-shoulder sweater with a folded neckline, puffy sleeves and a small embroidered bow","zh":"米色一字肩翻领毛衣，泡泡袖，胸前绣小蝴蝶结"},
    "desc": {"vi":"Áo len sợi mềm màu kem, cổ bẻ rộng mặc trễ vai, tay phồng bo chun. Điểm một chiếc nơ thêu nhỏ trên ngực, hợp với chân váy kẻ caro.","en":"Soft cream knit with a wide folded neckline worn off the shoulder and puffy cuffed sleeves. A tiny embroidered bow on the chest; lovely with a plaid skirt.","zh":"米色软糯毛衣，宽翻领可穿成一字肩，泡泡袖收口。胸前点缀小刺绣蝴蝶结，适合搭配格纹裙。"}
  },
  {
    "id": "chan-vay-caro-navy",
    "category": "quan-ao", "price": 259000, "isNew": false, "sold": 1180, "color": "xanh",
    "sizes": ["XS","S","M","L"], "image": "cho-anh",
    "name": {"vi":"Chân váy caro xanh navy","en":"Navy plaid pleated skirt","zh":"藏青格纹百褶裙"},
    "alt": {"vi":"Chân váy xếp ly ngắn kẻ caro xanh navy và trắng","en":"Short pleated skirt in navy and white plaid","zh":"藏青白格纹百褶短裙"},
    "desc": {"vi":"Chân váy xếp ly kẻ caro xanh navy, lưng chun sau dễ mặc. Phối với áo len, sơ mi hay áo thun đều ra phong cách học đường dễ thương.","en":"Navy plaid pleated skirt with an elastic back waist. With a sweater, shirt or tee it gives a sweet school-style look.","zh":"藏青格纹百褶裙，后腰松紧好穿。搭毛衣、衬衫或T恤都是可爱的学院风。"}
  },
  {
    "id": "ao-len-phoi-mang",
    "category": "quan-ao", "price": 469000, "isNew": true, "sold": 960, "color": "reu",
    "sizes": ["S","M","L"], "image": "cho-anh",
    "name": {"vi":"Áo len phối mảng buộc nơ tay","en":"Colour-block knit with sleeve ties","zh":"拼色袖口系带毛衣"},
    "alt": {"vi":"Áo len rộng phối mảng xanh rêu và kem, đường khâu nổi, dây buộc ở tay","en":"Loose olive and cream colour-block sweater with visible stitching and sleeve ties","zh":"橄榄绿与米色拼色宽松毛衣，明线缝饰，袖上系带"},
    "desc": {"vi":"Áo len dáng rộng phối hai mảng xanh rêu và kem, viền khâu tay nổi bật, tay bồng có dây buộc nơ. Mặc cùng quần túi hộp cho phong cách năng động.","en":"Relaxed sweater in olive and cream blocks with bold hand stitching and puffy sleeves tied with ribbons. Pair with cargo trousers for an easy look.","zh":"宽松毛衣，橄榄绿与米色拼块，醒目手工缝线，泡泡袖带蝴蝶结系带。搭配工装裤更有活力。"}
  },
  {
    "id": "quan-tui-hop-be",
    "category": "quan-ao", "price": 449000, "isNew": false, "sold": 1320, "color": "kem",
    "sizes": ["S","M","L","XL"], "image": "cho-anh",
    "name": {"vi":"Quần túi hộp ống rộng","en":"Wide-leg cargo trousers","zh":"阔腿工装裤"},
    "alt": {"vi":"Quần kaki màu be ống rộng, nhiều túi hộp hai bên","en":"Beige wide-leg trousers with several side cargo pockets","zh":"米色阔腿裤，两侧多个工装口袋"},
    "desc": {"vi":"Quần kaki màu be ống suông rộng, túi hộp hai bên và dây đai trang trí. Lưng cao, có đỉa quần, mặc với sneaker hay áo len đều hợp.","en":"Beige cotton trousers with a loose wide leg, side cargo pockets and strap details. High rise with belt loops; great with sneakers or a sweater.","zh":"米色阔腿直筒裤，两侧工装口袋与装饰带。高腰带裤襻，配运动鞋或毛衣都合适。"}
  },
  {
    "id": "hoodie-canh-doi-den",
    "category": "quan-ao", "price": 399000, "isNew": false, "sold": 1050, "color": "den",
    "sizes": ["M","L","XL"], "image": "cho-anh",
    "name": {"vi":"Áo hoodie cánh dơi tay lỡ","en":"Batwing half-sleeve hoodie","zh":"蝙蝠袖五分袖连帽衫"},
    "alt": {"vi":"Áo chui đầu đen có mũ, tay lỡ rộng, nẹp cúc ở cổ và túi ngực","en":"Black hooded pullover with wide half sleeves, a buttoned placket and a chest pocket","zh":"黑色连帽套头衫，宽五分袖，领口纽扣门襟与胸袋"},
    "desc": {"vi":"Áo chui đầu vải dù mềm, dáng cánh dơi rộng, tay lỡ, mũ trùm có dây rút. Nẹp cúc ở cổ và túi ngực nắp gập, mặc ngoài áo thun trắng rất cá tính.","en":"Soft woven pullover with a roomy batwing cut, half sleeves and a drawstring hood. Buttoned placket and flap chest pocket; layer over a white tee.","zh":"柔软梭织套头衫，宽松蝙蝠袖、五分袖，抽绳连帽。领口纽扣门襟和翻盖胸袋，叠穿白T很有个性。"}
  },
  {
    "id": "haori-theu-hoa-mint",
    "category": "quan-ao", "price": 489000, "isNew": true, "sold": 870, "color": "la",
    "sizes": ["S","M","L"], "image": "cho-anh",
    "name": {"vi":"Áo khoác haori thêu hoa","en":"Embroidered haori jacket","zh":"刺绣羽织外套"},
    "alt": {"vi":"Áo khoác haori màu xanh bạc hà, tay rộng, thêu hoa nhỏ, dây tua rua","en":"Mint haori jacket with wide sleeves, small floral embroidery and tasselled cords","zh":"薄荷绿羽织外套，宽袖，小花刺绣，流苏系绳"},
    "desc": {"vi":"Áo khoác haori vải xô mỏng màu xanh bạc hà, tay rộng thêu hoa nhỏ, túi đắp hai bên và dây tua rua đỏ trắng. Khoác ngoài sơ mi trắng cho ngày hè.","en":"Light mint gauze haori with wide sleeves, small embroidered flowers, patch pockets and red-and-white tasselled cords. Throw it over a white shirt in summer.","zh":"薄荷绿轻薄纱布羽织，宽袖绣小花，两侧贴袋，红白流苏系绳。夏天罩在白衬衫外。"}
  },
  {
    "id": "quan-short-gap-gau",
    "category": "quan-ao", "price": 229000, "isNew": false, "sold": 990, "color": "xanh",
    "sizes": ["S","M","L"], "image": "cho-anh",
    "name": {"vi":"Quần short gập gấu thêu sao","en":"Turn-up shorts with star embroidery","zh":"翻边刺绣星星短裤"},
    "alt": {"vi":"Quần short xanh navy ống rộng, gấu gập, thêu ngôi sao nhỏ","en":"Navy wide shorts with turned-up hems and a small embroidered star","zh":"藏青阔腿短裤，翻边裤脚，绣小星星"},
    "desc": {"vi":"Quần short cotton xanh navy ống rộng, gấu gập và lưng chun. Một ngôi sao thêu nhỏ ở ống quần, mặc cùng sơ mi và cà vạt ra phong cách đồng phục.","en":"Wide navy cotton shorts with turn-up hems and an elastic waist. A small embroidered star on the leg; wear with a shirt and tie for a uniform look.","zh":"藏青纯棉阔腿短裤，翻边裤脚，松紧腰。裤腿绣小星星，配衬衫和领带就是制服风。"}
  },

  // ----- Phụ kiện -----
  {
    "id": "day-chuyen-sao-bac",
    "category": "phu-kien", "price": 189000, "isNew": true, "sold": 1710, "color": "xam", "kind": "trang-suc", "image": "cho-anh",
    "name": {"vi":"Dây chuyền mặt sao bạc","en":"Silver star pendant necklace","zh":"银色星芒吊坠项链"},
    "alt": {"vi":"Dây chuyền bạc mảnh với mặt hình ngôi sao tám cánh","en":"Fine silver chain with an eight-point star pendant","zh":"细银链配八角星吊坠"},
    "desc": {"vi":"Dây chuyền bạc mảnh, mặt ngôi sao tám cánh đính đá nhỏ lấp lánh. Đeo trên áo cổ lọ hay áo len đều nổi bật vừa đủ.","en":"Fine silver chain with a sparkling eight-point star pendant. Just enough shine over a mock neck or a sweater.","zh":"细银链，八角星吊坠镶小钻闪闪发亮。戴在半高领或毛衣外恰到好处。"}
  },
  {
    "id": "tui-deo-vai-da-den",
    "category": "phu-kien", "price": 590000, "isNew": false, "sold": 1160, "color": "den", "kind": "tui", "image": "cho-anh",
    "name": {"vi":"Túi đeo vai da khoá bạc","en":"Leather shoulder bag with silver buckle","zh":"银扣皮革单肩包"},
    "alt": {"vi":"Túi da đen nhỏ dáng bán nguyệt, quai đeo vai có khoá bạc","en":"Small black half-moon leather bag with a silver-buckle shoulder strap","zh":"黑色小号半月形皮包，银扣肩带"},
    "desc": {"vi":"Túi da đen dáng bán nguyệt, quai đeo vai chỉnh được bằng khoá bạc. Vừa điện thoại, ví và son, hợp với mọi bộ đồ đen trắng.","en":"Black half-moon leather bag with an adjustable silver-buckle strap. Fits a phone, wallet and lipstick; goes with any black-and-white outfit.","zh":"黑色半月形皮包，银扣肩带可调节。放得下手机、钱包和口红，百搭黑白穿搭。"}
  },
  {
    "id": "tui-no-trang",
    "category": "phu-kien", "price": 450000, "isNew": true, "sold": 1290, "color": "trang", "kind": "tui", "image": "cho-anh",
    "name": {"vi":"Túi kẹp nách thắt nơ","en":"Bow shoulder bag","zh":"蝴蝶结腋下包"},
    "alt": {"vi":"Túi kẹp nách màu trắng sữa, quai dây xích nhỏ, thắt nơ ruy băng","en":"Milky white shoulder bag with a small chain strap and a ribbon bow","zh":"奶白色腋下包，细链肩带，缎带蝴蝶结"},
    "desc": {"vi":"Túi da mềm màu trắng sữa, dáng tròn kẹp nách, móc xích bạc và nơ ruy băng thắt trên quai. Món phụ kiện ngọt ngào cho mùa lễ.","en":"Soft milky white leather bag with a rounded shape, silver chain hardware and a ribbon bow on the strap. A sweet accessory for the holidays.","zh":"奶白色软皮圆润腋下包，银色链扣，肩带上系缎带蝴蝶结。节日的甜美配饰。"}
  },
  {
    "id": "khan-len-navy",
    "category": "phu-kien", "price": 269000, "isNew": false, "sold": 1080, "color": "xanh", "kind": "khan", "image": "cho-anh",
    "name": {"vi":"Khăn len dày tua rua","en":"Chunky fringed knit scarf","zh":"粗针流苏针织围巾"},
    "alt": {"vi":"Khăn len xanh navy dài, sợi dày, hai đầu tua rua","en":"Long navy chunky knit scarf with fringed ends","zh":"藏青色粗针长围巾，两端流苏"},
    "desc": {"vi":"Khăn len sợi dày màu xanh navy, dài đủ quấn hai vòng, hai đầu tua rua. Ấm áp và làm nổi bật áo len màu kem.","en":"Long chunky navy knit scarf that wraps twice, with fringed ends. Warm, and a lovely contrast to a cream sweater.","zh":"藏青色粗针围巾，长度可绕两圈，两端流苏。保暖，与米色毛衣相映成趣。"}
  },
  {
    "id": "beret-len-dinh-no",
    "category": "phu-kien", "price": 199000, "isNew": false, "sold": 940, "color": "kem", "kind": "mu", "image": "cho-anh",
    "name": {"vi":"Mũ beret len đính nơ","en":"Knit beret with bow","zh":"蝴蝶结针织贝雷帽"},
    "alt": {"vi":"Mũ beret len màu kem có nơ nhỏ bên hông","en":"Cream knit beret with a small bow on the side","zh":"米色针织贝雷帽，侧边小蝴蝶结"},
    "desc": {"vi":"Mũ beret len mềm màu kem, đội nghiêng rất xinh, đính nơ nhỏ bên hông. Giữ ấm nhẹ mà không làm xẹp tóc.","en":"Soft cream knit beret, cute worn at a tilt, with a small side bow. Light warmth without flattening your hair.","zh":"柔软米色针织贝雷帽，斜戴很可爱，侧边缀小蝴蝶结。轻暖不压发型。"}
  },
  {
    "id": "kep-toc-no-ruy-bang",
    "category": "phu-kien", "price": 79000, "isNew": true, "sold": 1540, "color": "hong", "kind": "phu-kien-toc", "image": "cho-anh",
    "name": {"vi":"Kẹp tóc nơ ruy băng (2 chiếc)","en":"Ribbon bow hair clips (set of 2)","zh":"缎带蝴蝶结发夹（2只）"},
    "alt": {"vi":"Hai kẹp tóc nơ ruy băng satin màu hồng phấn","en":"Two pastel pink satin ribbon bow hair clips","zh":"两只粉色缎面蝴蝶结发夹"},
    "desc": {"vi":"Bộ 2 kẹp tóc nơ ruy băng satin hồng phấn, đuôi dài mềm. Kẹp hai bên tóc buộc hay cài sau gáy đều dễ thương.","en":"Set of two pastel pink satin bow clips with long soft tails. Cute on twin tails or at the back of the head.","zh":"两只粉色缎面蝴蝶结发夹，长飘带柔软。夹在双马尾或脑后都可爱。"}
  },
  {
    "id": "kinh-gong-tron-manh",
    "category": "phu-kien", "price": 259000, "isNew": false, "sold": 820, "color": "vang", "kind": "kinh", "image": "cho-anh",
    "name": {"vi":"Kính gọng tròn mảnh","en":"Thin round frame glasses","zh":"细框圆形眼镜"},
    "alt": {"vi":"Kính gọng kim loại vàng mảnh, mắt tròn","en":"Glasses with thin gold metal round frames","zh":"金色细金属圆框眼镜"},
    "desc": {"vi":"Kính gọng kim loại mảnh màu vàng nhạt, mắt tròn, tròng trong chống ánh sáng xanh. Thêm chút nét thư sinh cho mọi bộ đồ.","en":"Thin pale gold metal round frames with clear blue-light lenses. Adds a bookish touch to any outfit.","zh":"浅金色细金属圆框，透明防蓝光镜片。为任何穿搭增添书卷气。"}
  },
  {
    "id": "dong-ho-day-manh",
    "category": "phu-kien", "price": 890000, "isNew": false, "sold": 610, "color": "vang", "kind": "dong-ho", "image": "cho-anh",
    "name": {"vi":"Đồng hồ mặt tròn dây mảnh","en":"Round watch with fine strap","zh":"细带圆盘手表"},
    "alt": {"vi":"Đồng hồ nữ mặt tròn nhỏ màu trắng ngà, dây kim loại vàng mảnh","en":"Small round ivory-face watch with a fine gold metal strap","zh":"小圆盘象牙白表盘女表，细金色金属表带"},
    "desc": {"vi":"Đồng hồ mặt tròn nhỏ màu trắng ngà, dây kim loại vàng mảnh như lắc tay. Thanh lịch khi đi học, đi làm lẫn đi chơi.","en":"Small round ivory-face watch with a fine gold strap like a bracelet. Elegant for class, work or going out.","zh":"象牙白小圆表盘，细金色表带如手链。上学、上班、出游都优雅。"}
  },
  {
    "id": "tui-tote-theu-hoa",
    "category": "phu-kien", "price": 159000, "isNew": false, "sold": 1430, "color": "kem", "kind": "tui", "image": "cho-anh",
    "name": {"vi":"Túi tote vải thêu hoa nhí","en":"Canvas tote with tiny flowers","zh":"碎花刺绣帆布托特包"},
    "alt": {"vi":"Túi tote vải canvas màu kem thêu hoa nhí ở góc","en":"Cream canvas tote with tiny embroidered flowers in one corner","zh":"米色帆布托特包，角落绣碎花"},
    "desc": {"vi":"Túi tote vải canvas dày màu kem, thêu chùm hoa nhí ở góc, có túi nhỏ bên trong. Đựng vừa sách vở và laptop 13 inch.","en":"Sturdy cream canvas tote with a cluster of tiny embroidered flowers and an inner pocket. Fits books and a 13-inch laptop.","zh":"厚实米色帆布托特包，角落绣一簇碎花，内有小袋。可放书本和13英寸笔记本电脑。"}
  },
  {
    "id": "mu-bucket-caro",
    "category": "phu-kien", "price": 189000, "isNew": false, "sold": 760, "color": "nau", "kind": "mu", "image": "cho-anh",
    "name": {"vi":"Mũ bucket kẻ caro nâu","en":"Brown plaid bucket hat","zh":"棕色格纹渔夫帽"},
    "alt": {"vi":"Mũ bucket vải kẻ caro nâu và kem","en":"Bucket hat in brown and cream plaid","zh":"棕色与米色格纹渔夫帽"},
    "desc": {"vi":"Mũ bucket vải dạ mỏng kẻ caro nâu kem, vành vừa che nắng nhẹ. Hợp với áo len và quần túi hộp cho ngày thu.","en":"Light wool-blend bucket hat in brown and cream plaid with a medium brim. Goes with knits and cargo trousers in autumn.","zh":"薄呢棕米格纹渔夫帽，中等帽檐可轻度遮阳。秋天配毛衣和工装裤。"}
  },

  // ----- Giày dép -----
  {
    "id": "sneaker-phoi-reu",
    "category": "giay-dep", "price": 690000, "isNew": true, "sold": 1110, "color": "reu",
    "sizes": ["35","36","37","38","39","40","41"], "image": "cho-anh",
    "name": {"vi":"Sneaker da phối xanh rêu","en":"Olive panel leather sneakers","zh":"橄榄绿拼色皮革运动鞋"},
    "alt": {"vi":"Giày sneaker cổ thấp màu kem phối mảng xanh rêu, đế dày","en":"Low-top cream sneakers with olive panels and a thick sole","zh":"米色低帮运动鞋拼橄榄绿，厚底"},
    "desc": {"vi":"Sneaker da cổ thấp màu kem phối mảng xanh rêu, đế dày êm tăng chiều cao 4 cm. Đi cùng quần ống rộng rất cân dáng.","en":"Low-top cream leather sneakers with olive panels and a cushioned 4 cm sole. Balances wide-leg trousers nicely.","zh":"米色低帮皮革运动鞋拼橄榄绿，4厘米软厚底增高。配阔腿裤比例刚好。"}
  },
  {
    "id": "mary-jane-de-banh-mi",
    "category": "giay-dep", "price": 590000, "isNew": false, "sold": 1270, "color": "den",
    "sizes": ["35","36","37","38","39"], "image": "cho-anh",
    "name": {"vi":"Giày Mary Jane đế bánh mì","en":"Platform Mary Jane shoes","zh":"厚底玛丽珍鞋"},
    "alt": {"vi":"Giày Mary Jane da đen bóng, quai ngang, đế bánh mì","en":"Glossy black Mary Jane shoes with a strap and platform sole","zh":"黑色亮皮玛丽珍鞋，横带，厚底"},
    "desc": {"vi":"Giày Mary Jane da bóng đen, mũi tròn, quai ngang cài khuy, đế bánh mì cao 5 cm. Đi cùng tất ren và chân váy xếp ly là chuẩn.","en":"Glossy black round-toe Mary Janes with a buttoned strap and a 5 cm platform. Perfect with lace socks and a pleated skirt.","zh":"黑色亮皮圆头玛丽珍鞋，扣带设计，5厘米厚底。配蕾丝袜和百褶裙最合适。"}
  },
  {
    "id": "loafer-dinh-no",
    "category": "giay-dep", "price": 650000, "isNew": false, "sold": 840, "color": "nau",
    "sizes": ["35","36","37","38","39","40"], "image": "cho-anh",
    "name": {"vi":"Giày loafer đính nơ","en":"Bow loafers","zh":"蝴蝶结乐福鞋"},
    "alt": {"vi":"Giày loafer da nâu sô-cô-la có nơ nhỏ trên mũi","en":"Chocolate brown leather loafers with a small bow on the toe","zh":"巧克力棕皮革乐福鞋，鞋面小蝴蝶结"},
    "desc": {"vi":"Loafer da nâu sô-cô-la, đế thấp êm, đính nơ da nhỏ trên mũi. Hợp đồng phục, chân váy và cả quần tây.","en":"Chocolate brown leather loafers with a low cushioned sole and a small leather bow. Suits uniforms, skirts and trousers alike.","zh":"巧克力棕皮革乐福鞋，低跟软底，鞋面饰小皮蝴蝶结。配制服、半裙、西裤都合适。"}
  },
  {
    "id": "bot-co-ngan-kem",
    "category": "giay-dep", "price": 890000, "isNew": true, "sold": 720, "color": "kem",
    "sizes": ["35","36","37","38","39"], "image": "cho-anh",
    "name": {"vi":"Bốt cổ ngắn da lộn kem","en":"Cream suede ankle boots","zh":"米色麂皮短靴"},
    "alt": {"vi":"Đôi bốt cổ ngắn da lộn màu kem, mũi tròn, gót thấp","en":"Cream suede ankle boots with round toes and low heels","zh":"米色麂皮圆头低跟短靴"},
    "desc": {"vi":"Bốt da lộn màu kem cổ ngắn, mũi tròn, gót vuông thấp, lót lông mỏng bên trong. Ấm chân mà vẫn nhẹ nhàng.","en":"Cream suede ankle boots with round toes, low block heels and a thin fleece lining. Warm yet light.","zh":"米色麂皮短靴，圆头低方跟，内衬薄绒。保暖又轻盈。"}
  },
  {
    "id": "giay-vai-co-thap",
    "category": "giay-dep", "price": 390000, "isNew": false, "sold": 1600, "color": "trang",
    "sizes": ["35","36","37","38","39","40","41","42"], "image": "cho-anh",
    "name": {"vi":"Giày vải cổ thấp trắng","en":"White low-top canvas shoes","zh":"白色低帮帆布鞋"},
    "alt": {"vi":"Đôi giày vải canvas trắng cổ thấp, dây buộc","en":"White low-top lace-up canvas shoes","zh":"白色低帮系带帆布鞋"},
    "desc": {"vi":"Giày vải canvas trắng cổ thấp, đế cao su mềm. Đôi giày đi được với mọi bộ đồ, giặt máy được.","en":"White low-top canvas shoes with a soft rubber sole. Go with every outfit and are machine washable.","zh":"白色低帮帆布鞋，软橡胶底。百搭所有穿搭，可机洗。"}
  },
  {
    "id": "dep-long-hong",
    "category": "giay-dep", "price": 199000, "isNew": false, "sold": 930, "color": "hong",
    "sizes": ["35","36","37","38","39","40"], "image": "cho-anh",
    "name": {"vi":"Dép lông đi trong nhà","en":"Fluffy house slippers","zh":"毛绒居家拖鞋"},
    "alt": {"vi":"Đôi dép lông xù màu hồng phấn, đế dày","en":"Pastel pink fluffy slippers with thick soles","zh":"粉色毛绒厚底拖鞋"},
    "desc": {"vi":"Dép lông xù màu hồng phấn, đế xốp dày êm, chống trượt. Món quà ấm áp cho những ngày ở nhà.","en":"Pastel pink fluffy slippers with thick, soft, non-slip soles. A cosy gift for days at home.","zh":"粉色毛绒拖鞋，厚软防滑鞋底。宅家日子的温暖礼物。"}
  },
  {
    "id": "sandal-quai-no",
    "category": "giay-dep", "price": 450000, "isNew": false, "sold": 680, "color": "kem",
    "sizes": ["35","36","37","38","39"], "image": "cho-anh",
    "name": {"vi":"Sandal quai mảnh thắt nơ","en":"Strappy bow sandals","zh":"细带蝴蝶结凉鞋"},
    "alt": {"vi":"Sandal đế bằng màu kem, quai mảnh buộc nơ ở cổ chân","en":"Cream flat sandals with thin straps tied in a bow at the ankle","zh":"米色平底凉鞋，细带在脚踝系蝴蝶结"},
    "desc": {"vi":"Sandal đế bằng màu kem, quai mảnh quấn cổ chân và thắt nơ. Nhẹ, mát và rất hợp váy hoa mùa hè.","en":"Cream flat sandals with thin straps that wrap and tie at the ankle. Light, airy and lovely with summer dresses.","zh":"米色平底凉鞋，细带绕脚踝系蝴蝶结。轻盈透气，配夏日碎花裙。"}
  },
  {
    "id": "giay-bup-be-satin",
    "category": "giay-dep", "price": 520000, "isNew": true, "sold": 790, "color": "hong",
    "sizes": ["35","36","37","38","39"], "image": "cho-anh",
    "name": {"vi":"Giày búp bê satin buộc dây","en":"Satin ballet flats with ties","zh":"缎面系带芭蕾平底鞋"},
    "alt": {"vi":"Giày búp bê satin hồng nhạt có dây ruy băng buộc cổ chân","en":"Pale pink satin ballet flats with ribbon ankle ties","zh":"浅粉缎面芭蕾鞋，缎带绑脚踝"},
    "desc": {"vi":"Giày búp bê satin hồng nhạt, mũi tròn, dây ruy băng dài buộc quanh cổ chân. Nữ tính và êm chân suốt ngày dài.","en":"Pale pink round-toe satin flats with long ribbons that tie around the ankle. Feminine and comfortable all day.","zh":"浅粉缎面圆头平底鞋，长缎带绕脚踝系紧。女人味十足，整天都舒适。"}
  },
  {
    "id": "bot-cao-de-day",
    "category": "giay-dep", "price": 1150000, "isNew": false, "sold": 640, "color": "den",
    "sizes": ["35","36","37","38","39","40"], "image": "cho-anh",
    "name": {"vi":"Bốt cao cổ đế dày","en":"Tall platform boots","zh":"厚底高筒靴"},
    "alt": {"vi":"Đôi bốt da đen cao gần gối, đế răng cưa dày, khoá kéo bên","en":"Black leather knee-high boots with thick lug soles and side zips","zh":"黑色皮革及膝靴，厚锯齿底，侧拉链"},
    "desc": {"vi":"Bốt da đen cao gần gối, đế răng cưa dày 5 cm, khoá kéo bên dễ mang. Mặc với chân váy ngắn cho dáng chân dài hơn.","en":"Black leather near-knee boots with a 5 cm lug sole and an easy side zip. Lengthens the legs with a short skirt.","zh":"黑色皮革近膝长靴，5厘米锯齿厚底，侧拉链好穿。配短裙更显腿长。"}
  },
  {
    "id": "sneaker-de-day-xam",
    "category": "giay-dep", "price": 790000, "isNew": false, "sold": 1010, "color": "xam",
    "sizes": ["36","37","38","39","40","41","42","43"], "image": "cho-anh",
    "name": {"vi":"Sneaker đế dày xám khói","en":"Smoke grey chunky sneakers","zh":"烟灰色厚底老爹鞋"},
    "alt": {"vi":"Giày sneaker đế dày nhiều lớp màu xám khói và trắng","en":"Chunky layered sneakers in smoke grey and white","zh":"烟灰与白色多层厚底运动鞋"},
    "desc": {"vi":"Sneaker đế dày nhiều lớp màu xám khói phối trắng, lưới thoáng khí. Hợp phong cách đường phố với hoodie rộng và quần ống suông.","en":"Chunky layered sneakers in smoke grey and white with breathable mesh. Street-style with a loose hoodie and straight trousers.","zh":"烟灰配白色多层厚底运动鞋，透气网面。搭宽松连帽衫和直筒裤很街头。"}
  },

  // ----- Nhiều hơn thế -----
  {
    "id": "tat-vien-ren",
    "category": "nhieu-hon", "price": 69000, "isNew": false, "sold": 1880, "color": "trang", "kind": "tat", "image": "cho-anh",
    "name": {"vi":"Tất cổ cao viền ren","en":"Lace-trim crew socks","zh":"蕾丝边中筒袜"},
    "alt": {"vi":"Đôi tất cotton trắng cổ cao có viền ren ở mép","en":"White cotton crew socks with a lace trim","zh":"白色纯棉中筒袜，袜口蕾丝边"},
    "desc": {"vi":"Tất cotton trắng cổ cao, mép viền ren mềm. Đi cùng giày Mary Jane hay loafer cho bộ đồ thêm điệu đà.","en":"White cotton crew socks with a soft lace edge. Wear with Mary Janes or loafers for a sweeter look.","zh":"白色纯棉中筒袜，柔软蕾丝袜口。配玛丽珍鞋或乐福鞋更俏皮。"}
  },
  {
    "id": "tat-dai-ke-soc",
    "category": "nhieu-hon", "price": 99000, "isNew": false, "sold": 1060, "color": "den", "kind": "tat", "image": "cho-anh",
    "name": {"vi":"Tất dài qua gối kẻ sọc","en":"Striped over-the-knee socks","zh":"条纹过膝袜"},
    "alt": {"vi":"Đôi tất dài qua gối màu đen có hai sọc trắng ở mép","en":"Black over-the-knee socks with two white stripes at the top","zh":"黑色过膝袜，袜口两道白条纹"},
    "desc": {"vi":"Tất len mỏng dài qua gối màu đen, hai sọc trắng ở mép, chun không bị tuột. Món ruột của phong cách học đường.","en":"Thin black over-the-knee socks with two white stripes and a grip band that stays up. A school-style staple.","zh":"黑色薄款过膝袜，袜口两道白条纹，防滑不掉。学院风必备。"}
  },
  {
    "id": "that-lung-khoa-bac",
    "category": "nhieu-hon", "price": 259000, "isNew": false, "sold": 900, "color": "den", "kind": "that-lung", "image": "cho-anh",
    "name": {"vi":"Thắt lưng da khoá bạc","en":"Leather belt with silver buckle","zh":"银扣皮带"},
    "alt": {"vi":"Thắt lưng da đen bản vừa, khoá vuông bạc","en":"Medium-width black leather belt with a square silver buckle","zh":"中宽黑色皮带，方形银扣"},
    "desc": {"vi":"Thắt lưng da bò đen bản vừa, khoá vuông bạc mờ. Thắt ngoài chân váy hay quần jeans đều tôn eo.","en":"Medium-width black cowhide belt with a brushed silver square buckle. Defines the waist over a skirt or jeans.","zh":"中宽黑色牛皮腰带，哑光银方扣。系在半裙或牛仔裤外都显腰身。"}
  },
  {
    "id": "vi-mini-dinh-no",
    "category": "nhieu-hon", "price": 290000, "isNew": true, "sold": 830, "color": "hong", "kind": "vi", "image": "cho-anh",
    "name": {"vi":"Ví mini đính nơ","en":"Mini wallet with bow","zh":"蝴蝶结迷你钱包"},
    "alt": {"vi":"Ví da nhỏ màu hồng phấn gập ba, có nơ trên nắp","en":"Small pastel pink trifold leather wallet with a bow on the flap","zh":"粉色三折小皮夹，盖上有蝴蝶结"},
    "desc": {"vi":"Ví da gập ba nhỏ gọn màu hồng phấn, nắp cài nút bấm đính nơ. Có ngăn thẻ, ngăn tiền xu và vừa túi áo khoác.","en":"Compact pastel pink trifold wallet with a snap flap and bow. Card slots, a coin pocket, and fits a coat pocket.","zh":"小巧粉色三折皮夹，按扣翻盖饰蝴蝶结。有卡位和零钱袋，可放进外套口袋。"}
  },
  {
    "id": "khan-bandana-hoa-nhi",
    "category": "nhieu-hon", "price": 89000, "isNew": false, "sold": 1120, "color": "xanh", "kind": "khan", "image": "cho-anh",
    "name": {"vi":"Khăn bandana hoa nhí","en":"Ditsy floral bandana","zh":"碎花方巾"},
    "alt": {"vi":"Khăn vuông cotton xanh nhạt in hoa nhí trắng","en":"Light blue cotton square scarf with tiny white flowers","zh":"浅蓝色纯棉方巾，印白色碎花"},
    "desc": {"vi":"Khăn vuông cotton xanh nhạt in hoa nhí, dùng buộc tóc, thắt cổ hay buộc lên quai túi đều xinh.","en":"Light blue cotton square with tiny flowers. Tie it in your hair, around your neck or on a bag handle.","zh":"浅蓝碎花纯棉方巾，可绑头发、系颈间或绑在包带上。"}
  },
  {
    "id": "ca-vat-dong-phuc",
    "category": "nhieu-hon", "price": 129000, "isNew": false, "sold": 870, "color": "xanh", "kind": "ca-vat", "image": "cho-anh",
    "name": {"vi":"Cà vạt đồng phục xanh navy","en":"Navy uniform tie","zh":"藏青制服领带"},
    "alt": {"vi":"Cà vạt bản nhỏ màu xanh navy, thêu ngôi sao nhỏ ở đuôi","en":"Narrow navy tie with a small embroidered star near the tip","zh":"藏青窄领带，尾端绣小星星"},
    "desc": {"vi":"Cà vạt bản nhỏ màu xanh navy, thắt sẵn có khoá cài sau cổ, thêu ngôi sao nhỏ ở đuôi. Đeo với sơ mi trắng cho phong cách đồng phục.","en":"Narrow pre-tied navy tie with a neck clasp and a small embroidered star at the tip. Wear with a white shirt for a uniform look.","zh":"藏青窄款免打领带，颈后扣环，尾端绣小星星。配白衬衫就是制服风。"}
  },
  {
    "id": "moc-khoa-sao-len",
    "category": "nhieu-hon", "price": 79000, "isNew": true, "sold": 1340, "color": "vang", "kind": "moc-khoa", "image": "cho-anh",
    "name": {"vi":"Móc khoá ngôi sao len móc","en":"Crochet star keychain","zh":"钩针星星钥匙扣"},
    "alt": {"vi":"Móc khoá ngôi sao len móc màu vàng bơ, có chuông nhỏ","en":"Butter yellow crochet star keychain with a tiny bell","zh":"奶油黄钩针星星钥匙扣，带小铃铛"},
    "desc": {"vi":"Móc khoá ngôi sao len móc tay màu vàng bơ, nhồi bông mềm, kèm chuông nhỏ. Treo lên túi hay balo cho thêm phần đáng yêu.","en":"Hand-crocheted butter yellow star, softly stuffed, with a tiny bell. Clip it to a bag or backpack.","zh":"手工钩织奶油黄星星，软绵填充，配小铃铛。挂在包或背包上更可爱。"}
  },
  {
    "id": "gang-tay-len-ho-ngon",
    "category": "nhieu-hon", "price": 119000, "isNew": false, "sold": 760, "color": "kem", "kind": "gang-tay", "image": "cho-anh",
    "name": {"vi":"Găng tay len hở ngón","en":"Fingerless knit gloves","zh":"露指针织手套"},
    "alt": {"vi":"Đôi găng tay len màu kem hở ngón, có nắp gập","en":"Cream fingerless knit gloves with a fold-over mitten flap","zh":"米色露指针织手套，带翻盖"},
    "desc": {"vi":"Găng tay len màu kem hở ngón, có nắp gập thành găng kín khi trời lạnh. Vẫn bấm điện thoại thoải mái.","en":"Cream fingerless knit gloves with a flap that folds over into mittens when it is cold. Still easy to use your phone.","zh":"米色露指针织手套，天冷可翻盖变成连指手套。玩手机也方便。"}
  },
  {
    "id": "kep-mai-ngoc-trai",
    "category": "nhieu-hon", "price": 99000, "isNew": false, "sold": 980, "color": "trang", "kind": "phu-kien-toc", "image": "cho-anh",
    "name": {"vi":"Kẹp mái ngọc trai (3 chiếc)","en":"Pearl hair pins (set of 3)","zh":"珍珠刘海夹（3只）"},
    "alt": {"vi":"Ba kẹp tóc kim loại vàng đính ngọc trai nhỏ","en":"Three gold-tone hair pins set with small pearls","zh":"三只镶小珍珠的金色发夹"},
    "desc": {"vi":"Bộ 3 kẹp mái kim loại màu vàng đính ngọc trai nhân tạo. Cài gọn tóc mái hay cài thành hàng bên thái dương đều sang.","en":"Set of three gold-tone pins with faux pearls. Keep your fringe tidy or line them up at the temple for an elegant touch.","zh":"三只金色金属仿珍珠发夹。别住刘海或在鬓边排成一排都很优雅。"}
  },
  {
    "id": "bang-do-nhung",
    "category": "nhieu-hon", "price": 119000, "isNew": false, "sold": 700, "color": "nau", "kind": "phu-kien-toc", "image": "cho-anh",
    "name": {"vi":"Băng đô nhung bản to","en":"Wide velvet headband","zh":"宽版丝绒发箍"},
    "alt": {"vi":"Băng đô nhung màu nâu sô-cô-la bản to, phồng nhẹ","en":"Wide, softly padded chocolate brown velvet headband","zh":"巧克力棕宽版微蓬丝绒发箍"},
    "desc": {"vi":"Băng đô nhung nâu sô-cô-la bản to, phồng nhẹ, lót mềm không đau đầu. Giữ tóc gọn mà vẫn điệu đà.","en":"Wide, softly padded chocolate brown velvet headband with a comfy lining. Keeps hair neat with a sweet touch.","zh":"巧克力棕宽版丝绒发箍，微蓬软衬不夹头。整理头发又不失俏丽。"}
  }
];
