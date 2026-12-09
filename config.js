// CẤU HÌNH HỆ THỐNG ĐẶT PHÒNG HỌP & SỰ KIỆN TRÚC NGUYÊN (PHIÊN BẢN 6.0 - ENTERPRISE & RBAC)
const APP_CONFIG = {
  // 1. Dán đường link Web App URL đầy đủ (kết thúc bằng /exec) từ Google Apps Script vào đây:
  SCRIPT_URL: "https://script.google.com/macros/s/AKfycbw1IxPUQ209Jnybiiki4pJ6V2CRwJgkopojo-bDIX7mzBAFm0VTji5X0BqH6-Ts.../exec",

  // 2. Thông tin địa điểm tổ chức (Aurum Café Biên Hòa):
  VENUE_NAME: "Không Gian Sự Kiện & Phòng Họp Trúc Nguyên (Aurum Café Biên Hòa)",
  VENUE_ADDRESS: "Đường N1, Phường Thống Nhất (Trấn Biên), Biên Hòa, Đồng Nai",
  VENUE_MAP_LINK: "https://maps.app.goo.gl/Fzf4wkFKxb8yZ3iH9?g_st=ic",
  VENUE_MAP_EMBED: "https://maps.google.com/maps?q=AURUM%20CAF%C3%89%20BI%C3%8AN%20HO%C3%80,%20N1,%20%C4%90%E1%BB%93ng%20Nai&t=&z=16&ie=UTF8&iwloc=&output=embed",

  // 3. Thư mục ảnh phòng họp tự động chạy Slider (Bỏ ảnh vào thư mục /images trên GitHub):
  GALLERY_IMAGES: [
    { src: "images/1.jpg", caption: "Toàn cảnh hội trường Boutique sức chứa tối đa 100 khách" },
    { src: "images/2.jpg", caption: "Không gian hội nghị & trình chiếu sắc nét chuẩn doanh nghiệp" },
    { src: "images/3.jpg", caption: "Khu vực họp điều hành, BNI & kết nối giao thương sang trọng" },
    { src: "images/4.jpg", caption: "Tiệc trà Teabreak & không gian đón tiếp khách mời tại Aurum Café" }
  ],
  SLIDE_INTERVAL_MS: 3800,

  // 4. Cấu hình ví MoMo nhận cọc tự động qua VietQR (Napas BIN 970454):
  BANK_ID: "970454",
  ACCOUNT_NO: "0937303032",
  ACCOUNT_NAME: "LE THANH TRUC",

  // 5. Danh sách 3 đầu số Hotline & Zalo điều phối sự kiện:
  CONTACTS: [
    { label: "Hotline / Zalo Điều Phối", phone: "0911092727", zalo: "https://zalo.me/0911092727" },
    { label: "Chị Nguyên (Founder & Tư vấn VIP)", phone: "0975831268", zalo: "https://zalo.me/0975831268" },
    { label: "Anh Trúc (Quản lý & Điều hành)", phone: "0911972727", zalo: "https://zalo.me/0911972727" }
  ]
};
