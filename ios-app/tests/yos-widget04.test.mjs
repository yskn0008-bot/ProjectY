import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {runInNewContext,Script} from "node:vm";
const domains=["taxi","money","outing"];
const families=["small","medium","large"];
const file=d=>new URL("../scriptable/YOS Widget "+d+".js",import.meta.url);
function execute(domain,family,kind){
 const source=readFileSync(file(domain),"utf8"),day=new Date(Date.now()+3600000).toISOString().slice(0,10);
 const store={},names=[],texts=[];
 if(kind==="sample"&&domain==="taxi"){
  store["/lib/yos-taxi-field-v2-"+day+".json"]=JSON.stringify({start:Date.now()-3600000,mode:"営業中",goal:28000,localSales:10250,dutyV1:{attendance:"2026-11-30T17:00:00+09:00",leave:null}});
  store["/lib/yos-taxi-readonly-"+day.slice(0,7)+".json"]=JSON.stringify({month:day.slice(0,7),rows:[{day,kind:"乗務",amount:9000}]});
  names.push("yos-taxi-field-v2-"+day+".json");
 }
 if(kind==="broken"&&domain==="taxi"){
  store["/lib/yos-taxi-field-v2-"+day+".json"]="{bad";names.push("yos-taxi-field-v2-"+day+".json");
 }
 class Stack{
  addStack(){return new Stack()}layoutHorizontally(){}addSpacer(){}
  addText(value){texts.push(String(value));return {font:null,textColor:null,lineLimit:null,minimumScaleFactor:null}}
 }
 class Widget extends Stack{setPadding(){}async presentMedium(){}}
 let resolve;const done=new Promise(r=>resolve=r);
 const api={
  Date,
  FileManager:{local:()=>({libraryDirectory:()=>"/lib",joinPath:(a,b)=>a+"/"+b,fileExists:p=>Object.hasOwn(store,p),readString:p=>store[p],listContents:()=>names})},
  ListWidget:Widget,LinearGradient:class{},Color:class{constructor(v){this.value=v}},
  Font:{boldSystemFont:()=>null,mediumSystemFont:()=>null},
  CalendarEvent:{today:async()=>kind==="sample"&&domain==="outing"?[{isAllDay:false,startDate:new Date(Date.now()+3600000),title:"予定テスト"}]:[]},
  Script:{setWidget:()=>{},complete:resolve},config:{runsInWidget:true,widgetFamily:family},args:{widgetParameter:""}
 };
 new Script(source,{filename:file(domain).pathname});
 runInNewContext(source,api,{timeout:2000});
 return done.then(()=>texts.join("|"));
}
for(const domain of domains){
 test(domain+" parses",()=>assert.doesNotThrow(()=>new Script(readFileSync(file(domain),"utf8"))));
 for(const family of families)for(const kind of ["empty","sample"]){
  test(domain+" "+family+" "+kind,async()=>{
   const text=await execute(domain,family,kind);
   assert.match(text,new RegExp("YOS "+domain.toUpperCase()));
   if(domain==="taxi"&&kind==="sample"){assert.match(text,/¥10,250/);assert.match(text,/¥28,000/)}
   if(domain==="money")assert.doesNotMatch(text,/¥0(?:\D|$)/);
   if(domain==="outing"&&kind==="sample")assert.match(text,/予定テスト/);
  });
 }
}
test("corrupt TAXI local data fails closed",async()=>{
 assert.match(await execute("taxi","large","broken"),/データ保護/);
});
