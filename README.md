# LedgerPay · Kế toán tiền lương

Ứng dụng desktop tiếng Việt cho quy trình trả lương theo tháng, từ ghi nhận công đến khóa sổ. Dự án sử dụng **C# WinForms, .NET Framework 4.8, ADO.NET và SQL Server**.

![Tổng quan 8 nhân viên, 4 phòng ban và cơ cấu thu nhập](docs/overview.png)

[Phân tích nghiệp vụ và sơ đồ Use Case, BFD, DFD, ERD](docs/analysis.md) · [SQL và Stored Procedure](Database/Schema.sql) · [Kiểm thử tích hợp](Tests/Checks.cs)

## Chạy trên Windows

1. Chuẩn bị .NET SDK 9, .NET Framework 4.8 Developer Pack và SQL Server Express LocalDB (đã thử với bản 2019). Có thể dùng Visual Studio 2022 với workload .NET desktop development.
2. Giải nén mã nguồn, chạy **run.cmd** hoặc mở **LedgerPay.csproj** trong Visual Studio. Cách chạy từ PowerShell là `dotnet run --project LedgerPay.csproj -c Release`.
3. Lần đầu, tạo tài khoản quản trị với mật khẩu ít nhất 8 ký tự. Không có mật khẩu mặc định.
4. Chọn **Tổng quan → Tạo dữ liệu mẫu** khi chưa có hồ sơ. Thao tác tạo 8 nhân viên giả lập, 4 phòng ban và tính lương tháng đang chọn. Dữ liệu mẫu được lưu lâu dài, nên dùng cơ sở dữ liệu riêng để trình diễn.

Ứng dụng tự tạo LedgerPayVN trên `(localdb)\MSSQLLocalDB` bằng Windows Authentication. Để dùng instance khác, đặt biến môi trường LEDGERPAY_SERVER trước khi chạy, ví dụ `$env:LEDGERPAY_SERVER = '.\SQLEXPRESS'`. Tài khoản Windows cần quyền tạo cơ sở dữ liệu lúc khởi tạo. Không cần chạy SQL thủ công. Nếu kết nối thất bại, kiểm tra `sqllocaldb info` và `sqllocaldb start MSSQLLocalDB`.

## Kịch bản demo 3 phút

1. Trên **Tổng quan**, đối chiếu tổng thu nhập 200.534.090 đ và thực lĩnh 178.048.613 đ của bộ mẫu.
2. Vào **Chấm công**, sửa NV001 từ 22 xuống 21 ngày. Bảng lương tạm hết hiệu lực. Chọn **Bảng lương → Tính lương** để tạo lại.
3. Tìm NV001, chọn **In phiếu**. Dùng máy in ảo Microsoft Print to PDF nếu muốn lưu PDF. **Xuất CSV** lấy các dòng đang hiển thị, còn thẻ tổng luôn tính cả tháng.
4. Xem **Báo cáo**, đối chiếu theo phòng ban. Khi đã hoàn tất trình diễn cập nhật, chọn **Khóa sổ**. Đây là thao tác một chiều. Thử sửa ngày công của kỳ đó để kiểm tra quyền.
5. Tạo các tài khoản thử trong **Tài khoản**, đăng xuất và đăng nhập bằng từng vai trò.

![Bảng lương với cột mã và họ tên cố định](docs/payroll.png)

| Vai trò | Quyền |
|---|---|
| Nhân sự | Hồ sơ, công tháng, theo dõi công còn thiếu |
| Kế toán | Xem hồ sơ và công, nhập phát sinh, tính, in, xuất |
| Giám đốc | Xem bảng lương, báo cáo, in, xuất và khóa sổ |
| Quản trị | Toàn bộ chức năng, tạo tài khoản và dữ liệu mẫu |

## Cách đối chiếu một phiếu lương

Ví dụ NV001 làm đủ 22 công, lương 24 triệu, phụ cấp 1 triệu, căn cứ bảo hiểm 20 triệu và một người phụ thuộc.

| Khoản | Cách tính | VND |
|---|---|---:|
| Thu nhập | 24.000.000 × 22 / 22 + 1.000.000 | 25.000.000 |
| BHXH, BHYT, BHTN | 20.000.000 × (8% + 1,5% + 1%) | 2.100.000 |
| Giảm trừ | 15.500.000 + 6.200.000 | 21.700.000 |
| Thu nhập tính thuế | 25.000.000 − 2.100.000 − 21.700.000 | 1.200.000 |
| Thuế TNCN | 1.200.000 × 5% | 60.000 |
| **Thực lĩnh** | 25.000.000 − 2.100.000 − 60.000 | **22.840.000** |

Thủ tục dbo.CalculatePayroll làm tròn lương theo công, từng khoản bảo hiểm và thuế đến đồng. Hàm dbo.PersonalTax tính lũy tiến theo các mốc 10, 30, 60 và 100 triệu đồng/tháng với thuế suất 5%, 10%, 20%, 30% và 35%. Khoản khấu trừ khác được trừ sau thuế.

Quy tắc tham chiếu cho năm 2026 dựa trên [biểu thuế của Chính phủ](https://xaydungchinhsach.chinhphu.vn/chi-tiet-bieu-thue-thu-nhap-ca-nhan-luy-tien-tung-phan-119260327091407544.htm), [quy định giảm trừ gia cảnh](https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/5/112-vbhn-vpqh.pdf) và [tỷ lệ đóng của người lao động do BHXH Việt Nam công bố](https://baohiemxahoi.gov.vn/tintuc/Pages/chinh-sach-ho-tro-nguoi-lao-dong-tu-quy-bhtn.aspx?CateID=0&ItemID=24900).

**Giới hạn mô hình** — Dành cho cá nhân cư trú hưởng lương tháng. Mọi kỳ dùng chung quy tắc 2026, mọi phụ cấp đều chịu thuế. Người nhập xác định trước căn cứ đóng chung cho ba bảo hiểm, kể cả trường hợp nghỉ không hưởng lương. Chưa tự áp trần, phân loại miễn thuế, tính phần doanh nghiệp, tăng ca hay quyết toán năm. Cần rà soát trước khi sử dụng cho bảng lương thật.

## Kiểm thử và mã nguồn

Chạy `.\test.ps1` trong PowerShell từ thư mục gốc. Bộ kiểm thử tạo cơ sở dữ liệu LedgerPay_Test với hậu tố ngẫu nhiên, mở cửa sổ mẫu, kết xuất ảnh trong obj và dọn cơ sở dữ liệu thử khi hoàn tất. Trường hợp máy thiếu máy in mặc định, hai kiểm tra xem trước sẽ báo SKIP. Kết quả ghi ở obj/checks.txt.

- [GUI](GUI) chứa biểu mẫu, bảng dữ liệu, bản in và xuất CSV.
- [BLL](BLL) xác thực, phân quyền và điều phối nghiệp vụ.
- [DAL](DAL) kết nối SQL Server qua ADO.NET và khởi tạo schema.
- [Database](Database) chứa mã SQL được nhúng khi biên dịch.

Dữ liệu nhân viên và tệp xuất có thể chứa thông tin nhạy cảm. Chỉ sử dụng dữ liệu giả lập trong kho công khai.
