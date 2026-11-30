// Variables used by Scriptable.
// icon-color: light-blue; icon-glyph: calendar;
// YOS_SCRIPT_NAME: "Morning Widget Medium"
// YOS WIDGET 01 / DESIGN 04 / draft, read-only.
// Does not modify original Morning, DAYSTREAM, Night, or YOS HOME.
'use strict';
(async function(){
  const FEATURE="MORNING", FAMILY="medium", SCRIPT_NAME="Morning Widget Medium";
  const COLORS=["#fbf3e7","#e6effa","#e3e8f5"];
  const now=new Date();
  const clean=(v,n=42)=>String(v===undefined||v===null?'':v).replace(/[\\u0000-\\u001f\\u007f]/g,' ').trim().slice(0,n);
  const hhmm=d=>d instanceof Date&&!isNaN(d.getTime())?String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0'):'未確認';
  const fmtDate=d=>String(d.getMonth()+1)+'/'+String(d.getDate());
  const valid=n=>typeof n==='number'&&Number.isFinite(n);
  let events=null, reminders=null, error=[];
  const from=new Date(now.getFullYear(),now.getMonth(),now.getDate());
  const until=new Date(from.getTime()+2*86400000);
  if(FEATURE!=='MORNING') {
    try{events=await CalendarEvent.between(from,until);if(!Array.isArray(events))events=null}
    catch(e){error.push('カレンダー未取得')}
    try{reminders=await Reminder.allIncomplete();if(!Array.isArray(reminders))reminders=null}
    catch(e){error.push('リマインダー未取得')}
  }
  const relevant=(events||[]).filter(e=>e&&e.startDate instanceof Date&&e.startDate>=from&&e.startDate<until&&!/タクシー需要/.test(String(e.title||''))).sort((a,b)=>a.startDate-b.startDate);
  const tomorrow=new Date(from.getTime()+86400000);
  const todayEvents=relevant.filter(e=>e.startDate<tomorrow);
  const tomorrowEvents=relevant.filter(e=>e.startDate>=tomorrow);
  const nextEvent=relevant.find(e=>e.startDate>=now)||null;
  const shortEvent=e=>(e?(e.isAllDay?'終日':hhmm(e.startDate))+' '+clean(e.title||'名称未確認',25):'予定なし');
  let focus='確認待ち',sub='連携状況を確認',rows=[],departureModel=null;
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

function departureWidgetModel(adapted,daystream,maps,now,timing=morningTiming){
 const num=x=>typeof x==="number"&&Number.isFinite(x);
 const fresh=x=>x?.verified===true&&num(x.asOf)&&num(x.validUntil)&&x.asOf<=now&&now<x.validUntil;
 const unknown=reason=>({status:"unconfirmed",reason});
 const p=adapted?.snapshot?.plan,r=adapted?.route;
 if(!num(now)||!fresh(p)||p.complete!==true)return unknown("morning_unconfirmed");
 if(p.activeDuty===true)return {status:"working"};
 if(p.activeDuty!==false||adapted.reason!=="ok"||!r)return unknown("route_unconfirmed");
 if(!fresh(daystream)||daystream.source!=="DAYSTREAM"||daystream.confirmedNext!==true||daystream.allDay!==false||daystream.start!==p.event?.start||daystream.start!==r.start||daystream.title!==p.event?.title||daystream.title!==r.title||typeof daystream.destination!=="string"||!daystream.destination.trim()||typeof daystream.eventId!=="string"||!daystream.eventId.trim())return unknown("schedule_unconfirmed");
 if(!fresh(maps)||maps.source!=="Apple Maps"||maps.eventId!==daystream.eventId||maps.destination!==daystream.destination||!num(maps.travelMinutes)||maps.travelMinutes!==p.travel||maps.travelMinutes<0||maps.travelMinutes>1440)return unknown("maps_unconfirmed");
 if(p.event.allDay!==false||!num(p.buffer)||!num(p.prep))return unknown("plan_unconfirmed");
 const result=timing({now,activeDuty:false,event:p.event,travel:p.travel,buffer:p.buffer,prep:p.prep});
 if(result.status==="unconfirmed"||result.departure!==r.departure||result.arrival!==r.arrival)return unknown("calculation_mismatch");
 return {...result,destination:daystream.destination,eventId:daystream.eventId,eventStart:daystream.start,travel:p.travel,buffer:p.buffer,asOf:maps.asOf,validUntil:Math.min(p.validUntil,daystream.validUntil,maps.validUntil)};
}
  if(FEATURE==='HOME'){
    focus=events===null?'予定を確認':'今日の見通し';
    sub=events===null?'カレンダー未取得':nextEvent?'次：'+shortEvent(nextEvent):'今後の予定なし';
    rows=[['今日の予定',events===null?'未取得':String(todayEvents.length)+'件'],['リマインダー',reminders===null?'未取得':String(reminders.length)+'件'],['YOS Tasks','未接続（推測しない）']];
  }else if(FEATURE==='MORNING'){
    let input=null;
    try{const v=config.runsInWidget?args.widgetParameter:args.shortcutParameter||args.widgetParameter;if(typeof v==='string'&&v.length<8192)input=JSON.parse(v);else if(v&&typeof v==='object')input=v}catch(e){}
    const p=input&&input.schema==='YOS_MORNING_VIEW_V1'?input:null;
    const e=p?.departureEvidence;
    departureModel=departureWidgetModel(e?.adapted,e?.daystream,e?.maps,now.getTime());
    if(departureModel.status==='working'){focus='勤務中';sub='出発計算は停止'}
    else if(Number.isFinite(departureModel.departure)){
      const m=departureModel,delta=m.departure-now.getTime();
      const clock=t=>{const d=new Date(t);return (fmtDate(d)===fmtDate(now)?'':fmtDate(d)+' ')+hhmm(d)};
      focus=delta<0?'出発時刻超過':delta===0?'出発時刻':Math.ceil(delta/60000)+'分';
      sub='出発 '+clock(m.departure)+' / 到着 '+clock(m.eventStart);
      rows=[['目的地・移動',m.destination+' / '+m.travel+'分'],['経路期限',clock(m.validUntil)],['準備開始・余裕',clock(m.prepare)+' / '+m.buffer+'分']];
    }else{focus='残り分数未確認';sub='予定・経路の取得待ち';rows=[['目的地・移動','未確認'],['経路期限','未確認'],['準備開始・余裕','未確認']]}
  }else if(FEATURE==='DAYSTREAM'){
    focus=events===null?'予定未確認':todayEvents.length+'件の予定';
    sub=events===null?'カレンダー未取得':nextEvent?'次：'+shortEvent(nextEvent):'次の予定なし';
    rows=[['今日',events===null?'未取得':todayEvents.slice(0,2).map(shortEvent).join(' / ')||'予定なし'],['明日',events===null?'未取得':tomorrowEvents.slice(0,2).map(shortEvent).join(' / ')||'予定なし'],['Notion Tasks','現行DAYSTREAM連携未接続']];
  }else if(FEATURE==='NIGHT'){
    focus='今日のふり返り';
    sub='Night Briefの結果は未取得';
    rows=[['睡眠・日記','実記録未取得'],['明日の予定',events===null?'未取得':tomorrowEvents.slice(0,2).map(shortEvent).join(' / ')||'予定なし'],['Night Brief','ショートカット側の記録は未連携']];
  }
  const w=new ListWidget(),g=new LinearGradient();
  g.colors=COLORS.map(v=>new Color(v));g.locations=[0,.55,1];w.backgroundGradient=g;
  w.setPadding(12,12,12,12);
  // Self-launch is reliable once installed; parent action routing requires System verification.
  w.url='scriptable:///run?scriptName='+encodeURIComponent(SCRIPT_NAME);
  const title=w.addText(FEATURE==='HOME'?'YOS HOME':FEATURE==='MORNING'?'MORNING':FEATURE==='DAYSTREAM'?'DAYSTREAM':'NIGHT');
  title.font=Font.semiboldSystemFont(FAMILY==='small'?12:14);title.textColor=new Color('#35475d');
  w.addSpacer(FAMILY==='small'?7:10);
  const card=w.addStack();card.layoutVertically();card.backgroundColor=new Color('#ffffff',.72);
  card.cornerRadius=15;card.setPadding(12,12,12,12);
  const label=card.addText(FEATURE==='MORNING'?'出発まで':FEATURE==='NIGHT'?'夜のまとめ':FEATURE==='DAYSTREAM'?'今日の流れ':'暮らしの見通し');
  label.font=Font.mediumSystemFont(11);label.textColor=new Color('#546b80');
  card.addSpacer(4);
  const m=departureModel,hasTimer=m&&Number.isFinite(m.departure)&&Number.isFinite(m.validUntil)&&now.getTime()<m.validUntil;
  const prominent=hasTimer?card.addDate(new Date(m.departure)):card.addText(clean(focus,30));
  if(hasTimer)prominent.applyTimerStyle();
  prominent.font=Font.boldSystemFont(FAMILY==='small'?24:25);
  const delta=hasTimer?m.departure-now.getTime():Infinity;
  prominent.textColor=new Color(delta<=300000?'#B42318':delta<=900000?'#B45309':'#273e55');prominent.lineLimit=1;prominent.minimumScaleFactor=.7;
  if(hasTimer){label.text='出発まで / 超過後は経過';w.refreshAfterDate=new Date(Math.max(now.getTime()+1000,Math.min(m.validUntil,m.departure>now.getTime()?m.departure:Infinity,now.getTime()+300000)));}
  card.addSpacer(4);
  const subtitle=card.addText(clean(sub,65));subtitle.font=Font.systemFont(FAMILY==='small'?10:12);
  subtitle.lineLimit=FAMILY==='small'?2:1;subtitle.textColor=new Color('#52677a');
  if(FAMILY!=='small'){
    w.addSpacer(7);
    const c2=w.addStack();c2.layoutVertically();c2.backgroundColor=new Color('#ffffff',.64);c2.cornerRadius=14;c2.setPadding(10,11,10,11);
    const count=FAMILY==='medium'?1:3;
    for(let i=0;i<count;i++){
      const a=rows[i]||['状態','未確認'];
      const t=c2.addText(clean(a[0],20)+'：'+clean(a[1],64));t.font=Font.mediumSystemFont(FAMILY==='medium'?12:13);
      t.textColor=new Color('#354c62');t.lineLimit=FAMILY==='medium'?1:2;t.minimumScaleFactor=.72;
      if(i<count-1)c2.addSpacer(6);
    }
  }
  w.addSpacer();
  const footer=w.addText(hasTimer?'経路期限 '+fmtDate(new Date(m.validUntil))+' '+hhmm(new Date(m.validUntil))+' / 超過後は再取得':'予定・経路未確認 / '+fmtDate(now));
  footer.font=Font.systemFont(9);footer.textColor=new Color('#64748b');footer.lineLimit=1;footer.minimumScaleFactor=.8;
  Script.setWidget(w);
  if(!config.runsInWidget){if(FAMILY==='small')await w.presentSmall();else if(FAMILY==='medium')await w.presentMedium();else await w.presentLarge()}
  Script.complete();
})().catch(e=>{let w=new ListWidget();w.addText('YOS WIDGET 01');w.addText('表示不可・確認が必要');Script.setWidget(w);Script.complete()});
