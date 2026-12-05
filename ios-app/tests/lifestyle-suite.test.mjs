import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
const src=fs.readFileSync(new URL('../scriptable/YOS LIFESTYLE.js',import.meta.url),'utf8');
const api=new Function(src.split('// __RUN__')[0]+'\nreturn {readCalendar,readTasks,projectTask,readTheme,makeHandler,safeJSON,calendarWindow,ROUTES,resolveTaskSource,HTML,lifeHomeCheck,runLifeHomeCheck};')();
const source='aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee';
const keychain={contains:k=>k==='YOS_NOTION_INTEGRATION_TOKEN',get:()=> 'mock-only'};
const row=(i,state='次にやる',due='2026-11-24')=>({id:i.toString(16).padStart(32,'0'),properties:{'やること':{title:[{plain_text:'test'}]},'状態':{select:{name:state}},'期限':{date:{start:due}}}});
function reqFactory(pages){let i=0;return class{constructor(url){assert.equal(url,'https://api.notion.com/v1/data_sources/'+source+'/query')}async loadJSON(){assert.equal(this.method,'POST');assert.equal(this.headers.Authorization,'Bearer mock-only');const p=pages[i++];this.response={statusCode:p.http??200};return p}}}
test('fixed public candidate bytes, approved art and no private identifiers',()=>{assert.equal(crypto.createHash('sha256').update(src).digest('hex'),'e6abda94f6ac33ee9ce865f4e61736a60f611d5c0ef2bd0a1185ead264742cdc');assert.match(api.HTML,/data:image\/png;base64,/);assert.doesNotMatch(src,/app\.notion\.com\/p\/|\b[0-9a-f]{32}\b|\b[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}\b|\bsk-[A-Za-z0-9_-]{16,}|\bgh[pousr]_[A-Za-z0-9]{20,}|\bBearer\s+[A-Za-z0-9._~+/=-]{16,}/i)});
test('JST boundary',()=>assert.equal(api.calendarWindow(new Date('2026-11-24T16:00:00Z'))[0].toISOString(),'2026-11-24T15:00:00.000Z'));
test('calendar dedupe',async()=>{const e={identifier:'x',title:'test',startDate:new Date('2026-11-24T15:00Z'),endDate:new Date('2026-11-24T16:00Z')};const r=await api.readCalendar(new Date(),{between:async()=>[e,e]});assert.equal(r.state,'ok');assert.equal(r.events.length,1)});
test('calendar denied',async()=>assert.deepEqual(await api.readCalendar(new Date(),{between:async()=>{throw Error()}}),{state:'error',events:[]}));
test('Notion disconnected',async()=>assert.equal((await api.readTasks({contains:()=>false},null,source)).state,'unavailable'));
test('Notion pagination',async()=>{const r=await api.readTasks(keychain,reqFactory([{results:[row(1)],has_more:true,next_cursor:'p2'},{results:[row(2,'完了')],has_more:false}]),source);assert.equal(r.state,'ok');assert.equal(r.tasks.length,2);assert.ok(!JSON.stringify(r).includes('mock-only'))});
test('HTTP rejection',async()=>assert.deepEqual(await api.readTasks(keychain,reqFactory([{http:403}]),source),{state:'error',tasks:[]}));
test('duplicate record rejection',async()=>assert.deepEqual(await api.readTasks(keychain,reqFactory([{results:[row(1),row(1)],has_more:false}]),source),{state:'error',tasks:[]}));
test('invalid state rejected',async()=>assert.equal((await api.readTasks(keychain,reqFactory([{results:[row(1,'invalid')],has_more:false}]),source)).state,'error'));
test('HTML escaping',()=>assert.ok(!api.safeJSON({title:'</script><script>'}).includes('<')));
test('fixed routing and theme persistence',async()=>{const map=new Map(),k={set:(k,v)=>map.set(k,v),get:k=>map.get(k),contains:k=>map.has(k)},opened=[],evals=[];const h=api.makeHandler({evaluateJavaScript:s=>evals.push(s)},k,{open:u=>opened.push(u)});assert.equal(h({url:'https://yos-lifestyle.invalid/theme/cream'}),false);assert.equal(api.readTheme(k).theme,'cream');assert.equal(h({url:'https://yos-lifestyle.invalid/open/daystream'}),false);assert.equal(opened[0],api.ROUTES.daystream);for(const url of ['https://evil.example','https://yos-lifestyle.invalid/open/constructor','https://yos-lifestyle.invalid/open/taxiWeb?x=1','https://yos-lifestyle.invalid/theme/bad'])assert.equal(h({url}),false);assert.equal(opened.length,1);await Promise.resolve();assert.ok(evals.includes('nativeThemeResult(true,"cream")'))});
test('bad dates rejected',()=>{assert.throws(()=>api.projectTask(row(3,'次にやる','2026-02-30')));assert.throws(()=>api.projectTask(row(3,'次にやる','2026-13-01')))});
test('bad identifier rejected',()=>assert.throws(()=>api.projectTask({...row(3),id:'-'.repeat(36)})));
test('mixed date precision rejected',()=>{const r=row(4,'次にやる','2026-11-24');r.properties['期限'].date.end='2026-11-24T18:00:00+09:00';assert.throws(()=>api.projectTask(r))});
test('pagination cap fails closed',async()=>{const p=Array.from({length:4},(_,i)=>({results:[row(i+1)],has_more:true,next_cursor:'page'+(i+1)}));assert.deepEqual(await api.readTasks(keychain,reqFactory(p),source),{state:'error',tasks:[]})});
const fm=raw=>({documentsDirectory:()=>'/mock',joinPath:(a,b)=>a+'/'+b,fileExists:()=>raw!=null,readString:()=>raw});
const manager=(a,b)=>({iCloud:()=>fm(a),local:()=>fm(b)});
const line="const SOURCE='"+source+"';";
test('reuse device configuration without publication',async()=>{assert.equal(await api.resolveTaskSource(manager(line,null)),source);assert.equal(await api.resolveTaskSource(manager(line,line)),source)});
test('conflicting device sources fail closed',async()=>assert.equal(await api.resolveTaskSource(manager(line,"const SOURCE='11111111-2222-3333-4444-555555555555';")),null));
test('missing device source makes no network request',async()=>{assert.equal(await api.resolveTaskSource(manager(null,null)),null);assert.equal(await api.resolveTaskSource(manager('const SOURCE="invalid";',null)),null);let count=0;class NoRequest{constructor(){count++;throw Error()}}assert.deepEqual(await api.readTasks(keychain,NoRequest,null),{state:'unavailable',tasks:[]});assert.equal(count,0)});

test('LIFE uses explicit manual home window and refuses uncertain calendar',()=>{
 const now=Date.parse('2026-11-30T04:00:00Z'),range=api.calendarWindow(new Date(now)).map(x=>x.getTime()),ok={state:'ok',events:[]};
 assert.equal(api.lifeHomeCheck(ok,range,now,now,now).status,'ready');
 for(const e of [{start:new Date(now-60000).toISOString(),end:new Date(now+60000).toISOString(),allDay:false},{start:'2026-11-29T15:00:00.000Z',end:'2026-11-30T15:00:00.000Z',allDay:true}])assert.equal(api.lifeHomeCheck({state:'ok',events:[e]},range,now,now,now).status,'unconfirmed');
 assert.equal(api.lifeHomeCheck({state:'error',events:[]},range,now,now,now).status,'unconfirmed');
 assert.equal(api.lifeHomeCheck(ok,range,now,now,now+120000).status,'unconfirmed');
 assert.equal(api.lifeHomeCheck(ok,[now,now+60000],now,now,now).status,'unconfirmed');
});
test('LIFE native request is fixed and rejects query parameters',async()=>{
 let checks=0,opened=0;
 const h=api.makeHandler({}, {}, {open:()=>opened++},async()=>{checks++});
 assert.equal(h({url:'https://yos-lifestyle.invalid/life/check'}),false);
 assert.equal(h({url:'https://yos-lifestyle.invalid/life/check'}),false);
 assert.equal(h({url:'https://yos-lifestyle.invalid/life/check?x=1'}),false);
 await Promise.resolve();assert.equal(checks,1);assert.equal(opened,0);
});
