# LedgerPay · Kế toán tiền lương

## [Mở demo trực tuyến trên máy tính hoặc điện thoại →](https://manhduc18.github.io/ketoantienluong/)

Chọn **Kế toán** hoặc **Quản lý** trên màn hình đăng nhập để tự điền tài khoản mẫu, sau đó bấm **Đăng nhập**. Không cần tạo tài khoản.

| Vai trò | Tài khoản | Mật khẩu mẫu | Thao tác |
|---|---|---|---|
| Kế toán | `ketoan` | `Demo2026` | Ghi công, chỉnh phụ cấp và khấu trừ, tính lương, gửi duyệt |
| Quản lý | `quanly` | `Demo2026` | Thêm và sửa hồ sơ, xem báo cáo, trả lại hoặc duyệt và khóa sổ |

### Duyệt lương trên hai thiết bị

1. Trên máy kế toán, chọn **Kết nối hai máy → Tạo phòng** hoặc [tạo phòng LedgerPay trực tiếp](https://ledgerpay-sync-manhduc18.noisy-charm-5840.chatgpt.site/#create). Phòng mới bắt đầu từ dữ liệu giả lập, nên tạo phòng trước khi nhập liệu.
2. Chọn **Sao chép liên kết** và gửi riêng cho quản lý. Có thể lấy lại tại **Liên kết quản lý** trong tab tạo phòng. Giữ tab của kế toán và chỉ gửi liên kết dành cho quản lý.
3. Máy quản lý mở liên kết để vào **Phê duyệt**. Kế toán kiểm tra chấm công, tính lương rồi chọn **Gửi duyệt** từ Bảng lương hoặc Báo cáo. Nhập nội dung trình duyệt và xác nhận.
4. Quản lý chọn **Xem phiếu → Mở bảng lương**. Đối chiếu công, thu nhập, bảo hiểm, thuế, thực lĩnh rồi **Duyệt và khóa sổ** hoặc **Trả lại** kèm lý do. Kế toán nhận phản hồi trong ứng dụng và có thể gửi lại sau khi sửa.
5. Chuông thông báo và nhật ký phê duyệt cập nhật khoảng 6 giây một lần khi mở phòng. Đóng hộp thoại hoặc chọn **Làm mới** trong Phê duyệt để nhận thay đổi mới. Mỗi lần gửi có một bản ghi riêng kèm số tiền và thời gian Việt Nam.

**Giới hạn của phòng** — Liên kết cấp quyền theo vai trò trong 24 giờ kể từ khi tạo, tối đa 100 lượt gửi và xử lý. Bất kỳ ai có liên kết đều dùng được quyền tương ứng. Không đưa liên kết phòng vào CV, chỉ chia sẻ trang chủ. Chỉ sử dụng dữ liệu giả lập. Máy chủ lưu phiếu đã gửi, phản hồi và bản chụp bảng lương. Bản nháp chưa gửi nằm trên máy kế toán và mất khi tải lại. Hồ sơ nhân viên cố định trong phòng hai máy. Không gửi thông báo qua email.

### Thử quy trình duyệt lương trong một tab

1. Đăng nhập Kế toán, chọn tháng 12/2026, mở **Chấm công → NV001 → Chỉnh sửa → Thêm ngày**. Chọn ngày 10/12, nghỉ không lương cả ngày, nhập lý do và lưu. Công hưởng lương sẽ giảm từ 22 xuống 21. Kiểm tra các khoản phát sinh, chọn **Tính lương** rồi **Gửi duyệt**.
2. Đăng xuất, chọn Quản lý trong cùng tab. Mở **Bảng lương** và xem phiếu trước khi chọn **Trả lại** hoặc **Duyệt và khóa sổ**.
3. Chọn tháng khác ở đầu trang hoặc nhấn một cột trong biểu đồ năm để đối chiếu. Mỗi kỳ có hồ sơ và trạng thái riêng. Các chỉnh sửa chỉ áp dụng cho tháng đang chọn.

Nhật ký chấm công ghi một bản ghi mỗi ngày từ thứ Hai đến thứ Sáu. Giờ vào làm quy ước là 08:00. Đi muộn chỉ ghi số phút. Nghỉ có lương giữ nguyên công, nghỉ không lương trừ 0,5 hoặc 1 công. Có thể lọc theo loại và tìm theo lý do.

Bản web có 20 nhân viên giả lập tại 3 chi nhánh, 6 phòng ban và 12 kỳ năm 2026. Dữ liệu mẫu bao gồm nghỉ không lương, tăng lương, hoa hồng, thưởng dự án, thưởng lễ Tết, phụ cấp và tạm ứng. Các khoản cộng trong mô hình đều tính vào thu nhập chịu thuế. Tiền ăn là khoản nhập theo tháng, cần chỉnh riêng khi sửa công.

Ngoài phòng hai máy, đăng nhập và phân quyền chỉ mô phỏng trong trình duyệt. Tải lại trang hoặc chọn **Khôi phục dữ liệu** sẽ xóa thay đổi của cả năm trong tab này. Không dùng thông tin thật.

[Dịch vụ phê duyệt](Sync) dùng Worker và D1. Máy chủ xác định vai trò qua liên kết phòng, tính lại số tiền và kiểm tra phiên bản trước khi ghi quyết định. Nhật ký ghi các lần gửi, trả lại và phê duyệt, không theo dõi từng lần nhập bản nháp.

[Mã nguồn web](Web) chạy bằng HTML, CSS và JavaScript. GitHub Pages phục vụ các tệp này từ thư mục gốc của nhánh `gh-pages`. Bản desktop đầy đủ sử dụng C#, WinForms, ADO.NET và SQL Server.

## [⬇ Tải bản demo Windows có sẵn dữ liệu mẫu (.zip)](https://github.com/Manhduc18/ketoantienluong/raw/refs/heads/main/Demo/LedgerPay-Demo.zip)

**Giải nén → mở `LedgerPay-Demo.exe`** trên Windows có .NET Framework 4.8 trở lên. Không cần đăng nhập, cài SQL Server hay Visual Studio.

Tháng 12/2026 có sẵn 8 nhân viên thuộc 4 phòng ban. Thử vào **Chấm công → NV001 → Ghi công**, đổi 22 thành 21 công hưởng lương, sau đó chọn **Bảng lương → Tính lương** để xem thay đổi. Có thể in phiếu, xuất CSV và khóa sổ.

Chọn **Đặt lại mẫu** hoặc mở lại ứng dụng để khôi phục dữ liệu. Bản demo dùng một kỳ giả lập trong bộ nhớ và tính bằng C# để chạy ngoại tuyến. Bản đầy đủ bên dưới có đăng nhập, phân quyền, lưu nhiều kỳ và tính bằng SQL Server.

[Hướng dẫn demo](Demo/HUONG-DAN.txt) · [Xem ảnh bảng lương](docs/payroll.png) · [Mã nguồn demo](Demo)

<details>
<summary>Kiểm tra tệp tải về và biên dịch demo</summary>

SHA-256 của LedgerPay-Demo.zip

```text
F42143CC3D252A58FC313961957A566F2B171FC6C348451E0A8AF83614C3426A
```

Biên dịch với `dotnet build LedgerPay.csproj -c Demo`. Chạy `bin\Demo\net48\LedgerPay-Demo.exe --test` để kiểm tra dữ liệu và giao diện mẫu. Mã thoát 0 là thành công.

</details>

## Bản đầy đủ

Ứng dụng desktop tiếng Việt cho quy trình trả lương theo tháng, từ ghi nhận công đến khóa sổ. Dự án sử dụng **C# WinForms, .NET Framework 4.8, ADO.NET và SQL Server**.

![Tổng quan 8 nhân viên, 4 phòng ban và cơ cấu thu nhập](docs/overview.png)

[Phân tích nghiệp vụ và sơ đồ Use Case, BFD, DFD, ERD](docs/analysis.md) · [SQL và Stored Procedure](Database/Schema.sql) · [Kiểm thử tích hợp](Tests/Checks.cs)

## Cài đặt bản đầy đủ trên Windows

1. Chuẩn bị .NET SDK 9, .NET Framework 4.8 Developer Pack và SQL Server Express LocalDB (đã thử với bản 2019). Có thể dùng Visual Studio 2022 với workload .NET desktop development.
2. Giải nén mã nguồn, chạy **run.cmd** hoặc mở **LedgerPay.csproj** trong Visual Studio. Cách chạy từ PowerShell là `dotnet run --project LedgerPay.csproj -c Release`.
3. Lần đầu, tạo tài khoản quản trị với mật khẩu ít nhất 8 ký tự. Không có mật khẩu mặc định.
4. Chọn **Tổng quan → Tạo dữ liệu mẫu** khi chưa có hồ sơ. Thao tác tạo 8 nhân viên giả lập, 4 phòng ban và tính lương tháng đang chọn. Dữ liệu mẫu được lưu lâu dài, nên dùng cơ sở dữ liệu riêng để trình diễn.

Ứng dụng tự tạo LedgerPayVN trên `(localdb)\MSSQLLocalDB` bằng Windows Authentication. Để dùng instance khác, đặt biến môi trường LEDGERPAY_SERVER trước khi chạy, ví dụ `$env:LEDGERPAY_SERVER = '.\SQLEXPRESS'`. Tài khoản Windows cần quyền tạo cơ sở dữ liệu lúc khởi tạo. Không cần chạy SQL thủ công. Nếu kết nối thất bại, kiểm tra `sqllocaldb info` và `sqllocaldb start MSSQLLocalDB`.

## Kịch bản 3 phút cho bản đầy đủ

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
