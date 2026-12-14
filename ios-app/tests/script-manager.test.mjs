import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import crypto from 'node:crypto';
const path=process.env.SCRIPT_MANAGER_PATH||new URL('../scriptable/YOS SCRIPT MANAGER.js',import.meta.url);
const source=fs.readFileSync(path,'utf8');
const api=()=>{const context={};vm.createContext(context);vm.runInContext(source.replace(/await main\(\);\s*$/,'')+'\nthis.api={classify,validName,change,restore,html,publicRows,scan,safeJSON,inventoryReport,PROTECTED_CATALOG};',context); return {context,...context.api}};
const mock=()=>{
  const files=new Map([['/root/Untitled.js','source'],['/root/other.js','different']]);const dirs=new Set(['/root']);
  const fm={documentsDirectory:()=>'/root',fileExists:p=>files.has(p)||dirs.has(p),isDirectory:p=>dirs.has(p),joinPath:(a,b)=>a+'/'+b,createDirectory:p=>dirs.add(p),copy:(p,q)=>{if(files.has(q))throw Error('exists');files.set(q,files.get(p))},read:p=>files.has(p)?{toBase64String:()=>Buffer.from(files.get(p)).toString('base64')}:null,readString:p=>files.get(p),writeString:(p,s)=>files.set(p,s),remove:p=>files.delete(p),listContents:p=>[...new Set([...files.keys(),...dirs].filter(k=>k.startsWith(p+'/')&&k.slice(p.length+1).indexOf('/')<0).map(k=>k.slice(p.length+1)))],isFileDownloaded:()=>true,fileSize:p=>files.get(p)?.length,modificationDate:()=>new Date(0)};
  const row={file:'Untitled.js',path:'/root/Untitled.js',name:'Untitled',bytes:Buffer.from('source').toString('base64'),locked:false,root:{fm,dir:'/root'}};
  return {fm,files,row};
};
const fixture=()=>[{id:'1',file:'Untitled.js',store:'端末',bytes:'a',code:'// @title Taxi notes\n'},{id:'2',file:'Taxicopy.js',store:'iCloud',bytes:'a',code:'// @title Taxi notes\n'},{id:'3',file:'リモコン.js',store:'端末',bytes:'b',code:'// setup'},{id:'4',file:'readme.js',store:'端末',bytes:'c',code:'open("Taxicopy")'},{id:'5',file:'Untitled Script 67.js',store:'端末',bytes:'d',code:'// YOS_SCRIPT_NAME: YOS Common Installer\n'}];
test('previous catalog labels are protected, including non-YOS names and an unnamed installer alias',()=>{
  const a=api(),items=a.classify(fixture(),'YOS SCRIPT MANAGER');
  assert.equal(items[0].suggested,'Taxi notes');assert.equal(items[0].duplicates[0],'Taxicopy (iCloud)');
  assert(items[1].locked&&items[1].refs.includes('readme'));assert(items[2].locked&&items[2].protected);
  assert.equal(items[4].suggested,'YOS Common Installer');assert(items[4].protected&&items[4].locked);
  assert(a.PROTECTED_CATALOG.has('self'));assert.equal(a.PROTECTED_CATALOG.size,40);
});
test('manager self name reference is not an external dependency; external refs and duplicate names still lock',()=>{
  const a=api(),r=fixture();r.push({id:'6',file:'YOS SCRIPT MANAGER.js',store:'端末',bytes:'x',code:'Untitled'});
  const result=a.classify(r,'YOS SCRIPT MANAGER');assert(!result[0].refs.includes('YOS SCRIPT MANAGER'));assert(result[1].locked);
  r.push({id:'7',file:'Ｔａｘｉｃｏｐｙ.js',store:'端末',bytes:'f',code:''});assert(a.classify(r,'YOS SCRIPT MANAGER')[1].ambiguous);
});
test('real scan projection protects all mutations if unread or incomplete',()=>{
  const a=api(); const {fm}=mock(); a.context.FileManager={local:()=>fm,iCloud:()=>{throw Error('unavailable')}};
  const s=a.scan('YOS SCRIPT MANAGER');assert.equal(s.rows.length,2);assert(s.errors.length);assert(s.rows.every(r=>r.locked));assert(!JSON.parse(a.inventoryReport(s)).complete);
});
test('real scan and privacy-safe metadata output, no source/paths/base64',()=>{
  const a=api(),{fm,files}=mock();files.set('/root/Unnamed.js','PRIVATE_SECRET_VALUE');a.context.FileManager={local:()=>fm,iCloud:()=>fm};
  const s=a.scan('YOS SCRIPT MANAGER'),report=a.inventoryReport(s);assert(JSON.parse(report).complete);assert.equal(JSON.parse(report).items.length,3);
  assert(!report.includes('PRIVATE_SECRET_VALUE'));assert(!report.includes('/root/'));assert(!report.includes(Buffer.from('PRIVATE_SECRET_VALUE').toString('base64')));
});
test('verified reversible archive and non-overwriting restore',()=>{
 const a=api(),{files,row}=mock();a.change(row,'archive',null,[row]);assert(!files.has(row.path));let bak=[...files.keys()].find(k=>k.endsWith('.bak'));assert.equal(files.get(bak),'source');
 const item={root:row.root,file:row.file,name:row.name,bak};a.restore(item,[]);assert.equal(files.get(row.path),'source');assert.throws(()=>a.restore(item,[]));assert.equal(files.get(bak),'source');
});
test('rename leaves verified source backup',()=>{const a=api(),{files,row}=mock();a.change(row,'rename','Taxi notes',[row]);assert.equal(files.get('/root/Taxi notes.js'),'source');assert(!files.has(row.path));assert([...files].some(([k,v])=>k.endsWith('.bak')&&v==='source'));});
test('collision, stale source, failed and corrupt copies keep existing data',()=>{
 const a=api();for(const mode of ['collision','stale','failed','corrupt']){
  const {fm,files,row}=mock();if(mode==='stale')files.set(row.path,'changed');if(mode==='failed')fm.copy=()=>{throw Error('failed')};if(mode==='corrupt')fm.copy=(p,q)=>files.set(q,'wrong');
  assert.throws(()=>a.change(row,mode==='collision'?'rename':'archive',mode==='collision'?'other':null,[row]));assert(files.has(row.path));assert.equal(files.get('/root/other.js'),'different');
 }
});
test('HTML injection safe; search, category, and report controls exist',()=>{
 const a=api(),h=a.html({errors:[],rows:[{name:'</script><script>alert(1)</script>'}],archives:[]});
 assert(!h.includes('</script><script>alert(1)'));assert(h.includes('\\u003c/script>'));assert.match(h,/id="search"/);assert.match(h,/data-tab="review"/);assert.match(h,/id="export"/);
});
test('distributable metadata is compatible with existing Installer',()=>{
 assert(source.startsWith('// Variables used by Scriptable.\n'));assert(source.includes('// YOS_SCRIPT_NAME: YOS SCRIPT MANAGER'));assert(!source.includes('https://'));
 if(!process.env.SCRIPT_MANAGER_PATH){const catalog=JSON.parse(fs.readFileSync(new URL('../scriptable/yos-common-installer-catalog.json',import.meta.url),'utf8'));const entry=catalog.additional_targets.find(x=>x.id==='script-manager');assert.equal(entry.name,'YOS SCRIPT MANAGER');assert.equal(entry.sha256,crypto.createHash('sha256').update(source).digest('hex'));assert.equal([...catalog.targets,...catalog.additional_targets].filter(x=>x.id==='script-manager').length,1)}
});
