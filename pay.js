"use strict";
const seed = [
 ["Nguyễn Hoài An","Kế toán",24,20,1,22,1],
 ["Trần Nhật Minh","Kinh doanh",32,28,0,22,1,2],
 ["Lê Thanh Hà","Nhân sự",18.5,16,0,21.5],
 ["Đặng Anh Khoa","Công nghệ",45,40,2,22,1],
 ["Phan Mai Chi","Kế toán",17,15,0,20],
 ["Vũ Gia Huy","Công nghệ",27,24,1,22],
 ["Đỗ Khánh Linh","Kinh doanh",22,18,0,22],
 ["Bùi Việt Anh","Nhân sự",14,12,0,22]
];
function sample(){
 return seed.map(([name,dept,s,b,dep,days,plus=0,minus=0],i)=>({
  code:"NV00"+(i+1),name,dept,salary:s*1e6,base:b*1e6,dep,standard:22,days,plus:plus*1e6,minus:minus*1e6
 }));
}
function calculate(r){
 const earned=Math.round(r.salary*r.days/r.standard);
 const gross=earned+r.plus;
 const social=Math.round(r.base*8/100),health=Math.round(r.base*15/1000),job=Math.round(r.base/100);
 const insurance=social+health+job,relief=15500000+6200000*r.dep;
 const taxable=Math.max(0,gross-insurance-relief);
 const tax=Math.round((taxable*5+Math.max(0,taxable-1e7)*5+Math.max(0,taxable-3e7)*10+
  Math.max(0,taxable-6e7)*10+Math.max(0,taxable-1e8)*5)/100);
 return {...r,earned,gross,social,health,job,insurance,relief,taxable,tax,net:gross-insurance-tax-r.minus};
}
function aggregate(rows){
 const totals={count:rows.length};
 for(const k of ["gross","net","tax","insurance","social","health","job","minus","plus"])
  totals[k]=rows.reduce((a,r)=>a+r[k],0);
 return totals;
}
