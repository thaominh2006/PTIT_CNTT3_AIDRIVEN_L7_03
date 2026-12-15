# Kết quả kiểm tra Task 1 và Task 2

Ngày kiểm tra: 15/12/2026  
Môi trường kiểm tra: Windows, Node.js, SQLite, API chạy tại `localhost:5191`.

## Task 1 — Migration SQLite

- Chạy `server/db.js` phiên bản mới để thực hiện migration.
- Kiểm tra `PRAGMA table_info(bookings)`: cột `equipment` tồn tại đúng một lần.
- Kiểm tra database: cả 3 lịch cũ vẫn còn.
- Giá trị `equipment` của cả 3 lịch cũ đều là `[]`.
- Chạy lại kiểm tra migration, cột `equipment` không bị thêm trùng.

**Kết luận: ĐẠT.**

Lưu ý: Chưa có ảnh chụp hoặc dữ liệu đối chiếu đầy đủ tất cả các trường trước và sau migration.

## Task 2 — API

| Kiểm tra | Kết quả thực tế | Kết luận |
|---|---|---|
| POST với `['Micro', 'Máy chiếu']` | API trả về `ok: True` | ĐẠT |
| GET lịch vừa tạo | Trả về `equipment: ['Máy chiếu', 'Micro']` | ĐẠT |
| POST với `['Tivi']` | HTTP 400; không tạo lịch mới | ĐẠT |
| PATCH đổi giờ | Lịch mới chuyển sang 10:00–11:00 và giữ nguyên thiết bị | ĐẠT |
| Kiểm tra lịch sau PATCH | Lịch cũ có `cancelled_at`; lịch mới có `cancelled_at = null` | ĐẠT |
| GET ba lịch ban đầu | Cả ba lịch vẫn còn, `equipment: []` | ĐẠT |
| Dọn dữ liệu kiểm thử | Xóa 2 bản ghi thử; chỉ còn 3 lịch ban đầu | ĐẠT |

## Kiểm tra build

- `npm run build`: ĐẠT trên máy Windows.

## Giới hạn

- Phạm vi đã kiểm tra trực tiếp: Task 1 — Database và Task 2 — API.
- Chưa triển khai giao diện chọn thiết bị tại `BookingForm.jsx`.
- Chưa triển khai hiển thị thiết bị trên thẻ lịch tại `MyBookings.jsx`.
- Chưa hoàn thành kiểm thử tích hợp toàn bộ chức năng trên giao diện trình duyệt.
- Các ảnh trong thư mục `evidence/` là ảnh chụp kết quả kiểm tra thực tế trên máy Windows.

## Kết luận chung

Task 1 và Task 2 đã được kiểm tra trên máy Windows và đạt các kết quả nêu trên. Task 3 và Task 4 về giao diện chưa triển khai, vì vậy chưa thể kết luận toàn bộ yêu cầu trong spec đã hoàn thành.