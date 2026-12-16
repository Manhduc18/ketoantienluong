using System;
using System.Globalization;
using System.Windows.Forms;
using LedgerPay.GUI;
using LedgerPay.BLL;

namespace LedgerPay;
internal static class Program
{
    [STAThread]
    static int Main(string[] args)
    {
        CultureInfo.CurrentCulture=new CultureInfo("vi-VN");
        Application.EnableVisualStyles();
        Application.SetCompatibleTextRenderingDefault(false);
        var p=PayrollService.Month;
        bool test=args.Length==1&&args[0]=="--test";
        try{
            while(true){
                var service=new PayrollService();
                using var form=new MainWindow(service,p);
                if(test){
                    form.Show();
                    for(int i=0;i<=5;i++){form.ShowPage(i);Application.DoEvents();}
                    if(service.Read(4,p).Rows.Count!=8||service.Read(5,p).Rows.Count!=4||
                        (decimal)service.Read(5,p).Compute("SUM([Thực lĩnh])","")!=178048613)return 2;
                    service.Attend(p,1,22,21);
                    if(service.Read(4,p).Rows.Count!=0)return 3;
                    service.Calculate(p);
                    if((decimal)service.Read(4,p).Rows[0]["Thực lĩnh"]>=22840000)return 4;
                    service.Close(p);
                    if(!service.Locked(p)||new PayrollService().Locked(p))return 5;
                    form.Close();
                    return 0;
                }
                Application.Run(form);
                if(!form.Logout)return 0;
            }
        }catch(Exception ex){
            if(test)System.IO.File.WriteAllText("demo-error.txt",ex.ToString());
            else MessageBox.Show(ex.Message,"LedgerPay Demo");
            return 1;
        }
    }
}
