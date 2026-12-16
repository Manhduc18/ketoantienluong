using System;
using System.Data;
using System.Security.Cryptography;
using LedgerPay.DAL;

namespace LedgerPay.BLL;
internal sealed class PayrollService
{
    readonly Database db;
    internal PayrollService(Database database) => db=database;
    public string Login {get;private set;}
    public string Role {get;private set;}
    public bool Admin => Role=="Quản trị";
    public bool HR => Admin || Role=="Nhân sự";
    public bool Finance => Admin || Role=="Kế toán";
    public bool Review => Admin || Role=="Giám đốc";
    public bool ViewPay => Finance || Review;
    public bool First => db.Run("SELECT TOP 1 Login FROM Accounts").Rows.Count==0;
    static void Require(bool allowed)
    {
        if(!allowed) throw new UnauthorizedAccessException("Bạn không có quyền thực hiện thao tác này.");
    }
    static byte[] Hash(string password,byte[] salt)
    {
        using var derive=new Rfc2898DeriveBytes(password,salt,210000,HashAlgorithmName.SHA256);
        return derive.GetBytes(32);
    }
    public void Create(string user,string password,string role)
    {
        bool setup=First;
        Require(Admin || (setup && role=="Quản trị"));
        if(string.IsNullOrWhiteSpace(user)||user.Length>48||password.Trim().Length<8)
            throw new ArgumentException("Nhập tài khoản và mật khẩu tối thiểu 8 ký tự.");
        byte[] salt=new byte[16];
        using(var rng=RandomNumberGenerator.Create()) rng.GetBytes(salt);
        db.Run(@"SET XACT_ABORT ON; BEGIN TRAN;
          IF @setup=1 AND EXISTS(SELECT 1 FROM Accounts WITH(UPDLOCK,HOLDLOCK)) THROW 51000,N'Đã có quản trị viên.',1;
          INSERT Accounts VALUES(@u,@s,@h,@r); COMMIT;", "setup",setup,"u",user.Trim(),"s",salt,"h",Hash(password,salt),"r",role);
    }
    public void Authenticate(string user,string password)
    {
        Role=Login=null;
        var rows=db.Run("SELECT * FROM Accounts WHERE Login=@u","u",user.Trim()).Rows;
        if(rows.Count>0)
        {
            var row=rows[0];
            var hash=Hash(password,(byte[])row["Salt"]);
            var digest=(byte[])row["Digest"];
            int diff=0;
            for(int i=0;i<hash.Length;i++) diff|=hash[i]^digest[i];
            if(diff==0){Role=(string)row["RoleName"]; Login=(string)row["Login"]; return;}
        }
        throw new ArgumentException("Sai tài khoản hoặc mật khẩu.");
    }

    public bool Locked(DateTime p)
    {
        Require(Role!=null);
        return db.Run("SELECT 1 FROM Periods WHERE Period=@p AND Locked=1","p",p).Rows.Count>0;
    }
    public DataTable Read(int page,DateTime p)
    {
        Require(Role!=null);
        string sql=page switch {
            1 when HR || Finance => @"SELECT Id,Code [Mã NV],FullName [Họ và tên],Department [Phòng ban],Salary [Lương tháng],
              InsuranceBase [Mức đóng BH],Dependents [Người PT],Active [Đang làm] FROM Employees ORDER BY Code",
            2 when HR || Finance => @"SELECT e.Id,e.Code [Mã NV],e.FullName [Họ và tên],e.Department [Phòng ban],
              a.StandardDays [Công chuẩn],a.PaidDays [Công hưởng lương],
              IIF(a.Emp IS NULL,N'Chưa nhập',N'Đã ghi') [Trạng thái]
              FROM Employees e LEFT JOIN Attendance a ON a.Emp=e.Id AND a.Period=@p WHERE e.Active=1 OR a.Emp IS NOT NULL ORDER BY e.Code",
            3 when Finance => @"SELECT a.Id,a.Emp,e.Code [Mã NV],e.FullName [Họ và tên],Kind [Loại],Reason [Diễn giải],Amount [Số tiền]
              FROM Adjustments a JOIN Employees e ON e.Id=a.Emp WHERE a.Period=@p ORDER BY e.Code,a.Id",
            4 when ViewPay => @"SELECT Emp,Code [Mã NV],FullName [Họ và tên],Department [Phòng ban],Net [Thực lĩnh],
              Earned [Lương công],Bonus [Phụ cấp],Social [BHXH],Health [BHYT],Unemployment [BHTN],Tax [Thuế TNCN],
              Deduction [Khấu trừ],StandardDays [Công chuẩn],PaidDays [Công hưởng],Salary [Lương tháng],Relief [Giảm trừ],Taxable [TN tính thuế]
              FROM Payroll WHERE Period=@p ORDER BY Code",
            5 when ViewPay => @"SELECT Department [Phòng ban],COUNT(*) [Số NV],SUM(Earned+Bonus) [Thu nhập],
              SUM(Social) [BHXH],SUM(Health) [BHYT],SUM(Unemployment) [BHTN],SUM(Tax) [Thuế TNCN],
              SUM(Deduction) [Khấu trừ],SUM(Net) [Thực lĩnh] FROM Payroll WHERE Period=@p GROUP BY Department ORDER BY Department",
            6 when Admin => "SELECT Login [Tài khoản],RoleName [Vai trò] FROM Accounts ORDER BY Login",
            _ => throw new UnauthorizedAccessException()
        };
        return db.Run(sql,"p",p);
    }

    // Invalidate open snapshots in the same transaction as their input changes.
    const string Guard=@"SET XACT_ABORT ON; BEGIN TRAN;
      IF EXISTS(SELECT 1 FROM Periods WITH(UPDLOCK,HOLDLOCK) WHERE Period=@p AND Locked=1)
      THROW 51000,N'Kỳ lương đã khóa.',1;
      DELETE Payroll WHERE Period=@p;";
    const string Invalidate=@"SET XACT_ABORT ON; BEGIN TRAN;
      DELETE w FROM Payroll w JOIN Periods p WITH(UPDLOCK,HOLDLOCK) ON w.Period=p.Period WHERE p.Locked=0;";
    public void Employee(int id,string code,string name,string dept,decimal salary,decimal insurance,int dependents,bool active)
    {
        Require(HR);
        if(code.Trim()==""||name.Trim()==""||dept.Trim()==""||salary<=0) throw new ArgumentException("Nhập đủ mã, họ tên, phòng ban và lương.");
        db.Run(Invalidate+@"IF @id=0 INSERT Employees VALUES(@c,@n,@d,@s,@b,@k,@a);
          ELSE UPDATE Employees SET Code=@c,FullName=@n,Department=@d,Salary=@s,InsuranceBase=@b,Dependents=@k,Active=@a WHERE Id=@id;
          COMMIT;","id",id,"c",code.Trim(),"n",name.Trim(),"d",dept.Trim(),"s",salary,"b",insurance,"k",dependents,"a",active);
    }
    public void Attend(DateTime p,int id,decimal standard,decimal paid)
    {
        Require(HR);
        if(paid>standard || standard>DateTime.DaysInMonth(p.Year,p.Month)) throw new ArgumentException("Kiểm tra số công trong tháng.");
        db.Run(Guard+@"UPDATE Attendance SET StandardDays=@s,PaidDays=@d WHERE Period=@p AND Emp=@id;
          IF @@ROWCOUNT=0 INSERT Attendance VALUES(@p,@id,@s,@d); COMMIT;","p",p,"id",id,"s",standard,"d",paid);
    }
    public void Adjust(DateTime p,int id,int emp,string kind,string reason,decimal amount)
    {
        Require(Finance);
        if(reason.Trim()==""||amount<=0) throw new ArgumentException("Nhập diễn giải và số tiền lớn hơn 0.");
        db.Run(Guard+@"IF @id=0 INSERT Adjustments VALUES(@p,@e,@k,@r,@a);
          ELSE UPDATE Adjustments SET Emp=@e,Kind=@k,Reason=@r,Amount=@a WHERE Id=@id AND Period=@p; COMMIT;",
          "p",p,"id",id,"e",emp,"k",kind,"r",reason.Trim(),"a",amount);
    }
    public void Remove(DateTime p,int id,bool attendance)
    {
        Require(attendance?HR:Finance);
        db.Run(Guard+(attendance?"DELETE Attendance WHERE Emp=@i":"DELETE Adjustments WHERE Id=@i")+" AND Period=@p; COMMIT;","p",p,"i",id);
    }
    public void Calculate(DateTime p)
    {
        Require(Finance);
        db.Run("SET TRANSACTION ISOLATION LEVEL SERIALIZABLE; EXEC dbo.CalculatePayroll @p,@login","p",p,"login",Login);
    }
    public void Close(DateTime p)
    {
        Require(Review);
        db.Run(@"UPDATE Periods SET Locked=1, LockedBy=@u WHERE Period=@p AND Locked=0 AND EXISTS(SELECT 1 FROM Payroll WHERE Period=@p);
          IF @@ROWCOUNT=0 THROW 51000,N'Hãy tính lại lương hoặc kiểm tra khóa sổ.',1;","p",p,"u",Login);
    }
    public void Demo(DateTime p)
    {
        Require(Admin);
        db.Run(Guard+"IF EXISTS(SELECT 1 FROM Employees) THROW 51000,N'Chỉ tạo mẫu khi chưa có nhân viên.',1;\n"+db.Script("Demo")+"\nCOMMIT;","p",p);
        Calculate(p);
    }
}
