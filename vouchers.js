// =========================================================
// Veltra Atelier – vouchers.js: toàn bộ voucher của shop
//
// File này do trang người bán (#nguoi-ban, admin.js) ghi lại mỗi lần bấm "Đăng lên website".
// Vẫn sửa tay được, nhưng ghi chú đặt giữa các voucher sẽ mất ở lần đăng kế tiếp.
//
//   code:     mã khách nhập khi đặt hàng (chữ in hoa không dấu và số)
//   type:     "percent" = giảm theo %, "amount" = giảm một số tiền cố định
//   value:    số % hoặc số tiền được giảm
//   max:      số tiền giảm tối đa (chỉ dùng cho "percent"; bỏ trường này = không giới hạn)
//   min:      giá trị đơn tối thiểu, đồng (bỏ trường này = đơn nào cũng dùng được)
//   category: chỉ áp dụng cho 1 danh mục (bỏ trường này = mọi sản phẩm); mã riêng của 1 danh mục
//             chỉ tính trên các món thuộc danh mục đó
//   from:     ngày bắt đầu dùng được, năm-tháng-ngày (bỏ trường này = dùng được ngay);
//             trước ngày này nhập mã sẽ báo "mã không đúng"
//   until:    ngày hết hạn; qua ngày này voucher tự ẩn và không nhập được nữa
//   secret:   true = mã bí mật: không hiện ở cột Voucher / ô nhắc, khách chỉ thấy trong lịch Advent
//             (ADVENT trong script.js) hoặc Easter egg (EGG_CODE trong script.js)
// =========================================================
const SHOP_VOUCHERS = [
  { "code": "NOEL15", "type": "percent", "value": 15, "max": 150000, "min": 599000, "until": "2026-12-25" },
  { "code": "GIAY100K", "type": "amount", "value": 100000, "min": 990000, "category": "giay-dep", "until": "2026-12-31" },
  { "code": "PHUKIEN10", "type": "percent", "value": 10, "max": 100000, "min": 300000, "category": "phu-kien", "until": "2026-12-31" },
  { "code": "VELTRA50K", "type": "amount", "value": 50000, "min": 399000, "until": "2026-12-31" },
  { "code": "XMAS1", "type": "amount", "value": 20000, "min": 199000, "from": "2026-12-01", "until": "2026-12-25", "secret": true },
  { "code": "TUYETROI", "type": "percent", "value": 8, "max": 80000, "min": 349000, "from": "2026-12-05", "until": "2026-12-25", "secret": true },
  { "code": "THONGXANH", "type": "amount", "value": 30000, "min": 299000, "from": "2026-12-08", "until": "2026-12-25", "secret": true },
  { "code": "SALE1212", "type": "percent", "value": 12, "max": 120000, "min": 399000, "from": "2026-12-12", "until": "2026-12-25", "secret": true },
  { "code": "CHUONGBAC", "type": "amount", "value": 40000, "min": 349000, "from": "2026-12-15", "until": "2026-12-25", "secret": true },
  { "code": "PHUKIEN18", "type": "percent", "value": 18, "max": 90000, "min": 199000, "category": "phu-kien", "from": "2026-12-18", "until": "2026-12-25", "secret": true },
  { "code": "TUANLOC", "type": "amount", "value": 50000, "min": 450000, "from": "2026-12-21", "until": "2026-12-25", "secret": true },
  { "code": "DEMTHANH", "type": "percent", "value": 24, "max": 240000, "min": 799000, "from": "2026-12-24", "until": "2026-12-25", "secret": true },
  { "code": "HOHOHO", "type": "amount", "value": 66000, "min": 399000, "until": "2027-01-06", "secret": true }
];
