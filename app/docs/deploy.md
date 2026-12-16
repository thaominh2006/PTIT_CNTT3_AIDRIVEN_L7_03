# Hướng dẫn đưa lên mạng (Render, gói miễn phí)

Ứng dụng chạy bằng một tiến trình Node duy nhất: máy chủ vừa phục vụ giao diện (thư mục `dist`) vừa phục vụ API. Cổng lấy từ biến môi trường `PORT` (mặc định 5191 khi chạy ở máy).

## Chạy thử ở máy như bản thật

    npm run build
    $env:PORT = "5300"
    npm start

Mở http://localhost:5300. Tắt bằng Ctrl+C.

## Các bước đưa lên Render

1. Đẩy toàn bộ code lên GitHub (nhánh main).
2. Tạo tài khoản tại render.com (có thể đăng nhập bằng GitHub).
3. Chọn New, rồi Web Service, rồi chọn repo của dự án.
4. Điền cấu hình:
   - Language: Node
   - Branch: main
   - Root Directory: app (code nằm trong thư mục con app)
   - Build Command: npm install && npm run build
   - Start Command: npm start
   - Instance Type: Free
5. Trong mục Environment, thêm NODE_VERSION = 22.18.0 (giống phiên bản đã kiểm ở máy). Không đặt NODE_ENV=production, vì khi đó npm bỏ qua vite và bước build thất bại.
6. Bấm Create Web Service, chờ trạng thái Live. Địa chỉ có dạng https://<tên-dịch-vụ>.onrender.com.
7. Mở địa chỉ trên điện thoại, chạy lại hai tiêu chí chính của spec.
8. Đặt tag cho đúng commit vừa đưa lên (mã commit xem ở mục Events của dịch vụ):

       git tag v0.1 <mã-commit>
       git push origin v0.1

Bản 0.1 không cần khóa API hay mật khẩu. Nếu sau này cần, chỉ nhập vào mục Environment của dịch vụ, không đưa vào repo.

## Cách quay lại bản trước

- Cách 1 (nhanh): trong trang dịch vụ trên Render, mở mục Events, chọn lần deploy trước đó rồi bấm Rollback. Gói miễn phí chỉ quay lại được hai bản deploy gần nhất.
- Cách 2 (qua git): chạy `git revert <mã-commit-lỗi>` rồi `git push`; Render tự deploy lại từ commit mới.

Quay lại bản trước cũng là một lần deploy, nên dữ liệu về lại dữ liệu mẫu (xem phần dưới).

## Giới hạn dữ liệu (đọc trước khi cho người khác dùng thử)

Theo tài liệu Render (render.com/docs/free, xem ngày 16/12/2026):
- Dịch vụ miễn phí ngủ sau 15 phút không có truy cập; lần mở đầu tiên sau đó mất khoảng một phút.
- Hệ thống tệp là tạm: tệp SQLite (server/data.db) mất mỗi khi dịch vụ ngủ, khởi động lại hoặc deploy lại. Render cũng có thể khởi động lại dịch vụ bất cứ lúc nào.
- Khi dữ liệu mất, lần khởi động sau ứng dụng tự tạo lại ba phòng và ba lịch mẫu.
- Mỗi tháng có 750 giờ chạy miễn phí cho cả tài khoản.

Vì vậy bản 0.1 chỉ để dùng thử. Không nhập dữ liệu cần giữ. Điều kiện của Render có thể thay đổi, hãy đọc lại trước khi dùng.