using System;
using System.Data;
using System.Linq;

namespace LedgerPay.GUI;
internal sealed partial class MainWindow
{
    DataRow Selected()=> (grid.CurrentRow?.DataBoundItem as DataRowView)?.Row ?? throw new ArgumentException("Chọn một dòng để tiếp tục.");
    void EditSelected()=>Edit(Selected());
    void DeleteSelected()
    {
        var r=Selected();
        if(!Confirm("Xóa bản ghi đã chọn của "+r["Họ và tên"]+"?"))return;
        service.Remove(Period,(int)r["Id"],page==2);Reload();
    }
    void Edit(DataRow r)
    {
        string Value(string key)=>r?[key]?.ToString()??"";
        decimal Num(string key,decimal fallback=0)=>Value(key)==""?fallback:Convert.ToDecimal(r[key]);
        int id=r==null?0:(int)r["Id"];
        using var f=new Editor(sections[page]);
        bool saved=false;
        if(page==1){
            var code=f.Input("Mã nhân viên",Value("Mã NV"),16);
            var name=f.Input("Họ và tên",Value("Họ và tên"));
            var dept=f.Input("Phòng ban",Value("Phòng ban"),64);
            var salary=f.Number("Lương tháng (VND)",Num("Lương tháng"));
            var basis=f.Number("Lương làm căn cứ đóng bảo hiểm",Num("Mức đóng BH"));
            var dep=f.Number("Người phụ thuộc",Num("Người PT"),30);
            var active=f.Pick("Trạng thái",new[]{"Đang làm","Đã nghỉ"},r==null||(bool)r["Đang làm"]?0:1);
            f.Note("Lưu hồ sơ sẽ xóa bảng lương tạm của tất cả kỳ mở. Cần tính lại trước khi in.");
            saved=f.Save(()=>service.Employee(id,code.Text,name.Text,dept.Text,salary.Value,basis.Value,(int)dep.Value,active.SelectedIndex==0));
        }
        if(page==2){
            f.Note($"{Value("Họ và tên")}   •   Tháng {Period:MM/yyyy}");
            var standard=f.Number("Công chuẩn",Num("Công chuẩn",22),31,true);
            var paid=f.Number("Công hưởng lương",Num("Công hưởng lương",22),31,true);
            saved=f.Save(()=>service.Attend(Period,id,standard.Value,paid.Value));
        }
        if(page==3){
            var list=service.Read(2,Period).Rows.Cast<DataRow>().ToArray();
            if(list.Length==0)throw new ArgumentException("Hãy thêm nhân viên trước.");
            var person=f.Pick("Nhân viên",list.Select(a=>a["Mã NV"]+"   "+a["Họ và tên"]).ToArray(),r==null?0:Array.FindIndex(list,a=>a["Id"].Equals(r["Emp"])));
            var kind=f.Pick("Loại khoản",new[]{"Phụ cấp","Khấu trừ"},Value("Loại")=="Khấu trừ"?1:0);
            var reason=f.Input("Diễn giải",Value("Diễn giải"),100);
            var amt=f.Number("Số tiền (VND)",Num("Số tiền"));
            saved=f.Save(()=>{
                if(person.SelectedIndex<0)throw new ArgumentException("Chọn nhân viên.");
                service.Adjust(Period,id,(int)list[person.SelectedIndex]["Id"],kind.Text,reason.Text,amt.Value);
            });
        }
#if !DEMO
        if(page==6){
            var user=f.Input("Tài khoản","",48);
            var pass=f.Input("Mật khẩu (tối thiểu 8 ký tự)","",128,true);
            var role=f.Pick("Vai trò",new[]{"Nhân sự","Kế toán","Giám đốc","Quản trị"});
            saved=f.Save(()=>service.Create(user.Text,pass.Text,role.Text));
        }
#endif
        if(saved)Reload();
    }
}

