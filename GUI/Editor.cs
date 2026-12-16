using System;
using System.Drawing;
using System.Windows.Forms;
using LedgerPay.BLL;

namespace LedgerPay.GUI;
internal static class Style
{
    public static readonly Color Navy=Color.FromArgb(19,39,63), Teal=Color.FromArgb(0,119,111),
        Paper=Color.FromArgb(242,246,250), Muted=Color.FromArgb(82,102,124);
    public static Font Face(float size=10,bool bold=false)=>new Font("Segoe UI",size,bold?FontStyle.Bold:FontStyle.Regular);
    public static Label TextAt(Control parent,string text,int x,int y,int w,int h,float size=10,bool bold=false,Color? color=null)
    {
        var label=new Label{Text=text,Bounds=new Rectangle(x,y,w,h),Font=Face(size,bold),ForeColor=color??Navy,
            AutoEllipsis=true,TextAlign=ContentAlignment.MiddleLeft,UseMnemonic=false};
        parent.Controls.Add(label);
        return label;
    }
    public static Button ActionAt(Control parent,string text,int x,int y,int width,Action click,bool primary=true)
    {
        var b=new Button{UseMnemonic=false,Text=text,Bounds=new Rectangle(x,y,width,38),FlatStyle=FlatStyle.Flat,
            BackColor=primary?Teal:Color.White,ForeColor=primary?Color.White:Navy,Cursor=Cursors.Hand,Font=Face(10,true)};
        b.FlatAppearance.BorderSize=primary?0:1;
        b.FlatAppearance.BorderColor=Color.FromArgb(213,223,232);
        b.Click+=(_,__)=>Run(click);
        parent.Controls.Add(b);
        return b;
    }
    public static void Run(Action work)
    {
        try { work(); }
        catch(Exception e){MessageBox.Show(e.Message,"LedgerPay",MessageBoxButtons.OK,MessageBoxIcon.Warning);}
    }
}
internal sealed class Editor:Form
{
    int top=68;
    public Editor(string title)
    {
        Text="LedgerPay   /   "+title;
        Font=Style.Face(); BackColor=Color.White;
        FormBorderStyle=FormBorderStyle.FixedDialog; MaximizeBox=MinimizeBox=false;
        StartPosition=FormStartPosition.CenterScreen;
        ClientSize=new Size(436,640);
        Style.TextAt(this,title,26,12,390,48,16,true);
    }
    T Field<T>(string label,T control) where T:Control
    {
        Style.TextAt(this,label,28,top,380,22,9,true,Style.Muted);
        control.SetBounds(30,top+24,376,30);
        Controls.Add(control);
        top+=60;
        return control;
    }
    public TextBox Input(string title,string value="",int length=80,bool secret=false)=>
        Field(title,new TextBox{Text=value,MaxLength=length,UseSystemPasswordChar=secret});
    public NumericUpDown Number(string title,decimal value=0,decimal max=999999999999m,bool days=false)=>
        Field(title,new NumericUpDown{Maximum=max,Value=value,DecimalPlaces=days?1:0,Increment=days?0.5m:1m,ThousandsSeparator=true});
    public ComboBox Pick(string title,string[] values,int index=0)
    {
        var box=Field(title,new ComboBox{DropDownStyle=ComboBoxStyle.DropDownList});
        box.Items.AddRange(values); box.SelectedIndex=index;
        return box;
    }
    public void Note(string message)
    {
        Style.TextAt(this,message,27,top,380,48,9,false,Style.Muted);
        top+=52;
    }
    public bool Save(Action submit,string text="Lưu thay đổi")
    {
        ClientSize=new Size(436,top+78);
        CancelButton=Style.ActionAt(this,"Hủy",30,top+14,105,Close,false);
        AcceptButton=Style.ActionAt(this,text,152,top+14,254,()=>{
            submit(); DialogResult=DialogResult.OK;
        });
        return ShowDialog()==DialogResult.OK;
    }
#if !DEMO
    public static bool SignIn(PayrollService service)
    {
        bool first=service.First;
        using var form=new Editor(first?"Khởi tạo LedgerPay":"Đăng nhập LedgerPay");
        form.Note(first?"Tạo tài khoản quản trị đầu tiên trên máy này. Hãy lưu mật khẩu ở nơi an toàn.":"Kế toán tiền lương   /   Đăng nhập để tiếp tục");
        var login=form.Input("Tài khoản",first?"admin":"",48);
        var password=form.Input("Mật khẩu","",128,true);
        var again=first?form.Input("Xác nhận mật khẩu","",128,true):null;
        return form.Save(()=>{
            if(first){
                if(password.Text!=again.Text) throw new ArgumentException("Mật khẩu xác nhận chưa khớp.");
                service.Create(login.Text,password.Text,"Quản trị");
            }
            service.Authenticate(login.Text,password.Text);
        },first?"Tạo và đăng nhập":"Đăng nhập");
    }
#endif
}
