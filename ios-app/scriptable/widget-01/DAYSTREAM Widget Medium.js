// Variables used by Scriptable.
// icon-color: light-blue; icon-glyph: calendar;
// YOS_SCRIPT_NAME: "DAYSTREAM Widget Medium"
// YOS WIDGET 01 / DESIGN 04 / draft, read-only.
// Does not modify original Morning, DAYSTREAM, Night, or YOS HOME.
'use strict';
(async function(){
  const FEATURE="DAYSTREAM", FAMILY="medium", SCRIPT_NAME="DAYSTREAM Widget Medium";
  const COLORS=["#f1f1fc","#e6eef8","#f4eefb"];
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
  let focus='確認待ち',sub='連携状況を確認',rows=[];
  if(FEATURE==='HOME'){
    focus=events===null?'予定を確認':'今日の見通し';
    sub=events===null?'カレンダー未取得':nextEvent?'次：'+shortEvent(nextEvent):'今後の予定なし';
    rows=[['今日の予定',events===null?'未取得':String(todayEvents.length)+'件'],['リマインダー',reminders===null?'未取得':String(reminders.length)+'件'],['YOS Tasks','未接続（推測しない）']];
  }else if(FEATURE==='MORNING'){
    let input=null;
    try{const v=args.widgetParameter||args.shortcutParameter;if(typeof v==='string'&&v.length<8192)input=JSON.parse(v);else if(v&&typeof v==='object')input=v}catch(e){}
    const p=input&&input.schema==='YOS_MORNING_VIEW_V1'?input:null;
    let departure=null,arrival=null,free=null,detail='既存Morning入力待ち';
    if(p&&p.activeDuty===true){focus='勤務中';detail='出発計算は停止'}
    else if(p&&p.event&&valid(p.event.start)&&[p.travel,p.buffer,p.prep].every(n=>valid(n)&&n>=0&&n<=1440)&&!p.event.allDay){
      arrival=p.event.start-p.buffer*60000;
      departure=arrival-p.travel*60000;
      free=departure-p.prep*60000;
      const remaining=Math.ceil((departure-now.getTime())/60000);
      focus=remaining>0?String(remaining)+'分':remaining===0?'出発時刻':'出発予定を超過';
      detail='出発 '+hhmm(new Date(departure));
    }else if(p&&p.event===null){focus='予定なし';detail='次の出発予定未取得'}
    sub=detail;
    rows=[['到着予定',arrival===null?'未取得':hhmm(new Date(arrival))],['移動・余裕',p&&valid(p.travel)&&valid(p.buffer)?p.travel+'分 / '+p.buffer+'分':'未取得'],['準備開始',free===null?'未取得':hhmm(new Date(free))]];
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
  w.url='scriptable:///run?scriptName='+encodeURIComponent('YOS DAYSTREAM Notion');
  const title=w.addText(FEATURE==='HOME'?'YOS HOME':FEATURE==='MORNING'?'MORNING':FEATURE==='DAYSTREAM'?'DAYSTREAM':'NIGHT');
  title.font=Font.semiboldSystemFont(FAMILY==='small'?12:14);title.textColor=new Color('#35475d');
  w.addSpacer(FAMILY==='small'?7:10);
  const card=w.addStack();card.layoutVertically();card.backgroundColor=new Color('#ffffff',.72);
  card.cornerRadius=15;card.setPadding(12,12,12,12);
  const label=card.addText(FEATURE==='MORNING'?'出発まで':FEATURE==='NIGHT'?'夜のまとめ':FEATURE==='DAYSTREAM'?'今日の流れ':'暮らしの見通し');
  label.font=Font.mediumSystemFont(11);label.textColor=new Color('#546b80');
  card.addSpacer(4);
  const prominent=card.addText(clean(focus,30));prominent.font=Font.boldSystemFont(FAMILY==='small'?24:25);
  prominent.textColor=new Color('#273e55');prominent.lineLimit=1;prominent.minimumScaleFactor=.7;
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
  const footer=w.addText('実データのみ / '+fmtDate(now)+'　タップで確認');
  footer.font=Font.systemFont(9);footer.textColor=new Color('#64748b');footer.lineLimit=1;footer.minimumScaleFactor=.8;
  Script.setWidget(w);
  if(!config.runsInWidget){if(FAMILY==='small')await w.presentSmall();else if(FAMILY==='medium')await w.presentMedium();else await w.presentLarge()}
  Script.complete();
})().catch(e=>{let w=new ListWidget();w.addText('YOS WIDGET 01');w.addText('表示不可・確認が必要');Script.setWidget(w);Script.complete()});
