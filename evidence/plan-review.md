# Bằng chứng nội dung được rà soát và sửa trong plan

Đây là bản nháp ban đầu và nội dung được bổ sung trước khi thực hiện code. Hai phần dưới đây cho thấy thay đổi cụ thể.

## Trước khi rà soát

- Task 1: Thêm cột `equipment` vào bảng `bookings`; kiểm tra database còn dữ liệu cũ.
- Task 2: API nhận danh sách thiết bị, từ chối thiết bị ngoài danh sách; khi đổi giờ giữ thiết bị.

## Sau khi rà soát (đã đưa vào `app/docs/plans/equipment-request.md`)

1. Task 1: Cách kiểm được làm rõ thành so sánh `id`, `room_id`, `owner`, `title`, `date`, `start_time`, `end_time`, `cancelled_at`; kiểm tra `equipment` của lịch cũ là `[]`; chạy migration lần nữa để kiểm tra tính lặp an toàn.
2. Task 2: Cách kiểm được làm rõ rằng GET trả `equipment` dưới dạng mảng JSON và chuẩn hóa đúng thứ tự Máy chiếu → Micro → Bảng trắng, không chỉ kiểm tra API nhận dữ liệu.

## Lý do sửa

Bản nháp chỉ nói chung chung “còn dữ liệu cũ” và “API nhận danh sách thiết bị”, chưa đủ cụ thể để người kiểm thử kết luận đạt/không đạt. Bản sau có các trường cần đối chiếu và kết quả mong đợi có thể kiểm chứng.
