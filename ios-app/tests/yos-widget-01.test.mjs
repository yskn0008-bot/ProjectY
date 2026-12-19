import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const names=['YOS HOME','Morning','DAYSTREAM','Night'];
const sizes=['Small','Medium','Large'];
class TextNode { constructor(text){this.text=text;} }
class Stack {
 constructor(){this.children=[];}
 addText(text){const t=new TextNode(text);this.children.push(t);return t;}
 addSpacer(){}
 addStack(){const c=new Stack();this.children.push(c);return c;}
 layoutVertically(){}
 setPadding(){}
}
class ListWidget extends Stack {
 async presentSmall(){}
 async presentMedium(){}
 async presentLarge(){}
}
class LinearGradient {}
class Color { constructor(value,opacity){this.value=value;this.opacity=opacity;} }
const Font={semiboldSystemFont:x=>x,mediumSystemFont:x=>x,boldSystemFont:x=>x,systemFont:x=>x};
const flatten=s=>s.children.flatMap(c=>c instanceof TextNode?[c.text]:c instanceof Stack?flatten(c):[]);
async function run(name,denied=false){
 const path=join(import.meta.dirname,'../scriptable/widget-01',name+'.js');
 const source=readFileSync(path,'utf8');
 assert.ok(!['FileManager.iCloud(', 'FileManager.local(', 'Keychain', 'Request(', 'fetch('].some(token=>source.includes(token)), 'No remote calls or write storage');
 const code=source.replace('(async function(){','return (async function(){');
 assert.notEqual(code,source);
 const fn=new Function('CalendarEvent','Reminder','args','config','Script','ListWidget','LinearGradient','Color','Font',code);
 const captured=[];
 const CalendarEvent={between:async()=>{if(denied)throw Error('permission');return [{title:'確認用予定',startDate:new Date(Date.now()+3600000),isAllDay:false}];}};
 const Reminder={allIncomplete:async()=>{if(denied)throw Error('permission');return [{title:'確認用リマインダー'}];}};
 const args=denied?{}:{widgetParameter:JSON.stringify({schema:'YOS_MORNING_VIEW_V1',event:{start:Date.now()+3600000,allDay:false},travel:15,buffer:10,prep:5})};
 await fn(CalendarEvent,Reminder,args,{runsInWidget:true},{setWidget:w=>captured.push(w),complete(){}},ListWidget,LinearGradient,Color,Font);
 assert.equal(captured.length,1,'Scriptable widget set exactly once');
 const lines=flatten(captured[0]);
 assert.ok(lines.length>=4);
 assert.ok(!lines.some(s=>s.includes('表示不可')),'No silent render failure');
 assert.match(captured[0].url,/^scriptable:\/\/\/run\?scriptName=/);
 if(denied)assert.ok(!lines.some(s=>s.includes('確認用予定')),'permission fallback must not fabricate events');
 if(name.startsWith('Morning')&&!denied)assert.ok(lines.some(s=>/分|出発時刻/.test(s)),'countdown');
 return lines;
}
for(const name of names)for(const size of sizes)for(const denied of [false,true]){
 const full=name+' Widget '+size;
 test(full+(denied?' missing-permission':' verified-fixture'),async()=>{await run(full,denied);});
}

 // Departure evidence integration: new fixtures only.
 for(const size of sizes)test('Morning Widget '+size+' verified departure evidence',async()=>{
  const source=readFileSync(join(import.meta.dirname,'../scriptable/widget-01','Morning Widget '+size+'.js'),'utf8');
  class TimerStack extends Stack {
   addDate(date){const t=new TextNode('TIMER');t.date=date;t.applyTimerStyle=()=>t.timer=true;this.children.push(t);return t;}
   addStack(){const c=new TimerStack();this.children.push(c);return c;}
  }
  class TimerWidget extends TimerStack {}
  const fn=new Function('CalendarEvent','Reminder','args','config','Script','ListWidget','LinearGradient','Color','Font',source.replace('(async function(){','return (async function(){'));
  const now=Date.now(),start=now+80*60000,proof={verified:true,asOf:now-5000,validUntil:now+3600000};
  const plan={...proof,complete:true,activeDuty:false,event:{start,title:'勤務',allDay:false},travel:25,buffer:10,prep:5};
  const e={adapted:{reason:'ok',snapshot:{plan},route:{start,title:'勤務',arrival:start-600000,departure:start-2100000}},daystream:{...proof,source:'DAYSTREAM',confirmedNext:true,allDay:false,start,title:'勤務',destination:'会社',eventId:'fixture'},maps:{...proof,source:'Apple Maps',eventId:'fixture',destination:'会社',travelMinutes:25}};
  const nodes=s=>s.children.flatMap(c=>c instanceof Stack?nodes(c):[c]);
  for(const [name,input,expected] of [['verified',e,true],['stale',{...e,maps:{...e.maps,validUntil:now-1}},false],['wrong destination',{...e,maps:{...e.maps,destination:'別'}},false],['legacy',undefined,false]]){
   const ws=[];
   await fn({}, {},{widgetParameter:JSON.stringify({schema:'YOS_MORNING_VIEW_V1',departureEvidence:input})},{runsInWidget:true},{setWidget:w=>ws.push(w),complete(){}},TimerWidget,LinearGradient,Color,Font);
   assert.equal(ws.length,1,name);
   const n=nodes(ws[0]);assert.equal(n.some(x=>x.timer===true),expected,name);
   assert.ok(!n.some(x=>String(x.text).includes('表示不可')),name);
   if(expected){assert.equal(n.find(x=>x.timer).date.getTime(),start-2100000);assert.ok(n.some(x=>String(x.text).includes('到着')));assert.ok(n.some(x=>String(x.text).includes('経路期限')));}
   else assert.ok(n.some(x=>String(x.text).includes('未確認')),name);
  }
 });
