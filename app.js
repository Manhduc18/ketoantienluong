"use strict";
const $=s=>document.querySelector(s);
const names=["Tổng quan","Nhân viên","Chấm công","Phụ cấp & khấu trừ","Bảng lương","Báo cáo","Phê duyệt"];
const paths=[
"M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",
"M3 21v-2a6 6 0 0 1 12 0v2M9 3a4 4 0 1 0 .01 0M16 4a4 4 0 0 1 0 7M18 14q4 1 3 7",
"M4 5h16v16H4zM4 10h16M8 3v4M16 3v4M8 15l3 3 5-5",
"M3 7h18M3 17h18M8 4v6M16 14v6",
"M3 6l15-3v4M3 6v14h18V7H3M21 12h-6v4h6",
"M4 20V10M11 20V4M18 20v-7M2 21h20",
"M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5",
"M12 3l8 3v6q0 6-8 10-8-4-8-10V6zM8 12l3 3 5-6"];
paths.push("M4 3h16v18H4zM8 12l3 3 6-7");
const icon=i=>`<svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="${paths[i]}"/></svg>`;
const esc=v=>String(v).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
const n=v=>v.toLocaleString("vi-VN");
const money=v=>n(v)+" ₫";
const btn=(act,label,cls="",id="")=>`<button type="button" class="${cls}" data-act="${act}" data-id="${id}">${label}</button>`;
const line=(a,b,cls="")=>`<div class="row ${cls}"><span>${a}</span><b>${b}</b></div>`;
const dlg=$("dialog"),form=$("dialog form");
let year=yearData(),month=12,role="",page=0,timer,rows,totals,groups;
let people,dirty,locked,period;
const pad=i=>String(i).padStart(2,"0");
const date=()=>pad(month)+"/2026";
const manager=()=>role==="quanly";
const editable=()=>!locked&&!period.submitted&&(manager()?page===1&&!paired:page===2||page===3);
const state=p=>p.locked?"Đã khóa sổ":p.submitted?"Chờ duyệt":p.dirty?"Chờ tính lại":lastFor(year.indexOf(p)+1)?.action==="return"?"Đã trả lại":"Kỳ đang mở";
const entry=$("#entry");
function choose(user){
 entry.elements.user.value=user;entry.elements.pass.value="Demo2026";
 document.querySelectorAll("[data-user]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.user===user)));
 $("#invalid").textContent="";
}
entry.onsubmit=e=>{
 e.preventDefault();
 const user=entry.elements.user.value.trim().toLowerCase();
 if(!["ketoan","quanly"].includes(user)||entry.elements.pass.value!=="Demo2026"){
  $("#invalid").textContent="Tài khoản hoặc mật khẩu không đúng.";return;
 }
 if(paired&&user!==boundRole)return;
 enterWorkspace(user);
};
function enterWorkspace(user){
 role=user;page=paired&&manager()?6:0;$("#login").hidden=true;$("#workspace").hidden=false;render();window.scrollTo(0,0);
};
function logout(){
 role="";$("#workspace").hidden=true;$("#login").hidden=false;
 $("#content").replaceChildren();$("#notice").textContent="";choose(boundRole||"ketoan");window.scrollTo(0,0);
}
function selectMonth(m){
 month=m;render();window.scrollTo(0,0);
}
function annual(){
 const values=year.map(p=>p.dirty?null:aggregate(p.people.map(calculate)).net);
 const max=Math.max(1,...values);
 const bars=values.map((v,i)=>`<button data-act="month" data-id="${i+1}" class="${month===i+1?"current":""}" title="Tháng ${i+1} · ${v===null?"Chờ tính lại":money(v)} · ${state(year[i])}"><i style="height:${v===null?3:Math.max(4,92*v/max)}px"></i>${pad(i+1)}</button>`).join("");
 return `<section><div class="head"><h2>Thực lĩnh năm 2026</h2><b>${values.includes(null)?"Còn kỳ chưa tính":money(values.reduce((a,b)=>a+b,0))}</b></div><div class="annual">${bars}</div></section>`;
}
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
  const start=angle;angle+=totals[k]/(totals.gross||1)*360;
  return colors[i]+" "+start+"deg "+angle+"deg";
 });
 const percent=k=>(totals[k]/(totals.gross||1)*100).toLocaleString("vi-VN",{maximumFractionDigits:1})+"%";
 const max=Math.max(1,...groups.map(g=>g.net));
 return `<div class="hero">${skyline()}<h2>Tổng thực lĩnh</h2><strong>${money(totals.net)}</strong><p>${rows.length} nhân viên &nbsp; · &nbsp; ${groups.length} phòng ban &nbsp; · &nbsp; Tháng ${date()}</p></div>
 <div class="metrics">${[["Tổng thu nhập","gross",4,"#e0f5ec"],["Bảo hiểm","insurance",7,"#e9f1ff"],["Thuế TNCN","tax",5,"#fff3dc"]].map(([label,k,i,c],j)=>`<div class="panel"><span class="icon" style="background:${c};color:${colors[j]}">${icon(i)}</span><div><small>${label}</small><b>${money(totals[k])}</b></div></div>`).join("")}</div>
 <div class="charts"><section><h2>Thực lĩnh theo phòng ban</h2>${groups.map(g=>line(esc(g.dept),money(g.net))+`<div class="track"><i style="width:${g.net/max*100}%"></i></div>`).join("")}</section>
 <section><h2>Cơ cấu thu nhập</h2><div class="pie"><div class="donut" style="background:conic-gradient(${stops.join(",")})"><div><b>${percent("net")}</b><small>Thực lĩnh</small></div></div><div class="legend">${parts.map(([label,k],i)=>line(`<i class="dot" style="background:${colors[i]}"></i>${label}`,percent(k))).join("")}</div></div></section></div>`;
}
const fields={title:"Chức vụ",office:"Chi nhánh",note:"Ghi chú",meal:"Ăn trưa",travel:"Đi lại",responsibility:"Trách nhiệm",sales:"Hoa hồng",project:"Thưởng dự án",bonus:"Thưởng dịp lễ, Tết và cuối năm",advance:"Tạm ứng",other:"Khấu trừ khác",name:"Họ và tên",dept:"Phòng ban",salary:"Lương tháng",base:"Căn cứ bảo hiểm",dep:"Người phụ thuộc",standard:"Công chuẩn",days:"Công hưởng lương",plus:"Phụ cấp & thưởng",minus:"Khấu trừ",earned:"Lương theo công",gross:"Thu nhập",social:"BHXH",health:"BHYT",job:"BHTN",insurance:"Bảo hiểm",tax:"Thuế TNCN",net:"Thực lĩnh",count:"Số NV",relief:"Giảm trừ gia cảnh",taxable:"Thu nhập tính thuế"};
const editKeys=[[],["name","dept","title","office","salary","base","dep"],[],[...plusKeys,...minusKeys]];
const cols=[["dept","gross","insurance","tax","net"],editKeys[1].slice(1),[],["plus","minus","meal","travel","responsibility","sales","project","bonus","advance","other"],["net","gross","insurance","tax","minus"],["dept","count","gross","social","health","job","tax","minus","net"]];
function table(){
 if(page===2)return attendanceTable();
 const report=page===5,slip=page===4||page===0;
 const cell=(key,v)=>`<td class="${key==="net"?"money":""}">${typeof v==="number"?n(v):esc(v)}</td>`;
 const body=(report?groups:rows).map((r,i)=>{
  let person="";
  if(!report){
   const initials=r.name.split(/\s+/).map(x=>x[0]).slice(-2).join("");
   person=`<td><span class="avatar">${esc(initials)}</span>${esc(r.name)}<small>${r.code}</small></td>`;
  }
  const action=report?"":`<td>${slip?btn("slip","Phiếu lương","link",i):editable()?btn("edit","Chỉnh sửa","link",i):btn("view","Chi tiết","link",i)}</td>`;
  return `<tr>${person}${action}${cols[page].map(k=>cell(k,r[k])).join("")}</tr>`;
 }).join("");
 return `<section><div class="head"><h2>${["Bảng lương tháng "+month,"Danh sách nhân viên","Ngày công trong tháng","Điều chỉnh theo nhân viên","Chi tiết lương","Tổng hợp theo phòng ban"][page]}</h2>
 ${page===0?btn("nav","Xem tất cả →","link",4):report?"":'<input id="search" aria-label="Tìm nhân viên" placeholder="Tìm theo tên hoặc mã NV">'}</div>
 <div class="scroll"><table><thead><tr>${report?"":"<th>Nhân viên</th>"}${report?"":"<th></th>"}${cols[page].map(k=>"<th>"+fields[k]+"</th>").join("")}</tr></thead><tbody>${body}</tbody>
 ${report?`<tfoot><tr>${cols[5].map(k=>cell(k,k==="dept"?"Tổng cộng":totals[k])).join("")}</tr></tfoot>`:""}</table></div><p hidden id="empty" class="head">Không tìm thấy nhân viên.</p></section>`;
}
function render(){
 period=year[month-1];
 ({people,dirty,locked}=period);
 $("#period").value=month;
 if(page===6)seen[role]=revision;
 $("#session").innerHTML=(paired?'<small>'+(offline?"Mất kết nối":"Đã kết nối")+'</small>':"")+(manager()?"Quản lý":"Kế toán")+bell()+btn("logout","Đăng xuất");
 document.querySelectorAll('[data-act="reset"]').forEach(b=>b.hidden=paired);
 rows=people.map(calculate);totals=aggregate(rows);
 groups=[...new Set(rows.map(r=>r.dept))].map(dept=>({dept,...aggregate(rows.filter(r=>r.dept===dept))})).sort((a,b)=>b.net-a.net);
 $("nav").innerHTML=names.map((s,i)=>btn("nav",icon(i)+s,page===i?"active":"",i)).join("");
 $("#workspace h1").textContent=names[page];
 $("#status").innerHTML="Tháng "+date()+" <b>● "+state(period)+"</b>";
 let controls="";
 if(page===6){
  $("#tools").innerHTML=paired?(manager()?"":btn("connect","Liên kết quản lý"))+btn("refresh","Làm mới"):btn("connect","Kết nối hai máy","primary");
  $("#content").innerHTML=inbox();return;
 }
 if(page===1&&editable())controls=btn("add","+ Thêm nhân viên","primary");
 if(page===0||page>=4){
  if(page===0&&!manager())controls+=btn("connect",paired?"Liên kết quản lý":"Kết nối hai máy");
  if(!dirty)controls+=btn("csv",icon(6)+"Xuất CSV");
  if(page===0&&!dirty)controls+=btn("nav","Xem bảng lương →","primary",4);
  if((page===4||page===5)&&!locked&&!dirty){
   if(manager()&&period.submitted)controls+=btn("return","Trả lại")+btn("lock","Duyệt và khóa sổ","primary");
   if(!manager()&&!period.submitted)controls+=btn("submit","Gửi duyệt");
  }
  if(page===5&&!dirty)controls+=btn("print","In báo cáo","primary");
  if(!manager()&&!locked&&!period.submitted&&(page===4||dirty))controls+=btn("calc","Tính lương","primary");
 }else if(dirty&&!manager())controls+=btn("calc","Tính lương","primary");
 $("#tools").innerHTML=controls;
 const waiting=dirty&&(page===0||page>=4);
 const hint=manager()?"Kế toán cần tính lại lương trước khi gửi duyệt.":"Chọn Tính lương để cập nhật báo cáo.";
 const latest=lastFor(month);
 const historyBox=latest&&[4,5].includes(page)?'<section class="queue">'+logLine(latest)+'</section>':"";
 const info=page===4&&!dirty&&!locked?'<section class="head">'+(period.submitted?"Đã gửi duyệt. Quản lý có thể duyệt hoặc trả lại để kế toán sửa.":manager()?"Đang chờ kế toán gửi duyệt.":"Sau khi đối chiếu, chọn Gửi duyệt để chuyển cho quản lý.")+'</section>':"";
 $("#content").innerHTML=historyBox+(waiting?'<section class="head">Dữ liệu đã thay đổi. '+hint+'</section>':(page===0?dashboard():"")+info+table())+([0,5].includes(page)?annual():"");
 if($("#kind"))$("#kind").onchange=()=>$("#search").oninput();
 if($("#search"))$("#search").oninput=()=>{
  const find=$("#search").value.trim().toLowerCase();
  const kind=$("#kind")?.value;
  let count=0;
  document.querySelectorAll("tbody tr").forEach((tr,i)=>{
   const r=rows[i];
   const match=!kind||(kind==="none"?!r.events.length:r.events.some(e=>e.kind===kind));
   const text=[r.name,r.code,...(page===2?r.events.map(e=>e.reason):[])].join(" ");
   tr.hidden=!match||!text.toLowerCase().includes(find);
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
 const r=adding?{code:"NV"+String(i+1).padStart(3,"0"),name:"",dept:"",office:"",title:"",salary:0,base:0,dep:0,standard:standards[month-1],days:standards[month-1],events:[],meal:0,travel:0,responsibility:0,sales:0,project:0,bonus:0,advance:0,other:0}:people[i];
 const keys=editKeys[page];
 const inputs=keys.map(k=>{
  const days=["standard","days"].includes(k);
  const attrs=typeof r[k]==="string"?'maxlength="55" pattern=".*\\S.*"':`type="number" min="${["salary","standard"].includes(k)?1:0}" max="${days?new Date(2026,month,0).getDate():k==="dep"?30:99999999999}" step="${days?.5:1}"`;
  return `<label>${fields[k]}<input required name="${k}" value="${esc(r[k])}" ${attrs}></label>`;
 }).join("");
 modal(adding?"Thêm nhân viên":esc(r.name),`<small>${r.code} · Tháng ${date()} · Chỉ sửa kỳ này · Đơn vị VND</small>`+inputs,"Lưu thay đổi",()=>{
  const updated={...r},values=new FormData(form);
  for(const k of keys)updated[k]=typeof r[k]==="number"?Number(values.get(k)):values.get(k).trim();
  if(updated.days>updated.standard){$("#error").textContent="Công hưởng lương vượt công chuẩn.";return;}
  people[i]=updated;period.dirty=true;dlg.close();render();toast(manager()?"Đã lưu. Chuyển sang kế toán để tính lương.":"Đã lưu. Chọn Tính lương để cập nhật.");
 });
}
function approvalMark(){
 const decision=lastFor(month);
 if(!period.locked||decision?.action!=="lock")return "";
 return `<div class="approval-mark">
   <div><strong class="approved">ĐÃ PHÊ DUYỆT</strong>
    <small>${stamp(decision.created)} · Giờ Việt Nam</small>
    <small>Mã duyệt LP-2026${pad(month)}-${String(decision.rev).padStart(3,"0")}</small>
   </div>
   <div class="signature"><b>Quản lý</b>
    <svg viewBox="0 0 155 55" width="132" height="46" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
     <path stroke-width="2.1" d="M8 30C22 29 50 5 40 5S24 35 12 40C26 33 40 42 54 31M47 36Q78 -4 67 12L52 45M47 25C63 4 104 6 77 23Q70 28 58 28M68 35C88 14 62 41 83 31S85 39 102 29Q95 38 123 27"/>
     <path stroke-width="1.3" d="M22 49Q77 36 148 35L74 42"/>
    </svg><small>Chữ ký mô phỏng</small>
   </div>
  </div>`;
}
function slip(r){
 const keys=["salary","earned","plus","gross","social","health","job","relief","taxable","tax","minus","net"];
 modal("Phiếu lương · "+date(),`<div class="payslip"><h2>${esc(r.name)}</h2><p class="sub">${r.code} · ${esc(r.title)} · ${esc(r.dept)} · ${state(period)}</p>`+
 line("Công hưởng / Công chuẩn",n(r.days)+" / "+n(r.standard))+keys.map(k=>{
  const parts=k==="plus"?plusKeys:k==="minus"?minusKeys:[];
  return line(fields[k],money(r[k]),k==="net"?"total":"")+parts.filter(a=>r[a]).map(a=>'<small>'+fields[a]+" · "+money(r[a])+'</small>').join(" &nbsp; ");
 }).join("")+approvalMark()+"</div>","In phiếu / Lưu PDF",()=>window.print());
 dlg.scrollTop=0;
}
function csv(){
 const report=page===5;
 const keys=report?cols[5]:["code","name","dept","title","office","standard","days","earned",...plusKeys,"plus","gross","social","health","job","tax",...minusKeys,"minus","net"];
 const quote=x=>'"'+String(x).replace(/^[=+@-]/,"'$&").replaceAll('"','""')+'"';
 const lines=[keys.map(k=>fields[k]||"Mã NV"),...(report?groups:rows).map(r=>keys.map(k=>r[k]))];
 const link=document.createElement("a");
 link.href=URL.createObjectURL(new Blob(["\uFEFF"+lines.map(l=>l.map(quote).join(",")).join("\r\n")],{type:"text/csv;charset=utf-8"}));
 link.download="LedgerPay-"+(report?"BaoCao":"BangLuong")+"-"+pad(month)+"-2026.csv";link.click();
 setTimeout(()=>URL.revokeObjectURL(link.href),1000);
}

document.addEventListener("click",e=>{
 const pick=e.target.closest("[data-user]");
 if(pick){choose(pick.dataset.user);return;}
 const b=e.target.closest("[data-act]");if(!role||!b)return;
 const i=Number(b.dataset.id);
 switch(b.dataset.act){
  case "logout":logout();return;
  case "month":selectMonth(i);return;
  case "nav":page=i;render();window.scrollTo(0,0);break;
  case "reset":if(paired)return;modal("Khôi phục dữ liệu","Bỏ tất cả thay đổi trong phiên và khôi phục dữ liệu ban đầu của cả năm?","Khôi phục",()=>{year=yearData();activity.length=0;revision=seen.ketoan=seen.quanly=0;page=0;dlg.close();render();});break;
  case "close":dlg.close();break;
  case "view":{
   if(page===2){attendanceDialog(i);break;}
   const r=rows[i];
   modal(esc(r.name),"<small>"+r.code+" · "+date()+"</small>"+editKeys[page].map(k=>line(fields[k],typeof r[k]==="number"?n(r[k]):esc(r[k]))).join(""),"Đã xem",()=>dlg.close());
   break;
  }
  case "edit":if(editable()){if(page===2)attendanceDialog(i);else edit(i);}break;
  case "add":if(page===1&&editable())edit(people.length);break;
  case "calc":{
   if(manager()||locked||period.submitted)return;
   const bad=people.map(calculate).find(r=>r.net<0);
   if(bad)return toast("Thực lĩnh âm ở "+bad.code+". Kiểm tra công và các khoản trừ.");
   period.dirty=false;page=4;render();toast("Đã tính lương cho "+rows.length+" nhân viên.");break;
  }
  case "slip":if(!dirty)slip(rows[i]);break;
  case "csv":if(!dirty)csv();break;
  case "print":if(!dirty)window.print();break;
  case "submit":case "lock":case "return":decision(b.dataset.act);break;
  case "inbox":page=6;render();window.scrollTo(0,0);break;
  case "review":review(i);break;
  case "connect":connect();break;
  case "refresh":refresh();break;
 }
});
$("#period").innerHTML=year.map((_,i)=>'<option value="'+(i+1)+'">Tháng '+pad(i+1)+'/2026</option>').join("");
$("#period").onchange=e=>selectMonth(Number(e.target.value));
$("#city").innerHTML=skyline().replace("#096657","#153852").replace("#c3f7cd","#80d6c9").replace("#a6e6ca","#86b8c7");
choose("ketoan");
