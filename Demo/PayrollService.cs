using System;
using System.Collections.Generic;
using System.Data;
using System.Linq;

namespace LedgerPay.BLL;

// One simulated period. This build has no DAL and never connects to SQL Server.
internal sealed class PayrollService
{
    public static readonly DateTime Month=new DateTime(2026,12,1);
    public string Login=>"Demo   •   12/2026";
    public string Role=>"Dữ liệu giả lập";
    public bool Admin=>false;
    public bool HR=>true;
    public bool Finance=>true;
    public bool Review=>true;
    public bool ViewPay=>true;
    bool locked;
    int nextAdjustment;
    readonly Dictionary<int,(decimal Standard, decimal Paid)> days=new();
    static DataTable Table(string names,string types)
    {
        var table=new DataTable();
        var columns=names.Split('|');
        for(int i=0;i<columns.Length;i++)
            table.Columns.Add(columns[i],types[i] switch {
                'i'=>typeof(int),'s'=>typeof(string),'b'=>typeof(bool),_=>typeof(decimal)
            });
        table.PrimaryKey=new[]{table.Columns[0]};
        return table;
    }
    readonly DataTable employees=Table("Id|Mã NV|Họ và tên|Phòng ban|Lương tháng|Mức đóng BH|Người PT|Đang làm","isssddib");
    readonly DataTable extras=Table("Id|Emp|Mã NV|Họ và tên|Loại|Diễn giải|Số tiền","iissssd");
    DataTable payroll=Table("Emp|Mã NV|Họ và tên|Phòng ban|Thực lĩnh|Lương công|Phụ cấp|BHXH|BHYT|BHTN|Thuế TNCN|Khấu trừ|Công chuẩn|Công hưởng|Lương tháng|Giảm trừ|TN tính thuế","isssddddddddddddd");

    public PayrollService()
    {
        void Add(string name,string team,decimal salary,decimal basis,int count,decimal paid=22){
            int id=employees.Rows.Count+1;
            Employee(0,$"NV{id:000}",name,team,salary*1000000,basis*1000000,count,true);
            Attend(Month,id,22,paid);
        }
        Add("Nguyễn Hoài An","Kế toán",24,20,1);
        Add("Trần Nhật Minh","Kinh doanh",32,28,0);
        Add("Lê Thanh Hà","Nhân sự",18.5m,16,0,21.5m);
        Add("Đặng Anh Khoa","Công nghệ",45,40,2);
        Add("Phan Mai Chi","Kế toán",17,15,0,20);
        Add("Vũ Gia Huy","Công nghệ",27,24,1);
        Add("Đỗ Khánh Linh","Kinh doanh",22,18,0);
        Add("Bùi Việt Anh","Nhân sự",14,12,0);
        foreach(int id in new[]{1,2,4})Adjust(Month,0,id,"Phụ cấp","Trách nhiệm",1000000);
        Adjust(Month,0,2,"Khấu trừ","Tạm ứng",2000000);
        Calculate(Month);
    }

    public bool Locked(DateTime p)=>locked;
    void CheckOpen()
    {
        if(locked)throw new InvalidOperationException("Kỳ đã khóa. Chọn Đặt lại mẫu để bắt đầu lại.");
    }
    public void Close(DateTime p)
    {
        if(payroll.Rows.Count==0)throw new ArgumentException("Hãy tính lương trước khi khóa.");
        locked=true;
    }
    public void Employee(int id,string code,string name,string dept,decimal salary,decimal insurance,int dependents,bool active)
    {
        CheckOpen();
        code=code.Trim();
        if(code==""||name.Trim()==""||dept.Trim()==""||salary<=0)throw new ArgumentException("Nhập đủ thông tin và lương tháng.");
        if(employees.Rows.Cast<DataRow>().Any(r=>(int)r[0]!=id&&code.Equals(r[1].ToString(),StringComparison.OrdinalIgnoreCase)))
            throw new ArgumentException("Mã nhân viên đã tồn tại.");
        bool add=id==0;
        if(add)id=employees.Rows.Count+1;
        var row=add?employees.NewRow():employees.Rows.Find(id);
        row.ItemArray=new object[]{id,code,name.Trim(),dept.Trim(),salary,insurance,dependents,active};
        if(add)employees.Rows.Add(row);
        foreach(var item in extras.Select($"Emp={id}")){item[2]=code;item[3]=name.Trim();}
        payroll.Clear();
    }
    public void Attend(DateTime p,int id,decimal standard,decimal paid)
    {
        CheckOpen();
        if(standard<1||standard>31||paid<0||paid>standard)throw new ArgumentException("Kiểm tra số công trong tháng.");
        days[id]=(standard,paid);
        payroll.Clear();
    }
    public void Adjust(DateTime p,int id,int emp,string kind,string reason,decimal amount)
    {
        CheckOpen();
        if(reason.Trim()==""||amount<=0)throw new ArgumentException("Nhập diễn giải và số tiền lớn hơn 0.");
        var person=employees.Rows.Find(emp);
        var row=id==0?extras.NewRow():extras.Rows.Find(id);
        row.ItemArray=new object[]{id==0?++nextAdjustment:id,emp,person[1],person[2],kind,reason.Trim(),amount};
        if(id==0)extras.Rows.Add(row);
        payroll.Clear();
    }
    public void Remove(DateTime p,int id,bool attendance)
    {
        CheckOpen();
        if(attendance)days.Remove(id);
        else extras.Rows.Remove(extras.Rows.Find(id));
        payroll.Clear();
    }

    static decimal Round(decimal v)=>Math.Round(v,0,MidpointRounding.AwayFromZero);
    static decimal Tax(decimal x)=>Round(x switch {
        <=10000000=>x*.05m,
        <=30000000=>500000+(x-10000000)*.10m,
        <=60000000=>2500000+(x-30000000)*.20m,
        <=100000000=>8500000+(x-60000000)*.30m,
        _=>20500000+(x-100000000)*.35m
    });
    public void Calculate(DateTime p)
    {
        CheckOpen();
        var result=payroll.Clone();
        foreach(DataRow r in employees.Rows){
            int id=(int)r[0];
            var adjustments=extras.Select($"Emp={id}");
            if(!days.TryGetValue(id,out var d)){
                if(!(bool)r["Đang làm"]&&adjustments.Length==0)continue;
                throw new ArgumentException("Thiếu công của "+r[2]);
            }
            decimal Sum(string kind)=>adjustments.Where(a=>(string)a["Loại"]==kind).Sum(a=>(decimal)a["Số tiền"]);
            decimal bonus=Sum("Phụ cấp"),deduction=Sum("Khấu trừ");
            decimal salary=(decimal)r["Lương tháng"],basis=(decimal)r["Mức đóng BH"];
            decimal earned=Round(salary*d.Paid/d.Standard);
            decimal social=Round(basis*.08m),health=Round(basis*.015m),unemployment=Round(basis*.01m);
            decimal income=earned+bonus-social-health-unemployment;
            decimal relief=15500000+6200000*(int)r["Người PT"];
            decimal taxable=Math.Max(0,income-relief),tax=Tax(taxable),net=income-tax-deduction;
            if(net<0)throw new ArgumentException("Thực lĩnh âm. Kiểm tra công và khấu trừ của "+r[2]);
            result.Rows.Add(id,r[1],r[2],r[3],net,earned,bonus,social,health,unemployment,tax,deduction,d.Standard,d.Paid,salary,relief,taxable);
        }
        if(result.Rows.Count==0)throw new ArgumentException("Chưa có dữ liệu chấm công.");
        payroll=result;
    }
    public DataTable Read(int page,DateTime p)
    {
        if(page==1)return employees.Copy();
        if(page==3)return extras.Copy();
        if(page==4)return payroll.Copy();
        if(page==2){
            var table=Table("Id|Mã NV|Họ và tên|Phòng ban|Công chuẩn|Công hưởng lương|Trạng thái","isssdds");
            foreach(DataRow r in employees.Rows){
                if(days.TryGetValue((int)r[0],out var d))table.Rows.Add(r[0],r[1],r[2],r[3],d.Standard,d.Paid,"Đã ghi");
                else if((bool)r["Đang làm"])table.Rows.Add(r[0],r[1],r[2],r[3],null,null,"Chưa nhập");
            }
            return table;
        }
        var report=Table("Phòng ban|Số NV|Thu nhập|BHXH|BHYT|BHTN|Thuế TNCN|Khấu trừ|Thực lĩnh","siddddddd");
        foreach(var g in payroll.Rows.Cast<DataRow>().GroupBy(r=>(string)r["Phòng ban"]).OrderBy(g=>g.Key)){
            decimal Sum(string key)=>g.Sum(r=>(decimal)r[key]);
            report.Rows.Add(g.Key,g.Count(),Sum("Lương công")+Sum("Phụ cấp"),Sum("BHXH"),Sum("BHYT"),Sum("BHTN"),Sum("Thuế TNCN"),Sum("Khấu trừ"),Sum("Thực lĩnh"));
        }
        return report;
    }
}
