# Phân tích nghiệp vụ và thiết kế

## Quy trình khảo sát

Mô hình dưới đây mô phỏng một đơn vị văn phòng trả lương tháng. Các giả định xuất phát từ đề bài và quy trình đối soát trên bảng công. Chưa có phỏng vấn doanh nghiệp thực tế.

| Bước | Đầu vào và người chịu trách nhiệm | Điểm kiểm soát | Đầu ra |
|---|---|---|---|
| 1 | Nhân sự tiếp nhận hợp đồng, hồ sơ giảm trừ | Mã duy nhất, lương dương | Hồ sơ nhân viên |
| 2 | Nhân sự tổng hợp công từ bảng công đã duyệt | Một dòng mỗi người mỗi tháng, công hưởng không vượt chuẩn | Bảng công |
| 3 | Kế toán đối chiếu quyết định phụ cấp, tạm ứng | Số tiền dương và có diễn giải | Sổ phát sinh |
| 4 | Kế toán chạy tính lương | Kiểm tra thiếu công, số tiền âm, đối chiếu tổng | Bảng lương tạm |
| 5 | Giám đốc kiểm tra theo phòng ban và chốt | Xác nhận khóa một chiều | Bảng lương cố định |
| 6 | Kế toán phát phiếu, xuất báo cáo | Phân biệt bản tạm và đã chốt | Phiếu cá nhân, CSV, báo cáo |

Nếu nhập sai trước khi duyệt, sửa dữ liệu gốc và tính lại. Thay đổi hồ sơ làm mất hiệu lực toàn bộ kỳ tạm vì lương hợp đồng dùng chung. Nhân viên đã nghỉ vẫn được tính cho kỳ có bản ghi công. Hãy ghi công tháng cuối trước khi chuyển trạng thái. Không tự động tạo dữ liệu cho các kỳ sau.

## Use Case

```mermaid
flowchart LR
    H[Nhân sự] --> A([Quản lý hồ sơ])
    H --> B([Ghi và sửa công])
    K[Kế toán] --> C([Ghi phụ cấp và khấu trừ])
    K --> D([Tính lại lương])
    K --> E([In phiếu, báo cáo và xuất CSV])
    G[Giám đốc] --> E
    G --> F([Khóa sổ])
    D -. bao gồm .-> V([Kiểm tra công và thực lĩnh])
    Q[Quản trị] --> U([Tạo tài khoản và dữ liệu mẫu])
    Q -. kiêm nhiệm .-> H
    Q -. kiêm nhiệm .-> K
    Q -. kiêm nhiệm .-> G
```

Điều kiện chung là đăng nhập đúng. Quyền được kiểm tra trong PayrollService trước khi truy cập dữ liệu. Kế toán còn có quyền tra cứu hồ sơ và bảng công.

## BFD · Phân rã chức năng

```mermaid
flowchart TB
    L[LedgerPay] --> H[Nhân sự]
    L --> T[Xử lý lương]
    L --> R[Đối soát]
    L --> S[Hệ thống]
    H --> H1[Hồ sơ và trạng thái]
    H --> H2[Công theo tháng]
    T --> T1[Phát sinh tăng giảm]
    T --> T2[Phân bổ lương theo công]
    T --> T3[Bảo hiểm và thuế]
    R --> R1[Khóa sổ]
    R --> R2[Phiếu lương và báo cáo]
    S --> S1[Xác thực và vai trò]
```

## DFD · Mức ngữ cảnh

```mermaid
flowchart LR
    H[Nhân sự] -->|Hồ sơ và ngày công| P((0. Kế toán lương))
    K[Kế toán] -->|Khoản phát sinh, yêu cầu tính| P
    P -->|Bảng lương và phiếu| K
    P -->|Báo cáo tháng| G[Giám đốc]
    G -->|Quyết định chốt| P
    A[Quản trị] -->|Thông tin tài khoản| P
```

## DFD · Mức 1

```mermaid
flowchart LR
    H[Nhân sự] -->|Hồ sơ, bảng công| A((1. Ghi nhận))
    A --> D1[(Employees)]
    A --> D2[(Attendance)]
    K[Kế toán] -->|Phụ cấp, tạm ứng| B((2. Cập nhật))
    B --> D3[(Adjustments)]
    D1 --> C((3. Tính lương))
    D2 --> C
    D3 --> C
    K -->|Kỳ cần tính| C
    C --> D4[(Payroll)]
    C --> D5[(Periods)]
    D5 -->|Trạng thái| C
    D4 --> R((4. Đối soát và in))
    D5 --> R
    R -->|Bảng và phiếu| K
    R -->|Tổng hợp| G[Giám đốc]
    G -->|Duyệt| F((5. Chốt kỳ))
    F --> D5
    Q[Quản trị] --> U((6. Tạo tài khoản))
    U --> D6[(Accounts)]
```

## ERD · Các khóa và thuộc tính chính

```mermaid
erDiagram
    EMPLOYEES ||--o{ ATTENDANCE : records
    EMPLOYEES ||--o{ ADJUSTMENTS : receives
    EMPLOYEES ||--o{ PAYROLL : earns
    PERIODS ||--o{ PAYROLL : contains
    ACCOUNTS ||--o{ PERIODS : calculates
    ACCOUNTS o|--o{ PERIODS : locks
    EMPLOYEES {
      int Id PK
      string Code UK
      string FullName
      string Department
      decimal Salary
      decimal InsuranceBase
      int Dependents
      boolean Active
    }
    ATTENDANCE {
      date Period PK
      int Emp PK,FK
      decimal StandardDays
      decimal PaidDays
    }
    ADJUSTMENTS {
      int Id PK
      int Emp FK
      date Period
      string Kind
      string Reason
      decimal Amount
    }
    PERIODS {
      date Period PK
      boolean Locked
      string CalculatedBy FK
      datetime CalculatedAt
      string LockedBy FK
    }
    PAYROLL {
      date Period PK,FK
      int Emp PK,FK
      string FullName
      string Department
      decimal Earned
      decimal Bonus
      decimal Social
      decimal Health
      decimal Unemployment
      decimal Tax
      decimal Deduction
      decimal Net
    }
    ACCOUNTS {
      string Login PK
      binary Salt
      binary Digest
      string RoleName
    }
```

[DDL đầy đủ và thủ tục tính lương](../Database/Schema.sql). Period là ngày đầu tháng. Attendance và Adjustments có thể tồn tại trước khi kỳ được tính. Payroll lưu bản sao tên, phòng, công và số tiền để lịch sử đã khóa không thay đổi theo hồ sơ mới.

## Kiến trúc và kiểm soát

- GUI quản lý cửa sổ WinForms, lọc theo tên hoặc mã, in và xuất dữ liệu đang hiển thị.
- BLL xác thực bằng PBKDF2-SHA256 với salt riêng, kiểm tra quyền, điều phối truy vấn có tham số và xử lý đầu vào.
- DAL quản lý kết nối ADO.NET, nạp tài nguyên SQL, khởi tạo schema và trả DataTable. Ba lớp logic cùng một assembly.
- SQL Server dùng giao dịch khi thay đổi đầu vào hoặc tính lại. Khóa chính kép ngăn trùng bảng công và phiếu lương. Nếu tính thất bại, giao dịch tính bị hủy.
- LocalDB phục vụ demo trên một máy. Người có quyền trực tiếp trên SQL Server có thể vượt quyền ứng dụng. Trước triển khai nhiều máy cần tách quyền SQL, bổ sung nhật ký bất biến, kiểm soát phiên đồng thời, sao lưu, quy trình điều chỉnh sau khóa và quản lý vòng đời tài khoản.
