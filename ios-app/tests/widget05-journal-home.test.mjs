import assert from 'node:assert/strict';
import test from 'node:test';
import {readFile} from 'node:fs/promises';
const BASE=new URL('../scriptable/widget05/',import.meta.url);
const A=Object.getPrototypeOf(async function(){}).constructor;
class Stack{
 constructor(){this.children=[];this.url=''}
 addStack(){const s=new Stack();this.children.push(s);return s}
 addText(s){const t={text:String(s)};this.children.push(t);return t}
 addSpacer(n){this.children.push({spacer:n})}
 layoutHorizontally(){} layoutVertically(){} centerAlignContent(){} setPadding(){}
}
class Widget extends Stack{async presentSmall(){}async presentMedium(){}async presentLarge(){}}
class Gradient{constructor(){this.colors=[];this.locations=[]}}
const Color=function(value){this.value=value};
const Size=function(width,height){this.width=width;this.height=height};
const Font={systemFont:n=>({normal:n}),boldSystemFont:n=>({bold:n})};
const r=s=>({plain_text:s});
const para=(s,href)=>({type:'paragraph',paragraph:{rich_text:[href?{plain_text:s,href}:r(s)]}});
function fixture(date='2026.11.30'){
 const blocks=[
  {type:'heading_2',heading_2:{rich_text:[r('YOS JOURNAL｜'+date)]}},
  para('特集'),para('紹介'),
  para('本人用の非公開読書版。原著の主要箇所と照合済み。外部公開・配信は行っていない。')
 ];
 for(let n=1;n<=3;n++){
  blocks.push({type:'divider'});
  blocks.push({type:'heading_3',heading_3:{rich_text:[r('0'+n+' / SELF｜記事 '+n)]}});
  blocks.push(para('要約'),para('理由'),para('日常への視点：提案'),para('研究の限界：注意'),para('原著論文：検査済み','https://doi.org/10.1234/article'+n));
 }
 blocks.push({type:'divider'});return blocks;
}
async function render(file,family,{key=true,blocks=fixture(),http=200,renamed=false}={}){
 const source=await readFile(new URL(file,BASE),'utf8');
 let widget,complete=0,req=0;
 const Script={setWidget:w=>{widget=w},complete:()=>{complete++}};
 class Request{constructor(url){this.url=url;this.response={statusCode:http}}async loadJSON(){req++;return {results:blocks,has_more:false}}}
 const Keychain={contains:()=>key,get:()=>key?'test-token':'',set:()=>{throw Error('write forbidden')}};
 const fm=renamed?{local:()=>({documentsDirectory:()=>'/scripts',joinPath:(d,n)=>d+'/'+n,fileExists:p=>p.endsWith('/ホームコントロール.js')}),iCloud:()=>({documentsDirectory:()=>'/cloud',joinPath:(d,n)=>d+'/'+n,fileExists:()=>false})}:undefined;
 const fn=new A('config','Script','ListWidget','LinearGradient','Color','Font','Size','Keychain','Request','FileManager',source);
 await fn({widgetFamily:family,runsInWidget:true},Script,Widget,Gradient,Color,Font,Size,Keychain,Request,fm);
 const walk=x=>[x,...(x.children||[]).flatMap(walk)];
 return {nodes:walk(widget),widget,complete,req};
}
for(const size of ['small','medium','large']){
 test('JOURNAL '+size+' reviewed issue and reader link',async()=>{
  const r=await render('YOS JOURNAL Widget.js',size);
  assert.equal(r.complete,1);assert.equal(r.req,1);
  assert.equal(r.widget.url,'scriptable:///run?scriptName=YOS%20JOURNAL');
  const count=r.nodes.filter(x=>/^記事 \d/.test(x.text||'')).length;
  assert.equal(count,{small:1,medium:2,large:3}[size]);
 });
 test('HOME '+size+' links stay inside existing guarded hub',async()=>{
  const r=await render('YOS Home Control Widget.js',size);
  assert.equal(r.complete,1);assert.equal(r.req,0);
  const links=r.nodes.map(x=>x.url).filter(Boolean);
  assert.equal(links.length,{small:5,medium:7,large:9}[size]);
  for(const link of links)assert.match(link,/^scriptable:\/\/\/run\/YOS%20Remote%20Hub%20Quick%20TEST\?widgetPage=(home|tv|ac|light|floor)(?:&widgetAction=[A-Za-z]+)?$/);
 });
}
test('HOME recognizes the adopted script name without renaming the source',async()=>{
 const r=await render('YOS Home Control Widget.js','medium',{renamed:true});
 assert.match(r.widget.url,/scriptable:\/\/\/run\/%E3%83%9B%E3%83%BC%E3%83%A0%E3%82%B3%E3%83%B3%E3%83%88%E3%83%AD%E3%83%BC%E3%83%AB/);
 assert.equal(r.nodes.filter(x=>x.url).length,7);
});
test('JOURNAL unconnected token is explicit fallback, no network',async()=>{
 const r=await render('YOS JOURNAL Widget.js','large',{key:false});
 assert.equal(r.req,0);
 assert.ok(r.nodes.some(x=>x.text==='記事の取得は未確認'));
});
test('JOURNAL rejects unreviewed article and retains reader fallback',async()=>{
 const blocks=fixture();blocks[3]=para('未審査の文章');
 const r=await render('YOS JOURNAL Widget.js','medium',{blocks});
 assert.ok(r.nodes.some(x=>x.text==='記事の取得は未確認'));
});
test('JOURNAL skips incompatible 11/30 layout and keeps 11/26 verified edition',async()=>{
 const newer=fixture('2026.11.30');newer[3]=para('本人用の非公開読書版。異なる審査形式。');
 const older=fixture('2026.11.26');
 const result=await render('YOS JOURNAL Widget.js','medium',{blocks:[...newer,...older]});
 assert.ok(result.nodes.some(x=>x.text==='2026-11-26'));
 assert.ok(result.nodes.some(x=>x.text==='記事 1'));
});
test('JOURNAL rejects incomplete third story',async()=>{
 const blocks=fixture().slice(0,-6);
 const r=await render('YOS JOURNAL Widget.js','large',{blocks});
 assert.ok(r.nodes.some(x=>x.text==='記事の取得は未確認'));
});
test('both widget scripts are free from publication or data writes',async()=>{
 for(const name of ['YOS JOURNAL Widget.js','YOS Home Control Widget.js']){
  const code=await readFile(new URL(name,BASE),'utf8');
  assert.doesNotMatch(code,/\br\.method\s*=\s*['"](?:POST|PATCH|DELETE)['"]/);
  assert.doesNotMatch(code,/\bKeychain\.set\s*\(/);
 }
});