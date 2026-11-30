import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
import vm from 'node:vm';
const baseScript=fs.readFileSync(new URL('../scriptable/YOS Common Installer.js',import.meta.url),'utf8');
const shipped=JSON.parse(fs.readFileSync(new URL('../scriptable/yos-common-installer-catalog.json',import.meta.url),'utf8'));
const fixture=fs.readFileSync(new URL('../scriptable/remote-widgets/quick-media/YOS Remote Hub Quick TEST.js',import.meta.url),'utf8');const old='// YOS_SCRIPT_NAME: YOS Remote Hub Quick TEST\n// synthetic M3 pre-update fixture\n';const targetEntry=shipped.targets.find(t=>t.id==='remote-hub-quick-test');const homeCatalog={schema:1,repository:shipped.repository,targets:[{...targetEntry,commit:'f'.repeat(40),sha256:crypto.createHash('sha256').update(fixture).digest('hex')}]};const fixtures={'remote-hub-quick-test':fixture};
const hash=s=>crypto.createHash('sha256').update(s).digest('hex');const script=baseScript.replace('f56c95e29db731f8cb5a5a9785d1db16a1331258260647294544e158650d03be',hash(old));
const clone=x=>JSON.parse(JSON.stringify(x));
function fm(root){
 const files=new Map(),dirs=new Set([root]);
 return {files,dirs,documentsDirectory(){return root},joinPath(a,b){return a.replace(/\/$/,'')+'/'+b},
 fileExists(p){return files.has(p)||dirs.has(p)},
 createDirectory(p){let x='';for(const s of p.split('/').filter(Boolean)){x+='/'+s;dirs.add(x)}},
 writeString(p,s){if(!dirs.has(p.slice(0,p.lastIndexOf('/'))))throw Error('parent missing');files.set(p,String(s))},
 readString(p){if(!files.has(p))throw Error('missing '+p);return files.get(p)},
 remove(p){files.delete(p)},isFileStoredIniCloud(){return false},async downloadFileFromiCloud(){}};
}
async function run(options={}){
 const cloud=options.cloud||fm('/icloud'),local=options.local||fm('/local'),catalog=options.catalog||homeCatalog;
 const sources=options.sources||fixtures,choices=[...(options.choices||[0,-1])],alerts=[],opened=[],requests=[];
 class Request{constructor(url){this.url=url;this.response=null;this.headers={};requests.push(url)}
 async loadString(){if(options.offline)throw Error('network offline');this.response={statusCode:options.status||200};if(this.url.includes('yos-common-installer-catalog.json'))return JSON.stringify(catalog);
 for(const t of catalog.targets)if(this.url.includes('/'+t.commit+'/')&&this.url.endsWith(t.path.split('/').map(encodeURIComponent).join('/')))return options.corruptRaw?'// WRONG RAW CONTENT':sources[t.id];
 throw Error('unexpected '+this.url)}
 async loadJSON(){if(options.offline)throw Error('network offline');this.response={statusCode:200};
 for(const t of catalog.targets)if(this.url.includes('/contents/'+t.path.split('/').map(encodeURIComponent).join('/')+'?ref='+t.commit)){
  const source=options.corruptApi?'// WRONG API CONTENT':sources[t.id];
  return {encoding:'base64',content:Buffer.from(source,'utf8').toString('base64'),size:Buffer.byteLength(source)};
 }
 throw Error('unexpected API '+this.url)}}
 class Alert{constructor(){this.title='';this.message='';this.actions=[]}addAction(x){this.actions.push(x)}addCancelAction(x){this.actions.push(x)}
 async presentAlert(){alerts.push({title:this.title,message:this.message});return choices.length?choices.shift():-1}}
 const Data={fromBase64String(s){return {toRawString(){return Buffer.from(s,'base64').toString('utf8')}}}};
 const globals={Data,Request,Alert,FileManager:{iCloud:()=>cloud,local:()=>local},Safari:{open:x=>opened.push(x)},Script:{complete(){}},args:{shortcutParameter:options.id||'',queryParameters:{}},console};
 await vm.runInNewContext('(async()=>{'+script+'})()',globals,{timeout:10000});
 return {cloud,local,alerts,opened,requests};
}

const name='YOS Remote Hub Quick TEST', target='/icloud/'+name+'.js';
const receipt='/icloud/YOS Common Installer Data/'+encodeURIComponent(name)+'.receipt.json';
const backup='/icloud/YOS Common Installer Data/backups/'+encodeURIComponent(name)+'-'+hash(old)+'.txt';
const previous={schema:1,name,id:'remote-hub-quick-test',path:targetEntry.path,storage:'iCloud',sha256:'0a8844f3d0092416fb5a0ecbafd9f9c7f45b47eae845ccfb370d72434f3b5b0f',commit:'0d263b2295cc19e9a2607a9511edc4963da38b44'};
function setup(code=old, r=previous){const cloud=fm('/icloud'),local=fm('/local');cloud.files.set(target,code);if(r)cloud.files.set(receipt,JSON.stringify(r));return {cloud,local}}
test('verified M3 and historical receipt can update with backup',async()=>{const o=setup();const r=await run({...o,id:'remote-hub-quick-test',choices:[0,-1]});assert.equal(o.cloud.files.get(target),fixture);assert.equal(o.cloud.files.get(backup),old);assert.equal(JSON.parse(o.cloud.files.get(receipt)).sha256,hash(fixture));assert.match(r.alerts[0].title,/M3/)});
test('unknown edit and wrong receipt are protected',async()=>{for(const o of [setup(old+'\n// unknown'),setup(old,{...previous,commit:'a'.repeat(40)}),setup(old,null)]){const before=o.cloud.files.get(target);await run({...o,id:'remote-hub-quick-test',choices:[0,-1]});assert.equal(o.cloud.files.get(target),before);assert.equal(o.cloud.files.has(backup),false)}});
test('decline preserves code and receipt',async()=>{const o=setup();const before=o.cloud.files.get(receipt);await run({...o,id:'remote-hub-quick-test',choices:[-1]});assert.equal(o.cloud.files.get(target),old);assert.equal(o.cloud.files.get(receipt),before)});
