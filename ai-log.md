# Nhật ký giao việc

> Nhật ký này ghi trung thực các bước được thực hiện với ChatGPT và kiểm thử trong môi trường thực thi. Người nộp chưa thực hiện hội thoại trực tiếp với Antigravity trong phiên này; vì vậy không giả lập lời thoại hay ảnh chụp Antigravity.

## 1. Lời giao đã dùng

| Lần | Lời giao (chép nguyên văn/tóm tắt trung thực) | AI hỗ trợ tạo gì | Bạn kiểm thế nào |
|---|---|---|---|
| 1 | Đọc `ex08/docs/specs/equipment-request.md` và `starter-booking-app`; lập plan theo thứ tự dữ liệu → API → giao diện → kiểm thử; nêu file, cách kiểm, kết quả mong đợi; không sửa code trong bước lập plan. | Plan tại `app/docs/plans/equipment-request.md`, gồm 5 task và cách kiểm riêng; bản trước khi rà soát và nội dung sửa được ghi tại `evidence/plan-review.md`. | Đối chiếu thứ tự task với yêu cầu đề và spec; bổ sung kiểm tra bảo toàn từng trường dữ liệu cũ và định dạng mảng JSON/thứ tự thiết bị của API. |
| 2 | Thực hiện Task 1: thêm cột lưu thiết bị bằng migration không phá hủy; bảo toàn lịch cũ và kiểm tra schema/dữ liệu. | `app/server/db.js` thêm cột `equipment TEXT NOT NULL DEFAULT '[]'` và kiểm tra cột trước khi ALTER. | Dựng DB theo schema cũ có 3 lịch; chạy module DB mới; so sánh các trường cũ và kiểm tra thiết bị mặc định `[]`. |
| 3 | Thực hiện Task 2: API chỉ chấp nhận ba thiết bị, trả mảng thiết bị, từ chối Tivi và giữ thiết bị khi đổi giờ. | `app/server/index.js` kiểm tra, chuẩn hóa, lưu/trả thiết bị và sao chép thiết bị khi reschedule. | Gọi POST hợp lệ, POST Tivi, GET danh sách và PATCH đổi giờ; kiểm tra HTTP status, response và bản ghi SQLite. |

## 2. Quyết định đã chốt

| Tình huống | Bạn chọn | Lý do |
|---|---|---|
| Lịch cũ chưa có thiết bị | Mặc định `[]` | Đúng tiêu chí lịch cũ vẫn hiện bình thường và không có thiết bị được chọn. |
| API không nhận trường `equipment` | Chấp nhận như mảng rỗng | Giữ tương thích với client cũ. |
| API nhận tên thiết bị ngoài danh sách | Trả HTTP 400, không tạo lịch | Đúng quy tắc máy chủ từ chối thiết bị ngoài ba loại. |
| Thứ tự thiết bị gửi lên khác thứ tự spec | Chuẩn hóa thành Máy chiếu, Micro, Bảng trắng | Đảm bảo thứ tự hiển thị nhất quán theo spec. |
| Đổi giờ | Sao chép nguyên danh sách thiết bị sang bản ghi mới | Quy tắc nghiệp vụ yêu cầu lịch mới giữ nguyên thiết bị. |

## 3. Một chỗ agent làm lệch, làm thiếu hoặc tự đoán

- Lệch gì: Trong bước rà soát plan, cách kiểm ban đầu có nguy cơ chỉ xác nhận số lượng bản ghi còn nguyên, chưa so sánh các trường dữ liệu quan trọng; đồng thời chưa nói rõ API GET trả chuỗi hay mảng thiết bị.
- Phát hiện bằng cách nào: Đọc lại plan đối chiếu tiêu chí nghiệm thu và cách giao diện cần nhận dữ liệu.
- Đã xử lý và kiểm lại ra sao: Bổ sung vào plan việc so sánh `id`, `owner`, `title`, `date`, `start_time`, `end_time`, `cancelled_at`; quy định GET trả mảng JSON và thứ tự chuẩn. Kiểm thử API xác nhận response là mảng.

## 4. Giới hạn bằng chứng

- Kiểm thử migration và API được thực hiện trong môi trường thực thi của bộ bài; kết quả chi tiết nằm trong `evidence/`. Đây là phần triển khai và kiểm thử có AI hỗ trợ, không phải bản ghi hội thoại Antigravity.
- Chưa có ảnh chụp giao diện chạy trên máy Windows/Antigravity trong gói này. Ba màn hình cũ được giữ nguyên source; người nộp cần mở app trên máy cá nhân và chụp ảnh thật vào `evidence/` để chứng minh kiểm tra giao diện.
- Task 3 trở đi chưa triển khai vì đề yêu cầu làm hai task đầu trước khi đi tiếp.
