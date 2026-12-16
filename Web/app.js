"use strict";
const $=s=>document.querySelector(s);
const names=["Tổng quan","Nhân viên","Chấm công","Phụ cấp & khấu trừ","Bảng lương","Báo cáo"];
const paths=[
"M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",
"M3 21v-2a6 6 0 0 1 12 0v2M9 3a4 4 0 1 0 .01 0M16 4a4 4 0 0 1 0 7M18 14q4 1 3 7",
"M4 5h16v16H4zM4 10h16M8 3v4M16 3v4M8 15l3 3 5-5",
"M3 7h18M3 17h18M8 4v6M16 14v6",
"M3 6l15-3v4M3 6v14h18V7H3M21 12h-6v4h6",
"M4 20V10M11 20V4M18 20v-7M2 21h20",
"M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5",
"M12 3l8 3v6q0 6-8 10-8-4-8-10V6zM8 12l3 3 5-6"];
const icon=i=>`<svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="${paths[i]}"/></svg>`;
const esc=v=>String(v).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
const n=v=>v.toLocaleString("vi-VN");
const money=v=>n(v)+" ₫";
const btn=(act,label,cls="",id="")=>`<button type="button" class="${cls}" data-act="${act}" data-id="${id}">${label}</button>`;
const line=(a,b,cls="")=>`<div class="row ${cls}"><span>${a}</span><b>${b}</b></div>`;
const dlg=$("dialog"),form=$("form");
let people=sample(),page=0,locked=false,dirty=false,timer,rows,totals,groups;
function toast(t){
 clearTimeout(timer);$("#notice").textContent=t;
 timer=setTimeout(()=>$("#notice").textContent="",3200);
}
function skyline(){
 let buildings="";
 const blocks=[[30,74,52],[88,120,52],[150,78,50],[211,137,53],[275,182,59],[345,107,52],[406,152,65],[484,80,40]];
 for(const [x,h,w] of blocks){
  const y=210-h;
  buildings+=`<path fill="#096657" d="M${x} 210V${y}l${w} -16 25 13V210z"/><path d="M${x+w} ${y-16}V210"/>`;
  for(let j=6;j<w;j+=6) buildings+=`<path d="M${x+j} ${y+3-j*16/w}V210"/>`;
  for(let j=0;j<h;j+=9)buildings+=`<path d="M${x+w} ${y-10+j}l25 13"/>`;
 }
 return `<svg viewBox="0 0 540 210" preserveAspectRatio="xMaxYMax slice" aria-hidden="true"><defs><linearGradient id="fade"><stop stop-color="white" stop-opacity="0"/><stop offset=".55" stop-color="white"/></linearGradient><mask id="m"><rect width="540" height="210" fill="url(#fade)"/></mask></defs><g mask="url(#m)"><circle cx="386" cy="111" r="83" fill="#c3f7cd" opacity=".7"/><g fill="none" stroke="#a6e6ca" stroke-width=".9" opacity=".72">${buildings}</g></g></svg>`;
}
function dashboard(){
 const colors=["#047b66","#6b9add","#e7b255","#a197cb"];
 const parts=[["Thực lĩnh","net"],["Bảo hiểm","insurance"],["Thuế TNCN","tax"],["Khấu trừ","minus"]];
 let angle=0;
 const stops=parts.map(([,k],i)=>{
  const start=angle;angle+=totals[k]/totals.gross*360;
  return colors[i]+" "+start+"deg "+angle+"deg";
 });
 const percent=k=>(totals[k]/totals.gross*100).toLocaleString("vi-VN",{maximumFractionDigits:1})+"%";
 const max=Math.max(1,...groups.map(g=>g.net));
 return `<div class="hero">${skyline()}<h2>Tổng thực lĩnh</h2><strong>${money(totals.net)}</strong><p>${rows.length} nhân viên &nbsp; · &nbsp; ${groups.length} phòng ban &nbsp; · &nbsp; Tháng 12/2026</p></div>
 <div class="metrics">${[["Tổng thu nhập","gross",4,"#e0f5ec"],["Bảo hiểm","insurance",7,"#e9f1ff"],["Thuế TNCN","tax",5,"#fff3dc"]].map(([label,k,i,c],j)=>`<div class="panel"><span class="icon" style="background:${c};color:${colors[j]}">${icon(i)}</span><div><small>${label}</small><b>${money(totals[k])}</b></div></div>`).join("")}</div>
 <div class="charts"><section><h2>Thực lĩnh theo phòng ban</h2>${groups.map(g=>line(esc(g.dept),money(g.net))+`<div class="track"><i style="width:${g.net/max*100}%"></i></div>`).join("")}</section>
 <section><h2>Cơ cấu thu nhập</h2><div class="pie"><div class="donut" style="background:conic-gradient(${stops.join(",")})"><div><b>${percent("net")}</b><small>Thực lĩnh</small></div></div><div class="legend">${parts.map(([label,k],i)=>line(`<i class="dot" style="background:${colors[i]}"></i>${label}`,percent(k))).join("")}</div></div></section></div>`;
}
const fields={name:"Họ và tên",dept:"Phòng ban",salary:"Lương tháng",base:"Căn cứ bảo hiểm",dep:"Người phụ thuộc",standard:"Công chuẩn",days:"Công hưởng lương",plus:"Phụ cấp",minus:"Khấu trừ",earned:"Lương theo công",gross:"Thu nhập",social:"BHXH",health:"BHYT",job:"BHTN",insurance:"Bảo hiểm",tax:"Thuế TNCN",net:"Thực lĩnh",count:"Số NV",relief:"Giảm trừ gia cảnh",taxable:"Thu nhập tính thuế"};
const editKeys=[[],["name","dept","salary","base","dep"],["standard","days"],["plus","minus"]];
const cols=[["dept","gross","insurance","tax","net"],editKeys[1].slice(1),["dept","standard","days"],["dept","plus","minus"],["net","gross","insurance","tax","minus"],["dept","count","gross","social","health","job","tax","minus","net"]];
function table(){
 const report=page===5,slip=page===4||page===0;
 const cell=(key,v)=>`<td class="${key==="net"?"money":""}">${typeof v==="number"?n(v):esc(v)}</td>`;
 const body=(report?groups:rows).map((r,i)=>{
  let person="";
  if(!report){
   const initials=r.name.split(/\s+/).map(x=>x[0]).slice(-2).join("");
   person=`<td><span class="avatar">${esc(initials)}</span>${esc(r.name)}<small>${r.code}</small></td>`;
  }
  const action=report?"":`<td>${slip?btn("slip","Phiếu lương","link",i):locked?"Đã khóa":btn("edit","Chỉnh sửa","link",i)}</td>`;
  return `<tr>${person}${cols[page].map(k=>cell(k,r[k])).join("")}${action}</tr>`;
 }).join("");
 return `<section><div class="head"><h2>${["Bảng lương tháng 12","Danh sách nhân viên","Ngày công trong tháng","Điều chỉnh theo nhân viên","Chi tiết lương","Tổng hợp theo phòng ban"][page]}</h2>
 ${page===0?btn("nav","Xem tất cả →","link",4):report?"":'<input id="search" aria-label="Tìm nhân viên" placeholder="Tìm theo tên hoặc mã NV">'}</div>
 <div class="scroll"><table><thead><tr>${report?"":"<th>Nhân viên</th>"}${cols[page].map(k=>"<th>"+fields[k]+"</th>").join("")}${report?"":"<th></th>"}</tr></thead><tbody>${body}</tbody>
 ${report?`<tfoot><tr>${cols[5].map(k=>cell(k,k==="dept"?"Tổng cộng":totals[k])).join("")}</tr></tfoot>`:""}</table></div><p hidden id="empty" class="head">Không tìm thấy nhân viên.</p></section>`;
}
function render(){
 rows=people.map(calculate);totals=aggregate(rows);
 groups=[...new Set(rows.map(r=>r.dept))].map(dept=>({dept,...aggregate(rows.filter(r=>r.dept===dept))})).sort((a,b)=>b.net-a.net);
 $("nav").innerHTML=names.map((s,i)=>btn("nav",icon(i)+s,page===i?"active":"",i)).join("");
 $("h1").textContent=names[page];
 $("#status").innerHTML="Tháng 12/2026 · Dữ liệu mẫu <b>● "+(locked?"Đã khóa sổ":dirty?"Chờ tính lại":"Kỳ đang mở")+"</b>";
 let controls="";
 if(page===1&&!locked)controls=btn("add","+ Thêm nhân viên","primary");
 if(page===0||page>=4){
  if(!dirty)controls=btn("csv",icon(6)+"Xuất CSV");
  if(page===0&&!dirty)controls+=btn("nav","Xem bảng lương →","primary",4);
  if(page===4&&!locked&&!dirty)controls+=btn("lock","Khóa sổ");
  if(page===5&&!dirty)controls+=btn("print","In báo cáo","primary");
  if(!locked&&(page===4||dirty))controls+=btn("calc","Tính lương","primary");
 }else if(dirty)controls+=btn("calc","Tính lương","primary");
 $("#tools").innerHTML=controls;
 $("#content").innerHTML=dirty&&(page===0||page>=4)?'<section class="head">Dữ liệu đã thay đổi. Chọn Tính lương để cập nhật báo cáo.</section>':(page===0?dashboard():"")+table();
 if($("#search"))$("#search").oninput=e=>{
  const find=e.target.value.trim().toLowerCase();
  let count=0;
  document.querySelectorAll("tbody tr").forEach((tr,i)=>{
   tr.hidden=!(rows[i].name+" "+rows[i].code).toLowerCase().includes(find);
   if(!tr.hidden)count++;
  });
  $("#empty").hidden=count>0;
 };
}
function modal(title,content,save,submit){
 form.innerHTML=`<div class="head"><h2>${title}</h2>${btn("close","Đóng","link")}</div>${content}<p id="error" role="alert" style="color:#ae3838"></p><div class="actions"><button class="primary">${save}</button></div>`;
 form.onsubmit=e=>{e.preventDefault();submit();};dlg.showModal();
}
function edit(i){
 const adding=i===people.length;
 const r=adding?{code:"NV"+String(i+1).padStart(3,"0"),name:"",dept:"",salary:0,base:0,dep:0,standard:22,days:22,plus:0,minus:0}:people[i];
 const keys=editKeys[page];
 const inputs=keys.map(k=>{
  const days=["standard","days"].includes(k);
  const attrs=typeof r[k]==="string"?'maxlength="55" pattern=".*\\S.*"':`type="number" min="${["salary","standard"].includes(k)?1:0}" max="${days?31:k==="dep"?30:99999999999}" step="${days?.5:1}"`;
  return `<label>${fields[k]}<input required name="${k}" value="${esc(r[k])}" ${attrs}></label>`;
 }).join("");
 modal(adding?"Thêm nhân viên":esc(r.name),`<small>${r.code} · Tháng 12/2026 · Đơn vị VND</small>`+inputs,"Lưu thay đổi",()=>{
  const updated={...r},values=new FormData(form);
  for(const k of keys)updated[k]=typeof r[k]==="number"?Number(values.get(k)):values.get(k).trim();
  if(updated.days>updated.standard){$("#error").textContent="Công hưởng lương vượt công chuẩn.";return;}
  people[i]=updated;dirty=true;dlg.close();render();toast("Đã lưu. Chọn Tính lương để cập nhật.");
 });
}
function slip(r){
 const keys=["salary","earned","plus","gross","social","health","job","relief","taxable","tax","minus","net"];
 modal("Phiếu lương · 12/2026",`<h2>${esc(r.name)}</h2><p class="sub">${r.code} · ${esc(r.dept)} · ${locked?"Đã khóa":"Tạm tính"}</p>`+
 line("Công hưởng / Công chuẩn",n(r.days)+" / "+n(r.standard))+keys.map(k=>line(fields[k],money(r[k]),k==="net"?"total":"")).join(""),"In phiếu / Lưu PDF",()=>window.print());
}
function csv(){
 const report=page===5;
 const keys=report?cols[5]:["code","name","dept","standard","days","earned","plus","gross","social","health","job","tax","minus","net"];
 const quote=x=>'"'+String(x).replace(/^[=+@-]/,"'$&").replaceAll('"','""')+'"';
 const lines=[keys.map(k=>fields[k]||"Mã NV"),...(report?groups:rows).map(r=>keys.map(k=>r[k]))];
 const link=document.createElement("a");
 link.href=URL.createObjectURL(new Blob(["\uFEFF"+lines.map(l=>l.map(quote).join(",")).join("\r\n")],{type:"text/csv;charset=utf-8"}));
 link.download="LedgerPay-"+(report?"BaoCao":"BangLuong")+"-12-2026.csv";link.click();
 setTimeout(()=>URL.revokeObjectURL(link.href),1000);
}
document.addEventListener("click",e=>{
 const b=e.target.closest("[data-act]");if(!b)return;
 const i=Number(b.dataset.id);
 switch(b.dataset.act){
  case "nav":page=i;render();window.scrollTo(0,0);break;
  case "reset":modal("Đặt lại mẫu","Khôi phục 8 nhân viên và bỏ các thay đổi trong phiên?","Khôi phục",()=>{people=sample();locked=dirty=false;page=0;dlg.close();render();});break;
  case "close":dlg.close();break;
  case "edit":if(!locked)edit(i);break;
  case "add":if(!locked)edit(people.length);break;
  case "calc":{
   const bad=people.map(calculate).find(r=>r.net<0);
   if(bad)return toast("Thực lĩnh âm ở "+bad.code+". Kiểm tra công và các khoản trừ.");
   dirty=false;page=4;render();toast("Đã tính lương cho "+rows.length+" nhân viên.");break;
  }
  case "slip":slip(rows[i]);break;
  case "csv":csv();break;
  case "print":window.print();break;
  case "lock":modal("Khóa sổ tháng 12/2026","Sau khi khóa, bạn chỉ có thể xem và xuất dữ liệu cho đến khi đặt lại mẫu.","Khóa sổ",()=>{locked=true;dlg.close();render();});break;
 }
});
render();
