// CẤU HÌNH HỆ THỐNG ĐẶT PHÒNG HỌP & SỰ KIỆN TRÚC NGUYÊN
const APP_CONFIG = {
  // 1. Đường link Web App URL đầy đủ (kết thúc bằng /exec) từ Google Apps Script:
  SCRIPT_URL: "https://script.google.com/macros/s/AKfycbw1ixPUQ2O9Jnybiikl4pJ6V2CrRwJgkopojo-bDiX7mzBAFm0VTjl5X0BqH6-TssCX/exec",

  // 2. Thông tin thương hiệu & địa điểm chính thức của Trúc Nguyên:
  BRAND_NAME: "Trúc Nguyên Event & Meeting Space",
  BRAND_SLOGAN: "Chính phục thế giới theo thiết kế của bạn",
  VENUE_NAME: "Không Gian Sự Kiện & Phòng Họp Trúc Nguyên",
  VENUE_ADDRESS: "59 N1, Phường Trấn Biên, Đồng Nai 76108",
  VENUE_MAP_LINK: "https://maps.app.goo.gl/Fzf4wkFKxb8yZ3iH9?g_st=ic",
  VENUE_MAP_EMBED: "https://www.google.com/maps?q=59+N1,+Phuong+Tran+Bien,+Dong+Nai+76108&output=embed",

  // 3. Thẩm mỹ giao diện mang phong cách nữ chủ nhân thanh lịch, ấm áp & cao cấp:
  THEME: {
    bgWarm: "#FDFBF7",
    surfaceSoft: "#F7ECE8",
    primaryDark: "#2E1722",
    accentGold: "#B88746",
    accentRoseGold: "#D6A373",
    textMain: "#24151C",
    textMuted: "#6B555E",
    borderSoft: "#EAD8D2"
  },

  // 4. Danh sách ảnh dự phòng (khi thư mục Google Drive chưa có ảnh hoặc đang chờ tải):
  GALLERY_IMAGES: [
    { src: "images/1.jpg", caption: "Không gian hội nghị & sự kiện thanh lịch tại Trúc Nguyên" },
    { src: "images/2.jpg", caption: "Phòng họp trang bị máy chiếu & 4 micro không dây chuẩn doanh nghiệp" },
    { src: "images/3.jpg", caption: "Khu vực họp điều hành, BNI & kết nối giao thương sang trọng tại Trúc Nguyên" },
    { src: "images/4.jpg", caption: "Máy lạnh, Wi-Fi, toilet, đậu xe miễn phí & tiện ích ẩm thực sang trọng kế bên" }
  ],
  SLIDE_INTERVAL_MS: 3800,

  // 5. Cấu hình ví MoMo nhận cọc tự động qua VietQR (Napas BIN 970454):
  BANK_ID: "970454",
  ACCOUNT_NO: "0937303032",
  ACCOUNT_NAME: "LE THANH TRUC",

  // 6. Danh sách đầu số Hotline & Zalo điều phối sự kiện Trúc Nguyên:
  CONTACTS: [
    { label: "Hotline / Zalo Điều Phối Trúc Nguyên", phone: "0911092727", zalo: "https://zalo.me/0911092727" },
    { label: "Chị Nguyên (Founder & Tư vấn VIP)", phone: "0975831268", zalo: "https://zalo.me/0975831268" },
    { label: "Anh Trúc (Quản lý & Điều hành)", phone: "0911972727", zalo: "https://zalo.me/0911972727" }
  ],

  // 7. Các gói ưu đãi & bán chéo đặc trưng của hệ sinh thái Trúc Nguyên:
  CROSS_SELL_OFFERS: [
    {
      title: "Đặc Quyền Du Lịch – Vé Máy Bay – Visa Trúc Nguyên",
      desc: "Tặng ưu đãi voucher tour quốc tế / MICE / vé máy bay và hỗ trợ tư vấn visa, đón tiếp khách mời & diễn giả."
    },
    {
      title: "Combo Tiệc Trà & Đón Tiếp Sang Trọng",
      desc: "Ưu đãi khi đặt kèm tiệc trà, đồ uống tiếp khách và quà tặng tri ân khách tham dự sự kiện."
    },
    {
      title: "Ưu Đãi Đặt Nhiều Buổi & Khách Thân Thiết",
      desc: "Chính sách ưu đãi linh hoạt cho lịch định kỳ, hội nhóm doanh nghiệp và khách hàng đồng hành lâu dài."
    }
  ]
};
