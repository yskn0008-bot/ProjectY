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
  assert.equal(r.widget.url,'https://app.notion.com/p/4215ca882895816fbdd3c48c6cf700ae');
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
 assert.ok(result.nodes.some(x=>x.text?.startsWith('2026-11-26')));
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

// Approved compact reader format, synthetic content; no actual manuscript copied.
function compactFixture(){
 const b=[{type:'heading_2',heading_2:{rich_text:[r('YOS JOURNAL｜2026.11.30 MON')]}},para('見出し'),para("本人用の非公開読書版。17:16受付原稿を基に編集し、第3記事のみ既刊重複のため差し替えた。原典主要箇所確認済み。画像なし。外部公開なし。")];
 for(let n=1;n<=3;n++){
  const category=n===2?'WORLD':'CULTURE';
  b.push({id:'12345678-1234-1234-1234-123456789ab'+n,type:'heading_3',heading_3:{rich_text:[r('0'+n+' / '+category+'｜新規記事 '+n)]}});
  b.push(para('本文'),para('日常への視点：提案'));
  if(n===2)b.push({type:'paragraph',paragraph:{rich_text:[{plain_text:'Guardian報道',href:'https://www.theguardian.com/science/2026/nov/29/example'},r(' ／ '),{plain_text:'ESA公式案内',href:'https://www.esa.int/events/example'}]}});
  else b.push(para('研究の限界：注意'),para('原著｜例','https://doi.org/10.1234/compact'+n));
 }
 b.push({type:'divider'});return b;
}
test('JOURNAL large combines compact latest 3 and prior 2, private read-only links',async()=>{
 const a=await render('YOS JOURNAL Widget.js','large',{blocks:[...compactFixture(),...fixture('2026.11.26')]});
 assert.equal(a.complete,1);assert.equal(a.req,1);
 assert.equal(a.nodes.filter(x=>/^(?:新規)?記事 \d$/.test(x.text||'')).length,5);
 assert.equal(a.nodes.filter(x=>/^新規記事 \d$/.test(x.text||'')).length,3);
 assert.ok(a.nodes.some(x=>x.url?.endsWith('#12345678123412341234123456789ab1')));
 assert.ok(a.nodes.some(x=>x.text==='5記事の見出し'));
});
test('JOURNAL compact unsafe source remains rejected',async()=>{
 const b=compactFixture();b.find(x=>x.paragraph?.rich_text?.[0]?.plain_text==='Guardian報道').paragraph.rich_text[0].href='https://www.theguardian.com.evil.test/science/2026/nov/29/example';
 const a=await render('YOS JOURNAL Widget.js','large',{blocks:b});
 assert.ok(a.nodes.some(x=>x.text==='記事の取得は未確認'));
});

test('JOURNAL portrait extra large displays five expanded rows and private links',async()=>{
 const a=await render('YOS JOURNAL Widget.js','extraLargePortrait',{blocks:[...compactFixture(),...fixture('2026.11.26')]});
 assert.equal(a.complete,1);assert.equal(a.req,1);
 assert.equal(a.nodes.filter(x=>/^(?:新規)?記事 \d$/.test(x.text||'')).length,5);
 assert.equal(a.nodes.filter(x=>x.size?.width===104&&x.size?.height===78).length,5);
 assert.equal(a.nodes.find(x=>x.text==='YOS JOURNAL').font.bold,25);
 assert.ok(a.nodes.some(x=>x.url?.endsWith('#12345678123412341234123456789ab1')));
});
test('JOURNAL portrait extra large fails closed without token',async()=>{
 const a=await render('YOS JOURNAL Widget.js','extraLargePortrait',{key:false});
 assert.equal(a.req,0);assert.ok(a.nodes.some(x=>x.text==='記事の取得は未確認'));
});

test('JOURNAL photo metadata requires visual approval, exact story identity and allowed sources',async()=>{
 const s=await readFile(new URL('YOS JOURNAL Widget.js',BASE),'utf8');
 const a=s.indexOf('// Article-specific media:');const b=s.indexOf('function text(parent',a);
 const fn=new Function("const plain=b=>(b?.code?.rich_text||[]).map(x=>x.plain_text).join('');"+s.slice(a,b)+";return {validMedia,approvedMedia,mediaKey};")();
 const map=fn.approvedMedia([]);assert.equal(map.size,2);
 const m=[...map.values()][0];assert.equal(fn.validMedia(m),true);
 assert.equal(fn.validMedia({...m,visualVerified:false}),false);
 assert.equal(fn.validMedia({...m,image:'https://upload.wikimedia.org.evil.test/a.jpg'}),false);
 assert.equal(fn.validMedia({...m,imageLicenseUrl:'https://evil.test/license'}),false);
 assert.equal(map.has(fn.mediaKey({...m,title:'別記事'})),false);
 const future={...m,date:'2026-12-01',title:'将来記事',link:'https://doi.org/10.1234/future'};
 const block={type:'code',code:{rich_text:[{plain_text:'YOS JOURNAL MEDIA v1\\n'+JSON.stringify([future])}]}};
 assert.ok(fn.approvedMedia([block]).has(fn.mediaKey(future)));
});
