import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import crypto from 'node:crypto';
const src=fs.readFileSync(new URL('../scriptable/YOS TAXI.js',import.meta.url),'utf8');
const catalog=JSON.parse(fs.readFileSync(new URL('../scriptable/yos-common-installer-catalog.json',import.meta.url),'utf8'));
const entry=catalog.additional_targets.find(t=>t.id==='yos-taxi');
test('TAXI distribution is pinned to exactly the shipped code',()=>{
 assert.equal(crypto.createHash('sha256').update(src).digest('hex'),entry.sha256);
 assert.doesNotMatch(src,/43050|21950|14750|const SEED|(?:secret_|ntn_|sk-proj-)[A-Za-z0-9_-]{16,}/);
});
function htmlUI(html){
 const nodes=new Map();const get=id=>{if(!nodes.has(id))nodes.set(id,{innerHTML:'',textContent:'',addEventListener(){}});return nodes.get(id)};
 const listeners={};const document={getElementById:get,addEventListener(type,fn){(listeners[type]??=[]).push(fn)}},window={addEventListener(){}}; get('sheet').showModal=()=>{get('sheet').open=true};get('sheet').close=()=>{get('sheet').open=false};
 for(const m of html.matchAll(/<script>([\s\S]*?)<\/script>/g))vm.runInNewContext(m[1],{window,document,setInterval(){}});
 return {window,get,click(dataset){for(const fn of listeners.click||[])fn({target:{closest:()=>({dataset})}})}};
}
async function run({ready=true,denied=true}={}){
 const events=[],alerts=[],files=new Map();let close;
 const closed=new Promise(resolve=>{close=resolve});let n=0;
 const fm={listContents:()=>[...files.keys()].map(p=>p.split('/').at(-1)),libraryDirectory:()=>'/local',joinPath:(a,b)=>a+'/'+b,fileExists:p=>files.has(p),readString:p=>files.get(p),writeString:(p,v)=>files.set(p,v),remove:p=>files.delete(p),move:(a,b)=>{files.set(b,files.get(a));files.delete(a)},copy:(a,b)=>files.set(b,files.get(a))};
 class WebView{
  async loadHTML(html,base){events.push('load');assert.equal(base,'https://yos-taxi.invalid/');assert.match(html,/YOS TAXI を起動中/);assert.match(html,/<\/head><body>/);const {window,get}=htmlUI(html);assert.equal(window.yosReady,true);assert.match(get('screen').innerHTML,/todayHero/);assert.match(get('screen').innerHTML,/data-act="updateCurrentSales"/);assert.match(get('screen').innerHTML,/営業コントロール/);assert.match(get('screen').innerHTML,/営業状態が空車・待機ではありません/);for(const name of ['営業','カレンダー','分析','リサーチ'])assert.match(get('nav').innerHTML,new RegExp('data-tab="'+name+'"'));assert.doesNotMatch(get('nav').innerHTML,/data-tab="(?:戦略|履歴)"/);this.window=window;}
  async evaluateJavaScript(js,callback){assert.equal(callback,false);if(js.startsWith('Boolean(')){events.push('ready');return ready}if(js.startsWith('window.yosSnapshot')){events.push('snapshot');assert.match(js,/未同期/);return null}if(js.startsWith('JSON.stringify(window.yosTake')){events.push('poll');return JSON.stringify(this.window.yosTake())}throw Error('unexpected eval')}
  present(fullscreen){assert.equal(fullscreen,true);events.push('present');return closed}
 }
 class Request{constructor(){events.push('request');this.response={statusCode:403}}async loadJSON(){return {}}}
 class Alert{addAction(){}async presentAlert(){alerts.push(this.title)}}
 const ctx={config:{runsInWidget:false},args:{queryParameters:{}},WebView,Request,Alert,FileManager:{local:()=>fm},Keychain:{contains:()=>!denied,get:()=> 'test-only'},Timer:{schedule:(s,repeat,fn)=>{queueMicrotask(()=>{n++;if(n>=3)close();fn()})}},Script:{complete:()=>events.push('complete')}};
 await new vm.Script('(async()=>{\n'+src+'\n})()').runInNewContext(ctx,{timeout:5000});
 return {events,alerts,files};
}
test('empty data renders four tabs before networking; missing credential does not block startup',async()=>{
 const r=await run();
 assert.deepEqual(r.events.slice(0,3),['load','ready','present']);
 assert.ok(r.events.includes('snapshot'));assert.ok(r.events.includes('poll'));assert.equal(r.events.at(-1),'complete');
 assert.equal(r.alerts.length,0);assert.equal(r.files.size,0);
});
test('Notion 403 does not suppress already rendered screen',async()=>{
 const r=await run({denied:false});
 assert.ok(r.events.indexOf('present')<r.events.indexOf('request'));
 assert.ok(r.events.includes('snapshot'));assert.equal(r.alerts.length,0);assert.equal(r.files.size,0);
});
test('unconfirmed initial render stops with native diagnostic, without data requests or writes',async()=>{
 const r=await run({ready:false,denied:false});
 assert.deepEqual(r.events,['load','ready','complete']);
 assert.deepEqual(r.alerts,['YOS TAXI｜起動・接続エラー']);assert.equal(r.files.size,0);
});

test('direct-source parsers reject stale and malformed information and distinguish reservations',()=>{
 const util=vm.runInNewContext(src.slice(src.indexOf('const sourceSpec='),src.indexOf('const planPath='))+';({parseJMA,parseNaha,csvRows,parseCruise,cruiseResource,feedSource})');
 const now=Date.parse('2026-11-25T08:00:00+09:00'),d=new Date(now-3600000).toISOString();
 const weather=[{publishingOffice:'沖縄気象台',reportDatetime:d,timeSeries:[{timeDefines:[d],areas:[{area:{code:'471010'},weathers:['雨']}]}]}];
 assert.equal(util.parseJMA(weather,now).status,'ok');
 assert.equal(util.parseJMA(weather,now+13*3600000).status,'stale');
 assert.throws(()=>util.parseJMA([],now));
 const rss='<rss><channel><item><title>道路通行止め</title><link>https://www.city.naha.okinawa.jp/a</link><pubDate>'+d+'</pubDate></item><item><title>交通委託業務</title><link>https://www.city.naha.okinawa.jp/b</link><pubDate>'+d+'</pubDate></item></channel></rss>';
 assert.equal(util.parseNaha(rss,now).items.length,1);
 assert.throws(()=>util.parseNaha('<html>error</html>',now));
 const csv='港湾,入港月日,入港時間,出港月日,出港時間,船名,係留施設名（バース）\n那覇港,2026-11-25,10:00,2026-11-25,18:00,"船,一",岸壁\n';
 assert.equal(util.parseCruise(csv,now-86400000,now).items[0].title,'船,一（那覇港・寄港予約）');
 assert.throws(()=>util.parseCruise('wrong,headers\nx,y',now,now));
 assert.equal(util.feedSource({schema:1,generatedAt:d,sources:[]},'naha_rss',now).status,'error');
 assert.equal(util.feedSource({schema:1,generatedAt:d,sources:[]},'naha_rss',now+3*3600000).status,'stale');
 assert.throws(()=>util.cruiseResource({success:true,result:{resources:[{name:'2026',format:'CSV',url:'https://example.invalid/file.csv',created:d}]}},now));
});
test('dashboard scrolls analysis and retains other pages and explicit calendar off/target controls',()=>{
 const html=JSON.parse(src.match(/^const UI=(.*);$/m)[1]);
 assert.match(html,/overflow:hidden/);
 assert.match(html,/data-act="pageNext"/);assert.match(html,/analysisViewport/);assert.match(html,/host\.innerHTML=pages\.join\(''\)/);
 assert.match(html,/data-save-day/);
 assert.match(html,/day\.off/);
 assert.match(html,/day\.missed/);
 assert.match(html,/給与見込み/);
 assert.match(html,/根拠付きAI相談文をコピー/);
 assert.match(html,/未校正/);
});

test('official event listing is date scoped and is not proof of event occurrence',()=>{
 const util=vm.runInNewContext(src.slice(src.indexOf('const sourceSpec='),src.indexOf('const planPath='))+';({parseEventTable})');
 const now=Date.parse('2026-11-25T10:00:00+09:00');
 const html='<h1>2026年11月のイベント一覧</h1><table><tr><th>期日</th><th>催事名</th><th>会場</th><th>時間</th></tr><tr><td>26日(木)</td><td>試験催事</td><td>会議場</td><td>12:00</td></tr><tr><td>1日(日)</td><td>終了済み</td><td>会議場</td><td>10:00</td></tr></table>';
 const r=util.parseEventTable(html,2026,11,now);
 assert.equal(r.items.length,1);assert.equal(r.items[0].date,'2026-11-26');assert.match(r.items[0].kind,/未確認/);
 assert.throws(()=>util.parseEventTable(html,2026,12,now));
});
test('only observed cycles with complete time and sufficient samples are comparable',()=>{
 const html=JSON.parse(src.match(/^const UI=(.*);$/m)[1]);
 const core=JSON.parse(src.match(/^const CORE=(.*);$/m)[1]);
 const helper=html.slice(html.indexOf('function observedCycles('),html.indexOf('function observedText('));
 const fn=vm.runInNewContext(core+helper+';observedCycles');
 const now=Date.parse('2026-11-25T10:00:00+09:00'),sample={at:now-60000,area:'A',method:'GO',amount:1200,start:'09:00',end:'09:12',gap:8};
 assert.equal(fn(Array(7).fill(sample),now).length,0);
 assert.equal(fn(Array(8).fill(sample),now)[0].rate,3600);
 assert.equal(fn(Array(8).fill({...sample,gap:null}),now).length,0);
 assert.equal(fn(Array(8).fill({...sample,at:now-25*3600000}),now).length,0);
});
test('research button requests a new acquisition; sync details show error and never embed a credential',()=>{
 const html=JSON.parse(src.match(/^const UI=(.*);$/m)[1]).replace('__PAYLOAD__',JSON.stringify({month:'2026-11',today:'2026-11-25',at:'未取得',status:'未同期｜404 運行記録への接続なし',rows:[],field:null,native:true})).replace('__CORE__',()=>JSON.parse(src.match(/^const CORE=(.*);$/m)[1]));
 const {window,get,click}=htmlUI(html);
 click({act:'research'});assert.equal(get('sheetTitle').textContent,'営業リサーチ');assert.match(get('sheetBody').innerHTML,/確認中/);assert.equal(window.yosTake().actions[0].type,'research');
 window.yosResearch({at:Date.now(),sources:[{id:'jma',name:'気象庁',status:'error',summary:'取得失敗',items:[]}]});
 assert.match(get('sheetBody').innerHTML,/鮮度確認済 0\/1/);
 click({act:'syncInfo'});assert.match(get('sheetBody').innerHTML,/404/);
});


test('TAXI source is private, exact identity match and read-only discovery',async()=>{
 assert.doesNotMatch(src,/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i);
 const a=src.indexOf('function digest('),b=src.indexOf('const UI=',a);
 assert.ok(a>=0&&b>a);
 const code=src.slice(a,b);
 const id='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',other='bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
 const fp=crypto.createHash('sha256').update(id.replace(/-/g,'')).digest('hex');
 const fixture=code.replace(/const SOURCE_FINGERPRINT='[a-f0-9]{64}';/,"const SOURCE_FINGERPRINT='"+fp+"';");
 assert.notEqual(fixture,code);
 const row=id=>({object:'data_source',id,properties:{'営業日':{type:'date'},'種別':{type:'select'},'売上':{type:'number'}}});
 async function run(pages){
  const calls=[];let i=0;
  class Request{constructor(url){assert.equal(url,'https://api.notion.com/v1/search')}async loadJSON(){assert.equal(this.method,'POST');assert.equal(this.headers['Notion-Version'],'2025-09-03');calls.push(JSON.parse(this.body));const p=pages[i++];this.response={statusCode:p?.status||200};return p?.body}}
  const fn=vm.runInNewContext(fixture+';resolveSource',{Request});
  try{return {id:await fn('mock-only'),calls}}catch(e){return {error:e.message,calls}}
 }
 const result=await run([{body:{results:[row(other)],has_more:true,next_cursor:'page2'}},{body:{results:[row(id)],has_more:false}}]);
 assert.equal(result.id,id);assert.equal(result.calls[1].start_cursor,'page2');
 assert.match((await run([{body:{results:[row(other)],has_more:false}}])).error,/404/);
 assert.match((await run([{body:{results:[{...row(id),properties:{}}],has_more:false}}])).error,/形式/);
 assert.match((await run([{status:403}])).error,/403/);
 assert.match((await run([{status:401}])).error,/401/);
 assert.match((await run([{status:429}])).error,/429/);
 assert.match((await run([{body:{results:[],has_more:true,next_cursor:null}}])).error,/途中/);
});
test('consultation preview requires an explicit current confirmation, with bounded long text',()=>{
 const html=JSON.parse(src.match(/^const UI=(.*);$/m)[1]).replace('__PAYLOAD__',JSON.stringify({month:'2026-11',today:'2026-11-25',at:'未取得',status:'未同期',rows:[],field:null,native:true})).replace('__CORE__',()=>JSON.parse(src.match(/^const CORE=(.*);$/m)[1]));
 const {window,get,click}=htmlUI(html);
 click({act:'researchConsult'});assert.equal(window.yosTake().actions.length,0);
 get('taxiQuestion').value='';click({act:'taxiPrepare'});assert.match(get('sheetTitle').textContent,/相談内容を確認/);
 click({act:'researchConsult'});get('taxiQuestion').value='あ'.repeat(4000);click({act:'taxiPrepare'});
 assert.equal(window.yosTake().actions.length,0);
 assert.ok(window.taxiDraft.rawText.includes('あ'.repeat(4000)));
 click({act:'taxiCopy'});const pack=window.yosTake().actions;assert.equal(pack.length,1);assert.equal(pack[0].type,'taxiCopy');assert.ok(pack[0].value.length<=10000);
 click({act:'taxiCopy'});assert.equal(window.yosTake().actions.length,0);
 click({act:'researchConsult'});get('taxiQuestion').value='質問';click({act:'taxiPrepare'});get('sheet').close();click({act:'taxiCopy'});assert.equal(window.yosTake().actions.length,0);
 click({act:'researchConsult'});get('taxiQuestion').value='質問';click({act:'taxiPrepare'});click({act:'syncInfo'});click({act:'taxiCopy'});assert.equal(window.yosTake().actions.length,0);
});

test('validated snapshot rejects impossible dates and malformed channels',()=>{
 const check=vm.runInNewContext(src.match(/function validSnapshot[^\n]*/)[0]+';validSnapshot');
 const snap=(day,channel)=>({month:'2026-11',at:'2026-11-30T00:00:00Z',rows:[{day,kind:'乗車',channel}]});
 assert.equal(check(snap('2026-11-28','GO'),'2026-11'),true);
 assert.equal(check(snap('2026-11-31','GO'),'2026-11'),false);
 assert.equal(check(snap('2026-11-28',9),'2026-11'),false);
});
test('live pace updates without changing stored records or calling the network',()=>{
 const html=JSON.parse(src.match(/^const UI=(.*);$/m)[1]);
 const fn=vm.runInNewContext(html.slice(html.indexOf('function taxiLivePace'),html.indexOf('function updateTaxiLivePace'))+';taxiLivePace',{plan:{days:{}},payload:{today:'2026-11-30'}});
 const now=Date.parse('2026-11-30T20:00:00+09:00'),start=now-3600000,f={start,dutyV1:{departure:new Date(start).toISOString()}};
 assert.equal(fn(f,5000,40000,now).left,570);
 assert.equal(fn(f,5000,40000,now+60000).left,569);
 assert.equal(fn(f,5000,40000,now).rate,5000);
 assert.equal(fn({...f,dutyV1:{...f.dutyV1,return:'yes',endStatus:'unconfirmed'}},5000,40000,now).rate,null);
});


test('widget families separate large dashboard and eight equal titleless medium buttons',()=>{
 const kit=vm.runInNewContext(src.slice(src.indexOf('\nfunction taxiDuty('),src.indexOf('\nconst safeJSON'))+';dutyKit');
 class Stack{constructor(){this.children=[]}setPadding(...v){this.padding=v}addSpacer(){}addText(text){const t={text};this.children.push(t);return t}addStack(){const t=new Stack();this.children.push(t);return t}layoutHorizontally(){}layoutVertically(){}centerAlignContent(){}}
 const api={ListWidget:Stack,Color:class{},Font:{semiboldSystemFont:x=>x},Size:class{constructor(width,height){Object.assign(this,{width,height})}}};
 const f={mode:'営業前'},day='2026-11-30',flat=x=>[x,...(x.children||[]).flatMap(flat)];
 const m=flat(kit.widget(f,day,api,'medium',402)),buttons=m.filter(x=>x.url?.includes('taxiSlot=')),labels=m.filter(x=>x.text);
 assert.equal(buttons.length,8);assert.equal(labels.length,8);assert.equal(new Set(buttons.map(b=>b.url)).size,8);
 assert.ok(buttons.every(b=>b.size.width>72&&b.size.height>45));assert.ok(labels.every(t=>t.font===16&&t.minimumScaleFactor===1));
 assert.ok(buttons.every(b=>kit.route(f,day,Object.fromEntries(b.url.split('?')[1].split('&').map(p=>p.split('=').map(decodeURIComponent))))!==null));
 const large=flat(kit.widget(f,day,api,'large',402,{monthSales:20000,monthRemaining:980000,progress:2,shiftCount:1}));
 assert.ok(large.some(x=>x.text==='月間記録売上'));assert.ok(large.some(x=>x.text==='¥20,000'&&x.font>=50));assert.ok(large.some(x=>x.text==='2%'));assert.ok(!large.some(x=>/必要売上時給|残り予定時間|本日の売上/.test(x.text||'')));assert.ok(!large.some(x=>x.url?.includes('taxiSlot=')));
 assert.ok(!flat(kit.widget(f,day,api,'small',402)).some(x=>x.url?.includes('taxiSlot=')));
});

test('large widget summary remains stable between updates and keeps unrecorded data unknown',()=>{
 const core=JSON.parse(src.match(/^const CORE=(.*);$/m)[1]);
 const fn=vm.runInNewContext('const CORE='+JSON.stringify(core)+';'+src.slice(src.indexOf('\nfunction taxiWidgetSummary('),src.indexOf('\nif(!config.runsInWidget&&args.widgetAction==null&&typeof args.shortcutParameter',src.indexOf('\nfunction taxiWidgetSummary(')))+';taxiWidgetSummary');
 const day='2026-11-30',now=Date.parse('2026-11-30T20:00:00+09:00');
 const f={localSales:99999},p={target:null,days:{}},snapshot={rows:[{kind:'乗務',day:'2026-11-29',amount:10000,rides:0}],at:'2026-11-30T00:00:00Z'};
 const empty=fn(f,{rows:[],at:'未取得'},p,day,now);assert.equal(empty.monthSales,null);assert.equal(empty.monthRemaining,null);assert.equal(empty.progress,null);assert.equal(empty.shiftCount,null);
 const v=fn(f,snapshot,p,day,now);assert.equal(v.monthSales,10000);assert.equal(v.monthRemaining,990000);assert.equal(v.progress,1);assert.equal(v.shiftCount,1);
 assert.deepEqual(v,fn(f,snapshot,p,day,now+86400000));assert.match(v.freshness,/11-30 09:00 JST/);
});


test('weighted monthly targets reconcile the exact remaining budget, holidays and days off',()=>{
 const html=JSON.parse(src.match(/^const UI=(.*);$/m)[1]);
 const fn=vm.runInNewContext(html.slice(html.indexOf('const taxiHolidays='),html.indexOf('let calendarMonth='))+';({taxiGoalWeight,taxiMonthlyTargets})');
 const p={target:50000,days:{'2026-12-02':{off:true,target:null},'2026-12-04':{off:false,target:60000}}};
 const a=fn.taxiMonthlyTargets('2026-12','2026-12-01',p,[],null);
 assert.equal(Object.values(a.targets).reduce((s,v)=>s+(v??0),0),1000000);
 assert.equal(a.targets['2026-12-02'],0);assert.equal(a.targets['2026-12-04'],60000);
 assert.ok(a.targets['2026-12-05']>a.targets['2026-12-07']);assert.equal(fn.taxiGoalWeight('2026-12-31'),150);
 assert.equal(fn.taxiGoalWeight('2027-03-21'),150);
 assert.equal(fn.taxiMonthlyTargets('2026-12','2026-12-02',p,[{day:'2026-12-01',amount:40000}],null).remaining,960000);
 assert.equal(fn.taxiMonthlyTargets('2028-01','2028-01-01',{days:{}},[],null).holidayKnown,false);
});
test('second tap undoes only the last duty action and protects actual rides',()=>{
 const k=vm.runInNewContext(src.slice(src.indexOf('\nfunction taxiDuty('),src.indexOf('\nconst safeJSON'))+';dutyKit');
 const d='2026-11-30',at=Date.parse('2026-11-30T17:00:00+09:00'),f={mode:'営業前',start:null,wait:null,empty:null,localSales:null,observations:[]};
 const att=k.apply(f,d,'attendance',at).field,dep=k.apply(att,d,'departure',at+3000).field,ret=k.apply(dep,d,'return',at+3600000).field,leave=k.apply(ret,d,'leave',at+3603000).field;
 assert.equal(k.undo(att,d,'attendance',at+2000).ok,true);assert.equal(k.undo(att,d,'attendance',at+1000).ok,false);
 assert.equal(k.undo(dep,d,'attendance',at+6000).ok,false);assert.equal(k.undo(dep,d,'departure',at+6000,true).ok,false);
 assert.equal(k.undo(dep,d,'departure',at+6000).field.start,null);
 assert.equal(k.undo(ret,d,'return',at+3603000).field.mode,'空車');
 assert.equal(k.undo(leave,d,'leave',at+3606000).field.dutyV1.return,ret.dutyV1.return);
 assert.equal(k.undo(leave,d,'return',at+3606000).ok,false);
});


test('calendar navigation, explicit work/rest/unset and full-month official listings',()=>{
 const html=JSON.parse(src.match(/^const UI=(.*);$/m)[1]);
 const h=vm.runInNewContext(html.slice(html.indexOf('function validCalendarMonth('),html.indexOf('let calendarPickerYear='))+';({validCalendarMonth,shiftCalendarMonth,calendarDays,planStatus,cyclePlanDay})');
 assert.equal(h.shiftCalendarMonth('2026-12',1),'2027-01');assert.equal(h.shiftCalendarMonth('2026-01',-1),'2025-12');assert.equal(h.calendarDays('2028-02').length,29);
 assert.equal(h.validCalendarMonth('2026-13'),false);assert.equal(h.planStatus(undefined),'未設定');assert.equal(h.planStatus({off:false}),'勤務');assert.equal(h.planStatus({off:true}),'休日');assert.equal(h.planStatus({off:true},true),'実績');
 assert.equal(h.cyclePlanDay(undefined).off,false);assert.equal(h.cyclePlanDay({off:false,event:'memo'}).off,true);assert.equal(h.cyclePlanDay({off:true,target:30000}).off,null);assert.equal(h.cyclePlanDay({off:true,target:30000}).target,30000);
 const p=vm.runInNewContext(src.slice(src.indexOf('const sourceSpec='),src.indexOf('const planPath='))+';({parseEventTable,validCalendarEvents})');
 const fixture='<h1>2026年12月のイベント一覧</h1><table><tr><th>期日</th><th>催事名</th><th>会場</th><th>時間</th></tr><tr><td>5日(土)</td><td>模擬催事</td><td>会議場</td><td>18:00</td></tr><tr><td>20日(日)</td><td>模擬公演</td><td>劇場</td><td>17:00</td></tr></table>';
 const now=Date.parse('2026-11-30T09:00:00+09:00'),monthly=p.parseEventTable(fixture,2026,12,now,true);
 assert.equal(monthly.items.length,2);assert.equal(p.parseEventTable(fixture,2026,12,now).items.length,0);
 assert.equal(p.validCalendarEvents({month:'2026-12',at:new Date(now).toISOString(),items:monthly.items},'2026-12'),true);
 assert.equal(p.validCalendarEvents({month:'2026-11',at:new Date(now).toISOString(),items:monthly.items},'2026-11'),false);
});


test('calendar view switches month without changing active month sales, and escapes official event text',()=>{
 const html=JSON.parse(src.match(/^const UI=(.*);$/m)[1]).replace('__PAYLOAD__',JSON.stringify({month:'2026-11',today:'2026-11-30',calendarToday:'2026-11-30',at:'未取得',status:'未同期',rows:[],field:null,native:true,plan:{target:null,days:{'2026-12-03':{off:true,target:null,event:'memo'}}}})).replace('__CORE__',()=>JSON.parse(src.match(/^const CORE=(.*);$/m)[1]));
 const nodes=new Map(),listeners={};const get=id=>{if(!nodes.has(id))nodes.set(id,{innerHTML:'',textContent:'',addEventListener(type,fn){listeners[id+type]=fn}});return nodes.get(id)};
 const document={getElementById:get,addEventListener(type,fn){(listeners[type]??=[]).push(fn)}},window={addEventListener(){}};
 get('sheet').showModal=()=>{get('sheet').open=true};get('sheet').close=()=>{get('sheet').open=false};
 for(const m of html.matchAll(/<script>([\s\S]*?)<\/script>/g))vm.runInNewContext(m[1],{window,document,setInterval(){}});
 listeners.navclick({target:{closest:()=>({dataset:{tab:'カレンダー'}})}});
 const click=dataset=>{for(const fn of listeners.click||[])fn({target:{closest:()=>({dataset})}})};
 click({act:'calNext'});assert.match(get('screen').innerHTML,/2026年12月/);assert.match(get('screen').innerHTML,/休日/);assert.equal(get('pager').hidden,true);assert.equal(get('screen').className,'calendarViewport');click({act:'calJump'});assert.equal((get('sheetBody').innerHTML.match(/data-act="calMonthPick"/g)||[]).length,12);click({act:'calMonthPick',month:'2026-12'});assert.match(get('screen').innerHTML,/2026年12月/);
 window.yosCalendar({month:'2026-12',events:{at:'2026-11-30T00:00:00Z',items:[{date:'2026-12-03',title:'<script>bad</script>',time:'18:00'}]},snapshot:null});
 click({act:'calEvents'});assert.match(get('sheetBody').innerHTML,/&lt;script&gt;bad/);assert.doesNotMatch(get('sheetBody').innerHTML,/<script>bad/);
 click({day:'2026-12-03'});assert.match(get('sheetTitle').textContent,/2026-12-03/);assert.match(get('sheetBody').innerHTML,/memo/);
 click({act:'calToday'});assert.match(get('screen').innerHTML,/2026年11月/);assert.ok(window.yosTake().actions.some(x=>x.type==='calendarMonth'&&x.value.month==='2026-12'));
});


test('tall widget panels keep all eight guarded actions and day links',()=>{
 const k=vm.runInNewContext(src.slice(src.indexOf('\nfunction taxiDuty('),src.indexOf('\nconst safeJSON'))+';dutyKit');
 assert.equal(k.widgetMode('extraTall',null),'analysis');assert.equal(k.widgetMode('extraLarge','calendar'),'calendar');assert.equal(k.widgetMode('large',null),null);assert.equal(k.widgetMode('medium','calendar'),null);
 class Stack{constructor(){this.children=[]}setPadding(){}addSpacer(){}addText(text){const t={text};this.children.push(t);return t}addImage(image){const t={image};this.children.push(t);return t}addStack(){const t=new Stack();this.children.push(t);return t}layoutHorizontally(){}layoutVertically(){}centerAlignContent(){}}
 const api={ListWidget:Stack,Color:class{},Font:{semiboldSystemFont:x=>x},Size:class{constructor(width,height){Object.assign(this,{width,height})}}};
 const day='2026-11-30',f={mode:'営業前'},flat=x=>[x,...(x.children||[]).flatMap(flat)],s={monthSales:10000,calendar:Array.from({length:30},(_,i)=>({day:'2026-11-'+String(i+1).padStart(2,'0'),state:'unset'}))};
 const a=flat(k.widget(f,day,api,'extraTall',402,s,'analysis')),c=flat(k.widget(f,day,api,'extraTall',402,s,'calendar'));
 assert.ok(a.some(n=>n.text==='営業分析'));assert.ok(a.some(n=>n.text==='¥10,000'));assert.equal(a.filter(n=>n.url?.includes('taxiSlot=')).length,8);assert.equal(c.filter(n=>n.url?.includes('taxiDate=')).length,30);assert.equal(c.filter(n=>n.url?.includes('taxiSlot=')).length,0);const r=flat(k.widget(f,day,api,'extraTall',402,s,'research'));assert.equal(r.filter(n=>n.url?.includes('taxiSlot=')).length,0);assert.ok(r.some(n=>n.text==='営業戦略 AI'));const links=r.filter(n=>n.url?.startsWith('shortcuts://run-shortcut?'));assert.equal(links.length,5);for(const kind of ['chat','decision','strategy','demand','analytics'])assert.ok(links.some(n=>decodeURIComponent(n.url).includes('YOS_TAXI_RESEARCH_V1:'+kind)));
 assert.ok(a.filter(n=>n.url?.includes('taxiSlot=')).every(n=>k.route(f,day,Object.fromEntries(n.url.split('?')[1].split('&').map(v=>v.split('=').map(decodeURIComponent))))));
 assert.equal(k.widgetRoute({taxiView:'calendar',taxiDate:day}).day,day);assert.equal(k.widgetRoute({taxiView:'calendar',taxiDate:'2026-11-31'}),null);assert.equal(k.widgetRoute({taxiView:'analysis',taxiSlot:'0'}),null);
});
test('widget calendar reuses existing cached plans, events and recorded duty',()=>{
 const core=JSON.parse(src.match(/^const CORE=(.*);$/m)[1]);
 const fn=vm.runInNewContext('const CORE='+JSON.stringify(core)+';'+src.slice(src.indexOf('\nfunction taxiWidgetSummary('),src.indexOf('\nif(!config.runsInWidget&&args.widgetAction==null&&typeof args.shortcutParameter',src.indexOf('\nfunction taxiWidgetSummary(')))+';taxiWidgetDetails');
 const day='2026-11-30',p={days:{'2026-11-03':{off:true},'2026-11-04':{off:false,event:'memo'}}};
 const s=fn({}, {rows:[{kind:'乗務',day:'2026-11-29',amount:10000,rides:0}],at:'2026-11-30T00:00:00Z'},p,day,{at:'2026-11-30T00:00:00Z',items:[{date:'2026-11-20',title:'event'}]});
 assert.equal(s.calendar.length,30);assert.equal(s.calendar[2].state,'off');assert.equal(s.calendar[3].state,'work');assert.equal(s.calendar[3].event,true);assert.equal(s.calendar[19].event,true);assert.equal(s.calendar[28].state,'actual');assert.equal(s.calendar[28].sales,10000);assert.equal(s.calendar[28].missed,false);const below=fn({}, {rows:[{kind:'乗務',day:'2026-11-29',amount:10000,rides:0}],at:'2026-11-30T00:00:00Z'},p,day,null,{'2026-11-29':20000});assert.equal(below.calendar[28].missed,true);assert.match(s.eventFreshness,/開催未確認/);
});


test('bulk plan protects history and preserves fixed targets and notes',()=>{const html=JSON.parse(src.match(/^const UI=(.*);$/m)[1]);const f=vm.runInNewContext(html.slice(html.indexOf('function validCalendarMonth('),html.indexOf('let calendarPickerYear='))+';bulkPlanDays');const p={target:null,days:{'2026-12-03':{off:false,target:45000,event:'memo'},'2026-12-04':{off:false,target:null}}};const r=f(p,['2026-12-01','2026-12-03','2026-12-04','2026-12-05'],'2026-12','2026-12-03',[{day:'2026-12-04'}],true);assert.equal(r.changed,2);assert.equal(r.plan.days['2026-12-03'].target,45000);assert.equal(r.plan.days['2026-12-03'].event,'memo');assert.equal(r.plan.days['2026-12-04'].off,false);assert.equal(r.plan.days['2026-12-01'],undefined);assert.equal(p.days['2026-12-03'].off,false)});
test('monthly MICE and venue fallback parse and partial results preserve old source',()=>{const p=vm.runInNewContext(src.slice(src.indexOf('const sourceSpec='),src.indexOf('const planPath='))+';({parseMiceCalendar,parseVenueListing,combineCalendarEvents,validCalendarEvents})');const r=p.parseMiceCalendar("<h2>2026年12月</h2><table><tr><th>種別</th><th>期間</th><th>催事名</th><th>主催者</th><th>会場</th><th>人数</th></tr><tr><td>C</td><td>2026.12.03<br>2026.12.04</td><td>模擬会議</td><td>団体</td><td>会場A</td><td>1000</td></tr></table>",2026,12);assert.equal(r.items.length,2);assert.equal(p.parseVenueListing("<h2>2026年12月のイベント一覧</h2><h3>模擬公演</h3><table><tr><th>開催日</th><td>2026年12月20日(日)</td></tr><tr><th>会場</th><td>劇場</td></tr><tr><th>時間</th><td>17:00</td></tr></table>",2026,12).items[0].date,'2026-12-20');const v=p.combineCalendarEvents({items:[{date:'2026-12-05',title:'old',time:'unknown',source:'沖縄コンベンションセンター'}]},[{ok:true,name:'沖縄MICEネットワーク',items:r.items},{ok:false,name:'沖縄コンベンションセンター',items:[]}],'2026-12',Date.parse('2026-11-30T00:00:00Z'));assert.equal(v.items.length,3);assert.equal(v.partial,true);assert.equal(p.validCalendarEvents(v,'2026-12'),true)});


test('tourism calendar selects bounded main-island events with explicit dates',()=>{const p=vm.runInNewContext(src.slice(src.indexOf('const sourceSpec='),src.indexOf('const planPath='))+';({parseTourismCalendar,tourismCalendarURL})');const r=p.parseTourismCalendar("<h1>沖縄のイベント</h1><div>本島南部 那覇市</div><h2><a href=\"/event/123456\">模擬マラソン大会</a></h2><p>2026年12月6日(日)</p><p>奥武山公園</p><div>本島中部 浦添市</div><h2><a href=\"/event/234567\">模擬公演</a></h2><p>2026年12月19日(土)</p><p>国立劇場おきなわ</p><h2>観光ニュース</h2>",2026,12);assert.equal(r.items.length,2);assert.equal(r.items[0].date,'2026-12-06');assert.equal(r.items[1].date,'2026-12-19');assert.match(p.tourismCalendarURL('2028-02'),/2028-02-29$/)});


test('calendar widget supports fixed months and twelve rolling pages without changing action widget modes',()=>{const k=vm.runInNewContext(src.slice(src.indexOf('\nfunction taxiDuty('),src.indexOf('\nconst safeJSON'))+';dutyKit');const day='2026-11-30',months=Array.from({length:12},(_,i)=>k.widgetCalendarMonth('calendar+'+i,day));assert.equal(new Set(months).size,12);assert.equal(months[11],'2027-10');assert.equal(k.widgetCalendarMonth('calendar:2028-02',day),'2028-02');assert.equal(k.widgetMode('large','calendar:2026-12'),'calendar');assert.equal(k.widgetMode('medium','calendar+1'),null);assert.equal(k.widgetRoute({taxiView:'calendar',taxiMonth:'2026-12'}).month,'2026-12');assert.equal(k.widgetRoute({taxiView:'calendar',taxiMonth:'2026-13'}),null);assert.equal(k.widgetRoute({taxiView:'analysis',taxiMonth:'2026-12'}),null)});
test('future calendar month uses that month plans and targets without current-month sales',()=>{const core=JSON.parse(src.match(/^const CORE=(.*);$/m)[1]);const fn=vm.runInNewContext('const CORE='+JSON.stringify(core)+';'+src.slice(src.indexOf('\nfunction taxiWidgetSummary('),src.indexOf('\nif(!config.runsInWidget&&args.widgetAction==null&&typeof args.shortcutParameter',src.indexOf('\nfunction taxiWidgetSummary(')))+';taxiWidgetDetails');const d=fn({}, {rows:[],at:null},{days:{'2026-12-02':{off:true},'2026-12-03':{off:false}}},'2026-11-30',null,{},null,'2026-12',{'2026-12-03':42000});assert.equal(d.calendar.length,31);assert.equal(d.calendar[1].state,'off');assert.equal(d.calendar[2].target,42000);assert.equal(d.calendar[2].sales,null);assert.equal(d.calendarMonth,'2026-12')});


test('control pace and cumulative sales input honor overnight planned cutoff and reject stale day',()=>{const k=vm.runInNewContext(src.slice(src.indexOf('\nfunction taxiDuty('),src.indexOf('\nconst safeJSON'))+';dutyKit');const day='2026-11-30',dep=Date.parse(day+'T17:00:00+09:00'),now=Date.parse('2026-12-01T01:00:00+09:00'),f={mode:'空車',dutyV1:{attendance:new Date(dep).toISOString(),departure:new Date(dep).toISOString()}},p=k.controlPace(f,day,25000,45000,now);assert.equal(p.left,14400000);assert.equal(p.rate,5000);assert.equal(p.remaining,20000);assert.equal(k.controlPace(f,day,35000,45000,now).rate,2500);assert.equal(k.controlPace(f,day,45000,45000,now).rate,0);assert.equal(k.controlPace(f,day,25000,45000,p.end).rate,null);assert.equal(k.controlPace({...f,dutyV1:{...f.dutyV1,return:new Date(now).toISOString()}},day,25000,45000,now).active,false);assert.equal(k.parseControlSales('２５,０００'),25000);assert.equal(k.parseControlSales('0'),0);for(const raw of ['', '-1','1.5','1000001'])assert.equal(k.parseControlSales(raw),null);assert.equal(k.controlSalesAllowed({taxiView:'updateSales',taxiDay:day},day,f,now),true);assert.equal(k.controlSalesAllowed({taxiView:'updateSales',taxiDay:'2026-11-29'},day,f,now),false)});
test('rolling three calendar pages and control parameter preserve existing medium mode',()=>{const k=vm.runInNewContext(src.slice(src.indexOf('\nfunction taxiDuty('),src.indexOf('\nconst safeJSON'))+';dutyKit');assert.equal(k.widgetCalendarMonth('calendar-1','2027-01-01'),'2026-12');assert.equal(k.widgetCalendarMonth('calendar','2027-01-01'),'2027-01');assert.equal(k.widgetCalendarMonth('calendar+1','2027-01-01'),'2027-02');assert.equal(k.widgetMode('extraTall','control'),'control');assert.equal(k.widgetMode('extraTall','calendar-1'),'calendar');assert.equal(k.widgetMode('medium','control'),null)});


test('sales update alert saves cumulative input only and cancels invalid or stale submissions',async()=>{const k=vm.runInNewContext(src.slice(src.indexOf('\nfunction taxiDuty('),src.indexOf('\nconst safeJSON'))+';dutyKit');const native=src.slice(src.indexOf('async function updateWidgetSales('),src.indexOf('async function main()'));const day='2026-11-30',dep=Date.parse(day+'T17:00:00+09:00'),now=Date.parse('2026-12-01T01:00:00+09:00'),q={taxiView:'updateSales',taxiDay:day},initial={mode:'空車',localSales:25000,dutyV1:{attendance:new Date(dep).toISOString(),departure:new Date(dep).toISOString()}};for(const v of [{raw:'35000',choice:0,q,count:1},{raw:'35000',choice:-1,q,count:0},{raw:'1.5',choice:0,q,count:0},{raw:'35000',choice:0,q:{...q,taxiDay:'2026-11-29'},count:0}]){let field=initial,storedField=initial,writes=[];class Alert{addTextField(){return {setNumberPadKeyboard(){}}}addAction(){}addCancelAction(){}textFieldValue(){return v.raw}async presentAlert(){return this.title==='現在の累計売上（円）'?v.choice:0}}const kit={...k,controlSalesAllowed:(q,d,f)=>k.controlSalesAllowed(q,d,f,now)};const run=vm.runInNewContext(native+';updateWidgetSales',{dutyKit:kit,today:day,get field(){return field},get storedField(){return storedField},readTaxiField:()=>storedField,same:(a,b)=>JSON.stringify(a)===JSON.stringify(b),commitTaxi:x=>{field=x;storedField=x;writes.push(x)},currentControl:()=>k.controlPace(field,day,field.localSales,45000,now),Alert,Date:{now:()=>now}});await run(v.q);assert.equal(writes.length,v.count);if(v.count){assert.equal(writes[0].localSales,35000);assert.equal(writes[0].localSalesUpdatedAt,now)}}});


test('tall calendar uses full-height cells and direct date and amount text without spacer compression',()=>{const k=vm.runInNewContext(src.slice(src.indexOf('\nfunction taxiDuty('),src.indexOf('\nconst safeJSON'))+';dutyKit');class Stack{constructor(){this.children=[]}setPadding(){}addSpacer(){}addText(text){const t={text,centerAlignText(){this.centered=true}};this.children.push(t);return t}addStack(){const t=new Stack();this.children.push(t);return t}layoutHorizontally(){}layoutVertically(){}centerAlignContent(){}}const api={ListWidget:Stack,Color:class{constructor(v){this.v=v}},Font:{semiboldSystemFont:x=>x},Size:class{constructor(width,height){Object.assign(this,{width,height})}}},flat=x=>[x,...(x.children||[]).flatMap(flat)],day='2026-11-30',calendar=Array.from({length:31},(_,i)=>({day:'2026-12-'+String(i+1).padStart(2,'0'),state:'work',event:i===25,sales:i===25?27100:null,target:37951,missed:i===25})),f={mode:'営業前'},s={calendar,calendarMonth:'2026-12',control:{active:false,goal:880250}};const c=flat(k.widget(f,day,api,'extraTall',402,s,'calendar')),a=flat(k.widget(f,day,api,'extraTall',402,s,'control'));assert.equal(c.filter(x=>x.url?.includes('taxiDate=')).length,31);assert.ok(c.filter(x=>x.url?.includes('taxiDate=')).every(x=>x.size.height>=80));assert.ok(c.some(x=>x.text==='26'&&x.centered));assert.ok(c.some(x=>x.text==='27,100'&&x.centered&&x.textColor.v==='#FF7777'));assert.ok(c.some(x=>x.text==='37,951'&&x.centered));assert.ok(c.some(x=>x.text==='◆ 実績'));assert.equal(a.filter(x=>x.url?.includes('taxiSlot=')).length,8);assert.ok(a.filter(x=>x.url?.includes('taxiSlot=')).every(x=>x.size.height>43))});


test('native widget action retains appearance and rejects stale, changed and malformed actions',()=>{const k=vm.runInNewContext(src.slice(src.indexOf('\nfunction taxiDuty('),src.indexOf('\nconst safeJSON'))+';dutyKit');const day='2026-11-30',f={mode:'営業前'},id=k.nativeActionId(f,day,0);assert.equal(k.nativeActionRoute(f,day,{id}),'attendance');assert.equal(k.nativeActionRoute({...f,widgetActionRev:1},day,{id}),null);assert.equal(k.nativeActionRoute(f,'2026-12-01',{id}),null);assert.equal(k.nativeActionRoute(f,day,{id:id.replace('attendance','leave')}),null);assert.equal(k.nativeActionRoute(f,day,{id:'bad'}),null);assert.equal(k.nativeActionId(f,day,6),null);assert.equal(k.nativeActionId(f,day,7),null);class Stack{constructor(){this.children=[]}setPadding(){}addSpacer(){}addText(text){const t={text};this.children.push(t);return t}addStack(){const t=new Stack();this.children.push(t);return t}layoutHorizontally(){}layoutVertically(){}centerAlignContent(){}setAction(label,o){this.action={label,...o}}}const api={ListWidget:Stack,Color:class{},Font:{semiboldSystemFont:x=>x},Size:class{constructor(width,height){Object.assign(this,{width,height})}}},flat=x=>[x,...(x.children||[]).flatMap(flat)];for(const [family,summary,param] of [['medium',null,null],['extraTall',{control:{}},'control']]){const nodes=flat(k.widget(f,day,api,family,402,summary,param)),actions=nodes.filter(x=>x.action);assert.equal(actions.length,6);assert.ok(actions.every(x=>!x.url));assert.equal(actions.map(x=>k.nativeActionRoute(f,day,x.action)).join(','),'attendance,departure,return,leave,break,research');assert.equal(nodes.filter(x=>x.url?.includes('taxiSlot=')).length,2)}});


test('research refreshes three JST calendar months with partial and retained caches and cross-month upcoming events',async()=>{const now=Date.parse('2026-11-30T15:01:00Z'),old={month:'2026-11',at:'2026-11-29T00:00:00Z',items:[{date:'2026-11-30',title:'既存',time:'不明'}]},map=new Map([['yos-taxi-events-v1-2026-11.json',old]]),pending=new Set(),valid=(v,m)=>!!v&&v.month===m&&Array.isArray(v.items);const deps={fm:{libraryDirectory:()=>'',joinPath:(a,b)=>b,fileExists:p=>pending.has(p)||map.has(p)},readLocal:(p,v)=>v(map.get(p))?map.get(p):null,writeLocal:(p,v)=>map.set(p,v),same:(a,b)=>JSON.stringify(a)===JSON.stringify(b),validCalendarMonth:m=>/^(20\d\d|2100)-\d\d$/.test(m),validCalendarEvents:valid,fetchMonthlyEvents:async(m,o)=>m==='2026-11'?{value:null,error:true}:{value:{month:m,at:new Date(now).toISOString(),items:[{date:m+'-01',title:m+' 催事',time:'未確認'}],partial:m==='2027-01'},error:m==='2027-01'},sourceResult:(id,status,summary,at,pub,items)=>({id,status,summary,items}),Date:class extends Date{static now(){return now}}};const fn=vm.runInNewContext(src.slice(src.indexOf('function researchCalendarMonths('),src.indexOf('\nasync function collectResearch('))+';({getEvents,refreshCalendarEvents,researchCalendarMonths})',deps);assert.equal(fn.researchCalendarMonths(Date.parse('2026-12-31T15:01:00Z')).join(','),'2026-12,2027-01,2027-02');const v=await fn.getEvents();assert.equal(v.calendarMonths.map(x=>x.month).join(','),'2026-11,2026-12,2027-01');assert.equal(v.calendarMonths.map(x=>x.status).join(','),'retained,saved,partial');assert.equal(v.calendarSaved,2);assert.equal(v.calendarComplete,1);assert.equal(map.get('yos-taxi-events-v1-2026-11.json'),old);assert.equal(v.items.length,1);assert.ok(v.items.some(x=>x.title==='2026-12 催事'));pending.add('yos-taxi-events-v1-2026-12.json.pending');const blocked=await fn.refreshCalendarEvents('2026-12',true);assert.ok(blocked.error&&!blocked.updated)});


test('AION learning reader validates newest bounded evidence and does not expose extra commands',()=>{const k=vm.runInNewContext(src.slice(src.indexOf('function validateAionLearning('),src.indexOf('\nasync function collectResearch('))+';({validateAionLearning,parseAionLearningBlocks})');const now=Date.parse('2026-01-10T00:00:00Z'),v={schema:'yos_taxi_aion_learning_v1',revision:1,reviewedOn:'2026-01-10',validThrough:'2026-01-24',from:'2026-01-01',through:'2026-01-09',rides:10,gaps:8,long30:3,status:'hypothesis',basis:'synthetic',advice:'test',effect:'unmeasured'},b=x=>({type:'code',code:{rich_text:[{plain_text:JSON.stringify(x)}]}}),p=x=>k.parseAionLearningBlocks({results:x},now);assert.equal(p([b(v)]).revision,1);assert.equal(p([b({...v,through:'2026-01-11'}),b(v)]),null);assert.equal(p([b({...v,validThrough:'2026-02-01'})]),null);assert.equal(p([b({...v,long30:9})]),null);assert.equal(p([b({...v,reviewedOn:'2026-01-11'})]),null);assert.equal(p([b({...v,status:'execute'})]),null);assert.equal(Object.hasOwn(p([b({...v,command:'unsafe'})]),'command'),false);assert.equal(p([]),null);assert.equal(p([b({...v,revision:2}),b(v)]).revision,2)});


test('confirmed Nov 30 widget target stays separate from monthly shortfall',()=>{
 const html=JSON.parse(src.match(/^const UI=(.*);$/m)[1]);
 const begin=html.indexOf('const taxiHolidays='),end=html.indexOf('let calendarMonth=',begin);
 assert.ok(begin>=0&&end>begin);
 const allocate=vm.runInNewContext(html.slice(begin,end)+';taxiMonthlyTargets');
 const day='2026-11-30',rows=[{day:'2026-11-28',amount:119750}];
 const plan={days:{[day]:{off:false,target:null}}};
 const a=allocate('2026-11',day,plan,rows,null);
 assert.equal(a.remaining,880250);
 assert.equal(a.targets[day],28000,'day target must not be monthly shortfall');
 assert.equal(a.shortfall,852250,'monthly shortfall remains separately visible');
 assert.equal(allocate('2026-11',day,{days:{[day]:{off:false,target:32000}}},rows,null).targets[day],32000,'explicit calendar target wins');
 assert.equal(allocate('2026-11',day,plan,rows,35000).targets[day],35000,'user entry wins');
 assert.equal(allocate('2026-11',day,{days:{[day]:{off:true,target:null}}},rows,null).targets[day],0,'off day is not overwritten');
});

test('control widget handles Nov 30 18:00 to Dec 1 06:00 and predeparture reference',()=>{
 const start=src.indexOf(' function controlPace('),end=src.indexOf(' function parseControlSales(',start);
 assert.ok(start>=0&&end>start);
 const pace=vm.runInNewContext(src.slice(start,end)+';controlPace');
 const now=Date.parse('2026-11-30T18:25:00+09:00');
 const p=pace({mode:'営業前'},'2026-11-30',null,28000,now);
 assert.equal(p.pending,true);
 assert.equal(p.end,Date.parse('2026-12-01T05:30:00+09:00'));
 assert.equal(p.left,665*60000);
 assert.equal(p.remaining,28000);
 assert.equal(p.rate,2527);
 assert.equal(p.sales,null,'unrecorded sales remain unknown');
 assert.equal(p.plannedBreak,null,'rest must not be guessed');
 const duty={mode:'空車',dutyV1:{attendance:'2026-11-30T18:00:00+09:00',departure:'2026-11-30T19:00:00+09:00'}};
 const after=Date.parse('2026-11-30T20:00:00+09:00');
 assert.equal(pace(duty,'2026-11-30',10000,28000,after).rate,1895);
 assert.equal(pace({...duty,breakMinutes:60},'2026-11-30',10000,28000,after).rate,2118);
 assert.equal(pace({...duty,mode:'休憩中'},'2026-11-30',10000,28000,after).state,'休憩中','existing break-state label remains');
 assert.equal(pace({mode:'営業前'},'2026-11-29',null,28000,now).left,null,'no invented plan on other dates');
 assert.equal(pace({mode:'終了',dutyV1:{return:'2026-11-30T23:00:00+09:00'}},'2026-11-30',10000,28000,now).state,'営業終了');
});

test('control widget keeps native eight operations and separates month data in UI',()=>{
 const kit=src.slice(src.indexOf('function taxiKit('),src.indexOf('function validField('));
 assert.match(kit,/const actions=\["attendance","departure","return","leave","break","research","photo","management"\]/);
 assert.match(kit,/icons=\["person.crop.circle","car.fill","arrow.uturn.left","door.right.hand.open","cup.and.saucer.fill","magnifyingglass","doc.text","gearshape"\]/);
 assert.match(kit,/月間不足 .*日商とは別/);
 assert.match(kit,/w\.addSpacer\(tall\?8:4\);drawActions\(\)/);
 assert.doesNotMatch(kit.slice(kit.indexOf('function panelWidget'),kit.indexOf('}else if(mode==="calendar")')),/勤務予定の目安・法定上限ではない|休憩未設定・時給は控除前/);assert.match(kit,/centered\(lr,widgetActionLabel\(f,act,i,s\)/);
});

test('custom shift return buffer preserves overnight and same-day schedules',()=>{const pace=vm.runInNewContext(src.slice(src.indexOf(' function controlPace('),src.indexOf(' function parseControlSales('))+';controlPace');const day='2026-12-02',now=Date.parse(day+'T19:00:00+09:00');const p=pace({},day,0,28000,now,{shiftStart:'19:00',shiftEnd:'07:00'});assert.equal(p.end,Date.parse('2026-12-03T06:30:00+09:00'));assert.equal(p.rate,2435);const q=pace({},day,0,28000,Date.parse(day+'T08:00:00+09:00'),{shiftStart:'08:00',shiftEnd:'17:00'});assert.equal(q.left,510*60000);assert.equal(pace({},day,0,28000,now,{off:true,shiftStart:'19:00',shiftEnd:'07:00'}).pending,false)});

test('analysis diagnosis preserves uncertainty and missing data',()=>{const html=JSON.parse(src.match(/^const UI=(.*);$/m)[1]);const fn=vm.runInNewContext(html.slice(html.indexOf('function taxiAnalysisDiagnosis('),html.indexOf('function render(){'))+';taxiAnalysisDiagnosis',{yen:v=>'¥'+v,pct:v=>(v*100).toFixed(1)+'%'});assert.match(fn({days:[]})[0],/未取得/);const result=fn({days:[{}],hourly:2489,dutyMinutes:2124,kmRate:.512,timeRate:.408,gaps:57,gap30:10,channels:{GO:{amount:67700}},total:119750}).join(' ');assert.match(result,/17\.5%/);assert.match(result,/56\.5%/);assert.match(result,/純空車時間ではありません/);assert.match(result,/優劣を断定しません/)});
test('report offers sales and photo without replacing confirmed report',()=>{const n=src.slice(src.indexOf('async function updateWidgetSales('),src.indexOf('async function runNativeWidgetAction('));assert.match(n,/setNumberPadKeyboard/);assert.match(n,/写真を撮る/);assert.match(n,/写真を選ぶ/);assert.match(n,/ShareSheet\.present/);assert.match(n,/commitTaxi\(\{\.\.\.field,localSales:value/)});

test('matched evidence metrics align denominators across midnight and exclude training',()=>{const html=JSON.parse(src.match(/^const UI=(.*);$/m)[1]),core=JSON.parse(src.match(/^const CORE=(.*);$/m)[1]);const fn=vm.runInNewContext(core+'\n'+html.slice(html.indexOf('function taxiEvidenceMetrics('),html.indexOf('function taxiAnalysisDiagnosis('))+';taxiEvidenceMetrics');const day={day:'2026-11-30',start:'23:00',end:'02:00',matched:true,actual:30,duty:180,amount:3000};const rides=[{day:day.day,number:1,pickup:'23:10',dropoff:'23:30',dropoffArea:'A',amount:1000},{day:day.day,number:2,pickup:'00:10',dropoff:'00:20',amount:2000}];const e=fn({days:[day],rides});assert.equal(e.rideRate,2/3);assert.equal(e.intervalAverage,40);assert.equal(e.long30,1);assert.equal(e.areaCount,1);assert.equal(e.hours[0].minutes,60);assert.equal(e.hours[0].sales,2000);assert.equal(fn({days:[day],rides:[{...rides[0],quality:'研修同乗'},rides[1]]}).days,0);assert.equal(fn({days:[day],rides:[rides[0],{...rides[1],number:3}]}).intervals,0);assert.equal(fn({days:[],rides:[]}).rideRate,null)});

test('month-specific sales goals preserve legacy plans and drive allocation and widget summary',()=>{
 const html=JSON.parse(src.match(/^const UI=(.*);$/m)[1]);
 const allocate=vm.runInNewContext(html.slice(html.indexOf('const taxiHolidays='),html.indexOf('let calendarMonth='))+';taxiMonthlyTargets');
 const p={target:50000,days:{'2026-12-02':{off:true,target:null},'2026-12-04':{off:false,target:60000}},monthlyGoals:{'2026-12':1500000,'2027-01':1800000}};
 const d=allocate('2026-12','2026-12-01',p,[],null);
 assert.equal(d.monthGoal,1500000);assert.equal(d.allocated,1500000);assert.equal(d.targets['2026-12-02'],0);assert.equal(d.targets['2026-12-04'],60000);
 assert.equal(allocate('2027-01','2027-01-01',p,[],null).monthGoal,1800000);
 assert.equal(allocate('2026-11','2026-11-01',p,[],null).monthGoal,1000000);
 const core=JSON.parse(src.match(/^const CORE=(.*);$/m)[1]);
 const summary=vm.runInNewContext('const CORE='+JSON.stringify(core)+';'+src.slice(src.indexOf('\nfunction taxiWidgetSummary('),src.indexOf('\nif(!config.runsInWidget&&args.widgetAction==null&&typeof args.shortcutParameter',src.indexOf('\nfunction taxiWidgetSummary(')))+';taxiWidgetSummary');
 const v=summary({}, {rows:[{kind:'乗務',day:'2026-12-01',amount:30000,rides:0}],at:'2026-12-01T00:00:00Z'},p,'2026-12-02');
 assert.equal(v.monthGoal,1500000);assert.equal(v.monthRemaining,1470000);assert.equal(v.progress,2);
});

 test('widget action reports saved or rejected tap without changing button order and return does not wait for network',()=>{const k=vm.runInNewContext(src.slice(src.indexOf('\nfunction taxiDuty('),src.indexOf('\nconst safeJSON'))+';dutyKit');const day='2026-12-01',f={mode:'営業前'},id=k.nativeActionId(f,day,0);assert.equal(k.widgetActionSlot(f,day,{id}),0);assert.equal(k.widgetActionSlot(f,'2026-12-02',{id}),null);assert.equal(k.nativeActionRoute({...f,widgetActionRev:1},day,{id}),null);assert.match(k.widgetActionLabel(f,'attendance',0,{widgetNoticeSlot:0,widgetNotice:'出勤を保存しました'}),/✓$/);assert.match(k.widgetActionLabel(f,'attendance',0,{widgetNoticeSlot:0,widgetNotice:'古い操作・再表示後に確認'}),/確認$/);assert.equal(k.widgetActionLabel(f,'departure',1,{widgetNoticeSlot:0,widgetNotice:'出勤を保存しました'}),k.label('departure'));assert.equal(k.widgetActionActive({mode:'休憩中'},'break'),true);assert.equal(k.widgetActionActive({mode:'空車'},'break'),false);assert.doesNotMatch(src.slice(src.indexOf('async function runNativeWidgetAction('),src.indexOf('async function main(')),/await sync\(month\)/)});

test('research save failure never shows completed tap feedback',()=>{const k=vm.runInNewContext(src.slice(src.indexOf('\nfunction taxiDuty('),src.indexOf('\nconst safeJSON'))+';dutyKit');assert.notEqual(k.widgetActionLabel({},'research',5,{widgetNoticeSlot:5,widgetNotice:'リサーチ保存失敗・本体で確認'}),'調査済')});


test('iPhone fullscreen uses safe areas, readable type and preserved sales order',()=>{const html=JSON.parse(src.match(/^const UI=(.*);$/m)[1]);assert.match(src,/web\.present\(true\)/);assert.match(html,/padding-top:env\(safe-area-inset-top,0px\)/);assert.match(html,/font-size:clamp\(52px,14vw,64px\)/);assert.match(html,/\.dutyGrid button,\.dutyTools button\{min-height:48px/);assert.match(html,/salesViewport/);assert.match(html,/salesMeasure/);const render=html.slice(html.indexOf('function render(){'),html.indexOf("}else if(tab==='カレンダー')"));assert.match(render,/cockpitSales\(todaySales,goal,pace\)\+todayBlocks\(\)/);const sales=html.slice(html.indexOf('function cockpitSales('),html.indexOf('function cockpitResearch('));const ordered=['class="hero todayHero"','id="todaySales"','id="taxiCurrentRateLive"','id="taxiLeftLive"','id="taxiNeedRateLive"'];let cursor=-1;for(const token of ordered){const index=sales.indexOf(token,cursor+1);assert.ok(index>cursor,token);cursor=index}const duty=html.slice(html.indexOf('function dutyPanel()'),html.indexOf('function updateTodayTimer()'));for(const token of ["btn('duty:break'","btn('wait'","btn('photo'",'id="todayElapsed"','id="todayRest"','id="todayWait"','data-act="settings"','data-act="report"'])assert.ok(duty.includes(token),token);assert.match(html,/\['営業','カレンダー','分析','リサーチ'\]/);assert.match(html,/給与見込み・参考/)});
