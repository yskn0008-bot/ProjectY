// Variables used by Scriptable.
// icon-color: light-blue; icon-glyph: sun;
// YOS_SCRIPT_NAME: YOS Today Note
// Morning structured input is opt-in; legacy text stays on its existing path.
function morningEnvelope(args){
 const candidates=[args.shortcutParameter,Array.isArray(args.plainTexts)?args.plainTexts[0]:null];
 for(let v of candidates){
  if(typeof v==="string"&&v.length<=262144&&v.trimStart().startsWith("{")){try{v=JSON.parse(v)}catch{continue}}
  if(v&&typeof v==="object"&&!Array.isArray(v)&&v.schema==="YOS_MORNING_VIEW_V1")return v;
 }
 return null;
}
const morningPayload=morningEnvelope(args);
if(morningPayload!==null){
 function morningTiming(x){
 const valid=v=>typeof v==="number"&&Number.isFinite(v);
 if(!valid(x.now))return {status:"unconfirmed"};
 if(x.activeDuty===true)return {status:"working"};
 if(x.event===null)return {status:"no_event"};
 if(!x.event||x.event.allDay||!valid(x.event.start)||x.event.start<=x.now)return {status:"unconfirmed"};
 if(![x.travel,x.buffer,x.prep].every(v=>valid(v)&&v>=0&&v<=1440))return {status:"unconfirmed"};
 const arrival=x.event.start-x.buffer*60000,departure=arrival-x.travel*60000,prepare=departure-x.prep*60000;
 const remaining=Math.ceil((departure-x.now)/1000),free=Math.max(0,Math.floor((prepare-x.now)/1000));
 return {status:x.now>departure?"late":x.now>=departure?"depart":x.now>=prepare?"prepare":"free",arrival,departure,prepare,remaining,free};
}

function morningView(s,now){
 const num=v=>typeof v==="number"&&Number.isFinite(v);
 const fresh=o=>o&&o.verified===true&&num(o.asOf)&&num(o.validUntil)&&o.asOf<=now&&now<o.validUntil;
 const plan=s&&s.plan;
 const ok=fresh(plan)&&plan.complete===true&&typeof plan.activeDuty==="boolean";
 const t=ok?morningTiming({...plan,now}):{status:"unconfirmed"};
 const messages={unconfirmed:"予定・移動情報を確認",working:"勤務中",no_event:"出発対象の予定なし",free:"自由時間",prepare:"準備を開始",depart:"出発時刻",late:"出発時刻を超過"};
 const fields={weather:"天気",uv:"UV",sleep:"睡眠",condition:"体調",budget:"安全使用可能額",home:"住まい・家事"};
 const cards=Object.entries(fields).map(([key,label])=>{
 const o=s?.[key];const valid=fresh(o)&&(key==="budget"?num(o.value)&&o.value>=0:typeof o.value==="string"&&o.value.trim().length>0);
 return {key,label,value:valid?(key==="budget"?Math.floor(o.value).toLocaleString("ja-JP")+"円":o.value):"未確認",asOf:valid?o.asOf:null};
 });
 return {...t,message:messages[t.status],title:ok&&plan.event&&typeof plan.event.title==="string"?plan.event.title:"",cards};
}

function morningHtml(s){
 const data=JSON.stringify(s??{}).replace(/</g,"\\u003c").replace(/\u2028/g,"\\u2028").replace(/\u2029/g,"\\u2029");
 return `<!doctype html><html lang="ja"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><style>
 *{box-sizing:border-box}body{margin:0;background:#f1f7fb;color:#203744;font:16px -apple-system,BlinkMacSystemFont,sans-serif}main{max-width:540px;margin:auto;padding:20px 16px}h1{font-size:26px;margin:0 0 16px}section{background:white;border:1px solid #e1eaf0;border-radius:20px;padding:16px;margin:0 0 12px}.hero{background:#e5f5f4}.cap{font-size:13px;color:#49656d}.clock{font-size:clamp(32px,11vw,52px);font-weight:650;letter-spacing:-2px;font-variant-numeric:tabular-nums;margin:8px 0}.grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}.grid section{margin:0;min-width:0;overflow-wrap:anywhere}.v{font-weight:600;margin:5px 0}.asof{font-size:12px;color:#49656d}.steps{line-height:1.8}.links{display:grid;grid-template-columns:repeat(2,1fr);gap:8px}.links button{background:#f2f6f8;border:1px solid #dce5ea;border-radius:12px;padding:12px;color:#526773;font:inherit;text-align:left}</style><main><h1>Morning</h1><section class="hero"><div class="cap">出発まで</div><div class="clock" id="clock">—</div><div id="status"></div><div class="v" id="free"></div></section><section><div class="cap">次の確定予定</div><div class="v" id="event"></div><div class="steps" id="steps"></div></section><div class="grid" id="cards"></div><section style="margin-top:12px"><div class="cap">既存機能への接続（未接続）</div><div class="links">${["食事","運動","美容","余暇","DAYSTREAM","TAXI","Money","JOURNAL"].map(x=>'<button disabled>'+x+'</button>').join("")}</div></section><div class="asof">取得済み情報のみ表示。予定変更時は再取得が必要。</div></main><script>
 const snapshot=${data};
 ${morningTiming.toString()}
 ${morningView.toString()}
 const $=id=>document.getElementById(id);
 const duration=n=>{const v=Math.abs(n);return (n<0?"−":"")+[Math.floor(v/3600),Math.floor(v/60)%60,v%60].map(x=>String(x).padStart(2,"0")).join(":")};
 const clockTime=n=>new Date(n).toLocaleString("ja-JP",{month:"numeric",day:"numeric",hour:"2-digit",minute:"2-digit"});
 function paint(){const m=morningView(snapshot,Date.now());$("clock").textContent=Number.isFinite(m.remaining)?duration(m.remaining):"—";$("status").textContent=m.message;$("free").textContent=Number.isFinite(m.free)?"準備までの自由時間 "+duration(m.free):"自由時間：未算定";$("event").textContent=m.title||"—";$("steps").textContent=Number.isFinite(m.prepare)?"準備 "+clockTime(m.prepare)+" ／ 出発 "+clockTime(m.departure)+" ／ 到着 "+clockTime(m.arrival):"時刻未算定";const root=$("cards");root.replaceChildren();for(const c of m.cards){const el=document.createElement("section");if(c.key==="home")el.style.gridColumn="1 / -1";for(const [cls,value] of [["cap",c.label],["v",c.value],["asof",c.asOf===null?"":clockTime(c.asOf)+" 確認"]]){const d=document.createElement("div");d.className=cls;if(c.key==="home"&&cls==="v")d.style.whiteSpace="pre-line";d.textContent=value;el.append(d)}root.append(el)}}
 let timer;function visibility(){if(timer)clearInterval(timer);timer=null;if(!document.hidden){paint();timer=setInterval(paint,1000)}}document.addEventListener("visibilitychange",visibility);visibility();
 </script></html>`;
}

function morningFlowAdapter(flow,context,now){
 const num=x=>typeof x==="number"&&Number.isFinite(x);
 const fresh=x=>x&&x.verified===true&&num(x.asOf)&&num(x.validUntil)&&x.asOf<=now&&now<x.validUntil;
 const iso=s=>typeof s==="string"&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:Z|[+-]\d{2}:\d{2})$/.test(s)?Date.parse(s):NaN;
 const snapshot={};for(const k of ["weather","uv","sleep","condition","budget"])if(context?.[k])snapshot[k]=context[k];
 const invalid=reason=>({snapshot,reason,route:null});
 if(!num(now)||!flow||flow.schema!=="YOS_MORNING_FLOW_V1"||flow.coverage!=="legacy_next_day_non_all_day"||!fresh(context?.flowProof)||context.flowProof.sourceId!=="92B53175-B410-4D1F-9443-DDAE3E00DCB8")return invalid("flow_unconfirmed");
 if(flow.status==="no_event")return invalid("limited_calendar_coverage");
 const start=iso(flow.eventStart);
 if(!["route","no_location"].includes(flow.status)||!num(start)||start<=now||typeof flow.title!=="string"||!flow.title.trim())return invalid("event_unconfirmed");
 if(flow.status==="no_location")return invalid("location_unconfirmed");
 const arrival=iso(flow.arrival),departure=iso(flow.departure);
 if(flow.bufferMinutes!=="10"||!num(arrival)||!num(departure)||start-arrival!==600000||departure>arrival||arrival-departure>86400000)return invalid("route_unconfirmed");
 const route={title:flow.title,start,arrival,departure};
 if(!fresh(context.duty)||typeof context.duty.value!=="boolean")return {snapshot,reason:"duty_unconfirmed",route:null};
 if(context.duty.value){snapshot.plan={verified:true,asOf:context.duty.asOf,validUntil:context.duty.validUntil,complete:true,activeDuty:true};return {snapshot,reason:"working",route:null}}
 if(!fresh(context.preparation)||!num(context.preparation.value)||context.preparation.value<0||context.preparation.value>1440||context.preparation.eventStart!==start)return {snapshot,reason:"prep_unconfirmed",route};
 if(!fresh(context.calendar)||context.calendar.value!=="confirmed_next_departure"||context.calendar.eventStart!==start||context.calendar.title!==flow.title)return {snapshot,reason:"calendar_unconfirmed",route:null};
 const proof=[context.flowProof,context.duty,context.preparation,context.calendar];
 snapshot.plan={verified:true,asOf:Math.max(...proof.map(x=>x.asOf)),validUntil:Math.min(...proof.map(x=>x.validUntil)),complete:true,activeDuty:false,event:{title:flow.title,start,allDay:false},travel:(arrival-departure)/60000,buffer:10,prep:context.preparation.value};
 return {snapshot,reason:"ok",route};
}

function attachHomeSummary(morningSnapshot,homeInput,now,brief){
 const out={...(morningSnapshot??{})};
 delete out.home;
 const valid=Number.isFinite(now)&&Math.abs(now)<8640000000000000-172800000;
 const fresh=x=>valid&&x?.complete===true&&Array.isArray(x.rows)&&Number.isFinite(x.asOf)&&x.asOf<=now&&now<x.asOf+600000;
 const t=fresh(homeInput?.tasks),inv=fresh(homeInput?.inventory)&&fresh(homeInput?.replenish);
 if(!t&&!inv)return out;
 const sources=[...(t?[homeInput.tasks]:[]),...(inv?[homeInput.inventory,homeInput.replenish]:[])];
 const asOf=Math.min(...sources.map(x=>x.asOf));
 const dayMs=86400000,offset=32400000;
 const midnight=Math.floor((now+offset)/dayMs)*dayMs-offset;
 const cutoff=midnight+8*3600000;
 const until=Math.min(...sources.map(x=>x.asOf+600000),midnight+dayMs,...(t&&now<cutoff?[cutoff]:[]));
 let summary;
 try{summary=brief({tasks:t?homeInput.tasks:null,inventory:inv?homeInput.inventory:null,replenish:inv?homeInput.replenish:null,confirmedZone:homeInput.confirmedZone},now)}catch{return out}
 if(typeof summary?.text!=="string"||!summary.text.trim()||summary.text.length>12000||until<=now)return out;
 out.home={verified:true,asOf,validUntil:until,value:summary.text}; // verified denotes view-read evidence, not physical stock or task completion.
 return out;
}

// 既存Morning採用UI候補にだけ適用する3アンカー。原本を変更せず新しい文字列を返す。
function applyHomeCard(source){
 const fnv=s=>{let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return (h>>>0).toString(16).padStart(8,"0")};
 if(typeof source!=="string"||source.length!==4990||fnv(source)!=="ce0b48e9")throw Error("原本不一致");
 let out=source;
 for(const [a,b] of [["budget:\"安全使用可能額\"};","budget:\"安全使用可能額\",home:\"住まい・家事\"};"],["const el=document.createElement(\"section\");for(const [cls,value]","const el=document.createElement(\"section\");if(c.key===\"home\")el.style.gridColumn=\"1 / -1\";for(const [cls,value]"],["d.className=cls;d.textContent=value;el.append(d)","d.className=cls;if(c.key===\"home\"&&cls===\"v\")d.style.whiteSpace=\"pre-line\";d.textContent=value;el.append(d)"]]){if(out.split(a).length!==2)throw Error("差分位置不一致");out=out.replace(a,b)}
 if(fnv(out)!=="a9ee7e9e")throw Error("結合候補不一致");
 return out;
}

function homeBrief(input,now){
 const finite=Number.isFinite, validNow=finite(now)&&Math.abs(now)<8640000000000000-172800000;
 const jst=n=>new Date(n+9*3600000).toISOString().slice(0,10);
 const day=validNow?jst(now):null, next=validNow?jst(now+86400000):null;
 const validDay=s=>typeof s==="string"&&/^\d{4}-\d\d-\d\d$/.test(s)&&finite(Date.parse(s+"T00:00:00Z"))&&new Date(s+"T00:00:00Z").toISOString().slice(0,10)===s;
 const dueDay=s=>validDay(s)?s:typeof s==="string"&&/(Z|[+-]\d\d:\d\d)$/.test(s)&&finite(Date.parse(s))?jst(Date.parse(s)):null;
 const fresh=s=>validNow&&s?.complete===true&&Array.isArray(s.rows)&&finite(s.asOf)&&s.asOf<=now&&now-s.asOf<=600000;
 const canonical=s=>typeof s==="string"&&/^https:\/\/(?:app\.notion\.com\/p\/|www\.notion\.so\/)[a-f0-9]{32}(?:\?[^#]*)?$/i.test(s)?s.split("?")[0]:null;
 const unique=(rows,signature)=>{const m=new Map(),bad=new Set();for(const r of rows){const id=canonical(r?.url);if(!id){bad.add("invalid");continue}const sig=JSON.stringify(signature(r));if(m.has(id)&&m.get(id).sig!==sig)bad.add(id);else if(!m.has(id))m.set(id,{r,sig})}return {rows:[...m].filter(([id])=>!bad.has(id)).map(([,x])=>x.r),conflicts:bad.size}};
 const out={day,source:"YOS Tasks / YOS Shopping",tasks:{status:"unconfirmed",today:[],tomorrow:[],review:[],pastTrash:0},inventory:{status:"unconfirmed",total:null,needsCheck:null,recordedLow:null},text:""};
 const active=r=>r["種類"]==="Task"&&r["担当"]==="陽介"&&["次にやる","実行中","本人操作"].includes(r["状態"]);
 if(fresh(input?.tasks)){
  const u=unique(input.tasks.rows,r=>[r["やること"],r["状態"],r["担当"],r["種類"],r["date:期限:start"],r["同期キー"],r["次の一手"]]);
  out.tasks.status=u.conflicts?"partial":"recorded";
  const chores=new Map();
  for(const r of u.rows){
   const name=String(r["やること"]??"").trim(), due=dueDay(r["date:期限:start"]), id=canonical(r.url);
   if(!active(r)){
    if((r["担当"]===undefined||r["担当"]===null||r["担当"]==="")&&r["種類"]==="Task"&&["次にやる","実行中","本人操作"].includes(r["状態"])&&/^(?:Task｜)?(?:洗濯|トイレ掃除|掃除|ゴミ出し)$/.test(name)){
     const k=name.replace(/^Task｜/,"");if(!chores.has(k))chores.set(k,[]);chores.get(k).push({name,url:id,due,unassigned:true});
    }
    continue;
   }
   if(/^ゴミ出し｜/.test(name)){
    if(!due){out.tasks.review.push({name,reason:"収集日未確認",url:id});continue}
    if(due<day){out.tasks.pastTrash++;continue}
    if(due!==day&&due!==next)continue;
    const key=String(r["同期キー"]??"");
    const areaOk=typeof input.confirmedZone==="string"&&/^zone[1-9]\d*$/.test(input.confirmedZone)&&key.includes("-"+input.confirmedZone+"-");
    const cutoff=due===day?Date.parse(due+"T08:00:00+09:00"):null;
    const cutoffKnown=String(r["次の一手"]??"").includes("朝8時まで");
    const state=!areaOk?"収集区域未確認":due===day&&cutoffKnown&&now>=cutoff?"記録上の締切経過・実施未確認":due===day&&cutoffKnown?"登録済み・朝8時まで":"登録済み・時刻要確認";
    out.tasks[due===day?"today":"tomorrow"].push({name,state,url:id});continue;
   }
   if(!/^(?:Task｜)?(?:洗濯|トイレ掃除|掃除|ゴミ出し)$|^休日DAYSTREAM｜整える｜/.test(name))continue;
   if(due&&due>next)continue;
   if(due===day||due===next){out.tasks[due===day?"today":"tomorrow"].push({name,state:"登録済み・実施未確認",url:id});continue}
   const k=name.replace(/^Task｜/,"");
   if(!chores.has(k))chores.set(k,[]);
   chores.get(k).push({name,url:id,due});
  }
  for(const [name,list] of chores){out.tasks.review.push({name,reason:list.length>1?"重複候補・実施要確認":list[0].unassigned?"担当・実施状況未確認":"期限または実施状況を確認",urls:list.map(x=>x.url)})}
 }
 if(fresh(input?.inventory)&&fresh(input?.replenish)){
  const u=unique(input.inventory.rows,r=>[r["商品名"],r["区分"],r["棚卸済"],r["在庫数"],r["補充基準"]]);
  const low=unique(input.replenish.rows,r=>[r["商品名"],r["区分"],r["棚卸済"],r["在庫数"],r["補充基準"]]);
  const lowIds=new Set(low.rows.map(r=>canonical(r.url)));
  const rows=u.rows.filter(r=>r["区分"]==="日用品");
  const invalid=rows.filter(r=>r["棚卸済"]!=="__YES__"||!finite(r["在庫数"])||r["在庫数"]<0||!finite(r["補充基準"])||r["補充基準"]<0);
  const invalidIds=new Set(invalid.map(r=>canonical(r.url)));
  const signature=r=>JSON.stringify([r["商品名"],r["区分"],r["棚卸済"],r["在庫数"],r["補充基準"]]);
  const consistentLow=new Set(low.rows.filter(r=>rows.some(x=>canonical(x.url)===canonical(r.url)&&signature(x)===signature(r))&&!invalidIds.has(canonical(r.url))).map(r=>canonical(r.url)));
  const mismatch=consistentLow.size!==lowIds.size;
  out.inventory={status:u.conflicts||low.conflicts||mismatch?"partial":"recorded",total:rows.length,needsCheck:invalid.length,recordedLow:rows.filter(r=>consistentLow.has(canonical(r.url))).length};
 }
 const lines=[];
 if(out.tasks.status==="unconfirmed")lines.push("家事：未取得・再確認");
 else {
  const name=x=>x.name+"（"+x.state+"）";
  if(out.tasks.today.length)lines.push("今日の登録："+out.tasks.today.map(name).join("／"));
  if(out.tasks.tomorrow.length)lines.push("明日の登録："+out.tasks.tomorrow.map(name).join("／"));
  if(out.tasks.review.length)lines.push("家事の実施確認候補："+out.tasks.review.length+"種類");
  if(out.tasks.status==="partial")lines.push("家事データ一部競合");
 }
 if(out.inventory.status==="unconfirmed")lines.push("日用品：未取得・再確認");
 else {lines.push("日用品：棚卸し要確認 "+out.inventory.needsCheck+"／"+out.inventory.total+"件、記録上の補充候補 "+out.inventory.recordedLow+"件（現在の在庫は未確認）");if(out.inventory.status==="partial")lines.push("日用品データ一部競合・再確認")}
 out.text=lines.join("\n");
 return out;
}

function buildMorning(input,now){
 const fresh=o=>o?.verified===true&&Number.isFinite(o.asOf)&&Number.isFinite(o.validUntil)&&o.asOf<=now&&now<o.validUntil;
 if(!Number.isFinite(now))return {status:"unconfirmed",snapshot:{},html:morningHtml({})};
 const c=input?.context??{};
 const data=morningFlowAdapter(input?.flow,c,now);
 let snapshot={};
 // Only fields used by the screen are passed to HTML, never raw Notion rows or source metadata.
 for(const k of ["weather","uv","sleep","condition","budget"]){
  const o=data.snapshot[k];if(!fresh(o))continue;
  if(k==="budget"?typeof o.value==="number"&&Number.isFinite(o.value)&&o.value>=0:typeof o.value==="string"&&o.value.trim()&&o.value.length<=12000)
   snapshot[k]={verified:true,asOf:o.asOf,validUntil:o.validUntil,value:o.value};
 }
 let status=data.reason;
 // Independent confirmed active duty takes precedence even if the route query fails.
 if(fresh(c.duty)&&c.duty.value===true){snapshot.plan={verified:true,asOf:c.duty.asOf,validUntil:c.duty.validUntil,complete:true,activeDuty:true};status="working"}
 else if(data.snapshot.plan&&fresh(data.snapshot.plan)){snapshot.plan=data.snapshot.plan}
 snapshot=attachHomeSummary(snapshot,input?.home,now,homeBrief);
 return {status,snapshot,html:morningHtml(snapshot)};
}
 let result;
 try{
  if(!morningPayload.input||typeof morningPayload.input!=="object"||Array.isArray(morningPayload.input))throw Error("invalid input");
  result=buildMorning(morningPayload.input,Date.now());
 }catch{result={status:"unconfirmed",html:morningHtml({})}}
 // Fixed destinations from the existing Today Note / #891. Never use URLs from input.
 const links={DAYSTREAM:"https://yskn0008-bot.github.io/ProjectY/yos/daystream/",JOURNAL:"https://yskn0008-bot.github.io/ProjectY/journal-v2/"};
 let view=result.html.replace("既存機能への接続（未接続）","既存機能への接続（一部未接続）");
 for(const [label,url] of Object.entries(links)){
  view=view.replace("<button disabled>"+label+"</button>",'<a style="display:block;background:#f2f6f8;border:1px solid #dce5ea;border-radius:12px;padding:12px;color:#203744;text-decoration:none" href="'+url+'" target="_blank" rel="noopener noreferrer">'+label+'</a>');
 }
 // Only existing, uniquely installed scripts may be offered as local destinations.
 const localRoutes={"美容":"Self","TAXI":"YOS TAXI"};
 function installedOnce(name){
  try{
   if(typeof FileManager==="undefined")return false;
   const paths=[FileManager.local(),FileManager.iCloud()];
   return paths.filter(fm=>fm.fileExists(fm.joinPath(fm.documentsDirectory(),name+".js"))).length===1;
  }catch{return false}
 }
 const routeMap=new Map();
 if(typeof Safari!=="undefined"&&typeof Safari.open==="function"){
  for(const [label,name] of Object.entries(localRoutes)){
   if(!installedOnce(name))continue;
   const url="scriptable:///run?scriptName="+encodeURIComponent(name);
   routeMap.set(url,name);
   view=view.replace("<button disabled>"+label+"</button>",'<a style="display:block;background:#f2f6f8;border:1px solid #dce5ea;border-radius:12px;padding:12px;color:#203744;text-decoration:none" href="'+url+'">'+label+'</a>');
  }
 }
 const web=new WebView();
 if(routeMap.size){
  let opening=false;
  web.shouldAllowRequest=request=>{
   const url=String(request?.url||"");
   if(!url.startsWith("scriptable:"))return true;
   const name=routeMap.get(url);
   if(name&&!opening&&installedOnce(name)){
    opening=true;
    try{Safari.open(url)}catch{opening=false}
   }
   return false;
  };
 }
 await web.loadHTML(view);
 await web.present(true);
 if(typeof Script.setShortcutOutput==="function")Script.setShortcutOutput(JSON.stringify({schema:"YOS_MORNING_VIEW_V1",status:result.status}));
 Script.complete();
}else{
// YOS Today Note — posted-paper Morning view
// Production rule: never substitute demo/test values when Morning input is missing.
// Input: args.shortcutParameter (preferred) or args.plainTexts[0].

const rawInput=(()=>{
  const v=args.shortcutParameter;
  if(typeof v==='string'&&v.trim())return v.trim();
  if(v&&typeof v==='object'){
    const s=String(v.text||v.content||v.value||'').trim();
    if(s)return s;
  }
  if(Array.isArray(args.plainTexts)&&args.plainTexts.length){
    const s=String(args.plainTexts[0]||'').trim();
    if(s)return s;
  }
  return '';
})();

const esc=v=>String(v??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
const clean=v=>String(v??'').replace(/\r/g,'').trim();
const lines=v=>String(v||'').replace(/\r/g,'').split('\n').map(x=>x.trim()).filter(Boolean).filter(x=>x!=='：'&&x!==':');

function splitSections(text){
  const out={ROOT:[]};let current='ROOT';
  for(const raw of String(text||'').replace(/\r/g,'').split('\n')){
    const line=raw.trimEnd(),m=line.trim().match(/^【(.+?)】$/);
    if(m){current=m[1].trim();out[current]??=[];continue}
    out[current].push(line);
  }
  return out;
}
function sectionText(sections,names){
  for(const name of names){const v=lines((sections[name]||[]).join('\n'));if(v.length)return v.join('\n')}
  return '';
}
function keyValues(text){
  const out={};
  for(const line of String(text||'').replace(/\r/g,'').split('\n')){
    const m=line.trim().match(/^([^：:]{1,24})\s*[：:]\s*(.+)$/);
    if(m&&!out[m[1].trim()])out[m[1].trim()]=m[2].trim();
  }
  return out;
}
function firstValue(map,keys){for(const k of keys)if(clean(map[k]))return clean(map[k]);return ''}
function timeFrom(value){
  const m=String(value||'').match(/(?:^|\s)([01]?\d|2[0-3]):([0-5]\d)(?!\d)/g);
  return m&&m.length?m[m.length-1].trim():'';
}
function firstPlanLine(text){
  const v=lines(text);if(!v.length)return '';
  return v[0].replace(/^予定[：:]\s*/,'').replace(/^[-・•]\s*/,'').trim();
}
function parseMorning(text){
  const s=splitSections(text),kv=keyValues(text);
  const today=sectionText(s,['今日','天気']);
  const schedule=sectionText(s,['予定','今日の予定']);
  const tasks=sectionText(s,['タスク','今日のタスク']);
  const money=sectionText(s,['お金','Money','MONEY']);
  const income=sectionText(s,['入金']);
  const caution=sectionText(s,['注意']);
  const yos=sectionText(s,['YOSから今日の一言','一言','YOS']);
  const title=firstValue(kv,['次の予定','予定名','タイトル'])||firstPlanLine(schedule);
  const start=firstValue(kv,['開始','開始時刻']);
  const destination=firstValue(kv,['目的地','場所','行き先']);
  const travel=firstValue(kv,['所要時間','移動']);
  const arrival=firstValue(kv,['到着目安','到着']);
  const departure=firstValue(kv,['出発目安','出発']);
  const untilDeparture=firstValue(kv,['出発まで']);
  const untilStart=firstValue(kv,['開始まで']);
  const status=untilDeparture?`出発まで ${untilDeparture}`:untilStart?`開始まで ${untilStart}`:'';
  let weatherMain=today;
  let uv=firstValue(kv,['UV','UV指数']);
  if(!weatherMain){
    weatherMain=[firstValue(kv,['現在の天気','天気']),firstValue(kv,['今日の予報','予報'])].filter(Boolean).join('\n');
  }
  if(!uv){
    const m=String(today||'').match(/UV(?:指数)?\s*[：:]?\s*([^\n]+)/i);
    if(m)uv=m[1].trim();
  }
  const moneyLines=[money,income].filter(Boolean).join('\n');
  const firstMoney=lines(moneyLines)[0]||'';
  const moneyAmount=(firstMoney.match(/[¥￥]?\s*[\d,]+\s*円?/)||[])[0]||'';
  return {
    title,startTime:timeFrom(start||schedule),destination,travel,arrival,departure,status,
    weatherMain,uv,moneyLines,moneyAmount,tasks,
    nowLines:[caution,yos].filter(Boolean).join('\n')
  };
}
function jpDate(d=new Date()){
  const w=['日','月','火','水','木','金','土'];
  return `${d.getMonth()+1}/${d.getDate()} ${w[d.getDay()]}`;
}
const br=v=>esc(v).replace(/\n/g,'<br>');
const p=parseMorning(rawInput),hasInput=Boolean(rawInput);
const daystreamNextCard=hasInput?"<a class=\"next-daystream\" id=\"morning-daystream-next\" href=\"https://yskn0008-bot.github.io/ProjectY/yos/daystream/\" target=\"_blank\" rel=\"noopener noreferrer\" aria-label=\"DAYSTREAMで今日の時間割を開く\">今日の時間割を開く →</a>":'';

const mainCard=hasInput?`
<section class="paper hero"><div class="tape center"></div>
${p.status?`<div class="status">${esc(p.status)}</div>`:''}
<div class="hero-time">${esc(p.startTime||'—:—')}</div>
<div class="hero-title">${esc(p.title||'予定なし')}</div>
${p.destination?`<div class="destination">${esc(p.destination)}</div>`:''}
${(p.departure||p.arrival||p.travel)?`<div class="trip">
<div><span>出発</span><strong>${esc(p.departure||'—')}</strong></div>
<div><span>到着</span><strong>${esc(p.arrival||'—')}</strong></div>
<div><span>移動</span><strong>${esc(p.travel||'—')}</strong></div>
</div>`:''}</section>`
:`<section class="paper hero missing"><div class="tape center"></div>
<div class="status">入力未取得</div>
<div class="hero-title">Morningからデータが届いていません</div>
<div class="missing-copy">テスト値は表示しません。親Shortcut「Morning」から実行してください。</div>
</section>`;

const weatherCard=hasInput&&(p.weatherMain||p.uv)?`
<section class="paper weather"><div class="tape center"></div><div class="label">WEATHER</div>
${p.weatherMain?`<div class="body-text">${br(p.weatherMain)}</div>`:''}
${p.uv?`<div class="uv">UV ${esc(p.uv)}</div>`:''}</section>`:'';

const moneyCard=hasInput&&p.moneyLines?`
<section class="paper money"><div class="tape left"></div><div class="label">MONEY</div>
${p.moneyAmount?`<div class="money-amount">${esc(p.moneyAmount)}</div>`:''}
<div class="small-text">${br(p.moneyLines)}</div></section>`:'';

const nowCard=hasInput&&(p.nowLines||p.tasks)?`
<section class="paper now"><div class="tape right"></div><div class="label">NOW</div>
<div class="now-title">${esc(p.status||'今日の確認')}</div>
${p.nowLines?`<div class="small-text">${br(p.nowLines)}</div>`:''}
${p.tasks?`<div class="task-text">${br(p.tasks)}</div>`:''}</section>`:'';

const html=`<!doctype html><html lang="ja"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
<style>
*{box-sizing:border-box}html,body{margin:0;min-height:100%;overflow-x:hidden}
body{background:#b9ad91;color:#29251f;font-family:-apple-system,BlinkMacSystemFont,"Hiragino Sans","Yu Gothic",sans-serif;background-image:radial-gradient(circle at 16% 20%,rgba(255,255,255,.10) 0 1px,transparent 1.3px),radial-gradient(circle at 74% 62%,rgba(66,52,31,.08) 0 1px,transparent 1.4px),linear-gradient(115deg,rgba(255,255,255,.04),rgba(68,55,36,.05));background-size:17px 19px,23px 29px,100% 100%}
.wrap{width:100%;max-width:720px;margin:0 auto;padding:54px 30px 44px}.top{display:flex;align-items:flex-end;justify-content:space-between;margin:4px 12px 26px;gap:18px}
.brand{background:#f4efe6;padding:18px 24px 16px;transform:rotate(-1deg);box-shadow:0 4px 10px rgba(50,40,25,.10)}.brand small{display:block;font-size:13px;letter-spacing:.28em;font-weight:700;color:#7b7469;margin-bottom:7px}.brand b{font-family:Georgia,serif;font-size:48px;line-height:.9}.date{font-family:Georgia,serif;font-size:31px;transform:rotate(2deg);white-space:nowrap;color:#454037;margin-bottom:18px}
.paper{position:relative;box-shadow:0 8px 16px rgba(54,42,24,.17);overflow:visible}.tape{position:absolute;top:-18px;width:116px;height:36px;background:rgba(230,214,169,.62);box-shadow:0 2px 7px rgba(50,40,22,.08);z-index:2}.center{left:50%;transform:translateX(-50%) rotate(-1deg)}.left{left:32px;transform:rotate(-5deg)}.right{right:34px;transform:rotate(4deg)}
.hero{background:#fff0a3;padding:56px 40px 34px;margin-bottom:36px;min-height:390px}.status{display:inline-block;font-weight:800;font-size:21px;line-height:1.3;margin-bottom:18px}.hero-time{font-size:78px;line-height:.94;font-weight:900;letter-spacing:-.055em;margin-bottom:12px}.hero-title{font-size:36px;line-height:1.15;font-weight:900;overflow-wrap:anywhere;word-break:break-word}.destination{font-size:20px;color:#756c5b;margin-top:15px;overflow-wrap:anywhere}
.trip{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px;margin-top:33px;padding-top:23px;border-top:1px dashed rgba(92,78,51,.26)}.trip span{display:block;font-size:15px;font-weight:700;color:#645c50;margin-bottom:8px}.trip strong{display:block;font-size:28px;line-height:1.15;overflow-wrap:anywhere}
.weather{background:#e5eddc;padding:50px 34px 28px;margin-bottom:35px}.label{font-size:14px;letter-spacing:.30em;color:#77766e;font-weight:800;margin-bottom:24px}.body-text{font-size:20px;line-height:1.7;font-weight:650;overflow-wrap:anywhere;word-break:break-word}.uv{font-size:18px;color:#746f64;border-top:1px dashed rgba(92,78,51,.20);margin-top:20px;padding-top:17px;overflow-wrap:anywhere}
.bottom{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:28px;align-items:start}.money{background:#dbe9f1;padding:48px 28px 28px;min-height:245px}.now{background:#f6f2e7;padding:48px 28px 28px;min-height:245px}.money-amount{font-size:37px;line-height:1.15;font-weight:900;margin-bottom:13px;overflow-wrap:anywhere}.now-title{font-size:26px;line-height:1.22;font-weight:900;margin-bottom:14px;overflow-wrap:anywhere}.small-text{font-size:17px;line-height:1.52;color:#5f5b54;font-weight:560;overflow-wrap:anywhere;word-break:break-word}.task-text{font-size:16px;line-height:1.48;color:#6c675e;border-top:1px dashed rgba(92,78,51,.18);margin-top:16px;padding-top:14px;overflow-wrap:anywhere;word-break:break-word}.missing{min-height:300px}.missing .hero-title{font-size:31px;margin-top:28px}.missing-copy{font-size:19px;line-height:1.55;margin-top:24px;color:#6f6555;overflow-wrap:anywhere}
@media(max-width:520px){.wrap{padding:48px 24px 36px}.brand{padding:15px 19px 14px}.brand b{font-size:44px}.brand small{font-size:11px}.date{font-size:27px}.hero{padding:50px 32px 30px;min-height:0}.hero-time{font-size:70px}.hero-title{font-size:32px}.destination{font-size:18px}.trip{gap:12px}.trip strong{font-size:24px}.weather{padding:46px 30px 26px}.bottom{gap:18px}.money,.now{padding:44px 22px 24px}.small-text{font-size:16px}}
.journal{background:#fff;padding:22px 25px 20px;margin:32px 0 0;box-shadow:0 6px 14px rgba(54,42,24,.13)}.journal-heading{font-size:14px;font-weight:800;letter-spacing:.1em;margin-bottom:15px}.journal-item{display:flex;gap:12px;align-items:center;padding:10px 0;text-decoration:none;color:#29251f;border-top:1px solid #e4e4e4}.journal-item img{width:90px;height:70px;flex-shrink:0;object-fit:cover;background:#f0f0f0}.journal-item strong{font-size:17px;line-height:1.4;word-break:break-word}.journal-item .journal-title{display:block;flex:1}.journal-item .journal-meta{display:block;color:#777;font-size:11px;margin-top:4px}.journal-note{font-size:12px;color:#666;margin-top:10px}.journal-item:active{opacity:.7}.next-daystream{display:block;background:#fff;padding:20px;margin:26px 0;color:#29251f;text-decoration:none;font-weight:700;border-radius:12px}</style></head><body><main class="wrap">
<div class="top"><div class="brand"><small>YOS DAILY NOTE</small><b>today</b></div><div class="date">${esc(jpDate())}</div></div>
${mainCard}${weatherCard}${(moneyCard||nowCard)?`<div class="bottom">${moneyCard}${nowCard}</div>`:''}
${daystreamNextCard}
<section class="journal" id="journal-section" hidden aria-label="今日のYOS JOURNAL"><div class="journal-heading">YOS JOURNAL｜今日の見出し</div><div id="journal-headlines"></div></section>
</main>
<script>
(function(){
'use strict';
var root=document.getElementById('journal-section'),list=document.getElementById('journal-headlines');
var base='https://yskn0008-bot.github.io/ProjectY/journal-v2/#article-';
var editions='https://raw.githubusercontent.com/yskn0008-bot/ProjectY/main/journal/editions/';
var latest='https://raw.githubusercontent.com/yskn0008-bot/ProjectY/main/ios-app/scriptable/journal/latest.json';
var thumbnails=[
'https://commons.wikimedia.org/wiki/Special:FilePath/American_Village_-_panoramio.jpg?width=360',
'https://commons.wikimedia.org/wiki/Special:FilePath/Woman%20applies%20skincare%20product%20in%20bathroom.jpg?width=360',
'https://commons.wikimedia.org/wiki/Special:FilePath/Crafting%20wooden%20pieces%20in%20a%20workshop.jpg?width=360'
];
function el(tag,text){var node=document.createElement(tag);if(text)node.textContent=text;return node}
function httpsImage(v){var url=String(v||'');return url.indexOf('https://')===0?url:''}
async function load(u){var r=await fetch(u,{cache:'no-store'});if(!r.ok)throw new Error('fetch');return r.json()}
(async function(){
var date=new Date().toLocaleDateString('sv-SE',{timeZone:'Asia/Tokyo'}),issue;
try{issue=await load(editions+date+'.json')}catch(_){}
if(!issue)try{issue=await load(latest)}catch(_){}
if(!issue||issue.issuedOn!==date||!Array.isArray(issue.articles)||!issue.articles.length)return;
issue.articles.slice(0,3).forEach(function(a,i){
if(!a||!a.title)return;
var link=el('a');link.className='journal-item';link.href=base+i;link.target='_blank';link.rel='noopener noreferrer';
var imgUrl=httpsImage(a.image)||(date==='2026-11-12'?thumbnails[i]:'');
if(imgUrl){var img=el('img');img.src=imgUrl;img.alt='';img.loading='lazy';img.onerror=function(){img.remove()};link.appendChild(img)}
var body=el('span');body.className='journal-title';body.appendChild(el('strong',a.title));body.appendChild(el('span','本文を読む'));body.lastChild.className='journal-meta';link.appendChild(body);list.appendChild(link)
});
if(list.children.length)root.hidden=false
})().catch(function(){});
})();
</script></body></html>`;

const web=new WebView();
await web.loadHTML(html);
await web.present(true);
if(typeof Script.setShortcutOutput==='function')Script.setShortcutOutput(rawInput);
Script.complete();

}
