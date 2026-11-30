// Variables used by Scriptable.
// icon-color: deep-gray; icon-glyph: chart-bar;
// YOS_WIDGET04_V1: standalone read-only, no network, no installer modification.
const DOMAIN = "outing";
const LINK = {taxi:"YOS TAXI",money:"YOS Money",outing:"YOS Today Note"}[DOMAIN];
const PALETTE={
 taxi:["#15181C","#22242B","#EBD4AE","#F2F0EB"],
 money:["#F7F1FC","#ECE6F8","#6951A6","#392D51"],
 outing:["#F7F2EB","#E7EEF8","#3E7784","#2C4853"]
}[DOMAIN];
function validNumber(x){return typeof x==="number"&&Number.isFinite(x)&&x>=0;}
function formatYen(x){return validNumber(x)?"¥"+Math.round(x).toLocaleString("ja-JP"):"未確認";}
function minutesLabel(x){return validNumber(x)?Math.ceil(x)+"分":"未確認";}
function safeRead(fm,name){
 const p=fm.joinPath(fm.libraryDirectory(),name);
 if(!fm.fileExists(p))return null;
 if(fm.fileExists(p+".pending"))throw Error("保存中のため表示を保留");
 const s=fm.readString(p);if(s.length>2000000)throw Error("データサイズ超過");
 return JSON.parse(s);
}
function taxiData(fm,now){
 // Same 08:00 JST business-day cutover as YOS TAXI #1013.
 const baseDay=new Date(now+3600000).toISOString().slice(0,10);
 const names=fm.listContents(fm.libraryDirectory());
 const candidates=names.filter(n=>/^yos-taxi-field-v2-\d{4}-\d\d-\d\d\.json$/.test(n)).sort().reverse();
 let active=[],current=null;
 for(const name of candidates){
  const s=safeRead(fm,name);
  if(s&&s.dutyV1?.attendance&&!s.dutyV1?.leave)active.push({day:name.slice(18,28),field:s});
  if(name==="yos-taxi-field-v2-"+baseDay+".json")current=s;
 }
 if(active.length>1)throw Error("勤務記録が複数進行中");
 const selected=active[0]||{day:baseDay,field:current};
 const day=selected.day,field=selected.field||{};
 const cache=safeRead(fm,"yos-taxi-readonly-"+day.slice(0,7)+".json");
 const rows=cache?.month===day.slice(0,7)&&Array.isArray(cache.rows)?cache.rows:[];
 const duty=rows.find(x=>x.day===day&&x.kind==="乗務"&&validNumber(x.amount));
 const rides=rows.filter(x=>x.day===day&&x.kind==="乗車");
 const sales=validNumber(field.localSales)?field.localSales:duty?duty.amount:rides.length&&rides.every(x=>validNumber(x.amount))?rides.reduce((n,x)=>n+x.amount,0):null;
 const goal=validNumber(field.goalAtDeparture)&&field.goalAtDeparture>0?field.goalAtDeparture:validNumber(field.goal)&&field.goal>0?field.goal:null;
 const remaining=validNumber(goal)&&validNumber(sales)?Math.max(0,goal-sales):null;
 const start=field.start;
 const left=field.dutyV1?.return?0:validNumber(start)&&start<=now?Math.max(0,720-Math.floor((now-start)/60000)):null;
 const needed=validNumber(remaining)&&left>0?Math.ceil(remaining*60/left):null;
 const monthRows=rows.filter(x=>x.kind==="乗務"&&validNumber(x.amount));
 const month=monthRows.length?monthRows.reduce((n,x)=>n+x.amount,0):null;
 return {day,sales,goal,remaining,left,needed,month,shift:field.mode||"勤務未確認",source:validNumber(field.localSales)?"端末入力":duty||rides.length?"同期記録":"未取得",hasCache:!!cache};
}
async function moneyData(fm){
 // Only read the existing YOS/Money/money.json if present and explicitly validated.
 const paths=[fm.joinPath(fm.libraryDirectory(),"YOS"),fm.libraryDirectory()];
 let obj=null;
 for(const dir of paths){const path=fm.joinPath(dir,"Money/money.json");if(fm.fileExists(path)){obj=JSON.parse(fm.readString(path));break;}}
 const result={available:null,balance:null,daily:null,next:null,source:"未確認"};
 if(obj&&obj.schema==="yos-money-local-v1"){
  // Legacy schema has no verified guarantee of these calculated balances.
  result.source="旧データ確認済み・金額未検証";
 }
 return result;
}
async function outingData(){
 let event=null,status="カレンダー未確認";
 try{
  const xs=await CalendarEvent.today([]);
  event=xs.filter(e=>!e.isAllDay&&e.startDate instanceof Date&&e.startDate.getTime()>Date.now()).sort((a,b)=>a.startDate-b.startDate)[0]||null;
  status=event?"次の予定":"本日の今後の予定なし";
 }catch(e){status="カレンダー権限・取得を確認"}
 return {event,status,departure:null,travel:null};
}
function tint(hex){return new Color(hex)}
function textOn(stack,s,size,heavy=false,accent=false){
 const t=stack.addText(String(s));t.font=heavy?Font.boldSystemFont(size):Font.mediumSystemFont(size);
 t.textColor=tint(accent?PALETTE[2]:PALETTE[3]);t.lineLimit=1;t.minimumScaleFactor=.65;return t;
}
function title(w,caption){
 const r=w.addStack();r.layoutHorizontally();textOn(r,"YOS "+DOMAIN.toUpperCase(),11,true,true);r.addSpacer();
 textOn(r,caption,9,false,false);w.addSpacer(5);
}
function line(w,k,v){const r=w.addStack();r.layoutHorizontally();textOn(r,k,10);r.addSpacer(3);textOn(r,v,11,true,true);w.addSpacer(2)}
function makeWidget(data,family){
 const w=new ListWidget();const g=new LinearGradient();g.colors=[tint(PALETTE[0]),tint(PALETTE[1])];g.locations=[0,1];
 w.backgroundGradient=g;w.setPadding(14,14,13,14);
 const source={taxi:"営業実績",money:"家計",outing:"次の行動"}[DOMAIN];
 title(w,source);
 const isSmall=family==="small",isLarge=family==="large"||family==="extraLarge";
 if(DOMAIN==="taxi"){
  textOn(w,"本日売上",10);w.addSpacer(4);
  textOn(w,formatYen(data.sales),isSmall?25:isLarge?32:26,true,true);w.addSpacer(7);
  line(w,"目標",formatYen(data.goal));
  if(!isSmall){line(w,"残り必要",formatYen(data.remaining));line(w,"残り時間（12h参考）",minutesLabel(data.left));line(w,"必要売上時給",formatYen(data.needed));}
  if(isLarge){w.addSpacer(5);line(w,"月間実績",formatYen(data.month));line(w,"勤務状態",data.shift);line(w,"売上の出典",data.source);textOn(w,"操作・8ボタンは既存YOS TAXIで実行",10);}
 }else if(DOMAIN==="money"){
  textOn(w,"今日使える",10);w.addSpacer(4);textOn(w,formatYen(data.available),isSmall?25:isLarge?32:26,true,true);w.addSpacer(7);
  line(w,"状態",data.source);
  if(!isSmall){line(w,"残高",formatYen(data.balance));line(w,"安全1日予算",formatYen(data.daily));}
  if(isLarge){w.addSpacer(5);line(w,"次回入金まで",data.next||"未確認");textOn(w,"未検証の口座残高は表示しません",10);}
 }else{
  textOn(w,"次の予定",10);w.addSpacer(4);
  const name=data.event?data.event.title:data.status;
  textOn(w,name,isSmall?16:isLarge?23:20,true,true);w.addSpacer(7);
  const time=data.event?new Date(data.event.startDate).toLocaleTimeString("ja-JP",{hour:"2-digit",minute:"2-digit"}):"未確認";
  line(w,"開始",time);
  if(!isSmall){line(w,"出発まで",data.departure===null?"移動時間未確認":minutesLabel(data.departure));line(w,"移動時間",minutesLabel(data.travel));}
  if(isLarge){w.addSpacer(5);textOn(w,"予定の時刻はカレンダーに基づく",10);textOn(w,"出発時刻は本体で確認",10);}
 }
 w.addSpacer();
 const hint=textOn(w,"タップで "+LINK+" を開く",9,false,true);hint.minimumScaleFactor=.55;
 w.url="scriptable:///run?scriptName="+encodeURIComponent(LINK);
 w.refreshAfterDate=new Date(Date.now()+15*60000);
 return w;
}
async function main(){
 const fm=FileManager.local(),family=config.widgetFamily||"medium";
 const data=DOMAIN==="taxi"?taxiData(fm,Date.now()):DOMAIN==="money"?await moneyData(fm):await outingData();
 const w=makeWidget(data,family);Script.setWidget(w);
 if(!config.runsInWidget)await w.presentMedium();
}
(async()=>{
 try{await main();}
 catch(e){const w=new ListWidget();w.backgroundColor=tint(PALETTE[0]);
 textOn(w,"YOS "+DOMAIN.toUpperCase(),13,true,true);w.addSpacer(8);
 textOn(w,"データ保護・本体で確認",12);w.url="scriptable:///run?scriptName="+encodeURIComponent(LINK);
 Script.setWidget(w);if(!config.runsInWidget)await w.presentMedium();}
 Script.complete();
})();
