"use strict";
const syncHost="https://ledgerpay-sync-manhduc18.noisy-charm-5840.chatgpt.site";
const onService=location.origin===syncHost || location.hostname==="127.0.0.1"&&location.port==="8741";
const matchKey=onService&&/^#(ketoan|quanly)-([a-f0-9]{32})$/.exec(location.hash);
const paired=Boolean(matchKey),boundRole=matchKey?.[1];
const activity=[],seen={ketoan:0,quanly:0};
const verbs={submit:"Đã gửi duyệt",return:"Yêu cầu điều chỉnh",lock:"Đã duyệt và khóa sổ"};
const titles={submit:"Gửi duyệt",return:"Trả lại",lock:"Duyệt và khóa sổ"};
const stamp=t=>new Date(t).toLocaleString("vi-VN",{timeZone:"Asia/Ho_Chi_Minh",hour:"2-digit",minute:"2-digit",day:"2-digit",month:"2-digit",year:"numeric"});
const lastFor=m=>activity.findLast(e=>e.month===m);
const source=e=>e.action==="submit"?"Kế toán":"Quản lý";
const incoming=e=>manager()?e.action==="submit":e.action!=="submit";
let revision=0,busy=false,reading=false,offline=false,expires=0;
function applyEvent(e){
 if(e.rev<=revision)return;
 const p=year[e.month-1];
 if(e.snapshot)p.people=e.snapshot;
 p.submitted=e.action==="submit";p.locked=e.action==="lock";p.dirty=false;
 activity.push(e);revision=e.rev;
}
function bell(){
 const count=activity.filter(e=>incoming(e)&&e.rev>seen[role]).length;
 return btn("inbox",'<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 17h16l-2-4V9a6 6 0 0 0-12 0v4zM10 20q2 3 4 0"/></svg>Thông báo'+(count?' <b>'+count+'</b>':""),"bell");
}
function logLine(e){
 return `<article><div class="row"><strong>${verbs[e.action]} · ${pad(e.month)}/2026</strong><small>${source(e)} · ${stamp(e.created)}</small></div><p>${esc(e.note)}</p><div class="row"><span>${money(e.amount)}</span>${btn("review","Xem phiếu","link",e.rev)}</div></article>`;
}
function inbox(){
 const pending=year.map((p,i)=>p.submitted?lastFor(i+1):null).filter(Boolean).sort((a,b)=>b.rev-a.rev);
 const history=[...activity].reverse();
 seen[role]=revision;
 return `<section class="queue"><div class="head"><h2>Chờ duyệt (${pending.length})</h2><small>${paired?(offline?"Mất kết nối · Đang thử lại":"Đồng bộ hai máy"):"Trong phiên này"}</small></div>${pending.map(logLine).join("")||'<p class="empty">Chưa có bảng lương chờ duyệt.</p>'}</section>
 <section class="queue"><div class="head"><h2>Nhật ký phê duyệt</h2><small>Giờ Việt Nam</small></div>${history.map(logLine).join("")||'<p class="empty">Kế toán chọn Bảng lương và Gửi duyệt để lập phiếu.</p>'}</section>`;
}
function review(rev){
 const event=activity.find(e=>e.rev===rev);
 const original=activity.findLast(e=>e.rev<=rev&&e.month===event.month&&e.action==="submit");
 const pay=original.snapshot.map(calculate),total=aggregate(pay);
 const details=pay.map(r=>line(esc(r.name),money(r.net))).join("");
 const current=lastFor(event.month).rev===event.rev;
 modal("Phiếu trình duyệt · "+pad(event.month)+"/2026",
  '<p class="sub">Kế toán · '+stamp(original.created)+'</p><p class="memo">'+esc(original.note)+'</p>'+
  line("Nhân viên",pay.length)+line("Thu nhập",money(total.gross))+line("Bảo hiểm",money(total.insurance))+
  line("Thuế TNCN",money(total.tax))+line("Khấu trừ",money(total.minus))+line("Thực lĩnh",money(total.net),"total")+
  '<details><summary>Thực lĩnh theo nhân viên</summary>'+details+'</details>'+
  (event.action==="submit"?"":'<p class="memo">'+verbs[event.action]+' · '+esc(event.note)+'</p>')+
  (current?"":'<small>Phiếu lịch sử. Bảng lương hiện tại có thể đã thay đổi.</small>'),
  "Mở bảng lương tháng "+event.month,()=>{dlg.close();page=4;selectMonth(event.month);});
}
function decision(action){
 const sending=action==="submit",returning=action==="return";
 if(busy||reading||locked||dirty||(sending?(manager()||period.submitted):(!manager()||!period.submitted)))return;
 const last=lastFor(month);
 const prompt=sending?"Nội dung trình duyệt":returning?"Lý do trả lại":"Ý kiến phê duyệt";
 const value=sending?"Đề nghị kiểm tra và duyệt bảng lương tháng "+date()+".":returning?"":"Đã đối chiếu và xác nhận bảng lương.";
 const body=(last?'<p class="memo">'+esc(last.note)+'</p>':"")+line("Số nhân viên",rows.length)+line("Tổng thực lĩnh",money(totals.net),"total")+
  `<label>${prompt}<textarea name="note" rows="3" maxlength="400" required>${value}</textarea></label>`+
  '<p class="sub">'+(paired?"Phiếu được chia sẻ trong phòng trong 24 giờ. Chỉ dùng thông tin giả lập.":"Phiếu chỉ có trong tab này. Để thử trên hai máy, hãy tạo phòng trước khi nhập liệu.")+'</p>';
 modal(titles[action]+" · "+date(),body,titles[action],async()=>{
  const note=form.elements.note.value.trim();
  if(!note){$("#error").textContent="Vui lòng nhập "+prompt.toLowerCase()+".";return;}
  if(busy)return;
  busy=true;
  const data={action,note,month,rev:revision,people:sending?people:undefined};
  form.querySelectorAll("button").forEach(b=>b.disabled=true);
  try{
   if(paired){
    await request(data);
    await pull();
   }else applyEvent({action,note,month,created:Date.now(),amount:totals.net,rev:revision+1,snapshot:sending?structuredClone(people):null});
   dlg.close();render();toast(verbs[action]);
  }catch(err){
   if(err.status===409){dlg.close();toast("Phiếu đã thay đổi. Vui lòng kiểm tra lại.");}
   else $("#error").textContent=err.message;
  }finally{
   busy=false;form.querySelectorAll("button").forEach(b=>b.disabled=false);
   if(!dlg.open)refresh();
  }
 });
}
async function request(data){
 let res;
 try{res=await fetch("/api/approval",{method:"POST",headers:{"Content-Type":"application/json","X-Ledger-Key":matchKey?.[2]||""},body:JSON.stringify(data),signal:AbortSignal.timeout(12000)});}
 catch{throw Error("Không kết nối được máy chủ. Vui lòng thử lại.");}
 if(!res.ok)throw Object.assign(Error(({400:"Kiểm tra thông tin trên phiếu.",403:"Liên kết không hợp lệ hoặc đã hết hạn.",409:"Bảng lương đã thay đổi.",429:"Phòng đã đạt giới hạn 100 thao tác."})[res.status]||"Chưa xác nhận được giao dịch. Hãy kiểm tra hộp thư."),{status:res.status});
 return res.json();
}
async function pull(){
 const data=await request({action:"read",rev:revision});
 if(data.role!==boundRole)throw Error("Liên kết sai vai trò.");
 expires=data.expires;
 for(const e of data.events)applyEvent(e);
 offline=false;
}
async function refresh(){
 if(!paired||!role||busy||reading||dlg.open)return;
 reading=true;
 const before=revision,wasOffline=offline;
 try{
  await pull();
  if(!role)return;
  if(before!==revision){
   if(dlg.open)dlg.close();
   render();
   const latest=activity.at(-1);
   if(incoming(latest))toast(verbs[latest.action]+" · Tháng "+latest.month);
  }else if(wasOffline)render();
 }catch(err){offline=true;if(!wasOffline&&role){render();toast(err.message);}}
 finally{reading=false;}
}
function share(){
 const managerKey=sessionStorage.getItem("invite-"+matchKey[2]);
 const invite=managerKey?location.origin+"/#quanly-"+managerKey:"";
 modal("Liên kết cho quản lý",invite?
  `<p class="memo">Gửi liên kết này cho người duyệt trên máy thứ hai. Ai có liên kết đều có thể xem và duyệt phiếu. Chỉ dùng dữ liệu giả lập.</p>
  <label>Liên kết Quản lý<input readonly id="invite" value="${esc(invite)}"></label><small>Hết hạn ${stamp(expires)} · Giờ Việt Nam</small>`:
  "Liên kết dành cho quản lý chỉ có trong tab đã tạo phòng. Mở lại tab đó hoặc tạo phòng khác.",invite?"Sao chép liên kết":"Đóng",async()=>{
   if(!invite){dlg.close();return;}
   try{await navigator.clipboard.writeText(invite);dlg.close();toast("Đã sao chép liên kết quản lý.");}
   catch{$("#invite").select();$("#error").textContent="Sao chép liên kết đã chọn để gửi cho quản lý.";}
  });
}
function connect(){
 if(paired){if(!manager())share();return;}
 modal("Kết nối hai máy","Mở phòng mới trong 24 giờ với dữ liệu ban đầu. Thay đổi trong tab hiện tại không chuyển sang phòng. Không nhập thông tin thật.","Tạo phòng",async()=>{
  if(!onService){window.open(syncHost+"/#create","_blank","noopener");dlg.close();return;}
  await createRoom();
 });
}
async function createRoom(){
 try{
  const {a,m}=await request({action:"create"});
  sessionStorage.setItem("invite-"+a,m);
  sessionStorage.setItem("justCreated","1");
  history.replaceState(null,"","/#ketoan-"+a);
  location.reload();
 }catch(err){$("#invalid").textContent=err.message;dlg.close();toast(err.message);}
}
async function startRoom(){
 if(onService&&location.hash==="#create"){await createRoom();return;}
 if(!paired)return;
 choose(boundRole);
 document.querySelectorAll("[data-user]").forEach(b=>b.disabled=b.dataset.user!==boundRole);
 entry.elements.user.readOnly=true;
 try{
  await pull();
  enterWorkspace(boundRole);
  if(sessionStorage.getItem("justCreated")&&!manager()){
   sessionStorage.removeItem("justCreated");share();
  }
  setInterval(refresh,6000);
  document.addEventListener("visibilitychange",()=>{if(!document.hidden)refresh();});
 }catch(err){$("#invalid").textContent=err.message;entry.querySelector(".primary").disabled=true;}
}

dlg.addEventListener("cancel",e=>{if(busy)e.preventDefault();});
startRoom();
