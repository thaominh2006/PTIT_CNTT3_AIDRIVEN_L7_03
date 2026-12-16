# Nhật ký bản 0.1

| Thông tin | Nội dung |
|---|---|
| Link chạy | http://localhost:5300/ |
| Dịch vụ dùng | Claude |
| Commit gắn tag v0.1 | (Điền mã commit đã gắn tag) |

## 1. Từng task trong plan

| Task | Lời giao (tóm tắt) | Bạn kiểm bằng cách | Kết quả | Chỗ agent làm lệch |
|---|---|---|---|---|
| Task 1 | Bổ sung chức năng lưu thiết bị được chọn vào lịch đặt phòng. | Kiểm tra đặt lịch và dữ liệu thiết bị được lưu. | PASS – Thiết bị được lưu đúng. | Không phát hiện. |
| Task 2 | Hiển thị danh sách thiết bị cần có trong Lịch của tôi và giữ nguyên khi đổi giờ. | Đặt lịch chọn Micro và Máy chiếu, kiểm tra thẻ lịch; sau đó đổi giờ và kiểm tra lại. | PASS – Hiển thị đúng và không mất thiết bị sau khi đổi giờ. | Không phát hiện. |

## 2. Tiêu chí nghiệm thu của spec

| Tiêu chí | Ở máy | Trên mạng |
|---|---|---|
| Máy chủ phục vụ đúng: trang mở đầy đủ; API `/api/rooms` trả về JSON có Phòng Sen, Phòng Trúc, Phòng Mai; nhấn F5 tải lại bình thường. | PASS | Chưa kiểm tra |
| Ba màn cũ: Phòng họp hiển thị đủ phòng; Đặt phòng có 3 ô thiết bị; đặt lịch không chọn thiết bị thành công; để trống Nội dung báo lỗi; hủy lịch có hộp thoại xác nhận. | PASS | Chưa kiểm tra |
| Tiêu chí 1: Đặt lịch chọn Máy chiếu và Micro, thẻ hiển thị Cần: Máy chiếu, Micro. | PASS | Chưa kiểm tra |
| Tiêu chí 2: Lịch không chọn thiết bị không hiển thị dòng Cần. | PASS | Chưa kiểm tra |
| Tiêu chí 3: Sau khi đổi giờ, thẻ vẫn hiển thị Cần: Máy chiếu, Micro. | PASS | Chưa kiểm tra |
| Tiêu chí 5: Hai lịch mẫu cũ của Nam (Họp nhóm tuần, Demo cho khách) vẫn hiển thị bình thường, không có dòng Cần. | PASS | Chưa kiểm tra |

## 3. Cách quay lại bản trước

| Nội dung | Cách thực hiện |
|---|---|
| Xem danh sách commit | `git log --oneline` |
| Quay lại commit trước | `git checkout <ma-commit-truoc>` |

## 4. Giới hạn người dùng thử cần biết

| Nội dung | Giới hạn |
|---|---|
| Địa chỉ truy cập | Ứng dụng hiện chạy tại máy local: `http://localhost:5300/`. |
| Người dùng khác | Không thể truy cập bằng địa chỉ localhost trên máy của bạn. |
| Môi trường Internet | Chưa xác nhận hoạt động trên môi trường triển khai Internet. |