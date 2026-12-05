import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const source=readFileSync(new URL('../scriptable/Self.js',import.meta.url),'utf8');
const start=source.indexOf('function createSelfMissionStore('),end=source.indexOf('\nfunction nativeMissionIO(',start);
const store=new Function(source.slice(start,end)+'\nreturn createSelfMissionStore;')();
function harness(){
 let date="2026-11-30",seq=0;const files=new Map();
 const io={list:()=>[...files.keys()],read:n=>files.get(n),token:()=>("token000"+(++seq)),writeNew(n,s){if(files.has(n))throw Error("collision");files.set(n,s)}};
 const api=store(io,()=>date);
 const read=()=>api.perform({action:"mission-read",date}).record;
 const toggle=(id,legacyStatus="verified",expected=read())=>api.perform({action:"mission-toggle",date,id,expectedRevision:expected.revision,expectedChecks:expected.checks,legacyStatus}).record;
 return {files,io,api,read,toggle,date:d=>date=d};
}
test('Self daily checks preserve old state and undo',()=>{const h=harness();assert.deepEqual(h.read(),{date:'2026-11-30',revision:0,checks:[]});assert.equal(h.files.size,0);assert.deepEqual(h.toggle('morning','verified',{revision:0,checks:['uv']}).checks,['uv','morning']);assert.deepEqual(store(h.io,()=>'2026-11-30').perform({action:'mission-read',date:'2026-11-30'}).record.checks,['uv','morning']);assert.deepEqual(h.toggle('morning').checks,['uv']);assert.throws(()=>h.toggle('night','verified',{revision:1,checks:['uv','morning']}));assert.equal(h.files.size,2);h.date('2026-12-01');assert.deepEqual(h.read().checks,[]);assert.equal(h.files.size,2)});
test('Self rejects invalid and conflicting daily records',()=>{const h=harness();assert.throws(()=>h.toggle('bad'));assert.throws(()=>h.toggle('morning','invalid'));assert.throws(()=>h.toggle('morning','unavailable',{revision:0,checks:['uv']}));h.toggle('morning','unavailable');const [name,raw]=[...h.files][0];h.files.set(name.replace('token0001','token0002'),raw);assert.throws(()=>h.read());assert.equal(h.files.size,2)});
test('Self save errors are not reported as success',()=>{const h=harness();h.io.writeNew=()=>{throw Error('write')};assert.throws(()=>h.toggle('uv'));assert.equal(h.files.size,0);h.io.writeNew=(n,s)=>h.files.set(n,s+' ');assert.throws(()=>h.toggle('uv'))});
test('Self retains mission key and five tab interface',()=>{const a=source.indexOf('const HTML=')+11,z=source.indexOf(';\nfunction createSelfMissionStore',a);const html=JSON.parse(source.slice(a,z));for(const id of ['today','photo','body','care','plan'])assert.ok(html.includes('id="'+id+'"'));assert.ok(html.includes('YOS_SELF_PRIVATE_PREVIEW_CHECKS_V2:'));assert.ok(html.includes("row.addEventListener('click',()=>toggleMission"));assert.ok(html.includes('#missionCard [data-mission].done{background:#14181e}'));const block=html.slice(html.indexOf('id="missionCard"'),html.indexOf('id="missionNote"'));assert.equal((block.match(/data-open="care"/g)||[]).length,0);for(const m of html.matchAll(/<script>([\s\S]*?)<\/script>/g))new Function(m[1]);});

test('90DAY uses existing history without treating missing days as zero',()=>{
 const h=harness();h.date('2026-11-18');h.toggle('morning');h.toggle('morning');h.date('2026-11-19');h.toggle('uv');h.date('2026-11-30');
 const query={action:'mission-history',start:'2026-11-18',end:'2027-02-15'};
 const days=h.api.perform(query).days;
 assert.equal(days.length,13);assert.deepEqual(days[0],{date:'2026-11-18',state:'recorded',checks:[]});assert.equal(days[1].checks[0],'uv');assert.deepEqual(days[2],{date:'2026-11-20',state:'unrecorded',checks:null});assert.equal(h.files.size,3);
 const pair=[...h.files].find(([key])=>key.startsWith('2026-11-19.'));h.files.set('2026-11-19.0001.duplicate1.json',pair[1]);assert.equal(h.api.perform(query).days[1].state,'unconfirmed');assert.equal(h.api.perform(query).days[0].state,'recorded');
 assert.throws(()=>h.api.perform({...query,end:'2027-02-14'}));assert.throws(()=>h.api.perform({action:'mission-toggle',date:'2026-11-18',id:'night',expectedRevision:2,expectedChecks:[],legacyStatus:'verified'}));
 h.date('2027-03-01');assert.equal(h.api.perform(query).days.length,90);
});
test('Self notification preview is silent for uncertain or completed records and never sends',()=>{
 const a=source.indexOf('function selfNotificationPreview('),b=source.indexOf('\nasync function main()',a),preview=new Function(source.slice(a,b)+'\nreturn selfNotificationPreview;')();
 const q={mode:'self-notification-preview-v1',driving:false,sleeping:false,focusVerified:true,deliveredIds:[]},today=()=> '2026-11-30',read=()=>({date:today(),revision:1,checks:['uv']});
 assert.deepEqual(preview(q,read,today),{status:'candidate',send:false,requiresCommonRouter:true,id:'self-daily:2026-11-30',title:'今日のヒント',body:'新しい内容があります。',sound:false});
 for(const change of [{driving:true},{sleeping:true},{focusVerified:false},{deliveredIds:['self-daily:2026-11-30']},{deliveredIds:null}])assert.equal(preview({...q,...change},read,today).status,'silent');
 assert.equal(preview(q,()=>({date:today(),revision:0,checks:[]}),today).status,'silent');assert.equal(preview(q,()=>({date:today(),revision:4,checks:['morning','uv','walk','night']}),today).reason,'complete');
 assert.equal(preview(q,()=>{throw Error('read')},today).status,'silent');
});
test('Clarity capture candidate classification and canonical readback states',async()=>{
 const a=source.indexOf('function createSelfBridge('),b=source.indexOf('\nif(typeof module',a),makeBridge=new Function(source.slice(a,b)+'\nreturn createSelfBridge;')();
 const x=source.indexOf('function createSelfCaptureWriter('),y=source.indexOf('\nif(typeof module',x),makeWriter=new Function(source.slice(x,y)+'\nreturn createSelfCaptureWriter;')();
 const c={id:'clarity:test01',at:'2026-11-30T09:00:00+09:00',raw:'洗顔について相談'},bridge=makeBridge(()=>{}, {tasks:[]});
 assert.equal(bridge.classify(c.raw),'身だしなみ');assert.equal(bridge.classify('洗顔と服装'),'複数の候補');assert.equal(bridge.classify('タクシーの売上'),'');
 const cfg={self:'abcd',source:'efgh'};let blocks=[],writes=0,fail=false;const api=async(path,method)=>{if(method==='PATCH')writes++;if(fail)throw Error('fail');if(path.startsWith('pages/'))return {id:cfg.self,parent:{data_source_id:cfg.source},properties:{'やること':{title:[{plain_text:'Self｜外見の大解剖'}]}}};return {results:blocks,has_more:false}};
 const writer=makeWriter(api,cfg,bridge);
 assert.equal((await writer.status([c]))[0].saveState,'candidate');
 const expected='[YOS-Self-Clarity:'+c.id+']\nClarity 原文（本人確認済み・実施判定なし）\n'+c.at+'\n'+c.raw;
 const block={type:'paragraph',paragraph:{rich_text:[{plain_text:expected}]}};
 blocks=[block];assert.equal((await writer.status([c]))[0].saveState,'saved');blocks.push(block);assert.equal((await writer.status([c]))[0].saveState,'conflict');fail=true;assert.equal((await writer.status([c]))[0].saveState,'unconfirmed');assert.equal(writes,0);
});
test('Album references existing PHOTO storage and bounds dates to the verified program',()=>{
 const a=source.indexOf('const HTML=')+11,z=source.indexOf(';\nfunction createSelfMissionStore',a),html=JSON.parse(source.slice(a,z));
 assert.ok(html.includes('id="selfHistoryDialog"'));assert.ok(html.includes('action:\'mission-history\''));assert.ok(html.includes('x.shootDate>=d.start&&x.shootDate<=d.end&&x.shootDate<=today'));assert.ok(html.includes('const blob=await getBlob(r)'));assert.ok(html.includes('URL.revokeObjectURL(albumURL)'));assert.ok(html.includes("c.saveState==='candidate'"));assert.ok(html.includes("保存済"));
});

test('Clarity actual bridge formats: new space headers, old dots, Share metadata and exact chunks',()=>{
 const a=source.indexOf('function createSelfBridge('),b=source.indexOf('\nif(typeof module',a),bridge=new Function(source.slice(a,b)+'\nreturn createSelfBridge;')()(()=>{}, {tasks:[]});
 const p=x=>({type:'paragraph',paragraph:{rich_text:[{plain_text:x}]}}),d={type:'divider'},at='2026-11-30T00:00:00.000Z';
 const input=[p(at+' · Clarity Text · clarity:sample01'),p('  洗顔について'),p('相談  '),d,p(at+' · Clarity.Voice · clarity:sample02'),p('眉毛を整える'),d,p(at+' · Clarity Share · share:sample03 · source=text'),p('髪型の資料'),d];
 const out=bridge.extract(input);
 assert.equal(out.length,3);assert.equal(out.find(x=>x.id==='clarity:sample01').raw,'  洗顔について相談  ');assert.equal(out.find(x=>x.id==='clarity:sample02').raw,'眉毛を整える');assert.equal(out.find(x=>x.id==='share:sample03').raw,'髪型の資料');
 assert.equal(bridge.extract([p(at+' · Memo · clarity:sample04 洗顔の相談')]).length,1);
 assert.equal(bridge.extract([p(at+' · Clarity Text · clarity:sample01'),p('洗顔の相談')]).length,0);
 assert.equal(bridge.extract([p(at+' · Clarity Text · clarity:sample01'),p('洗顔'),p('あ'.repeat(1500)),d]).length,0);
 assert.equal(bridge.extract([...input,...input.slice(0,4)]).some(x=>x.id==='clarity:sample01'),false);
 assert.equal(bridge.extract([p(at+' · Clarity Share · share:sample03 · source=unknown'),p('髪型'),d]).length,0);
});
test('Photo comparison uses distinct dated same-category originals; conditions remain unconfirmed',()=>{
 const a=source.indexOf('const HTML=')+11,b=source.indexOf(';\nfunction createSelfMissionStore',a),html=JSON.parse(source.slice(a,b));
 const x=html.indexOf('function selfPhotoComparison('),y=html.indexOf('\nconst comparisonLoads',x),compare=new Function(html.slice(x,y)+'\nreturn selfPhotoComparison;')();
 const records=[{id:'a',category:'顔正面',shootDate:'2026-11-18'},{id:'b',category:'顔正面',shootDate:'2026-11-29'},{id:'c',category:'顔側面',shootDate:'2026-11-30'},{id:'d',category:'顔正面',shootDate:''},{id:'e',category:'顔正面',shootDate:'2026-12-01'},{id:'f',category:'顔正面',shootDate:'2026-11-18'}],today='2026-11-30';
 const before=JSON.stringify(records);assert.deepEqual(compare(records,'','',today),{state:'candidate',a:'a',b:'b',days:11,category:'顔正面'});
 assert.equal(compare(records,'a','c',today).state,'mismatch');assert.equal(compare(records,'a','a',today).state,'unconfirmed');assert.equal(compare(records,'a','e',today).state,'unconfirmed');assert.equal(compare(records,'a','f',today).state,'mismatch');assert.equal(compare(records,'a','d',today).state,'unconfirmed');
 assert.equal(compare([...records,records[0]],'a','b',today).state,'unconfirmed');assert.equal(JSON.stringify(records),before);
 assert.ok(html.includes("本人が同条件を確認済み"));assert.ok(html.includes("比較だけに有効"));assert.ok(html.includes("comparisonReady[id]=key"));assert.ok(html.includes("comparisonLoads[id]===seq"));
});

test('Clarity modern envelope never interprets embedded headers as a second receipt',()=>{
 const a=source.indexOf('function createSelfBridge('),b=source.indexOf('\nif(typeof module',a),bridge=new Function(source.slice(a,b)+'\nreturn createSelfBridge;')()(()=>{}, {tasks:[]});
 const p=x=>({type:'paragraph',paragraph:{rich_text:[{plain_text:x}]}}),d={type:'divider'},at='2026-11-30T00:00:00.000Z';
 const out=bridge.extract([p(at+' · Clarity Text · clarity:outer001'),p('洗顔'),p(at+' · Clarity Text · clarity:nested01'),p('髪型'),d,p(at+' · Clarity Text · clarity:valid001'),p('歯磨き'),d]);
 assert.deepEqual(out.map(x=>x.id),['clarity:valid001']);
 assert.equal(bridge.extract([p(at+' · Clarity Text · clarity:outer001'),p('洗顔'),p(at+' · Clarity.Text · clarity:nested01'),p('髪型')]).length,0);
});
