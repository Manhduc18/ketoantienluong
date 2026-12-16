using System;
using System.Data;
using System.Drawing;
using System.Drawing.Printing;
using System.IO;
using System.Linq;
using System.Text;
using System.Windows.Forms;

namespace LedgerPay.GUI;
internal static class Reports
{
    static DataRow[] Rows(DataGridView grid)
    {
        if(grid.CurrentRow==null)throw new ArgumentException("Chưa có dữ liệu.");
        return grid.Rows.Cast<DataGridViewRow>().Select(r=>((DataRowView)r.DataBoundItem).Row).ToArray();
    }
    internal static void Export(DataGridView grid,DateTime p,bool locked)
    {
        var rows=Rows(grid);
        using var dialog=new SaveFileDialog{Filter="CSV UTF-8|*.csv",FileName=$"LedgerPay-{p:yyyy-MM}-{(locked?"Chot":"Tam")}.csv"};
        if(dialog.ShowDialog()!=DialogResult.OK)return;
        string Quote(object value)
        {
            var s=value.ToString();
            if(value is string && "=+-@\t\r".Contains(s.TrimStart().FirstOrDefault()))s="'"+s;
            return "\""+s.Replace("\"","\"\"")+"\"";
        }
        var fields=grid.Columns.Cast<DataGridViewColumn>().Where(c=>c.Visible).Select(c=>c.Name).ToArray();
        using var file=new StreamWriter(dialog.FileName,false,new UTF8Encoding(true));
        file.WriteLine("Kỳ,Trạng thái,"+string.Join(",",fields.Select(Quote)));
        foreach(var r in rows)file.WriteLine($"{p:MM/yyyy},{(locked?"Đã khóa":"Tạm tính")},"+string.Join(",",fields.Select(c=>Quote(r[c]))));
    }
    internal static void Preview(Form owner,DataGridView grid,DateTime p,bool locked,bool slip,bool test=false)
    {
        var rows=Rows(grid);
        var current=((DataRowView)grid.CurrentRow.DataBoundItem).Row;
        using var doc=new PrintDocument{DocumentName=(slip?"Phiếu lương ":"Báo cáo ")+p.ToString("MM-yyyy")};
        doc.DefaultPageSettings.Landscape=!slip;
        doc.DefaultPageSettings.Margins=new Margins(48,48,55,55);
        int index=0;
        doc.BeginPrint+=(_,__)=>index=0;
        doc.PrintPage+=(_,e)=>{
            var g=e.Graphics;var area=e.MarginBounds;
            using var normal=Style.Face(slip?11:9);
            using var bold=Style.Face(slip?11:9,true);
            using var title=Style.Face(17,true);
            using var right=new StringFormat{Alignment=StringAlignment.Far};
            int x=area.Left,y=area.Top;
            g.DrawString(slip?"PHIẾU LƯƠNG":"BÁO CÁO TỔNG HỢP TIỀN LƯƠNG",title,Brushes.Teal,x,y);
            g.DrawString($"LedgerPay   /   Tháng {p:MM/yyyy}   /   {(locked?"ĐÃ KHÓA SỔ":"TẠM TÍNH")}   /   VND",normal,Brushes.Black,x,y+42);
            y+=90;
            if(slip){
                foreach(DataColumn c in current.Table.Columns){
                    if(c.ColumnName=="Emp"||c.ColumnName=="Thực lĩnh")continue;
                    var value=current[c];
                    string display=value is decimal d?d.ToString(c.ColumnName.StartsWith("Công")?"0.#":"N0"):value.ToString();
                    g.DrawString(c.ColumnName,normal,Brushes.Black,x,y);
                    g.DrawString(display,bold,Brushes.Black,area.Right,y,right);
                    y+=39;
                }
                g.DrawLine(Pens.Teal,x,y,area.Right,y);
                g.DrawString("THỰC LĨNH",bold,Brushes.Teal,x,y+18);
                g.DrawString($"{current["Thực lĩnh"]:N0}",bold,Brushes.Teal,area.Right,y+18,right);
            }else{
                var cols=current.Table.Columns.Cast<DataColumn>().ToArray();
                void Line(Func<DataColumn,string> format,bool strong){
                    float left=x;
                    foreach(var c in cols){
                        float width=area.Width*(c.Ordinal==0?0.15f:c.Ordinal==1?0.06f:0.79f/7);
                        g.DrawString(format(c),strong?bold:normal,Brushes.Black,new RectangleF(left,y,width-3,43),c.Ordinal==0?StringFormat.GenericDefault:right);
                        left+=width;
                    }
                    y+=46;
                }
                Line(c=>c.ColumnName,true);
                while(index<rows.Length){
                    if(y+95>area.Bottom){e.HasMorePages=true;return;}
                    Line(c=>c.Ordinal==0?rows[index][c].ToString():Convert.ToDecimal(rows[index][c]).ToString("N0"),false);
                    index++;
                }
                Line(c=>c.Ordinal==0?"Tổng cộng":rows.Sum(r=>Convert.ToDecimal(r[c])).ToString("N0"),true);
            }
        };
        if(test){
            var controller=new PreviewPrintController();
            doc.PrintController=controller;
            doc.Print();
            var pages=controller.GetPreviewPageInfo();
            if(pages.Length!=1)throw new Exception("Unexpected print pages");
            foreach(var page in pages)page.Image.Dispose();
            return;
        }
        using var preview=new PrintPreviewDialog{Document=doc,Width=990,Height=750,StartPosition=FormStartPosition.CenterParent};
        preview.ShowDialog(owner);
    }
}

