using System;
using System.Drawing;
using System.IO;
using System.Windows.Forms;
using LedgerPay.BLL;
using LedgerPay.DAL;
using LedgerPay.GUI;

namespace LedgerPay;
internal static class Checks
{
    internal static int Run()
    {
        var db=new Database(true);
        var p=new DateTime(2026,12,1);
        void Assert(bool result,string label){
            if(!result)throw new Exception(label);
            File.AppendAllText("obj/checks.txt","PASS "+label+Environment.NewLine);
        }
        void Reject(Action action,string expected){
            try{action();}catch(Exception ex)when(ex.Message.Contains(expected)){Assert(true,expected);return;}
            throw new Exception("Expected rejection: "+expected);
        }
        try{
            File.WriteAllText("obj/checks.txt","");
            db.Initialize();
            try{
                var s=new PayrollService(db);
                var pw=Guid.NewGuid().ToString();
                s.Create("admin",pw,"Quản trị");
                Reject(()=>s.Authenticate("admin","bad"),"Sai tài khoản");
                s.Authenticate("admin",pw);
                s.Demo(p);
                Assert(s.Read(4,p).Rows.Count==8,"8 payslips");
                Assert((decimal)s.Read(4,p).Rows[0]["Thực lĩnh"]==22840000,"net NV001");
                Assert((decimal)s.Read(4,p).Rows[1]["Thực lĩnh"]==27104000,"net NV002");
                Assert(s.Read(5,p).Rows.Count==4,"departments");
                foreach(var t in new[]{(0,0),(10000000,500000),(30000000,2500000),(60000000,8500000),(100000000,20500000),(110000000,24000000)})
                    Assert((decimal)db.Run("SELECT dbo.PersonalTax(@v)","v",t.Item1).Rows[0][0]==t.Item2,"tax "+t.Item1);
                using(var form=new MainWindow(s,p)){
                    form.Show();
                    foreach(int i in new[]{1,2,3,4,5,6,0}){
                        form.ShowPage(i);Application.DoEvents();
                        if(i==4||i==5){
                            var table=System.Linq.Enumerable.Single(System.Linq.Enumerable.OfType<DataGridView>(form.Controls[0].Controls));
                            if(!new System.Drawing.Printing.PrinterSettings().IsValid)
                                File.AppendAllText("obj/checks.txt","SKIP no printer"+Environment.NewLine);
                            else{
                                Reports.Preview(form,table,p,false,i==4,true);
                                Assert(true,"print preview "+i);
                            }
                        }
                        if(i==0||i==4){
                            using var bitmap=new Bitmap(form.Width,form.Height);
                            form.DrawToBitmap(bitmap,new Rectangle(Point.Empty,form.Size));
                            bitmap.Save("obj/view"+i+".png");
                        }
                    }
                    form.Close();
                }
                s.Adjust(p,0,1,"Khấu trừ","Test",99999999);
                Reject(()=>s.Calculate(p),"Thực lĩnh âm");
                s.Remove(p,(int)s.Read(3,p).Select("[Diễn giải]='Test'")[0]["Id"],false);
                s.Remove(p,1,true);
                Assert(s.Read(4,p).Rows.Count==0,"invalidate");
                Reject(()=>s.Calculate(p),"thiếu công");
                s.Attend(p,1,22,22);
                s.Calculate(p);s.Calculate(p);
                Assert(s.Read(4,p).Rows.Count==8,"idempotent");
                s.Create("hr",pw,"Nhân sự");s.Create("acc",pw,"Kế toán");s.Create("director",pw,"Giám đốc");
                s.Authenticate("hr",pw);Reject(()=>s.Calculate(p),"quyền");
                s.Authenticate("acc",pw);Reject(()=>s.Close(p),"quyền");
                s.Authenticate("director",pw);s.Close(p);
                s.Authenticate("admin",pw);
                Reject(()=>s.Attend(p,1,22,20),"đã khóa");
                Reject(()=>s.Calculate(p),"đã khóa");
                s.Employee(1,"NV001","Updated","Test",1,0,0,true);
                Assert((decimal)s.Read(4,p).Rows[0]["Thực lĩnh"]==22840000,"snapshot");
            }finally{db.CleanupTest();}
            return 0;
        }catch(Exception ex){File.AppendAllText("obj/checks.txt",ex.ToString());return 1;}
    }
}

