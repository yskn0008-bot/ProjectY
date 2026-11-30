// YOS WIDGET 03 read-only Scriptable regression: sizes and permission outcomes
import fs from 'node:fs';
import assert from 'node:assert/strict';
const AsyncFunction=Object.getPrototypeOf(async function(){}).constructor;
let total=0;
for(const name of ['health','fitness','self','life']){
 const code=fs.readFileSync(new URL('../scriptable/YOS Widget '+name+'.js',import.meta.url),'utf8');
 for(const family of ['small','medium','large']){
  for(const permissionDenied of [false,true]){
   const texts=[];let rendered=null;let completed=false;
   class Stack{
    addStack(){return new Stack()}
    addText(s){texts.push(s);return {set font(v){},set textColor(v){},set lineLimit(v){}}}
    layoutVertically(){}centerAlignContent(){}setPadding(){}addSpacer(){}
    set backgroundColor(v){}set cornerRadius(v){}set spacing(v){}
   }
   class ListWidget extends Stack{constructor(){super();rendered=this}set backgroundGradient(v){}set url(x){this.target=x}async presentMedium(){}}
   class Color{constructor(a,b){}}class LinearGradient{set colors(v){}set locations(v){}}
   class Font{static boldSystemFont(n){return n}static systemFont(n){return n}}
   const Notification={allPending:async()=>{if(permissionDenied)throw Error('not permitted');return [{identifier:'yos.health.water.awake.1'},{identifier:'irrelevant'},{identifier:'yos.health.water.awake.3'}]}};
   const CalendarEvent={today:async()=>{if(permissionDenied)throw Error('not permitted');return [{title:'event 1'},{title:'event 2'}]}};
   const Script={setWidget(w){assert.equal(w,rendered)},complete(){completed=true}};
   const run=new AsyncFunction('config','ListWidget','LinearGradient','Color','Font','Notification','CalendarEvent','Script',code);
   await run({widgetFamily:family,runsInWidget:true},ListWidget,LinearGradient,Color,Font,Notification,CalendarEvent,Script);
   assert.ok(completed);assert.ok(rendered.target.startsWith('scriptable:///run?scriptName='));assert.ok(texts.includes('開く  ›'));
   if(name==='health') assert.ok(texts.includes(permissionDenied?'水分通知の状態は未取得':'水分通知  2件予約'));
   if(name==='life') assert.ok(texts.includes(permissionDenied?'カレンダー未接続':'今日の予定  2件'));
   total++;
  }
 }
}
assert.equal(total,24);
console.log('YOS WIDGET 03 Scriptable simulated test PASS '+total+'/24');