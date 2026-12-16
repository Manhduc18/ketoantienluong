// Build with the payroll module and the web assets in the same Worker.
const json=(data,status=200)=>Response.json(data,{status,headers:{"Cache-Control":"no-store"}});
const key=()=>crypto.randomUUID().replaceAll("-","");
async function digest(token){
 const bytes=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(token));
 return [...new Uint8Array(bytes)].map(v=>v.toString(16).padStart(2,"0")).join("");
}
function snapshot(month,input){
 if(!Array.isArray(input)||input.length!==20)throw Error();
 const people=sample(month);
 for(const [i,p] of people.entries()){
  const r=input[i];
  if(r.code!==p.code||!Number.isInteger(r.standard)||r.standard<1||r.standard>new Date(2026,month,0).getDate())throw Error();
  p.standard=r.standard;
  for(const k of [...plusKeys,...minusKeys]){
   if(!Number.isSafeInteger(r[k])||r[k]<0||r[k]>99999999999)throw Error();
   p[k]=r[k];
  }
  if(!Array.isArray(r.events)||r.events.length>31)throw Error();
  p.events=r.events.map(({kind,day,reason,part,arrival})=>{
   if(typeof reason!=="string"||reason.length>150||!["late","paid","unpaid"].includes(kind))throw Error();
   if(kind==="late"){
    if(typeof arrival!=="string")throw Error();
    return {kind,day,reason,arrival};
   }
   if(!["am","pm","full"].includes(part))throw Error();
   return {kind,day,reason,part};
  });
  if(attendanceError(month,p.standard,p.events))throw Error();
  p.days=attendanceSummary(p.standard,p.events).days;
  if(calculate(p).net<0)throw Error();
 }
 return people;
}
async function api(request,db){
 if(request.method!=="POST"||!request.headers.get("content-type")?.startsWith("application/json"))return json({},405);
 const text=await request.text();
 if(text.length>90000)return json({},413);
 let body;
 try{body=JSON.parse(text)}catch{return json({},400)}
 if(!body||typeof body!=="object")return json({},400);
 const {action,month,rev,note}=body;
 const now=Date.now();
 if(action==="create"){
  const a=key(),m=key();
  await db.batch([
   db.prepare("DELETE FROM rooms WHERE id IN (SELECT id FROM rooms WHERE expires < ? LIMIT 10)").bind(now),
   db.prepare("INSERT INTO rooms VALUES(?,?,?,?)").bind(key(),await digest(a),await digest(m),now+86400000)
  ]);
  return json({a,m});
 }
 const hash=await digest(request.headers.get("X-Ledger-Key")||"");
 const room=await db.prepare("SELECT id,accountant,expires FROM rooms WHERE (accountant=? OR manager=?) AND expires>?").bind(hash,hash,now).first();
 if(!room)return json({},403);
 const role=room.accountant===hash?"ketoan":"quanly";
 if(!Number.isSafeInteger(rev)||rev<0)return json({},400);
 if(action==="read"){
  const {results}=await db.prepare("SELECT rev,month,action,note,created,amount,snapshot FROM decisions WHERE room=? AND rev>? ORDER BY rev").bind(room.id,rev).all();
  return json({role,expires:room.expires,events:results.map(r=>({...r,snapshot:r.snapshot?JSON.parse(r.snapshot):null}))});
 }
 if(!Number.isInteger(month)||month<1||month>12||typeof note!=="string"||note.length>400||!note.trim())return json({},400);
 if(!(role==="ketoan"?action==="submit":["lock","return"].includes(action)))return json({},403);
 const latest=await db.prepare("SELECT action,amount FROM decisions WHERE room=? AND month=? ORDER BY rev DESC LIMIT 1").bind(room.id,month).first();
 if(action==="submit"?(latest&&latest.action!=="return"):latest?.action!=="submit")return json({},409);
 let data=null,amount=latest?.amount;
 if(action==="submit"){
  try{data=snapshot(month,body.people);amount=aggregate(data.map(calculate)).net}catch{return json({},400)}
 }
 if(rev>=100)return json({},429);
 const result=await db.prepare("INSERT OR IGNORE INTO decisions SELECT ?,?,?,?,?,?,?,? WHERE (SELECT coalesce(max(rev),0) FROM decisions WHERE room=?)=?")
  .bind(room.id,rev+1,month,action,note.trim(),now,amount,data?JSON.stringify(data):null,room.id,rev).run();
 return json({},result.meta.changes===1?200:409);
}
export default {
 async fetch(request,env){
  const path=new URL(request.url).pathname;
  if(path==="/api/approval")return api(request,env.DB);
  const file=path==="/"?"index.html":path.slice(1);
  if(!Object.hasOwn(assets,file))return new Response("Not found",{status:404});
  const type=file.endsWith(".js")?"text/javascript":file.endsWith(".css")?"text/css":"text/html";
  return new Response(assets[file],{headers:{"Content-Type":type+"; charset=utf-8","Referrer-Policy":"no-referrer","Cache-Control":"no-store","X-Content-Type-Options":"nosniff","Content-Security-Policy":"default-src 'self'; style-src 'self' 'unsafe-inline'; base-uri 'none'; form-action 'self'"}});
 }
};
