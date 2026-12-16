"use strict";
// Name, team, position, salary and insurance base (million VND), dependants, office.
const seed=[
 ["Nguyễn Hoài An","Kế toán","Kế toán tổng hợp",24,20,1,"Hà Nội"],
 ["Trần Nhật Minh","Kinh doanh","Trưởng nhóm bán hàng",32,28,0,"TP.HCM"],
 ["Lê Thanh Hà","Nhân sự","Chuyên viên tuyển dụng",18.5,16,0,"Đà Nẵng"],
 ["Đặng Anh Khoa","Công nghệ","Trưởng phòng kỹ thuật",45,40,2,"Hà Nội"],
 ["Phan Mai Chi","Kế toán","Kế toán thanh toán",17,15,0,"Hà Nội"],
 ["Vũ Gia Huy","Công nghệ","Lập trình viên",27,24,1,"TP.HCM"],
 ["Đỗ Khánh Linh","Kinh doanh","Chuyên viên khách hàng",22,18,0,"Đà Nẵng"],
 ["Bùi Việt Anh","Nhân sự","Nhân viên hành chính",14,12,0,"Hà Nội"],
 ["Ngô Minh Thư","Marketing","Trưởng phòng tiếp thị",36,32,1,"TP.HCM"],
 ["Hồ Đức Duy","Vận hành","Điều phối kho",16.8,14,2,"Đà Nẵng"],
 ["Đinh Bảo Châu","Công nghệ","Kiểm thử phần mềm",21.5,19,0,"Hà Nội"],
 ["Phạm Quốc Bảo","Kinh doanh","Đại diện bán hàng",19.2,16,1,"TP.HCM"],
 ["Mai Ngọc Diệp","Marketing","Biên tập nội dung",15.5,13,0,"Đà Nẵng"],
 ["Lý Tuấn Kiệt","Vận hành","Giám sát vận hành",28,25,2,"TP.HCM"],
 ["Cao Phương Uyên","Kế toán","Kế toán trưởng",42,38,2,"Hà Nội"],
 ["Lương Hải Đăng","Công nghệ","Kiến trúc sư hệ thống",62,42,1,"TP.HCM"],
 ["Tạ Quỳnh Trang","Nhân sự","Quản lý nhân sự",31.5,28,1,"Hà Nội"],
 ["Dương Tiến Đạt","Vận hành","Nhân viên giao nhận",12.8,11,0,"Đà Nẵng"],
 ["Võ Thanh Trúc","Marketing","Thiết kế đồ họa",20.4,18,0,"TP.HCM"],
 ["Trịnh Minh Quân","Kinh doanh","Giám đốc kinh doanh",70,44,2,"Hà Nội"]
];
const standards=[22,20,22,22,21,22,23,21,22,22,21,22];

// One attendance record per date. Only unpaid absence reduces paid days.
function workDates(month){
 const dates=[];
 for(let d=1;d<=new Date(2026,month,0).getDate();d++){
  const weekday=new Date(2026,month-1,d).getDay();
  if(weekday!==0&&weekday!==6)dates.push(d);
 }
 return dates;
}
function attendanceSummary(standard,events){
 let unpaid=0,paid=0,minutes=0,late=0;
 for(const event of events){
  const amount=event.part==="full"?1:0.5;
  if(event.kind==="unpaid")unpaid+=amount;
  if(event.kind==="paid")paid+=amount;
  if(event.kind==="late"){
   const [h,m]=event.arrival.split(":").map(Number);
   minutes+=h*60+m-480;
   late++;
  }
 }
 return {days:standard-unpaid,unpaid,paid,minutes,late};
}
function attendanceError(month,standard,events){
 const used=new Set(),dates=workDates(month);
 for(const e of events){
  if(!dates.includes(e.day))return "Chọn ngày làm việc trong tháng.";
  if(used.has(e.day))return "Ngày "+e.day+" đã có bản ghi. Vui lòng chọn ngày khác.";
  used.add(e.day);
  if(!e.reason.trim())return "Cần ghi lý do cho từng ngày.";
  if(e.kind==="late"&&(!/^([01]\d|2[0-3]):[0-5]\d$/.test(e.arrival)||e.arrival<="08:00"))
   return "Giờ đến muộn phải sau 08:00.";
 }
 if(events.length>standard)return "Số ngày có ghi nhận vượt công chuẩn.";
 return "";
}
function exampleEvents(month,i,leave){
 const dates=workDates(month).filter(d=>d!==1&&!(month===2&&d>=16&&d<=20));
 const events=[];
 const index=i*7+month*11;
 const take=()=>dates.splice((index+events.length*7)%dates.length,1)[0];
 const absences=["Đưa người thân đi khám","Chuyển nhà","Giải quyết thủ tục hành chính","Về quê giải quyết việc gia đình","Sửa chữa nhà","Chăm con ốm"];
 const delays=["Xe bị thủng lốp","Ùn tắc trên đường đi làm","Xe buýt đến trễ","Mưa lớn, đường ngập","Đưa con đến trường","Xe gặp sự cố"];
 for(let k=0;k<leave;k++)events.push({day:take(),kind:"unpaid",part:leave===0.5?(index%2?"am":"pm"):"full",reason:absences[index%absences.length]});
 if((i+month)%4===0)events.push({day:take(),kind:"paid",part:index%3?"full":"pm",reason:["Nghỉ phép năm để khám sức khỏe","Nghỉ phép về thăm gia đình","Nghỉ phép để dự lễ tốt nghiệp"][index%3]});
 const times=(i+month)%9===0?2:(i*2+month)%5<2?1:0;
 for(let k=0;k<times;k++){
  const minutes=5+(i*13+month*7+k*11)%39;
  events.push({day:take(),kind:"late",arrival:"08:"+String(minutes).padStart(2,"0"),reason:delays[(i+month*3+k)%delays.length]});
 }
 return events.sort((a,b)=>a.day-b.day);
}
function sample(month){
 const standard=standards[month-1];
 return seed.map(([name,dept,title,s,b,dep,office],i)=>{
  const salary=s*1e6-(month<7&&[2,5,10,12,17].includes(i)?1e6:0);
  const pattern=(i*7+month*3+i*month)%17;
  let leave=pattern===0?2:pattern<=2?1:pattern<=5?.5:0;
  if(month===12&&i<8)leave=[0,0,.5,0,2,0,0,0][i];
  const events=exampleEvents(month,i,leave);
  const {days}=attendanceSummary(standard,events);
  const meal=Math.round(days*35000),travel=office==="TP.HCM"?550000:office==="Hà Nội"?400000:300000;
  const responsibility=/Trưởng|Giám|Quản/.test(title)?1500000:0;
  const sales=dept==="Kinh doanh"?(4+(month*7+i*3)%18)*350000:0;
  const project=month%3===0&&dept==="Công nghệ"?2500000:0;
  const bonus=month===2?Math.round(salary*.3):month===9?1000000:month===12?Math.round(salary*.5):0;
  const advance=(i+month)%7===0?1500000+(i%3)*500000:0;
  const other=(i*5+month)%9===0?250000:0;
  return {code:"NV"+String(i+1).padStart(3,"0"),name,dept,title,office,salary,base:b*1e6,dep,standard,days,
   meal,travel,responsibility,sales,project,bonus,advance,other,
   events};
 });
}
function yearData(){
 return standards.map((_,i)=>({people:sample(i+1),locked:false,dirty:false,submitted:false}));
}
const plusKeys=["meal","travel","responsibility","sales","project","bonus"];
const minusKeys=["advance","other"];
function calculate(r){
 const sum=keys=>keys.reduce((s,k)=>s+r[k],0);
 const plus=sum(plusKeys),minus=sum(minusKeys);

 const earned=Math.round(r.salary*r.days/r.standard);
 const gross=earned+plus;
 const social=Math.round(r.base*8/100),health=Math.round(r.base*15/1000),job=Math.round(r.base/100);
 const insurance=social+health+job,relief=15500000+6200000*r.dep;
 const taxable=Math.max(0,gross-insurance-relief);
 const tax=Math.round((taxable*5+Math.max(0,taxable-1e7)*5+Math.max(0,taxable-3e7)*10+
  Math.max(0,taxable-6e7)*10+Math.max(0,taxable-1e8)*5)/100);
 return {...r,plus,minus,earned,gross,social,health,job,insurance,relief,taxable,tax,net:gross-insurance-tax-minus};
}
function aggregate(rows){
 const totals={count:rows.length};
 for(const k of ["gross","net","tax","insurance","social","health","job","minus","plus"])
  totals[k]=rows.reduce((a,r)=>a+r[k],0);
 return totals;
}
