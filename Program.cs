using System;
using System.Globalization;
using System.Windows.Forms;
using LedgerPay.DAL;
using LedgerPay.BLL;
using LedgerPay.GUI;

namespace LedgerPay;
internal static class Program
{
    [STAThread]
    static int Main(string[] args)
    {
        CultureInfo.CurrentCulture=new CultureInfo("vi-VN");
        Application.EnableVisualStyles();
        Application.SetCompatibleTextRenderingDefault(false);
        if(args.Length==1 && args[0]=="--test")return Checks.Run();
        Style.Run(()=>{
            var db=new Database();
            db.Initialize();
            var service=new PayrollService(db);
            while(Editor.SignIn(service)){
                using var window=new MainWindow(service);
                Application.Run(window);
                if(!window.Logout)break;
            }
        });
        return 0;
    }
}
