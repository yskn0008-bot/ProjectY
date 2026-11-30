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
