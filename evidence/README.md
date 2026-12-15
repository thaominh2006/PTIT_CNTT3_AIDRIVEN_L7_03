# Evidence

Thư mục này lưu bằng chứng kiểm tra Task 1 và Task 2 của chức năng Ghi thiết bị cần chuẩn bị.

## 1. Tài liệu kiểm thử

- `verification-results.md`: Kết quả kiểm tra thực tế Task 1 và Task 2.
- `01-database-api-verification.md`: Báo cáo kiểm tra Database và API.
- `plan-review.md`: Ghi nhận quá trình xem xét và chỉnh sửa plan.

## 2. Ảnh bằng chứng Database và API

| Tên ảnh | Nội dung |
|---|---|
| `01-api-get-bookings-ban-dau.png` | API GET trả về các lịch ban đầu |
| `07-database.png` | Kiểm tra cột equipment và ba lịch cũ |
| `11-api-post-thiet-bi.png` | POST tạo lịch có thiết bị |
| `12-api-get-equipment.png` | GET trả về danh sách thiết bị đúng thứ tự |
| `13-api-patch-reschedule.png` | PATCH đổi giờ và giữ nguyên thiết bị |
| `14-database-reschedule-equipment.png` | Kiểm tra lịch cũ đã hủy và lịch mới được tạo |
| `15-cleanup-test-data.png` | Xóa dữ liệu thử, khôi phục ba lịch ban đầu |

## 3. Ảnh plan và giao diện

Các ảnh cần đối chiếu, bổ sung nếu chưa có:

- Ảnh plan trước và sau khi duyệt, chỉnh sửa.
- Ảnh ba màn hình starter mở được trên trình duyệt:
  - Phòng họp.
  - Đặt phòng.
  - Lịch của tôi.

Lưu ý: Ba màn hình giao diện chưa được chỉnh sửa để bổ sung chức năng thiết bị. Ảnh giao diện chỉ chứng minh các màn hình starter vẫn mở được, không chứng minh chức năng thiết bị trên UI đã hoàn thành.

## 4. Nguyên tắc bằng chứng

- Chỉ sử dụng ảnh chụp thật trên máy Windows/Antigravity.
- Không sử dụng ảnh giả hoặc ảnh được tạo để thay thế kết quả kiểm thử.
- Tên ảnh cần thể hiện đúng nội dung kiểm tra.
- Không kết luận Task 3 và Task 4 đã hoàn thành khi chưa triển khai giao diện.