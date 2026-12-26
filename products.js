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
  // ----- Quần áo -----
  {
    "id": "so-mi-oversize-trang",
    "category": "quan-ao", "price": 329000, "isNew": true, "sold": 1620, "color": "trang",
    "sizes": ["S","M","L"],
    "name": {"vi":"Sơ mi trắng oversize","en":"Oversized white shirt","zh":"白色宽松衬衫"},
    "alt": {"vi":"Áo sơ mi trắng dáng rộng, tay dài bo măng sét","en":"Loose white long-sleeve shirt with buttoned cuffs","zh":"白色宽松长袖衬衫，带纽扣袖口"},
    "desc": {"vi":"Sơ mi cotton trắng dáng rộng, vai rơi, tay dài bồng nhẹ. Mặc khoác ngoài áo gân hay cài kín đều xinh, phối được với chân váy lẫn quần ống rộng.","en":"Loose white cotton shirt with dropped shoulders and softly full sleeves. Wear it open over a ribbed top or buttoned up, with a skirt or wide trousers.","zh":"白色纯棉宽松衬衫，落肩设计，长袖微蓬。敞开搭配罗纹背心或扣起来穿都好看，配半裙或阔腿裤皆宜。"}
  },
  {
    "id": "ao-gan-co-lo-den",
    "category": "quan-ao", "price": 189000, "isNew": false, "sold": 1480, "color": "den",
    "sizes": ["S","M","L"],
    "name": {"vi":"Áo cardigan len đen dáng lửng","en":"Cropped black knit cardigan","zh":"黑色短款针织开衫"},
    "alt": {"vi":"Áo cardigan len đen mặc mở ngoài áo croptop trắng","en":"Black knit cardigan worn open over a white crop top","zh":"黑色针织开衫敞开搭配白色短上衣"},
    "desc": {"vi":"Cardigan len mềm màu đen, dáng lửng vừa eo, tay dài hơi phồng. Khoác ngoài croptop hay áo gân, phối chân váy ngắn hoặc quần jean đều gọn và xinh.","en":"Soft black knit cardigan with a waist-length cut and slightly full sleeves. Throw it over a crop top or ribbed tank with a mini skirt or jeans.","zh":"柔软黑色针织开衫，短款及腰，长袖微蓬。外搭短上衣或罗纹背心，配短裙或牛仔裤都利落可爱。"}
  },
  {
    "id": "chan-vay-xep-ly-den",
    "category": "quan-ao", "price": 289000, "isNew": false, "sold": 1390, "color": "trang",
    "sizes": ["XS","S","M","L"],
    "name": {"vi":"Chân váy xếp ly trắng dáng midi","en":"White pleated midi skirt","zh":"白色百褶中长裙"},
    "alt": {"vi":"Chân váy xếp ly trắng dài qua gối, phối áo sơ mi đen","en":"White pleated skirt below the knee, worn with a black shirt","zh":"白色过膝百褶裙，搭配黑色衬衫"},
    "desc": {"vi":"Chân váy xếp ly trắng lưng cao, dài qua gối, ly đều và bay nhẹ khi bước. Phối sơ mi đen hay áo len đều thanh lịch.","en":"High-waisted white pleated skirt that falls below the knee, with even pleats that swing as you walk. Smart with a black shirt or a knit.","zh":"白色高腰百褶裙，过膝长度，褶皱均匀，走动时轻盈飘逸。搭配黑色衬衫或针织衫都很优雅。"}
  },
  {
    "id": "ao-len-tre-vai-kem",
    "category": "quan-ao", "price": 429000, "isNew": true, "sold": 1250, "color": "kem",
    "sizes": ["S","M","L"],
    "name": {"vi":"Áo len trễ vai bèo nhún màu kem","en":"Cream ruffled off-shoulder knit","zh":"奶油色荷叶边一字肩毛衣"},
    "alt": {"vi":"Áo len gân màu kem trễ vai, viền bèo nhún","en":"Cream ribbed off-shoulder knit with a ruffled neckline","zh":"奶油色罗纹一字肩毛衣，荷叶边领口"},
    "desc": {"vi":"Áo len gân mềm màu kem, cổ trễ vai viền bèo nhún nữ tính. Phối chân váy hoặc quần jean ống suông đều xinh.","en":"Soft cream ribbed knit with a feminine ruffled off-shoulder neckline. Pretty with a skirt or straight jeans.","zh":"柔软奶油色罗纹毛衣，一字肩荷叶边领口很有女人味。配半裙或直筒牛仔裤都好看。"}
  },
  {
    "id": "chan-vay-caro-navy",
    "category": "quan-ao", "price": 259000, "isNew": false, "sold": 1180, "color": "xanh",
    "sizes": ["XS","S","M","L"],
    "name": {"vi":"Chân váy caro xanh navy","en":"Navy plaid pleated skirt","zh":"藏青格纹百褶裙"},
    "alt": {"vi":"Chân váy xếp ly ngắn kẻ caro xanh navy và trắng","en":"Short pleated skirt in navy and white plaid","zh":"藏青白格纹百褶短裙"},
    "desc": {"vi":"Chân váy xếp ly kẻ caro xanh navy, lưng chun sau dễ mặc. Phối với áo len, sơ mi hay áo thun đều ra phong cách học đường dễ thương.","en":"Navy plaid pleated skirt with an elastic back waist. With a sweater, shirt or tee it gives a sweet school-style look.","zh":"藏青格纹百褶裙，后腰松紧好穿。搭毛衣、衬衫或T恤都是可爱的学院风。"}
  },
  {
    "id": "ao-len-phoi-mang",
    "category": "quan-ao", "price": 469000, "isNew": true, "sold": 960, "color": "hong",
    "sizes": ["S","M","L"],
    "name": {"vi":"Áo len hồng phấn cổ tim dáng rộng","en":"Blush pink V-neck knit sweater","zh":"浅粉色V领宽松毛衣"},
    "alt": {"vi":"Áo len hồng phấn dáng rộng, cổ tim trễ vai","en":"Loose blush pink knit sweater with a slouchy V-neck","zh":"浅粉色宽松毛衣，V领微露肩"},
    "desc": {"vi":"Áo len sợi mềm màu hồng phấn, dáng rộng, cổ tim có thể kéo lệch vai. Mặc với chân váy hay quần jean đều dịu dàng.","en":"Soft blush pink knit with a roomy fit and a V-neck you can wear off one shoulder. Sweet with a skirt or jeans.","zh":"柔软浅粉色针织毛衣，宽松版型，V领可斜拉露肩。配半裙或牛仔裤都很温柔。"}
  },
  {
    "id": "quan-tui-hop-be",
    "category": "quan-ao", "price": 449000, "isNew": false, "sold": 1320, "color": "kem",
    "sizes": ["S","M","L","XL"],
    "name": {"vi":"Quần túi hộp be lưng cao","en":"Beige high-waisted cargo trousers","zh":"米色高腰工装裤"},
    "alt": {"vi":"Quần túi hộp màu be lưng cao, túi hộp hai bên","en":"Beige high-waisted trousers with cargo pockets on both legs","zh":"米色高腰工装裤，两侧工装口袋"},
    "desc": {"vi":"Quần kaki màu be lưng cao, túi hộp hai bên ống, dáng đứng gọn. Phối croptop và sneaker cho ngày đi chơi.","en":"High-waisted beige trousers with cargo pockets on both legs and a neat straight fit. Pair with a crop top and sneakers for a day out.","zh":"米色高腰卡其裤，两侧工装口袋，版型利落。搭配短上衣和运动鞋，适合出游。"}
  },
  {
    "id": "hoodie-canh-doi-den",
    "category": "quan-ao", "price": 399000, "isNew": false, "sold": 1050, "color": "den",
    "sizes": ["M","L","XL"],
    "name": {"vi":"Áo hoodie đen dáng rộng","en":"Oversized black hoodie","zh":"黑色宽松连帽衫"},
    "alt": {"vi":"Áo hoodie nỉ đen dáng rộng, có mũ","en":"Loose black fleece hoodie with a hood","zh":"黑色宽松抓绒连帽衫"},
    "desc": {"vi":"Hoodie nỉ bông đen dáng rộng, mũ trùm dày dặn, túi bụng tiện lợi. Mặc với quần túi hộp hay chân váy đều chất.","en":"Roomy black fleece hoodie with a sturdy hood and a front pocket. Cool with cargo trousers or a skirt.","zh":"黑色宽松抓绒连帽衫，帽子厚实，前置口袋实用。配工装裤或半裙都很酷。"}
  },
  {
    "id": "haori-theu-hoa-mint",
    "category": "quan-ao", "price": 489000, "isNew": true, "sold": 870, "color": "do",
    "sizes": ["S","M","L"],
    "name": {"vi":"Áo khoác haori hoa anh đào đỏ san hô","en":"Coral cherry-blossom haori","zh":"珊瑚红樱花羽织"},
    "alt": {"vi":"Tay áo haori đỏ san hô in hoa anh đào trắng","en":"Coral haori sleeve printed with white cherry blossoms","zh":"印有白色樱花的珊瑚红羽织袖子"},
    "desc": {"vi":"Áo khoác haori dáng suông, tay rộng, nền đỏ san hô in hoa anh đào trắng. Khoác ngoài áo thun và quần ống rộng cho một bộ đồ phong cách Nhật.","en":"Straight-cut haori with wide sleeves, coral with white cherry blossoms. Layer it over a tee and wide trousers for a Japanese-style look.","zh":"直筒羽织外套，宽袖，珊瑚红底印白色樱花。外搭T恤和阔腿裤，打造日式风格。"}
  },
  {
    "id": "quan-short-gap-gau",
    "category": "quan-ao", "price": 229000, "isNew": false, "sold": 990, "color": "xanh",
    "sizes": ["S","M","L"],
    "name": {"vi":"Quần short jean gập gấu","en":"Cuffed denim shorts","zh":"卷边牛仔短裤"},
    "alt": {"vi":"Quần short jean xanh lưng cao, gấu gập","en":"High-waisted blue denim shorts with rolled hems","zh":"高腰蓝色牛仔短裤，卷边裤脚"},
    "desc": {"vi":"Quần short jean xanh lưng cao, gấu gập gọn, tôn chân. Mặc với croptop, áo thun hay sơ mi buộc vạt đều hợp mùa hè.","en":"High-waisted blue denim shorts with neat rolled hems that flatter the legs. Great with a crop top, tee or knotted shirt in summer.","zh":"高腰蓝色牛仔短裤，卷边利落显腿长。夏天配短上衣、T恤或系结衬衫都合适。"}
  },

  // ----- Phụ kiện -----
  {
    "id": "day-chuyen-sao-bac",
    "category": "phu-kien", "price": 189000, "isNew": true, "sold": 1710, "color": "xam", "kind": "trang-suc",
    "name": {"vi":"Dây chuyền mặt sao bạc","en":"Silver star pendant necklace","zh":"银色星芒吊坠项链"},
    "alt": {"vi":"Dây chuyền bạc mảnh với mặt hình ngôi sao tám cánh","en":"Fine silver chain with an eight-point star pendant","zh":"细银链配八角星吊坠"},
    "desc": {"vi":"Dây chuyền bạc mảnh, mặt ngôi sao tám cánh đính đá nhỏ lấp lánh. Đeo trên áo cổ lọ hay áo len đều nổi bật vừa đủ.","en":"Fine silver chain with a sparkling eight-point star pendant. Just enough shine over a mock neck or a sweater.","zh":"细银链，八角星吊坠镶小钻闪闪发亮。戴在半高领或毛衣外恰到好处。"}
  },
  {
    "id": "tui-deo-vai-da-den",
    "category": "phu-kien", "price": 590000, "isNew": false, "sold": 1160, "color": "den", "kind": "tui",
    "name": {"vi":"Túi đeo chéo da đen","en":"Black leather crossbody bag","zh":"黑色皮革斜挎包"},
    "alt": {"vi":"Túi da đen dáng hộp, khoá kéo, dây đeo chéo","en":"Boxy black leather bag with a zip and crossbody strap","zh":"黑色皮革方形拉链斜挎包"},
    "desc": {"vi":"Túi da đen dáng hộp nhỏ, khoá kéo kim loại và ngăn ngoài tiện lợi, dây đeo chéo chỉnh được độ dài.","en":"Small boxy black leather bag with a metal zip, an outer pocket and an adjustable crossbody strap.","zh":"黑色皮革小方包，金属拉链和外袋实用，斜挎带可调节长度。"}
  },
  {
    "id": "tui-no-trang",
    "category": "phu-kien", "price": 450000, "isNew": true, "sold": 1290, "color": "trang", "kind": "tui",
    "name": {"vi":"Túi xách tay trắng khoá vàng","en":"White top-handle bag with gold clasp","zh":"金扣白色手提包"},
    "alt": {"vi":"Túi xách da trắng dáng hộp, quai cầm, khoá vàng","en":"Boxy white leather bag with a top handle and gold clasp","zh":"白色皮革方包，手提款，金色锁扣"},
    "desc": {"vi":"Túi xách dáng hộp nhỏ bằng da trắng, quai cầm tay kèm dây đeo chéo, khoá kim loại vàng. Đủ đựng điện thoại, ví và son.","en":"Small boxy bag in white leather with a top handle, a crossbody strap and a gold clasp. Fits a phone, wallet and lipstick.","zh":"白色皮革小方包，手提带配斜挎带，金色金属锁扣。可装手机、钱包和口红。"}
  },
  {
    "id": "khan-len-navy",
    "category": "phu-kien", "price": 269000, "isNew": false, "sold": 1080, "color": "kem", "kind": "khan",
    "name": {"vi":"Khăn len đan tay màu yến mạch","en":"Oatmeal hand-knit scarf","zh":"燕麦色手织围巾"},
    "alt": {"vi":"Khăn len đan sợi to màu nâu kem pha, gấp gọn","en":"Chunky oatmeal knit scarf, folded","zh":"折叠好的燕麦色粗针织围巾"},
    "desc": {"vi":"Khăn len đan tay sợi to, màu yến mạch pha nâu, dày và ấm. Quấn hai vòng với áo khoác dạ hay áo len đều hợp.","en":"Chunky hand-knit scarf in mixed oatmeal tones, thick and warm. Wrap it twice over a wool coat or a sweater.","zh":"粗线手织围巾，燕麦色夹杂棕色，厚实保暖。绕两圈搭配呢大衣或毛衣都合适。"}
  },
  {
    "id": "beret-len-dinh-no",
    "category": "phu-kien", "price": 199000, "isNew": false, "sold": 940, "color": "nau", "kind": "mu",
    "name": {"vi":"Mũ beret len nâu caramel","en":"Caramel wool beret","zh":"焦糖色羊毛贝雷帽"},
    "alt": {"vi":"Mũ beret len màu nâu caramel đội lệch","en":"Caramel wool beret worn tilted","zh":"斜戴的焦糖色羊毛贝雷帽"},
    "desc": {"vi":"Mũ beret len mềm màu nâu caramel, đội lệch một bên là có ngay nét cổ điển. Hợp với áo măng tô be và tóc xoã.","en":"Soft caramel wool beret; wear it tilted for an instant vintage touch. Lovely with a beige trench and loose hair.","zh":"柔软焦糖色羊毛贝雷帽，斜戴即刻复古。搭配米色风衣和披发最合适。"}
  },
  {
    "id": "kep-toc-no-ruy-bang",
    "category": "phu-kien", "price": 79000, "isNew": true, "sold": 1540, "color": "kem", "kind": "phu-kien-toc",
    "name": {"vi":"Kẹp tóc nơ satin màu kem","en":"Cream satin bow clip","zh":"奶油色缎面蝴蝶结发夹"},
    "alt": {"vi":"Nơ satin màu kem to bản cài trên tóc buộc thấp","en":"Large cream satin bow on a low ponytail","zh":"低马尾上的大号奶油色缎面蝴蝶结"},
    "desc": {"vi":"Kẹp tóc nơ satin màu kem bản to, mặt vải bóng nhẹ. Cài đuôi tóc thấp hay nửa đầu đều dịu dàng.","en":"Large cream satin bow clip with a soft sheen. Sweet on a low ponytail or a half-up style.","zh":"大号奶油色缎面蝴蝶结发夹，面料微光。夹在低马尾或半扎发上都很温柔。"}
  },
  {
    "id": "kinh-gong-tron-manh",
    "category": "phu-kien", "price": 259000, "isNew": false, "sold": 820, "color": "vang", "kind": "kinh",
    "name": {"vi":"Kính gọng tròn mảnh","en":"Thin round frame glasses","zh":"细框圆形眼镜"},
    "alt": {"vi":"Kính gọng kim loại vàng mảnh, mắt tròn","en":"Glasses with thin gold metal round frames","zh":"金色细金属圆框眼镜"},
    "desc": {"vi":"Kính gọng kim loại mảnh màu vàng nhạt, mắt tròn, tròng trong chống ánh sáng xanh. Thêm chút nét thư sinh cho mọi bộ đồ.","en":"Thin pale gold metal round frames with clear blue-light lenses. Adds a bookish touch to any outfit.","zh":"浅金色细金属圆框，透明防蓝光镜片。为任何穿搭增添书卷气。"}
  },
  {
    "id": "dong-ho-day-manh",
    "category": "phu-kien", "price": 890000, "isNew": false, "sold": 610, "color": "vang", "kind": "dong-ho",
    "name": {"vi":"Đồng hồ mặt tròn dây mảnh","en":"Round watch with fine strap","zh":"细带圆盘手表"},
    "alt": {"vi":"Đồng hồ nữ mặt tròn nhỏ màu trắng ngà, dây kim loại vàng mảnh","en":"Small round ivory-face watch with a fine gold metal strap","zh":"小圆盘象牙白表盘女表，细金色金属表带"},
    "desc": {"vi":"Đồng hồ mặt tròn nhỏ màu trắng ngà, dây kim loại vàng mảnh như lắc tay. Thanh lịch khi đi học, đi làm lẫn đi chơi.","en":"Small round ivory-face watch with a fine gold strap like a bracelet. Elegant for class, work or going out.","zh":"象牙白小圆表盘，细金色表带如手链。上学、上班、出游都优雅。"}
  },
  {
    "id": "tui-tote-theu-hoa",
    "category": "phu-kien", "price": 159000, "isNew": false, "sold": 1430, "color": "kem", "kind": "tui",
    "name": {"vi":"Túi tote vải thêu hoa nhí","en":"Canvas tote with tiny flowers","zh":"碎花刺绣帆布托特包"},
    "alt": {"vi":"Túi tote vải canvas màu kem thêu hoa nhí ở góc","en":"Cream canvas tote with tiny embroidered flowers in one corner","zh":"米色帆布托特包，角落绣碎花"},
    "desc": {"vi":"Túi tote vải canvas dày màu kem, thêu chùm hoa nhí ở góc, có túi nhỏ bên trong. Đựng vừa sách vở và laptop 13 inch.","en":"Sturdy cream canvas tote with a cluster of tiny embroidered flowers and an inner pocket. Fits books and a 13-inch laptop.","zh":"厚实米色帆布托特包，角落绣一簇碎花，内有小袋。可放书本和13英寸笔记本电脑。"}
  },
  {
    "id": "mu-bucket-caro",
    "category": "phu-kien", "price": 189000, "isNew": false, "sold": 760, "color": "xanh", "kind": "mu",
    "name": {"vi":"Mũ bucket xanh pastel hoạ tiết","en":"Pastel blue patterned bucket hat","zh":"浅蓝印花渔夫帽"},
    "alt": {"vi":"Mũ bucket vải xanh pastel hoạ tiết trắng","en":"Pastel blue bucket hat with a white print","zh":"浅蓝色白色印花渔夫帽"},
    "desc": {"vi":"Mũ bucket vải cotton xanh pastel in hoạ tiết trắng nhỏ, vành mềm che nắng vừa phải. Hợp với áo sơ mi và yếm jean.","en":"Cotton bucket hat in pastel blue with a small white print and a soft brim. Cute with a shirt and denim dungarees.","zh":"浅蓝色棉质渔夫帽，白色小印花，帽檐柔软适度遮阳。搭配衬衫和牛仔背带裤很可爱。"}
  },

  // ----- Giày dép -----
  {
    "id": "sneaker-phoi-reu",
    "category": "giay-dep", "price": 690000, "isNew": true, "sold": 1110, "color": "reu",
    "sizes": ["35","36","37","38","39","40","41"],
    "name": {"vi":"Sneaker da phối xanh rêu","en":"Olive panel leather sneakers","zh":"橄榄绿拼色皮革运动鞋"},
    "alt": {"vi":"Giày sneaker cổ thấp màu kem phối mảng xanh rêu, đế dày","en":"Low-top cream sneakers with olive panels and a thick sole","zh":"米色低帮运动鞋拼橄榄绿，厚底"},
    "desc": {"vi":"Sneaker da cổ thấp màu kem phối mảng xanh rêu, đế dày êm tăng chiều cao 4 cm. Đi cùng quần ống rộng rất cân dáng.","en":"Low-top cream leather sneakers with olive panels and a cushioned 4 cm sole. Balances wide-leg trousers nicely.","zh":"米色低帮皮革运动鞋拼橄榄绿，4厘米软厚底增高。配阔腿裤比例刚好。"}
  },
  {
    "id": "mary-jane-de-banh-mi",
    "category": "giay-dep", "price": 590000, "isNew": false, "sold": 1270, "color": "den",
    "sizes": ["35","36","37","38","39"],
    "name": {"vi":"Giày Mary Jane hai quai đen","en":"Black double-strap Mary Janes","zh":"黑色双带玛丽珍鞋"},
    "alt": {"vi":"Giày Mary Jane da đen hai quai cài, đi cùng tất trắng","en":"Black leather Mary Janes with two buckled straps, worn with white socks","zh":"黑色皮革双扣带玛丽珍鞋，搭配白袜"},
    "desc": {"vi":"Giày Mary Jane da đen mũi tròn, hai quai cài khoá, đế thấp dễ đi cả ngày. Phối tất trắng và chân váy là chuẩn kiểu học đường.","en":"Round-toe black leather Mary Janes with two buckled straps and a low sole for all-day walking. Pair with white socks and a skirt for a preppy look.","zh":"圆头黑色皮革玛丽珍鞋，双扣带，低跟全天好走。搭配白袜和半裙，学院风满分。"}
  },
  {
    "id": "loafer-dinh-no",
    "category": "giay-dep", "price": 650000, "isNew": false, "sold": 840, "color": "den",
    "sizes": ["35","36","37","38","39","40"],
    "name": {"vi":"Giày loafer da đen gót vuông","en":"Black block-heel loafers","zh":"黑色粗跟乐福鞋"},
    "alt": {"vi":"Đôi loafer da đen bóng, gót vuông thấp","en":"Pair of glossy black leather loafers with a low block heel","zh":"一双亮面黑色皮革乐福鞋，低粗跟"},
    "desc": {"vi":"Loafer da đen bóng, có quai ngang trên mu, gót vuông 4 cm đi êm. Hợp với tất trắng, chân váy xếp ly hay quần âu.","en":"Glossy black leather loafers with a strap across the vamp and a comfy 4 cm block heel. Works with white socks, a pleated skirt or tailored trousers.","zh":"亮面黑色皮革乐福鞋，鞋面横带，4厘米粗跟舒适。搭配白袜、百褶裙或西裤都合适。"}
  },
  {
    "id": "bot-co-ngan-kem",
    "category": "giay-dep", "price": 890000, "isNew": true, "sold": 720, "color": "trang",
    "sizes": ["35","36","37","38","39"],
    "name": {"vi":"Bốt cổ ngắn trắng buộc dây","en":"White lace-up ankle boots","zh":"白色系带短靴"},
    "alt": {"vi":"Bốt da trắng cổ ngắn buộc dây, đế răng cưa","en":"White leather lace-up ankle boot with a lug sole","zh":"白色皮革系带短靴，锯齿鞋底"},
    "desc": {"vi":"Bốt da trắng cổ ngắn, buộc dây phía trước, đế răng cưa dày giúp đi vững. Phối chân váy ngắn hay quần ống đứng đều cá tính.","en":"White leather ankle boots that lace up the front, with a thick lug sole for a steady step. Edgy with a mini skirt or straight-leg trousers.","zh":"白色皮革短靴，前系带，厚锯齿鞋底走路稳。配短裙或直筒裤都很有个性。"}
  },
  {
    "id": "giay-vai-co-thap",
    "category": "giay-dep", "price": 390000, "isNew": false, "sold": 1600, "color": "trang",
    "sizes": ["35","36","37","38","39","40","41","42"],
    "name": {"vi":"Giày vải cổ thấp trắng","en":"White low-top canvas shoes","zh":"白色低帮帆布鞋"},
    "alt": {"vi":"Đôi giày vải canvas trắng cổ thấp, dây buộc","en":"White low-top lace-up canvas shoes","zh":"白色低帮系带帆布鞋"},
    "desc": {"vi":"Giày vải canvas trắng cổ thấp, đế cao su mềm. Đôi giày đi được với mọi bộ đồ, giặt máy được.","en":"White low-top canvas shoes with a soft rubber sole. Go with every outfit and are machine washable.","zh":"白色低帮帆布鞋，软橡胶底。百搭所有穿搭，可机洗。"}
  },
  {
    "id": "dep-long-hong",
    "category": "giay-dep", "price": 199000, "isNew": false, "sold": 930, "color": "hong",
    "sizes": ["35","36","37","38","39","40"],
    "name": {"vi":"Dép lông đi trong nhà","en":"Fluffy house slippers","zh":"毛绒居家拖鞋"},
    "alt": {"vi":"Đôi dép lông xù màu hồng phấn, đế dày","en":"Pastel pink fluffy slippers with thick soles","zh":"粉色毛绒厚底拖鞋"},
    "desc": {"vi":"Dép lông xù màu hồng phấn, đế xốp dày êm, chống trượt. Món quà ấm áp cho những ngày ở nhà.","en":"Pastel pink fluffy slippers with thick, soft, non-slip soles. A cosy gift for days at home.","zh":"粉色毛绒拖鞋，厚软防滑鞋底。宅家日子的温暖礼物。"}
  },
  {
    "id": "sandal-quai-no",
    "category": "giay-dep", "price": 450000, "isNew": false, "sold": 680, "color": "den",
    "sizes": ["35","36","37","38","39"],
    "name": {"vi":"Sandal đế bệt quai mảnh đen","en":"Black strappy flat sandals","zh":"黑色细带平底凉鞋"},
    "alt": {"vi":"Đôi sandal đế bệt da đen, quai mảnh đan chéo","en":"Pair of black leather flat sandals with thin crossing straps","zh":"一双黑色皮革平底凉鞋，交叉细带"},
    "desc": {"vi":"Sandal da đen đế bệt, quai mảnh đan chéo và quai hậu cài khoá. Nhẹ, dễ đi, hợp váy hoa lẫn quần short mùa hè.","en":"Flat black leather sandals with thin crossing straps and a buckled ankle strap. Light and easy with summer dresses or shorts.","zh":"黑色皮革平底凉鞋，交叉细带配扣式后带。轻便好穿，夏天配碎花裙或短裤都合适。"}
  },
  {
    "id": "giay-bup-be-satin",
    "category": "giay-dep", "price": 520000, "isNew": true, "sold": 790, "color": "hong",
    "sizes": ["35","36","37","38","39"],
    "name": {"vi":"Giày búp bê satin buộc dây","en":"Satin ballet flats with ties","zh":"缎面系带芭蕾平底鞋"},
    "alt": {"vi":"Giày búp bê satin hồng nhạt có dây ruy băng buộc cổ chân","en":"Pale pink satin ballet flats with ribbon ankle ties","zh":"浅粉缎面芭蕾鞋，缎带绑脚踝"},
    "desc": {"vi":"Giày búp bê satin hồng nhạt, mũi tròn, dây ruy băng dài buộc quanh cổ chân. Nữ tính và êm chân suốt ngày dài.","en":"Pale pink round-toe satin flats with long ribbons that tie around the ankle. Feminine and comfortable all day.","zh":"浅粉缎面圆头平底鞋，长缎带绕脚踝系紧。女人味十足，整天都舒适。"}
  },
  {
    "id": "bot-cao-de-day",
    "category": "giay-dep", "price": 1150000, "isNew": false, "sold": 640, "color": "den",
    "sizes": ["35","36","37","38","39","40"],
    "name": {"vi":"Bốt đế dày buộc dây đen","en":"Black chunky lace-up boots","zh":"黑色厚底系带靴"},
    "alt": {"vi":"Đôi bốt da đen buộc dây, đế răng cưa rất dày","en":"Pair of black leather lace-up boots with a very thick lug sole","zh":"一双黑色皮革系带靴，超厚锯齿鞋底"},
    "desc": {"vi":"Bốt da đen buộc dây, đế răng cưa dày nâng dáng mà vẫn đi êm. Phối chân váy ngắn và tất cao cho phong cách cá tính.","en":"Black leather lace-up boots on a thick lug sole that adds height but stays comfy. Edgy with a mini skirt and knee socks.","zh":"黑色皮革系带靴，厚锯齿鞋底增高又舒适。配短裙和长袜，个性十足。"}
  },
  {
    "id": "sneaker-de-day-xam",
    "category": "giay-dep", "price": 790000, "isNew": false, "sold": 1010, "color": "xam",
    "sizes": ["36","37","38","39","40","41","42","43"],
    "name": {"vi":"Sneaker vải dệt xám nhạt","en":"Light grey knit sneakers","zh":"浅灰色飞织运动鞋"},
    "alt": {"vi":"Giày sneaker vải dệt màu xám, dây trắng","en":"Grey knit sneaker with white laces","zh":"灰色飞织运动鞋，白色鞋带"},
    "desc": {"vi":"Sneaker vải dệt thoáng khí màu xám nhạt, đế êm nhẹ. Đi học, đi chơi hay chạy bộ nhẹ đều thoải mái.","en":"Breathable light grey knit sneakers with a soft, light sole. Comfy for class, days out or a gentle jog.","zh":"透气浅灰色飞织运动鞋，鞋底轻软。上学、出游或轻松慢跑都舒适。"}
  },

  // ----- Nhiều hơn thế -----
  {
    "id": "tat-vien-ren",
    "category": "nhieu-hon", "price": 69000, "isNew": false, "sold": 1880, "color": "trang", "kind": "tat",
    "name": {"vi":"Tất cotton trắng cổ ngắn","en":"White cotton ankle socks","zh":"白色棉质短袜"},
    "alt": {"vi":"Tất cotton trắng cổ ngắn, mềm và dày","en":"Soft, thick white cotton ankle socks","zh":"柔软厚实的白色棉质短袜"},
    "desc": {"vi":"Tất cotton trắng cổ ngắn, dày vừa, mềm và thấm hút. Đi với giày Mary Jane, loafer hay sneaker đều hợp.","en":"Medium-thick white cotton ankle socks, soft and breathable. Go with Mary Janes, loafers or sneakers.","zh":"中等厚度白色棉质短袜，柔软吸汗。搭配玛丽珍鞋、乐福鞋或运动鞋都合适。"}
  },
  {
    "id": "tat-dai-ke-soc",
    "category": "nhieu-hon", "price": 99000, "isNew": false, "sold": 1060, "color": "nhieu", "kind": "tat",
    "name": {"vi":"Tất cao cổ kẻ sọc cầu vồng","en":"Rainbow-stripe knee socks","zh":"彩虹条纹及膝袜"},
    "alt": {"vi":"Tất trắng cao tới gối, viền sọc cầu vồng","en":"White knee-high socks with rainbow stripes","zh":"白色及膝袜，彩虹条纹边"},
    "desc": {"vi":"Tất cotton trắng cao tới gối, viền sọc cầu vồng ở cổ. Vui mắt khi phối với chân váy xoè và sneaker.","en":"White cotton knee socks with rainbow stripes at the top. Fun with a full skirt and sneakers.","zh":"白色棉质及膝袜，袜口彩虹条纹。搭配蓬蓬裙和运动鞋很俏皮。"}
  },
  {
    "id": "that-lung-khoa-bac",
    "category": "nhieu-hon", "price": 259000, "isNew": false, "sold": 900, "color": "den", "kind": "that-lung",
    "name": {"vi":"Thắt lưng da khoá bạc","en":"Leather belt with silver buckle","zh":"银扣皮带"},
    "alt": {"vi":"Thắt lưng da đen bản vừa, khoá vuông bạc","en":"Medium-width black leather belt with a square silver buckle","zh":"中宽黑色皮带，方形银扣"},
    "desc": {"vi":"Thắt lưng da bò đen bản vừa, khoá vuông bạc mờ. Thắt ngoài chân váy hay quần jeans đều tôn eo.","en":"Medium-width black cowhide belt with a brushed silver square buckle. Defines the waist over a skirt or jeans.","zh":"中宽黑色牛皮腰带，哑光银方扣。系在半裙或牛仔裤外都显腰身。"}
  },
  {
    "id": "vi-mini-dinh-no",
    "category": "nhieu-hon", "price": 290000, "isNew": true, "sold": 830, "color": "hong", "kind": "vi",
    "name": {"vi":"Ví đựng thẻ da hồng đất","en":"Rose leather card holder","zh":"玫瑰粉皮革卡包"},
    "alt": {"vi":"Ví đựng thẻ da màu hồng đất, dáng dẹt","en":"Slim card holder in rose-pink leather","zh":"玫瑰粉色皮革薄款卡包"},
    "desc": {"vi":"Ví da mỏng màu hồng đất, đủ đựng thẻ và vài tờ tiền gấp. Nhỏ gọn, bỏ túi áo hay túi xách mini đều vừa.","en":"Slim rose-pink leather holder for cards and a few folded notes. Small enough for a coat pocket or mini bag.","zh":"玫瑰粉色薄款皮夹，可放卡片和几张折叠纸币。小巧，放外套口袋或迷你包都合适。"}
  },
  {
    "id": "khan-bandana-hoa-nhi",
    "category": "nhieu-hon", "price": 89000, "isNew": false, "sold": 1120, "color": "tim", "kind": "khan",
    "name": {"vi":"Khăn lụa tím oải hương","en":"Lavender silk scarf","zh":"薰衣草紫丝巾"},
    "alt": {"vi":"Khăn lụa màu tím oải hương quấn gọn","en":"Lavender silk scarf, loosely wrapped","zh":"随意盘起的薰衣草紫丝巾"},
    "desc": {"vi":"Khăn lụa mềm màu tím oải hương, dùng quàng cổ, buộc tóc hay thắt quai túi đều xinh.","en":"Soft lavender silk scarf to wear at the neck, tie in your hair or knot on a bag strap.","zh":"柔软薰衣草紫丝巾，可围在颈间、扎头发或系在包带上。"}
  },
  {
    "id": "ca-vat-dong-phuc",
    "category": "nhieu-hon", "price": 129000, "isNew": false, "sold": 870, "color": "xanh", "kind": "ca-vat",
    "name": {"vi":"Cà vạt xanh hoạ tiết ô nhỏ","en":"Blue micro-pattern tie","zh":"蓝色小格纹领带"},
    "alt": {"vi":"Cà vạt lụa xanh dương hoạ tiết ô nhỏ trắng","en":"Blue silk tie with a small white pattern","zh":"蓝色丝质领带，白色小花纹"},
    "desc": {"vi":"Cà vạt lụa xanh dương, hoạ tiết ô nhỏ màu trắng. Thắt với sơ mi trắng và áo len gile cho phong cách đồng phục.","en":"Blue silk tie with a small white pattern. Knot it with a white shirt and a sweater vest for a uniform look.","zh":"蓝色丝质领带，白色小花纹。搭配白衬衫和针织背心，打造制服风。"}
  },
  {
    "id": "moc-khoa-sao-len",
    "category": "nhieu-hon", "price": 79000, "isNew": true, "sold": 1340, "color": "vang", "kind": "moc-khoa",
    "name": {"vi":"Móc khoá len móc hoa hướng dương","en":"Crochet sunflower keychain","zh":"钩针向日葵钥匙扣"},
    "alt": {"vi":"Móc khoá hoa hướng dương móc len vàng nâu, có lá xanh","en":"Crocheted yellow-and-brown sunflower keychain with a green leaf","zh":"黄棕色钩针向日葵钥匙扣，带绿叶"},
    "desc": {"vi":"Móc khoá hoa hướng dương móc len thủ công, cánh vàng nhuỵ nâu kèm một lá xanh. Treo chìa khoá hay túi xách đều dễ thương.","en":"Handmade crochet sunflower with yellow petals, a brown centre and a green leaf. Cute on keys or a bag.","zh":"手工钩针向日葵，黄色花瓣、棕色花心配一片绿叶。挂钥匙或包包都可爱。"}
  },
  {
    "id": "gang-tay-len-ho-ngon",
    "category": "nhieu-hon", "price": 119000, "isNew": false, "sold": 760, "color": "den", "kind": "gang-tay",
    "name": {"vi":"Găng tay len hở ngón đen","en":"Black fingerless knit gloves","zh":"黑色露指针织手套"},
    "alt": {"vi":"Đôi găng tay len đen hở ngón ôm ly nước ấm","en":"Black fingerless knit gloves holding a warm cup","zh":"戴黑色露指针织手套捧着热饮"},
    "desc": {"vi":"Găng tay len đen hở ngón, giữ ấm mu bàn tay mà vẫn bấm điện thoại dễ dàng.","en":"Black fingerless knit gloves that keep your hands warm while leaving fingers free for your phone.","zh":"黑色露指针织手套，保暖手背又方便用手机。"}
  },
  {
    "id": "kep-mai-ngoc-trai",
    "category": "nhieu-hon", "price": 99000, "isNew": false, "sold": 980, "color": "nau", "kind": "phu-kien-toc",
    "name": {"vi":"Kẹp càng cua màu hổ phách","en":"Amber claw clip","zh":"琥珀色鲨鱼夹"},
    "alt": {"vi":"Kẹp càng cua nhựa màu hổ phách trong","en":"Translucent amber claw hair clip","zh":"透明琥珀色鲨鱼抓夹"},
    "desc": {"vi":"Kẹp càng cua nhựa trong màu hổ phách, răng chắc giữ được tóc dày. Búi tóc nhanh trong vài giây.","en":"Translucent amber claw clip with sturdy teeth that hold thick hair. Twist up your hair in seconds.","zh":"透明琥珀色鲨鱼夹，夹齿结实，厚发也能夹稳。几秒钟就能盘好头发。"}
  },
  {
    "id": "bang-do-nhung",
    "category": "nhieu-hon", "price": 119000, "isNew": false, "sold": 700, "color": "tim", "kind": "phu-kien-toc",
    "name": {"vi":"Băng đô đính hạt pastel","en":"Pastel beaded headband","zh":"粉彩串珠发箍"},
    "alt": {"vi":"Băng đô mảnh đính hạt màu pastel trên tóc xoăn","en":"Thin headband with pastel beads on curly hair","zh":"卷发上的粉彩串珠细发箍"},
    "desc": {"vi":"Băng đô mảnh đính hạt màu pastel, ôm vừa đầu không bị đau. Hợp tóc xoăn lẫn tóc thẳng, đi chơi hay dự tiệc đều xinh.","en":"Thin headband lined with pastel beads that sits comfortably. Pretty on curly or straight hair, for days out or parties.","zh":"粉彩串珠细发箍，佩戴舒适不勒头。卷发直发都合适，出游或聚会都好看。"}
  }
];
