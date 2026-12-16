"use strict";
const kinds={late:"Đi muộn",paid:"Nghỉ có lương",unpaid:"Nghỉ không lương"};
const parts={full:"Cả ngày",am:"Buổi sáng",pm:"Buổi chiều"};
function eventText(e){
 const time=e.kind==="late"?e.arrival+" · muộn "+attendanceSummary(1,[e]).minutes+" phút":parts[e.part];
 return `<div class="event"><b>${pad(e.day)}/${pad(month)}</b><span class="tag ${e.kind}">${kinds[e.kind]}</span><span>${time}</span><span class="reason">${esc(e.reason)}</span></div>`;
}
function attendanceTable(){
 const sums=rows.map(r=>attendanceSummary(r.standard,r.events));
 const sum=k=>sums.reduce((a,r)=>a+r[k],0);
 const body=rows.map((r,i)=>`<tr>
  <td>${esc(r.name)}<small>${r.code} · ${esc(r.dept)}</small></td>
  <td><b>${n(r.days)} / ${n(r.standard)}</b></td>
  <td>${r.events.map(eventText).join("")||'<small>Không nghỉ, không đi muộn</small>'}</td>
  <td>${btn(editable()?"edit":"view",editable()?"Chỉnh sửa":"Chi tiết","link",i)}</td>
 </tr>`).join("");
 return `<section class="attendance">
 <div class="head"><h2>Nhật ký chấm công</h2>
 <div class="filters"><select id="kind" aria-label="Lọc chấm công"><option value="">Tất cả</option><option value="late">Đi muộn</option><option value="paid">Nghỉ có lương</option><option value="unpaid">Nghỉ không lương</option><option value="none">Đủ công, đúng giờ</option></select>
 <input id="search" aria-label="Tìm nhân viên hoặc lý do" placeholder="Tên, mã NV hoặc lý do"></div></div>
 <div class="attendanceTotals"><span>Nghỉ có lương <b>${n(sum("paid"))} ngày</b></span><span>Nghỉ không lương <b>${n(sum("unpaid"))} ngày</b></span><span>Đi muộn <b>${sum("late")} lượt · ${sum("minutes")} phút</b></span></div>
 <div class="scroll"><table><thead><tr><th>Nhân viên</th><th>Hưởng / Chuẩn</th><th>Ngày · Ghi nhận · Lý do</th><th></th></tr></thead><tbody>${body}</tbody></table></div>
 <p hidden id="empty" class="head">Không có nhân viên phù hợp.</p></section>`;
}
function attendanceDialog(i){
 const person=people[i],write=editable();
 const intro=`<p class="sub">${person.code} · ${esc(person.dept)} · Tháng ${date()}</p>`;
 const note='<p class="policy">Giờ vào làm 08:00. Đi muộn và nghỉ có lương không trừ công. Nghỉ không lương trừ theo buổi hoặc cả ngày.</p>';
 if(!write){
  modal(esc(person.name),intro+note+line("Công hưởng / chuẩn",n(person.days)+" / "+person.standard)+
    (person.events.map(eventText).join("")||"Không nghỉ, không đi muộn"),"Đã xem",()=>dlg.close());
  return;
 }
 const events=person.events.map(e=>({...e}));
 const dates=workDates(month);
 const options=(values,current)=>Object.entries(values).map(([key,label])=>`<option value="${key}" ${key==current?"selected":""}>${label}</option>`).join("");
 const dateOptions=Object.fromEntries(dates.map(day=>[day,pad(day)+"/"+pad(month)+" · T"+(new Date(2026,month-1,day).getDay()+1)]));
 modal(esc(person.name),intro+note+`<div class="atSummary"><label>Công chuẩn<input name="standard" type="number" value="${person.standard}" required min="1" max="${new Date(2026,month,0).getDate()}"></label><div id="preview"></div></div>
 <div id="entries"></div><button type="button" id="append">+ Thêm ngày</button>`,"Lưu thay đổi",()=>{
  const standard=Number(form.elements.standard.value);
  const error=attendanceError(month,standard,events);
  if(error){$("#error").textContent=error;return;}
  const {days}=attendanceSummary(standard,events);
  people[i]={...person,standard,days,events:events.map(e=>({...e,reason:e.reason.trim()})).sort((a,b)=>a.day-b.day)};
  period.dirty=true;dlg.close();render();toast("Đã lưu chấm công. Chọn Tính lương để cập nhật.");
 });
 const preview=()=>{
  const error=attendanceError(month,Number(form.elements.standard.value),events);
  const s=attendanceSummary(Number(form.elements.standard.value),events);
  $("#preview").textContent=error?"Kiểm tra ngày và lý do":n(s.days)+" công hưởng · "+s.minutes+" phút muộn";
  $("#error").textContent="";
 };
 function draw(){
  $("#entries").innerHTML=events.map((e,j)=>`<div class="record" data-record="${j}">
   <label>Ngày<select name="day">${options(dateOptions,e.day)}</select></label>
   <label>Loại<select name="kind">${options(kinds,e.kind)}</select></label>
   ${e.kind==="late"?`<label>Giờ đến<input name="arrival" type="time" min="08:01" value="${e.arrival}" required></label>`:`<label>Thời gian<select name="part">${options(parts,e.part)}</select></label>`}
   <label class="why">Lý do<input name="reason" value="${esc(e.reason)}" required maxlength="150" placeholder="Nhập lý do cụ thể"></label>
   <button type="button" class="remove">Bỏ dòng</button>
  </div>`).join("")||'<p class="sub">Không có ngày nghỉ hoặc đi muộn.</p>';
  $("#append").disabled=events.length>=dates.length;
  preview();
 }
 form.elements.standard.oninput=preview;
 const list=$("#entries");
 list.oninput=ev=>{
  const el=ev.target;
  const item=events[Number(el.closest(".record").dataset.record)];
  item[el.name]=el.name==="day"?Number(el.value):el.value;
  if(el.name==="kind"){
   if(item.kind==="late")item.arrival=item.arrival||"08:10";
   else item.part=item.part||"full";
   draw();
  }else preview();
 };
 list.onclick=ev=>{
  if(!ev.target.matches(".remove"))return;
  events.splice(Number(ev.target.closest(".record").dataset.record),1);
  draw();
 };
 $("#append").onclick=()=>{
  const day=dates.find(day=>!events.some(e=>e.day===day));
  if(!day)return;
  events.push({day,kind:"unpaid",part:"full",reason:""});
  draw();list.lastElementChild.scrollIntoView({block:"nearest"});
 };
 draw();
}
