# Dịch vụ phê duyệt LedgerPay

Phiên bản chạy trên Sites dùng Cloudflare Worker và D1 với binding DB. Bộ mã web trong thư mục Web được đóng gói cùng Worker để API hoạt động trên cùng tên miền.

- service.mjs nhận yêu cầu tạo phòng, đọc thay đổi và ghi quyết định tại /api/approval.
- drizzle/0000_rooms.sql tạo bảng rooms và decisions. Khóa ghép phòng và số thứ tự ngăn ghi trùng.
- build.mjs dùng trong thư mục triển khai Sites có web/ là bản sao Web/, tệp .openai/hosting.json chứa project_id và d1 đặt thành DB. Chạy node build.mjs từ đó để tạo dist/. Cập nhật syncHost trong Web/approval.js nếu đổi tên miền triển khai.
- Khóa phòng được sinh ngẫu nhiên cho từng vai trò. Cơ sở dữ liệu chỉ lưu mã băm khóa. Không ghi URL phòng vào tài liệu hoặc nhật ký.
- Sau 24 giờ, API từ chối đọc và ghi. Việc dọn bản ghi hết hạn diễn ra theo đợt khi tạo phòng mới. Thời hạn truy cập không đảm bảo xóa ngay tại thời điểm hết hạn.

Đây là ứng dụng trình diễn, không có xác minh danh tính cá nhân. Không nhập hồ sơ, số tiền hoặc lý do nghỉ thực tế.
