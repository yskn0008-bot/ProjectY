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
