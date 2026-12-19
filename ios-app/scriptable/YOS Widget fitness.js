// Variables used by Scriptable.
// icon-color: purple; icon-glyph: heart;
// YOS_SCRIPT_NAME: YOS Widget fitness
// YOS WIDGET 03 / Fitness / DESIGN 04 — read-only, additive module
// Original feature and installer are unchanged. No network/write or inferred health values.
'use strict';
const CONF={"name":"Fitness","title":"Fitness","subtitle":"トレーニング","accent":"#6051a2","colors":["#f9f1ed","#eee9f8","#e8edf8"],"target":"scriptable:///run?scriptName=YOS%20Fitness","mode":"fitness","items":["今日の運動","姿勢ケア","ワークアウト"]};
const f=String(config.widgetFamily||'medium');
const widget=new ListWidget();
const bg=new LinearGradient();bg.colors=CONF.colors.map(c=>new Color(c));bg.locations=[0,0.55,1];widget.backgroundGradient=bg;
widget.setPadding(15,15,15,15);
const text=(parent,s,size,color,bold)=>{let t=parent.addText(s);t.font=bold?Font.boldSystemFont(size):Font.systemFont(size);t.textColor=new Color(color);t.lineLimit=1;return t};
const group=widget.addStack();group.layoutVertically();group.spacing=3;
text(group,'YOS  /  '+CONF.name,10,'#686577',true);
text(group,CONF.title,f==='small'?19:23,'#302d42',true);
text(group,CONF.subtitle,10,'#666578',false);
widget.addSpacer(f==='small'?8:12);
let status='詳細は本体で確認';
if(CONF.mode==='health'){
 try {const pending=await Notification.allPending();const owned=pending.filter(n=>/^yos\.health\.water\.awake\.[1-4]$/.test(String(n.identifier||'')));status='水分通知  '+owned.length+'件予約';}
 catch(_){status='水分通知の状態は未取得';}
}
if(CONF.mode==='life'){
 try {const events=await CalendarEvent.today();status='今日の予定  '+events.length+'件';}
 catch(_){status='カレンダー未接続';}
}
const pane=widget.addStack();pane.backgroundColor=new Color('#ffffff',0.74);pane.cornerRadius=15;pane.setPadding(11,12,11,12);pane.layoutVertically();pane.spacing=5;
text(pane,status,f==='small'?11:15,CONF.accent,true);
if(f!=='small'){
 for(const s of CONF.items.slice(0,f==='large'?3:2)){
  const line=pane.addStack();line.centerAlignContent();text(line,'•  '+s,12,'#443e54',false);
 }
}
widget.addSpacer();const footer=widget.addStack();footer.centerAlignContent();
text(footer,'開く  ›',f==='small'?11:13,CONF.accent,true);
widget.url=CONF.target;
if(!config.runsInWidget){await widget.presentMedium()}
Script.setWidget(widget);Script.complete();
