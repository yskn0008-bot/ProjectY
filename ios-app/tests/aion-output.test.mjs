import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
async function exercise(source){
 const passed=[];function check(v,n){if(!v)throw Error(n);passed.push(n)}
 const cut=source.indexOf("\nlet result;");
 const {parseOutput,decideOutput,nextTurn,pageHTML,routeOutput,main,entry}=new Function(source.slice(0,cut)+";return {parseOutput,decideOutput,nextTurn,pageHTML,routeOutput,main,entry}")();
 const packet=parseOutput({answer:"回答\n# 見出し\n</script><img src=x onerror=alert(1)>",choices:[" 比較 ","保留"],canSave:true});
 check(parseOutput("plain").ok,"plain text");check(!parseOutput(null).ok,"invalid");check(!parseOutput("x".repeat(120001)).ok,"oversize");check(parseOutput("長".repeat(120000)).answer.length===120000,"long text");check(parseOutput({answer:"a",choices:[" x ","x"]}).choices.length===1,"dedup");check(parseOutput({answer:"a",choices:[{action:"execute"}]}).choices.length===0,"invalid choices");
 check(decideOutput(packet,null).action==="finish","dismiss");check(decideOutput(packet,{action:"save"}).action==="finish","unconfirmed");check(decideOutput(packet,{confirmed:true,action:"choice",index:0}).followUp==="比較","choice");check(decideOutput(packet,{confirmed:true,action:"choice",index:7}).status==="held","invalid choice");check(decideOutput(packet,{confirmed:true,action:"text",text:" 次 "}).followUp==="次","text");check(decideOutput(packet,{confirmed:true,action:"text",text:" "}).status==="held","empty input");check(decideOutput(packet,{confirmed:true,action:"text",text:"x".repeat(4001)}).status==="held","long input");check(decideOutput(packet,{confirmed:true,action:"save"}).action==="save_request","save request");check(decideOutput(parseOutput("a"),{confirmed:true,action:"save"}).status==="held","save denied");check(decideOutput(packet,{confirmed:true,action:"delete"}).status==="held","arbitrary action denied");check(decideOutput(packet,{confirmed:true,action:"standard"}).action==="standard","standard");check(decideOutput(packet,{confirmed:true,action:"finish"}).answer===packet.answer,"original answer");
 const html=pageHTML(packet),ui=html.match(/<script>([\s\S]+?)<\/script>/)[1];
 check(!html.includes("</script><img src=x")&&html.includes("\\u003c/script\\u003e"),"HTML injection encoded");check(html.includes("connect-src 'none'"),"CSP");
 const nodes=new Map(),make=(tag="div")=>({tag,children:[],textContent:"",value:"",hidden:false,disabled:false,appendChild(x){this.children.push(x)}});
 const doc={getElementById(id){if(!nodes.has(id))nodes.set(id,make());return nodes.get(id)},createElement:make,documentElement:{style:{setProperty:(k,v)=>{doc.font=v}},dataset:{}}};const w={};new Function("document","window",ui)(doc,w);
 check(nodes.get("answer").children.some(x=>x.textContent==="</script><img src=x onerror=alert(1)>"),"DOM literal");check(nodes.get("answer").children.some(x=>x.tag==="h2"&&x.textContent==="見出し"),"heading");
 for(let i=0;i<20;i++)nodes.get("minus").onclick();check(doc.font==="11px"&&nodes.get("minus").disabled,"font minimum");for(let i=0;i<30;i++)nodes.get("plus").onclick();check(doc.font==="24px"&&nodes.get("plus").disabled,"font maximum");
 nodes.get("theme").onclick();check(doc.documentElement.dataset.theme==="dark","dark");nodes.get("theme").onclick();check(doc.documentElement.dataset.theme==="light","light");nodes.get("send").onclick();check(w.aionResult===null,"empty confirmation");nodes.get("choices").children[1].onclick();check(w.aionResult===null,"choice is pending");nodes.get("send").onclick();check(w.aionResult.index===1&&w.aionResult.confirmed,"choice confirmed");nodes.get("follow").value="追記";nodes.get("follow").oninput();check(w.aionResult===null,"edit clears");nodes.get("send").onclick();check(w.aionResult.text==="追記","free input");nodes.get("save").onclick();check(w.aionResult===null,"save pending");nodes.get("send").onclick();check(w.aionResult.action==="save","save confirmed");nodes.get("finish").onclick();check(w.aionResult===null,"finish pending");nodes.get("send").onclick();check(w.aionResult.action==="finish","finish confirmed");check(html.includes('class="confirmbar"')&&html.includes('id="send" type="button">確定'),"persistent confirm");check(html.includes("--bg:#f5eedf")&&html.includes("--panel:#faf3e5")&&!html.includes("--panel:#fff"),"cream theme");check(html.includes("/1.42")&&html.includes("height:.38em"),"compact spacing");
 const p={answer:"回答",currentUser:"質問",history:[],choices:[" 比較 "],canSave:true};
 const evt=(action,rest={})=>decideOutput(parseOutput(p),{confirmed:true,action,...rest});
 check(routeOutput(p,evt("choice",{index:0})).context.currentUser==="比較","normalized choice context");check(routeOutput(p,evt("text",{text:"次"})).context.history[1].text==="回答","history");check(JSON.stringify(routeOutput(p,evt("save")).packet)===JSON.stringify({source:"text",rawText:"回答",routeMode:"raw-only"}),"existing save request");check(routeOutput({...p,canSave:false},evt("save")).route==="native","save deny route");check(routeOutput(p,{...evt("save"),answer:"改変"}).route==="native","answer mismatch");check(routeOutput(p,{...evt("choice",{index:0}),followUp:"改変"}).route==="native","unknown choice");check(routeOutput(p,null).route==="native","no result");check(routeOutput(p,decideOutput(parseOutput(p),null)).route==="finish","dismiss route");check(routeOutput(p,evt("standard")).route==="native","standard route");check(nextTurn([],"q","x".repeat(30000),"f").reason==="context_limit","budget");check(nextTurn(Array.from({length:12},(_,i)=>({role:i%2?"assistant":"user",text:"x"})),"q","a","f").reason==="turn_limit","turn bound");check(!nextTurn([{role:"system",text:"x"},{role:"assistant",text:"y"}],"q","a","f").ok,"invalid roles");
 let calls=[];class WV{async loadHTML(h){calls.push("load")}async present(x){calls.push(x===true?"full":"small")}async evaluateJavaScript(){calls.push("read");return JSON.stringify({confirmed:true,action:"choice",index:0})}}
 let result=await entry(p,false,WV);check(calls.join(",")==="load,full,read"&&result.route.context.currentUser==="比較","viewer route");
 result=await entry(JSON.stringify(p),false,WV);check(result.route.route==="model","JSON input");
 result=await entry(undefined,true,WV);check(result.action==="demo_complete"&&result.demoAction==="follow_up","standalone demo");
 result=await entry(undefined,false,WV);check(result.status==="held","no input in shortcut");
 class Fail extends WV{async evaluateJavaScript(){throw Error("private")}}
 result=await main(p,Fail);check(result.action==="standard"&&result.answer===p.answer&&!JSON.stringify(result).includes("private"),"bridge fallback");
 class Bad extends WV{async evaluateJavaScript(){return undefined}}
 result=await main(p,Bad);check(result.status==="held","missing bridge result");
 const AF=Object.getPrototypeOf(async function(){}).constructor;let out,done=0;await new AF("args","config","WebView","Script",source)({shortcutParameter:p},{runsInApp:true},WV,{setShortcutOutput:s=>out=JSON.parse(s),complete:()=>done++});check(out.route.route==="model"&&done===1,"whole script");
 check(!/\b(?:Request|Keychain|fetch|XMLHttpRequest|localStorage)\b/.test(source)&&!/\bFileManager\b/.test(source.slice(0,source.indexOf("function createAionHandoff"))),"no network or legacy storage APIs");check(!/[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}|(?:sk-|ntn_|secret_)[A-Za-z0-9_-]{15,}|[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}/i.test(source),"no private identifiers or tokens");

 const metaPacket={answer:"本文全体\n**重要**\n末尾",currentUser:"質問",history:[],choices:["詳細"],canSave:false,presentation:{mode:"decide",title:"判断する内容",summary:"短い要約",sources:["<img src=x onerror=alert(1)>"],canSave:true,action:"delete"}};
 const getMeta=new Function(source.slice(0,cut)+";return {displayMeta,demoPacket}")();
 const m=getMeta.displayMeta(metaPacket);const h=pageHTML({...parseOutput(metaPacket),display:m,demo:false});const script=h.match(/<script>([\s\S]+?)<\/script>/)[1];
 nodes.clear();let jump=0,resize;
 doc.getElementById("actions").scrollIntoView=()=>jump++;
 w.visualViewport={height:520,scale:1,addEventListener:(k,cb)=>resize=cb};
 const vars={};doc.documentElement.style={setProperty:(k,v)=>vars[k]=v,removeProperty:k=>delete vars[k]};
 new Function("document","window",script)(doc,w);
 check(nodes.get("mode").textContent==="判断する"&&nodes.get("title").textContent==="判断する内容","display metadata mode");
 check(nodes.get("summary").textContent==="短い要約"&&nodes.get("answer").hidden,"explicit summary");
 nodes.get("viewToggle").onclick();check(!nodes.get("answer").hidden&&nodes.get("answer").children.some(n=>n.textContent==="末尾"),"full text retained");
 check(nodes.get("answer").children.some(n=>n.children.some(c=>c.tag==="strong"&&c.textContent==="重要")),"safe bold");
 check(nodes.get("sources").children[0].textContent==="<img src=x onerror=alert(1)>"&&!h.includes("<img src=x onerror=alert(1)>"),"source literal");
 check(nodes.get("save").hidden,"metadata cannot grant save");
 doc.getElementById("settingsPanel").hidden=true;nodes.get("settings").onclick();check(!nodes.get("settingsPanel").hidden,"settings opens");nodes.get("settings").onclick();check(nodes.get("settingsPanel").hidden,"settings closes");
 nodes.get("jump").onclick();check(jump===1&&w.aionResult===null,"jump without selection");
 nodes.get("density").onclick();check(vars["--lh"]==="1.60","spacious");nodes.get("density").onclick();check(vars["--lh"]==="1.42","compact");
 check(vars["--viewport-height"]==="520px","viewport");w.visualViewport.height=300;resize();check(vars["--viewport-height"]==="300px","resize");w.visualViewport.scale=2;resize();check(vars["--viewport-height"]===undefined,"zoom fallback");
 check(getMeta.displayMeta({presentation:{mode:"invalid",summary:"x".repeat(1801),sources:[null,{}]}}).mode==="read"&&getMeta.displayMeta({}).summary==="","invalid metadata fallback");
 check(getMeta.demoPacket().presentation.summary.length>0&&!getMeta.demoPacket().canSave,"demo uses features without save");
 check(h.includes("OUTPUT · v4")&&h.includes('id="jump"'),"version and action navigation");
 check(routeOutput({...metaPacket,canSave:true},decideOutput(parseOutput({...metaPacket,canSave:true}),{confirmed:true,action:"save"})).packet.rawText===metaPacket.answer,"save original");
 return passed;
}
test('AION OUTPUT local display, choices, context and safety',async()=>{const source=await readFile(new URL('../scriptable/YOS AION OUTPUT.js',import.meta.url),'utf8');const passed=await exercise(source);console.log(passed.length+' checks: '+passed.join(', '));});

async function handoffExercise(source){
 const passed=[];function check(v,n){if(!v)throw Error(n);passed.push(n)}
 const files=new Map(),dirs=new Set(["/local"]);let now=1000,seq=1000,fail="";
 const uid=i=>"00000000-0000-4000-8000-"+String(i).padStart(12,"0");
 const fm={documentsDirectory:()=>"/local",joinPath:(a,b)=>a+"/"+b,fileExists:p=>files.has(p)||dirs.has(p),isDirectory:p=>dirs.has(p),listContents:p=>[...files.keys()].filter(k=>k.startsWith(p+"/")).map(k=>k.slice(p.length+1)),createDirectory:p=>dirs.add(p),writeString:(p,v)=>{if(fail==="write")throw Error("disk");files.set(p,v)},readString:p=>{if(fail==="read")throw Error("read");return files.get(p)},copy:(a,b)=>{if(fail==="copy"||files.has(b)||!files.has(a))throw Error("copy");files.set(b,files.get(a))},remove:p=>{if(fail==="remove")throw Error("remove");files.delete(p)}};
 const {createAionHandoff}=new Function(source.slice(0,source.indexOf("\nlet result;"))+";return {createAionHandoff}")();
 const h=createAionHandoff(fm,()=>now,()=>uid(seq++));const w=(i,v)=>h.write(uid(i),v),r=i=>h.read(uid(i));
 const v={status:"ok",action:"follow_up",followUp:"架空質問",inputKind:"text",answer:"原回答"};
 check(r(1).reason==="result_missing","missing");check(h.write("../x",v).reason==="invalid_session","invalid ID");
 check(w(1,v).action==="handoff_ready","write");check(![...files.values()].some(x=>x.includes("原回答")),"answer not stored");
 check(w(1,v).reason==="session_exists","duplicate");check(r(2).reason==="result_missing","session isolation");
 check(r(1).followUp==="架空質問","read");check(r(1).reason==="already_claimed","replay");
 check(![...files.values()].some(x=>x.includes("架空質問")),"consumed question gone");
 check(w(2,{status:"ok",action:"save_request"}).status==="ok"&&r(2).status==="held","save denied");
 check(w(3,{status:"ok",action:"finish"}).status==="ok"&&r(3).action==="finish","finish");
 w(4,v);now+=600001;check(r(4).reason==="expired_result","expiry");check(![...files.keys()].some(x=>x.includes(uid(4))),"expiry cleanup");
 const foreign="/local/YOS AION Handoff/foreign.json";files.set(foreign,"foreign");w(5,v);check(files.get(foreign)==="foreign","foreign protected");
 fail="copy";check(w(6,v).status==="held","copy failure");fail="remove";check(r(5).status==="held","consume failure");fail="";check(r(5).reason==="already_claimed","failed consume replay");
 fail="write";check(w(7,v).status==="held","write failure");fail="read";check(r(6).status==="held","read failure");fail="";
 const AF=Object.getPrototypeOf(async function(){}).constructor;let views=0,event={confirmed:true,action:"text",text:"追加質問"};
 class WV{async loadHTML(){}async present(){views++}async evaluateJavaScript(){return JSON.stringify(event)}}
 async function run(input,app){let out,done=0;await new AF("args","config","WebView","Script","FileManager","UUID",source)({shortcutParameter:input},{runsInApp:app},WV,{setShortcutOutput:s=>out=JSON.parse(s),complete:()=>done++},{local:()=>fm},{string:()=>uid(seq++)});if(done!==1)throw Error("completion");return out}
 const wr={mode:"aion_handoff_write_v1",session:uid(8),answer:"架空回答",canSave:true},rd={mode:"aion_handoff_read_v1",session:uid(8)};
 check((await run(wr,true)).action==="handoff_ready"&&views===1,"full screen write");
 const pw={mode:"aion_probe_write_v1",session:uid(8)},pr={mode:"aion_probe_read_v1",session:uid(8)};
 check((await run(pr,false)).reason==="result_missing","probe cannot consume live data");
 check((await run(pw,true)).action==="handoff_ready"&&views===1,"probe writer no UI");
 check((await run(pr,false)).action==="probe_pass"&&views===1,"probe read no UI");
 check((await run(pr,false)).reason==="already_claimed","probe replay");
 check((await run(rd,false)).followUp==="追加質問"&&views===1,"live read separate");
 check((await run(wr,false)).reason==="display_requires_app","write wrong mode");
 check((await run(rd,true)).reason==="read_requires_background","read wrong mode");
 check((await run(pw,false)).reason==="probe_requires_app","probe writer wrong mode");
 check((await run(pr,true)).reason==="probe_requires_background","probe reader wrong mode");
 event={confirmed:true,action:"save"};await run({...wr,session:uid(9)},true);check((await run({...rd,session:uid(9)},false)).status==="held","viewer save denied");
 event=null;await run({...wr,session:uid(10)},true);check((await run({...rd,session:uid(10)},false)).action==="finish","close cancels");
 check((await run("従来回答",true)).answer==="従来回答","legacy text");
 check((await run(JSON.stringify(wr),true)).answer==="架空回答","model string cannot start transport");
 return passed;
}
test('AION local handoff and synthetic probe, isolated sessions and legacy compatibility',async()=>{const source=await readFile(new URL('../scriptable/YOS AION OUTPUT.js',import.meta.url),'utf8');const passed=await handoffExercise(source);console.log(passed.length+' handoff checks: '+passed.join(', '));});


async function callbackExercise(source){
 const fn=new Function(source.slice(0,source.indexOf("\nlet result;"))+";return aionCallback;")(),passed=[];
 function check(v,n){if(!v)throw Error(n);passed.push(n)}
 const target="shortcuts-production://x-callback-url/ic-success/"+["a".repeat(8),"b".repeat(4),"c".repeat(4),"d".repeat(4),"e".repeat(12)].join("-");
 const q={mode:"aion_callback_v1","x-success":target,answer:"架空回答<&?"},probe={mode:"aion_callback_probe_v1","x-success":target};let calls=0,urls=[],event={confirmed:true,action:"text",text:"続き & # ? 日本語"};
 class WV{async loadHTML(){calls++}async present(){calls++}async evaluateJavaScript(){calls++;return JSON.stringify(event)}}
 const open=async u=>urls.push(u);
 check(await fn({},true,WV,open)===null,"opt-in only");
 for(const dest of ["https://example.com/callback","shortcuts://run-shortcut?name=test",target+"?foo=bar",target+"#fragment",target+"/extra"]){check((await fn({...q,"x-success":dest},true,WV,open)).reason==="callback_destination_unverified","destination rejected")}
 check((await fn(q,false,WV,open)).status==="held"&&calls===0&&urls.length===0,"background denied");
 check((await fn(probe,true,WV,open)).action==="probe_pass"&&calls===0&&urls[0]===target+"?status=ok&action=probe_pass","synthetic probe no UI");
 check((await fn({...probe,answer:"must not accept data"},true,WV,open)).status==="held"&&calls===0,"probe rejects data");
 check((await fn(q,true,WV,open)).followUp===event.text&&calls===3,"callback text roundtrip");
 const returned=Object.fromEntries(urls.at(-1).split("?")[1].split("&").map(x=>x.split("=").map(decodeURIComponent)));
 check(returned.followUp===event.text&&returned.status==="ok"&&returned.action==="follow_up","encoded fields intact");
 check(!Object.hasOwn(returned,"answer")&&!urls.at(-1).includes(encodeURIComponent(q.answer)),"answer not returned");
 event={confirmed:true,action:"save"};check((await fn(q,true,WV,open)).status==="held","save denied");
 event=null;check((await fn(q,true,WV,open)).status==="held","missing confirmed callback held");
 event={confirmed:true,action:"finish"};check((await fn(q,true,WV,open)).action==="finish","explicit finish");
 let before=calls;check((await fn({...q,answer:""},true,WV,open)).status==="held"&&calls===before,"empty held");
 check((await fn({...q,answer:"長".repeat(2000)},true,WV,open)).status==="held"&&calls===before,"oversize held");
 event={confirmed:true,action:"text",text:"a".repeat(4001)};check((await fn(q,true,WV,open)).status==="held","oversize followup held");
 check((await fn(q,true,WV,async()=>{throw Error("open")})).reason==="callback_open_failed","callback failure");
 const AF=Object.getPrototypeOf(async function(){}).constructor;let complete=0,out=0,opened=0;event={confirmed:true,action:"text",text:"test"};
 async function run(args){await new AF("args","config","WebView","Script","Safari","FileManager","UUID",source)(args,{runsInApp:true},WV,{setShortcutOutput:()=>out++,complete:()=>complete++},{open:()=>opened++},{local:()=>{throw Error("unneeded storage")}},{})}
 await run({queryParameters:probe});check(opened===1&&complete===1&&out===0,"whole probe path");
 await run({queryParameters:q});check(opened===2&&complete===2&&out===0,"whole callback path");
 await run({queryParameters:q,shortcutParameter:"ordinary response"});check(opened===2&&complete===3&&out===1,"shortcut input retains priority");
 return passed;
}
test('AION explicit local callback and synthetic no-data probe',async()=>{const source=await readFile(new URL('../scriptable/YOS AION OUTPUT.js',import.meta.url),'utf8');const passed=await callbackExercise(source);console.log(passed.length+' callback checks: '+passed.join(', '));});


async function liveCallbackExercise(source){
 const {aionLiveMain,aionCallback,aionDisplayThread,aionThreadFromQuery,pageHTML,parseOutput}=new Function(source.slice(0,source.indexOf("\nlet result;"))+";return {aionLiveMain,aionCallback,aionDisplayThread,aionThreadFromQuery,pageHTML,parseOutput}")();
 const passed=[];const check=(v,n)=>{if(!v)throw Error(n);passed.push(n)};
 function ui(thread,terminal=false){
  const nodes=new Map(),make=(tag="div")=>({tag,children:[],textContent:"",value:"",hidden:false,disabled:false,attrs:{},style:{},scrollHeight:88,appendChild(x){this.children.push(x);x.parentElement=this},insertBefore(x,y){const j=this.children.indexOf(y);this.children.splice(j<0?0:j,0,x);x.parentElement=this},setAttribute(k,v){this.attrs[k]=v}});
  const get=id=>{if(!nodes.has(id))nodes.set(id,make());return nodes.get(id)};
  const header=make("header"),row=make("div"),menuRow=make("div");
  row.appendChild(get("jump"));row.appendChild(get("send"));get("actions").querySelector=()=>menuRow;get("scroll").appendChild(get("mode"));for(const id of ["standard","save","finish"])menuRow.appendChild(get(id));
  const doc={getElementById:get,createElement:make,querySelector:q=>header,body:{classList:{add(c){doc.bodyClass=c}}},documentElement:{style:{setProperty(){}},dataset:{}}};
  const w={};let delivered=0,delayed;w.aionDeliver=()=>delivered++;w.setTimeout=f=>delayed=f;
  const html=pageHTML({...parseOutput("架空回答"),liveCallback:true,thread,terminal});
  new Function("document","window",html.match(/<script>([\s\S]+?)<\/script>/)[1])(doc,w);
  return {get,header,row,menuRow,doc,w,deliveries:()=>delivered,hint:()=>delayed?.(),html};
 }
 const q={answer:"架空回答",thread:"numbered_v1",u1:"最初 & %",a1:"回答 #",u2:"追加質問"};
 let thread=aionThreadFromQuery(q),x=ui(thread);
 check(thread.messages.length===3&&thread.messages[0].text==="最初 & %","numbered history");
 check(aionDisplayThread(JSON.stringify(thread.messages),"回答").messages.length===3,"JSON history compatibility");
 check(aionThreadFromQuery({...q,u4:"gap"}).messages.length===0,"gap refused");
 check(aionThreadFromQuery({...q,a2:"no question"}).messages.length===0,"must end in user");
 check(aionThreadFromQuery({...q,u8:"extra"}).messages.length===0,"out-of-range refused");
 check(aionThreadFromQuery({...q,thread:"omitted"}).note.includes("最新回答"),"omission explicit");
 check(aionThreadFromQuery({...q,u1:"長".repeat(2000)}).note.includes("上限"),"encoded bound");
 check(x.doc.bodyClass==="callbackUI"&&x.row.children.includes(x.get("follow"))&&x.get("jump").hidden,"fixed composer");
 check(x.header.children[0].tag==="details"&&x.header.children[0].children.includes(x.menuRow),"independent menu");
 check(x.get("scroll").children[0].children[2].textContent==="追加質問","history rendered");
 check(x.get("send").disabled&&x.get("send").attrs["aria-label"]==="送信","accessible send");
 x.get("send").onclick();check(x.deliveries()===0,"empty blocked");
 x.get("follow").value="追加質問 & 日本語";x.get("follow").oninput();check(x.get("follow").style.height==="88px","composer auto grows");
 x.get("standard").onclick();check(x.deliveries()===0&&x.get("follow").value==="追加質問 & 日本語","menu cannot discard draft");
 x.get("send").onclick();check(x.deliveries()===1&&x.w.aionResult.text==="追加質問 & 日本語"&&x.get("send").disabled,"one tap captures");
 x.get("send").onclick();x.get("finish").onclick();check(x.deliveries()===1,"duplicate blocked");
 x.hint();check(x.get("status").textContent.includes("左上の×"),"manual fallback only after send");
 x=ui({messages:[],note:""});x.get("finish").onclick();check(x.w.aionResult.action==="finish","finish independent");
 x=ui({messages:[],note:""});x.get("follow").value="長".repeat(2000);x.get("follow").oninput();x.get("send").onclick();check(x.deliveries()===0,"oversize question blocked");
 x=ui({messages:[],note:""},true);check(x.get("follow").hidden&&x.get("send").textContent==="終了","terminal input hidden");x.get("send").onclick();check(x.w.aionResult.action==="finish","terminal finish");
 const event={confirmed:true,action:"text",text:"次へ"};let reads=0;
 class Early{async loadHTML(){}present(){return new Promise(()=>{})}async evaluateJavaScript(c,b){reads++;if(!b)throw Error("late");return JSON.stringify(event)}}
 check((await aionLiveMain("answer",Early)).followUp==="次へ"&&reads===1,"result before dismiss");
 class Missing{async loadHTML(){}async present(){}evaluateJavaScript(c,b){return b?new Promise(()=>{}):Promise.resolve("null")}}
 const missing=await aionLiveMain("answer",Missing);check(missing.status==="held"&&missing.reason==="confirmed_event_missing","missing event held");
 class Fallback{async loadHTML(){}async present(){}async evaluateJavaScript(c,b){if(b)throw Error("unavailable");return JSON.stringify(event)}}
 check((await aionLiveMain("answer",Fallback)).followUp==="次へ","legacy fallback");
 const target="shortcuts-production://x-callback-url/ic-success/aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee";let urls=[];
 const result=await aionCallback({...q,mode:"aion_callback_v1","x-success":target},true,Early,async u=>urls.push(u));
 check(result.action==="follow_up"&&urls.length===1&&!urls[0].includes(encodeURIComponent("最初 & %")),"return only follow-up");
 const terminal=await aionCallback({...q,mode:"aion_callback_v1","x-success":target,terminal:"1"},true,Early,async()=>{});
 check(terminal.status==="held","terminal rejects extra model request");
 return passed;
}
test('AION fixed composer, isolated menu, bounded thread and one-shot live callback',async()=>{const source=await readFile(new URL('../scriptable/YOS AION OUTPUT.js',import.meta.url),'utf8');const passed=await liveCallbackExercise(source);console.log(passed.length+' live conversation checks: '+passed.join(', '));});
