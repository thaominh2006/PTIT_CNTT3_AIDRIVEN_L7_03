# Bằng chứng kiểm tra Task 1 và Task 2

Ngày kiểm tra: 15/12/2026
Môi trường kiểm tra: Node.js 22, SQLite tích hợp của Node.js, API chạy cục bộ trên cổng 5191.

## Task 1 — Migration SQLite

Tạo trước một database theo schema cũ (chưa có cột `equipment`) với 3 lịch mẫu:

| ID | Chủ lịch | Nội dung | Ngày | Giờ |
|---:|---|---|---|---|
| 1 | Nam | Họp nhóm tuần | 2026-12-14 | 09:00–10:00 |
| 2 | Nam | Demo cho khách | 2026-12-15 | 14:00–15:30 |
| 3 | Hà | Phỏng vấn | 2026-12-14 | 13:30–14:30 |

Sau khi khởi động module database:
- Cột `equipment` tồn tại.
- Cả 3 lịch vẫn còn, các trường `id`, `room_id`, `owner`, `title`, `date`, `start_time`, `end_time`, `cancelled_at` không đổi.
- Cả 3 lịch cũ có `equipment = []` (lưu trong SQLite dưới dạng chuỗi JSON `[]`).

Kết quả: PASS.

## Task 2 — API

| Kiểm tra | Kết quả thực tế | Kết luận |
|---|---|---|
| GET lịch cũ | HTTP 200; lịch cũ trả `equipment: []` | PASS |
| POST với `Micro`, `Máy chiếu` | HTTP 201 | PASS |
| GET lịch vừa tạo | Trả mảng theo thứ tự `Máy chiếu`, `Micro` | PASS |
| POST với `Tivi` | HTTP 400; số bản ghi không tăng | PASS |
| POST với `equipment` không phải mảng | HTTP 400 | PASS |
| PATCH đổi giờ lịch có thiết bị | HTTP 200; lịch mới vẫn có `Máy chiếu`, `Micro` | PASS |
| GET sau đổi giờ | Lịch mới trả đủ thiết bị; lịch cũ được đánh dấu hủy | PASS |
| POST không gửi `equipment` | HTTP 201; GET trả `equipment: []` | PASS |

Kết quả: 11 kiểm tra migration/API đều PASS.

## Giới hạn kiểm tra

- `npm run build` chưa xác nhận được trong môi trường thực thi này vì binary `vite` không có sẵn; lần cài dependencies tại môi trường này bị timeout. Người học đã chạy `npm install` thành công trên Windows theo terminal của mình, nên cần chạy lại `npm run build` tại máy cá nhân.
- Ba màn hình cũ (`Rooms.jsx`, `BookingForm.jsx`, `MyBookings.jsx`) không bị sửa trong hai task này, nhưng chưa có ảnh chụp chạy thực tế trên trình duyệt Windows. Cần tự mở app và bổ sung ảnh thật vào thư mục `evidence/` trước khi nộp.
