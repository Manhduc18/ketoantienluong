using System;
using System.Data;
using System.Drawing;
using System.Linq;
using System.Windows.Forms;
using LedgerPay.BLL;
using static LedgerPay.GUI.Style;

namespace LedgerPay.GUI;
internal sealed partial class MainWindow:Form
{
    readonly PayrollService service;
    readonly Panel body=new Panel{Dock=DockStyle.Fill,BackColor=Paper,AutoScroll=true};
    readonly Panel rail=new Panel{Dock=DockStyle.Left,Width=220,BackColor=Navy};
    readonly DateTimePicker month=new DateTimePicker{Format=DateTimePickerFormat.Custom,CustomFormat="'Tháng' MM / yyyy",ShowUpDown=true,Font=Face(11,true)};
    readonly string[] sections={"Tổng quan","Nhân viên","Chấm công","Phụ cấp & khấu trừ","Bảng lương","Báo cáo","Tài khoản"};
    readonly Button[] links=new Button[7];
    DateTime Period=>new DateTime(month.Value.Year,month.Value.Month,1);
    int page;
    DataTable data;
    DataGridView grid;
    bool locked;
    public bool Logout;
    public MainWindow(PayrollService session,DateTime? start=null)
    {
        service=session;
        Text="LedgerPay   •   Kế toán tiền lương";
        Font=Face(); StartPosition=FormStartPosition.CenterScreen;
        ClientSize=new Size(1300,774); MinimumSize=new Size(1060,670);
        Controls.Add(body);Controls.Add(rail);
        TextAt(rail,"LedgerPay",21,18,195,46,22,true,Color.White);
        TextAt(rail,"KẾ TOÁN TIỀN LƯƠNG",25,63,185,25,9,true,Color.FromArgb(105,215,199));
        int y=124;
        for(int i=0;i<sections.Length;i++)
        {
            if(i==6&&!session.Admin || i==3&&!session.Finance || (i==4||i==5)&&!session.ViewPay || (i==1||i==2)&&!(session.HR||session.Finance))continue;
            int target=i;
            var b=ActionAt(rail,"   "+sections[i],12,y,196,()=>ShowPage(target));
            b.TextAlign=ContentAlignment.MiddleLeft;b.Height=44;
            links[i]=b;y+=51;
        }
        var who=TextAt(rail,session.Login+"\n"+session.Role,24,rail.Height-136,179,62,10,true,Color.White);
        who.Anchor=AnchorStyles.Bottom|AnchorStyles.Left;
#if DEMO
        Text="LedgerPay   •   DEMO   /   Dữ liệu được đặt lại khi mở lại ứng dụng";
        month.Enabled=false;
        var logout=ActionAt(rail,"Đặt lại mẫu",19,rail.Height-62,180,()=>{
            if(Confirm("Bỏ thay đổi và khôi phục 8 nhân viên mẫu?")){Logout=true;Close();}
        });
#else
        var logout=ActionAt(rail,"Đăng xuất",19,rail.Height-62,180,()=>{Logout=true;Close();});
#endif
        logout.Anchor=who.Anchor;logout.BackColor=Color.FromArgb(38,62,89);
        month.Value=start??DateTime.Today; month.ValueChanged+=(_,__)=>Run(()=>ShowPage(page));
        ShowPage(0);
    }
    static bool Confirm(string message)=>MessageBox.Show(message,"LedgerPay",MessageBoxButtons.YesNo,MessageBoxIcon.Question,MessageBoxDefaultButton.Button2)==DialogResult.Yes;
    void Reload()=>ShowPage(page);
    internal void ShowPage(int target)
    {
        page=target;
        locked=service.Locked(Period);
        int source=page==0?(service.ViewPay?5:2):page;
        data=service.Read(source,Period);
        body.SuspendLayout();
        try{
            body.Controls.Remove(month);
            while(body.Controls.Count>0)body.Controls[0].Dispose();
            for(int i=0;i<links.Length;i++)if(links[i]!=null)
            {
                links[i].BackColor=i==page?Teal:Navy;
                links[i].ForeColor=i==page?Color.White:Color.FromArgb(197,213,230);
            }
            int w=body.ClientSize.Width-56;
            TextAt(body,sections[page],25,18,380,46,20,true);
            bool global=page==1||page==6;
            if(!global){
                month.SetBounds(w-148,33,176,34);
                month.Anchor=AnchorStyles.Right|AnchorStyles.Top;
                body.Controls.Add(month);
                var badge=TextAt(body,locked?"●  Đã khóa sổ":"●  Kỳ đang mở",w-305,29,148,34,10,true,locked?Muted:Teal);
                badge.Anchor=month.Anchor;
            }
            string[] hints={"Theo dõi tình hình chi trả theo phòng ban  •  Đơn vị VND",
                "Hồ sơ dùng chung cho các kỳ mở  •  Nhấp đúp để sửa",
                "Ghi tổng số ngày được trả lương trong tháng, gồm cả ngày nghỉ hưởng lương.",
                "Phụ cấp chịu thuế và các khoản trừ sau thuế trong kỳ.",
                "Chọn một nhân viên để xem và in phiếu lương. Kéo ngang để xem đầy đủ.",
                "Tổng hợp theo phòng ban  •  Đơn vị VND","Quản lý quyền truy cập ứng dụng"};
            TextAt(body,page==0&&!service.ViewPay?"Tiến độ chấm công trong kỳ":hints[page],27,65,w,32,10,false,Muted);
            int top=112;
            if(page==0||page==5||page==4)
            {
                var tiles=new TableLayoutPanel{Bounds=new Rectangle(25,top,w+8,108),ColumnCount=3,RowCount=1,Anchor=AnchorStyles.Left|AnchorStyles.Top|AnchorStyles.Right};
                body.Controls.Add(tiles);
                decimal Sum(string key)=>data.Rows.Cast<DataRow>().Sum(r=>Convert.ToDecimal(r[key]));
                void Tile(string title,decimal n,Color color){
                    tiles.ColumnStyles.Add(new ColumnStyle(SizeType.Percent,33.333f));
                    var card=new Panel{Dock=DockStyle.Fill,Margin=new Padding(4),BackColor=Color.White};
                    tiles.Controls.Add(card);
                    TextAt(card,title,15,10,220,28,10,true,Muted);
                    TextAt(card,n.ToString("N0"),13,39,310,46,17,true,color);
                    card.Controls.Add(new Panel{Dock=DockStyle.Left,Width=4,BackColor=color});
                }
                if(service.ViewPay){
                    Tile("Nhân viên nhận lương",source==5?Sum("Số NV"):data.Rows.Count,Navy);
                    Tile("Tổng thu nhập",source==5?Sum("Thu nhập"):Sum("Lương công")+Sum("Phụ cấp"),Color.FromArgb(45,97,168));
                    Tile("Tổng thực lĩnh",Sum("Thực lĩnh"),Teal);
                }else{
                    int count=data.Select("[Công chuẩn] IS NOT NULL").Length;
                    Tile("Nhân viên",data.Rows.Count,Navy);Tile("Đã ghi công",count,Teal);Tile("Còn thiếu",data.Rows.Count-count,Color.DarkOrange);
                }
                top+=126;
            }
            int x=28;
            void Cmd(string title,int width,Action action,bool main=false){
                ActionAt(body,title,x,top,width,action,main);x+=width+9;
            }
            if(page==0){
#if !DEMO
                if(service.Admin && service.Read(1,Period).Rows.Count==0)
                    Cmd("Tạo dữ liệu mẫu",170,()=>{if(Confirm("Thêm 8 hồ sơ giả lập, chấm công và tính lương tháng "+Period.ToString("MM/yyyy")+"?")){service.Demo(Period);Reload();}},true);
                else
#endif
                TextAt(body,service.ViewPay?"Chi phí theo phòng ban":"Chấm công tháng",25,top,300,38,13,true);
            }
            if(page==1&&service.HR){Cmd("+  Nhân viên",144,()=>Edit(null),true);Cmd("Sửa hồ sơ",120,EditSelected);}
            if(page==2&&service.HR&&!locked){Cmd("Ghi công",125,EditSelected,true);Cmd("Xóa công",115,DeleteSelected);}
            if(page==3&&!locked){Cmd("+  Thêm khoản",158,()=>Edit(null),true);Cmd("Sửa",80,EditSelected);Cmd("Xóa",80,DeleteSelected);}
            if(page==4){
                if(service.Finance&&!locked)Cmd("Tính lương",126,()=>{service.Calculate(Period);Reload();},true);
                if(service.Review&&!locked)Cmd("Khóa sổ",105,()=>{
                    if(Confirm($"Xác nhận khóa bảng lương {Period:MM/yyyy}?")){service.Close(Period);Reload();}
                });
                Cmd("In phiếu",106,()=>Reports.Preview(this,grid,Period,locked,true));
            }
            if(page==5)Cmd("In báo cáo",140,()=>Reports.Preview(this,grid,Period,locked,false),true);
            if(page==6)Cmd("+  Tài khoản",145,()=>Edit(null),true);
            if(page==4||page==5)Cmd("Xuất CSV",110,()=>Reports.Export(grid,Period,locked));
            if(page>0&&page<5){
                var search=new TextBox{Bounds=new Rectangle(w-161,top+6,189,32),Anchor=AnchorStyles.Top|AnchorStyles.Right};
                var lbl=TextAt(body,"Tìm",w-207,top+3,44,31,10,false,Muted);
                lbl.Anchor=search.Anchor;
                body.Controls.Add(search);
                search.TextChanged+=(_,__)=>{
                    var s=string.Concat(search.Text.Select(c=>c=='\''?"''":"[]%*".Contains(c)?"["+c+"]":c.ToString()));
                    data.DefaultView.RowFilter=$"[Họ và tên] LIKE '%{s}%' OR [Mã NV] LIKE '%{s}%'";
                };
            }
            top+=55;
            grid=new DataGridView{
                Bounds=new Rectangle(28,top,w,Math.Max(200,body.ClientSize.Height-top-30)),
                Anchor=AnchorStyles.Left|AnchorStyles.Top|AnchorStyles.Right|AnchorStyles.Bottom,
                ReadOnly=true,AllowUserToAddRows=false,AllowUserToDeleteRows=false,AllowUserToResizeRows=false,
                MultiSelect=false,SelectionMode=DataGridViewSelectionMode.FullRowSelect,RowHeadersVisible=false,
                BorderStyle=BorderStyle.None,BackgroundColor=Color.White,GridColor=Paper,
                CellBorderStyle=DataGridViewCellBorderStyle.SingleHorizontal,EnableHeadersVisualStyles=false,
                ColumnHeadersBorderStyle=DataGridViewHeaderBorderStyle.None,ColumnHeadersHeight=45,
                ColumnHeadersHeightSizeMode=DataGridViewColumnHeadersHeightSizeMode.DisableResizing,
                ColumnHeadersDefaultCellStyle=new DataGridViewCellStyle{BackColor=Color.FromArgb(224,233,241),ForeColor=Navy,Font=Face(9,true),SelectionBackColor=Color.FromArgb(224,233,241),Padding=new Padding(5,0,5,0)},
                DefaultCellStyle=new DataGridViewCellStyle{ForeColor=Navy,SelectionBackColor=Color.FromArgb(210,242,235),SelectionForeColor=Navy,Padding=new Padding(5,0,5,0)},
                AlternatingRowsDefaultCellStyle=new DataGridViewCellStyle{BackColor=Color.FromArgb(248,250,253)}
            };
            grid.RowTemplate.Height=43;
            body.Controls.Add(grid);grid.DataSource=data;
            foreach(DataGridViewColumn col in grid.Columns){
                if(col.Name=="Id"||col.Name=="Emp"){col.Visible=false;continue;}
                col.MinimumWidth=col.Name switch{"Họ và tên"=>175,"Phòng ban"=>136,"Mã NV"=>82,"Số NV"=>76,_=>110};
                col.AutoSizeMode=DataGridViewAutoSizeColumnMode.Fill;
                col.FillWeight=col.MinimumWidth;
                if(col.ValueType==typeof(decimal)){
                    col.DefaultCellStyle.Format=col.Name.StartsWith("Công")?"0.#":"N0";
                    col.DefaultCellStyle.Alignment=DataGridViewContentAlignment.MiddleRight;
                }
                if(col.Name=="Thực lĩnh"){col.DefaultCellStyle.ForeColor=Teal;col.DefaultCellStyle.Font=Face(10,true);}
            }
            if(source==4)foreach(DataGridViewColumn col in grid.Columns){
                col.AutoSizeMode=DataGridViewAutoSizeColumnMode.None; col.Width=col.MinimumWidth+12;
                if(col.Index<=2)col.Frozen=true;
            }
            if(grid.Rows.Count>0)grid.CurrentCell=grid.Rows[0].Cells[grid.Columns.Cast<DataGridViewColumn>().First(c=>c.Visible).Index];
            grid.CellDoubleClick+=(_,e)=>{if(e.RowIndex>=0&&((page==1&&service.HR)||(!locked&&(page==2&&service.HR||page==3))))Run(EditSelected);};
            if(page==0 && service.ViewPay && data.Rows.Count>0)
            {
                var split=new Panel{Height=104,Width=w,Left=28,Top=body.ClientSize.Height-144,BackColor=Color.White,
                    Anchor=AnchorStyles.Left|AnchorStyles.Right|AnchorStyles.Bottom};
                grid.Height-=132;
                body.Controls.Add(split);
                split.Paint+=(_,e)=>{
                    var rows=data.Rows.Cast<DataRow>().ToArray();
                    decimal Total(string key)=>rows.Sum(r=>(decimal)r[key]);
                    var gross=Total("Thu nhập");
                    if(gross<=0)return;
                    var values=new[]{Total("Thực lĩnh"),Total("BHXH")+Total("BHYT")+Total("BHTN"),Total("Thuế TNCN"),Total("Khấu trừ")};
                    var names=new[]{"Thực lĩnh","Bảo hiểm","Thuế TNCN","Khấu trừ khác"};
                    var colors=new[]{Teal,Color.SteelBlue,Color.DarkGoldenrod,Color.SlateGray};
                    int width=split.Width-40;
                    float offset=20;
                    using var font=Face(10,true);
                    for(int i=0;i<4;i++){
                        using var brush=new SolidBrush(colors[i]);
                        float segment=(float)(values[i]/gross)*width;
                        e.Graphics.FillRectangle(brush,offset,16,segment,12);
                        offset+=segment;
                        int left=20+i*width/4;
                        e.Graphics.DrawString(names[i]+"  "+(values[i]/gross).ToString("P1"),Font,brush,left,40);
                        e.Graphics.DrawString(values[i].ToString("N0")+" đ",font,Brushes.Black,left,65);
                    }
                };
                split.Resize+=(_,__)=>split.Invalidate();
            }
            if(data.Rows.Count==0)TextAt(body,source>=4&&source<=5?"Chưa có bảng lương. Kiểm tra chấm công rồi chọn Bảng lương → Tính lương.":"Chưa có dữ liệu.",43,top+58,w-40,40,10,false,Muted).BringToFront();
        }finally{body.ResumeLayout(true);}
    }
}



