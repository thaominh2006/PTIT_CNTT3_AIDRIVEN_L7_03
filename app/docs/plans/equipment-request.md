# Plan: Ghi thiết bị cần chuẩn bị

## Căn cứ
- Spec: `docs/specs/equipment-request.md` (giữ nguyên, không sửa trong lúc triển khai).
- Quy ước: `AGENTS.md`.
- Phạm vi bài này: hoàn thành hai task đầu (dữ liệu và API); chưa triển khai giao diện.

## Task 1 — Bổ sung nơi lưu thiết bị trong SQLite

**Mục tiêu:** Mỗi lịch đặt lưu được danh sách thiết bị đã chọn.

**File dự kiến sửa:** `server/db.js`.

**Thực hiện:**
1. Thêm cột `equipment` kiểu TEXT, `NOT NULL`, mặc định `'[]'`.
2. Kiểm tra cấu trúc bảng bằng `PRAGMA table_info(bookings)` trước khi ALTER để migration chạy an toàn khi khởi động nhiều lần.
3. Nếu database cũ chưa có cột, dùng `ALTER TABLE ... ADD COLUMN`; không xóa/tạo lại bảng, không xóa bản ghi.
4. Dữ liệu lịch cũ nhận giá trị mặc định danh sách rỗng `[]`.

**Cách kiểm:**
- Tạo database theo schema cũ với ba lịch mẫu, ghi lại `id`, `owner`, `title`, `date`, `start_time`, `end_time`, `cancelled_at`.
- Khởi động module database mới để chạy migration.
- Kiểm tra cột `equipment` tồn tại, ba bản ghi cũ vẫn còn nguyên thông tin, `equipment` của mỗi lịch cũ là `[]`.
- Khởi động module lần nữa để kiểm tra migration không thêm cột trùng hoặc làm mất dữ liệu.

**Kết quả mong đợi:** Có cột lưu thiết bị; lịch cũ không mất và mặc định không có thiết bị.

## Task 2 — Mở rộng API để nhận, kiểm tra và trả thiết bị

**Mục tiêu:** API lưu/trả thiết bị hợp lệ và giữ thiết bị khi đổi giờ.

**File dự kiến sửa:** `server/index.js`.

**Thực hiện:**
1. Chỉ chấp nhận `Máy chiếu`, `Micro`, `Bảng trắng`; nếu `equipment` không phải mảng hoặc có phần tử ngoài danh sách thì trả HTTP 400 và không tạo lịch.
2. Nếu request không gửi `equipment`, mặc định là mảng rỗng để tương thích client cũ.
3. Chuẩn hóa thứ tự lưu theo spec: Máy chiếu, Micro, Bảng trắng; danh sách lưu không có phần tử trùng.
4. GET `/api/bookings` trả `equipment` dưới dạng mảng JSON, không trả chuỗi JSON thô.
5. Khi PATCH `/api/bookings/:id/reschedule`, lấy thiết bị từ lịch cũ và ghi nguyên giá trị đó vào lịch mới trong cùng luồng transaction hiện có.

**Cách kiểm:**
- POST lịch mới với `['Micro', 'Máy chiếu']`; mong HTTP 201.
- GET lịch; mong `equipment` trả về `['Máy chiếu', 'Micro']`.
- POST với `['Tivi']`; mong HTTP 400 và số lượng lịch không tăng.
- PATCH đổi giờ lịch hợp lệ; mong lịch mới giữ nguyên `['Máy chiếu', 'Micro']`, lịch cũ được đánh dấu hủy.
- GET các lịch cũ; mong ba lịch ban đầu vẫn hiển thị, thiết bị là `[]`.

**Kết quả mong đợi:** API đáp ứng quy tắc thiết bị của spec và không làm mất thiết bị khi đổi giờ.

## Task 3 — Thêm checkbox thiết bị vào màn đặt phòng (chưa thực hiện)

**File dự kiến:** `src/BookingForm.jsx`.

**Cách kiểm:** Ba checkbox đúng thứ tự, mặc định bỏ chọn; submit gửi mảng `equipment`.

## Task 4 — Hiện thiết bị trên thẻ Lịch của tôi (chưa thực hiện)

**File dự kiến:** `src/MyBookings.jsx`.

**Cách kiểm:** Có thiết bị thì hiện `Cần: ...` theo thứ tự spec; mảng rỗng thì không hiện dòng.

## Task 5 — Kiểm thử tích hợp và hồi quy (chưa thực hiện)

**File dự kiến:** Có thể bổ sung test tự động trong `tests/` và chỉ sửa file khác nếu cần.

**Cách kiểm:** Chạy đủ năm tiêu chí nghiệm thu trong spec; chạy `npm run build`; kiểm tra ba màn cũ Phòng họp, Đặt phòng, Lịch của tôi.

## Ghi nhận duyệt plan

Bản rà soát ban đầu được bổ sung hai điểm trước khi triển khai:
1. Task 1 phải ghi nhận và so sánh các trường định danh/nội dung lịch trước và sau migration, không chỉ đếm số bản ghi.
2. Task 2 phải quy định API trả `equipment` thành mảng JSON và chuẩn hóa thứ tự theo spec, tránh để giao diện phải tự sửa thứ tự.

Hai điểm này làm rõ cách kiểm và tính tương thích; không thay đổi yêu cầu trong spec.

## Câu hỏi cần xác nhận

Không phát hiện điểm mơ hồ cần tự quyết định trong phạm vi hai task đầu. Các task giao diện chưa triển khai trong bài làm này.
