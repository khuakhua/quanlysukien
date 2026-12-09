# Hệ Thống Đặt Phòng Họp & Sự Kiện Trúc Nguyên (Sức chứa 100 khách)

Website đặt phòng họp, hội thảo, sự kiện tự động 24/7 — *"Chính phục thế giới theo thiết kế của bạn"*.

## Tính năng nổi bật
- **Bảng lịch trống trực quan 7 ngày tới:** Tự động đồng bộ mỗi 30 giây, khóa khung giờ đã đặt để chống trùng lịch.
- **Tính giá & Thuế VAT tự động:** Tự động tính chi phí theo quy mô (30 / 60 / 100 khách), dịch vụ Teabreak và xuất hóa đơn VAT 8%.
- **Thanh toán cọc VietQR tự động:** Sinh mã QR kèm đúng số tiền cọc 30% và mã đơn hàng.
- **Cổng Check-in QR Code (`checkin.html`):** Cấp thẻ tham dự điện tử cho khách mời sự kiện.
- **Khu vực Quản trị (`admin.html`):** Đăng nhập bằng mã PIN để theo dõi nhanh tiến độ đặt phòng.

## Hướng dẫn cấu hình nhanh
1. Mở tệp `config.js` và dán link `SCRIPT_URL` đầy đủ (kết thúc bằng `/exec`) từ Google Apps Script vào.
2. Cập nhật số tài khoản ngân hàng nhận cọc (`BANK_ID`, `ACCOUNT_NO`, `ACCOUNT_NAME`) và `HOTLINE`.
3. Vào **Settings -> Pages -> Branch: main -> Save** trên GitHub để xuất bản Website.
