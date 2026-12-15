// Variables used by Scriptable.
// icon-color: gray; icon-glyph: comments;
// YOS_SCRIPT_NAME: YOS GPT CHAT MANAGER
// YOS GPT CHAT MANAGER R1 • Scriptable
// Local index only. No ChatGPT private API, no public sharing, no remote writes.
const VERSION=1;
const GROUPS=['TAXI','PERSONAL','MONEY','SYSTEM','HEALTH','LIFE','HOME','その他'];
const STATES=['進行中','完了','保管'];
function clean(x,n=120){return String(x??'').trim().slice(0,n)}
function uid(){return Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,12)}
function privateURL(x){
 const m=clean(x,2048).match(/^https:\/\/chatgpt\.com\/(?:g\/[a-zA-Z0-9_-]+\/)?c\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})(?:[?#][^\s]*)?$/i);
 return m?'https://chatgpt.com/c/'+m[1].toLowerCase():'';
}
function notionURL(x){const s=clean(x,300);return /^https:\/\/(?:app\.notion\.com\/p\/|www\.notion\.so\/|notion\.so\/)[a-zA-Z0-9-]+$/.test(s)?s:''}
function initial(){return {version:VERSION,rev:0,cases:GROUPS.filter(group=>group!=='その他').map(group=>({id:'seed-'+group,group,title:group,source:'',status:'未設定',current:'',fixed:'',blocker:'',next:''})),chats:[]}}
function check(d){
 if(!d||d.version!==VERSION||!Number.isSafeInteger(d.rev)||d.rev<0||!Array.isArray(d.cases)||!Array.isArray(d.chats)||d.cases.length>5000||d.chats.length>50000)throw Error('管理データ形式不一致');
 const ids=new Set(),urls=new Set();
 for(const c of d.cases){if(!c||typeof c.id!=='string'||!c.id||ids.has(c.id)||!GROUPS.includes(c.group)||!['未設定',...STATES].includes(c.status)||typeof c.title!=='string'||!c.title||(c.source&&!notionURL(c.source)))throw Error('案件データ不一致');ids.add(c.id)}
 for(const c of d.chats){if(!c||!ids.has(c.caseId)||!privateURL(c.url)||c.url!==privateURL(c.url)||urls.has(c.url)||!STATES.includes(c.status)||typeof c.title!=='string'||!c.title||typeof c.updated!=='number')throw Error('チャットデータ不一致');urls.add(c.url)}
 return d;
}
function clone(x){return JSON.parse(JSON.stringify(x))}
function findCase(d,id){const c=d.cases.find(x=>x.id===id);if(!c)throw Error('案件が見つかりません');return c}
function fields(c){return {current:clean(c.current,200),fixed:clean(c.fixed,200),blocker:clean(c.blocker,200),next:clean(c.next,200)}}
function change(d,a){
 const n=clone(d);
 switch(a.type){
 case 'case':{
  const old=a.id?findCase(n,a.id):null;const title=clean(a.title);if(!title||!GROUPS.includes(a.group))throw Error('案件名・分類を入力');
  const source=clean(a.source,300);if(source&&!notionURL(source))throw Error('Notion正本URLを確認');
  const item={id:old?old.id:uid(),title,group:a.group,source,status:['未設定',...STATES].includes(a.status)?a.status:'未設定',...fields(a)};
  if(old)Object.assign(old,item);else n.cases.push(item);break}
 case 'chat':{
  const url=privateURL(a.url);if(!url)throw Error('本人専用の chatgpt.com/c/ URL を入力。公開共有URLは不可');
  findCase(n,a.caseId);const title=clean(a.title);if(!title)throw Error('チャット名を入力');
  const old=a.original?n.chats.find(c=>c.url===a.original):null;
  if(a.original&&!old)throw Error('編集対象なし');
  if(n.chats.some(c=>c.url===url&&c!==old))throw Error('登録済みのチャットです');
  const item={url,title,caseId:a.caseId,status:STATES.includes(a.status)?a.status:'進行中',updated:Date.now()};
  if(old)Object.assign(old,item);else n.chats.push(item);break}
 default:throw Error('不明な操作');
 }
 n.rev++;return check(n);
}
function category(t){
 const s=t.toLowerCase();
 for(const [g,r] of [['TAXI',/タクシー|乗務|営業|那覇|taxi|配車/],['MONEY',/家計|財務|資産|給与|money|支払/],['HOME',/リモコン|bravia|照明|fire tv/],['HEALTH',/健康|睡眠|運動|美容|health|fitness/],['PERSONAL',/daystream|personal|horizon|パーソナル/],['SYSTEM',/scriptable|sclptable|installer|ショートカット|gpt|aion|system|チャット/],['LIFE',/生活|暮らし|life/]])if(r.test(s))return g;
 return 'その他';
}
function importExport(d,raw){
 const list=Array.isArray(raw)?raw:Array.isArray(raw?.conversations)?raw.conversations:null;
 if(!list||list.length>50000)throw Error('ChatGPTエクスポートの会話JSON配列を選択');
 const n=clone(d),seen=new Set(n.chats.map(c=>c.url));let added=0,skipped=0;
 for(const x of list){
  const id=clean(x?.conversation_id||x?.id,80),url=privateURL('https://chatgpt.com/c/'+id);
  if(!url||seen.has(url)){skipped++;continue}
  const title=clean(x.title)||'名称未設定',group=category(title);
  let c=n.cases.find(c=>c.id==='import-'+group);
  if(!c){c={id:'import-'+group,group,title:'未分類チャット',source:'',status:'未設定',...fields({})};n.cases.push(c)}
  const ts=Number(x.update_time||x.create_time);
  n.chats.push({url,title,caseId:c.id,status:'進行中',updated:Number.isFinite(ts)&&ts>0&&ts<32503680000?ts*1000:0});seen.add(url);added++;
 }
 if(added)n.rev++;
 return {data:check(n),added,skipped};
}
function handoff(c){return ['案件ID：'+c.id+'／'+c.title,'正本：'+(c.source||'未設定（必要なら既存Taskを限定検索）'),'現在地：'+(c.current||'未確認'),'確定事項・保護条件：'+(c.fixed||'既存資産を維持。確定事項は正本のみ確認。'),'未完了・ブロッカー：'+(c.blocker||'未確認'),'次の一手・完了条件：'+(c.next||'正本最新節を確認し未完了のみ進める。'),'全文取得・合格済み工程の反復を避け、正本の必要最小限のみ参照。'].join('\n')}
const HTML=`<!doctype html><html lang="ja"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><style>
:root{color-scheme:dark;font-family:-apple-system,BlinkMacSystemFont,sans-serif;background:#111315;color:#eee;--muted:#9b9f9f;--accent:#b7f745}*{box-sizing:border-box}body{margin:0;padding:16px 16px calc(20px + env(safe-area-inset-bottom));}header{display:flex;align-items:center;justify-content:space-between;margin-bottom:16px}h1{font-size:26px;letter-spacing:-1.3px;margin:0;font-weight:850}h1 span{color:var(--accent)}button,input,select,textarea{font:inherit;color:inherit}button{border:0;border-radius:9px;background:#292d2f;padding:10px 12px;min-height:42px;font-weight:650}button:active{opacity:.7}.primary{background:var(--accent);color:#18210b}input,select,textarea{background:#202325;border:1px solid #3b3e40;border-radius:8px;padding:12px;width:100%;min-height:44px}textarea{min-height:66px;resize:vertical}#q{margin:0 0 9px}nav{display:flex;gap:5px;overflow-x:auto;scrollbar-width:none;margin:8px 0 14px}nav button{white-space:nowrap;font-size:12px;min-height:34px;padding:8px 11px;background:transparent;color:var(--muted);border:1px solid #2c3033}nav .on{color:#151a10;background:var(--accent);border-color:var(--accent)}.line{border-bottom:1px solid #2e3234;padding:14px 0;display:flex;gap:8px;align-items:center}.main{flex:1;min-width:0;text-align:left;background:none;padding:0;word-break:break-word}.main b{display:block;font-size:17px;line-height:1.4}.main small,.muted{color:var(--muted);font-size:12px}.count{font-size:12px;color:var(--accent);font-variant-numeric:tabular-nums}.toolbar{display:flex;gap:8px;flex-wrap:wrap;margin:10px 0}.toolbar button{flex:1}.hint{font-size:12px;color:var(--muted);line-height:1.5;margin:12px 0}.detail{font-size:20px;font-weight:750;margin:14px 0}.empty{color:var(--muted);text-align:center;padding:40px 0;font-size:14px}#notice{color:var(--accent);font-size:13px;min-height:18px;margin:8px 0}.edit{position:fixed;inset:0;background:#111315;z-index:2;padding:18px;overflow-y:auto;display:none}.edit label{display:block;font-size:12px;color:var(--muted);margin:12px 0 5px}.edit h2{margin:0 0 14px}.edit .toolbar{position:sticky;bottom:0;background:#111315;padding:10px 0}footer{margin-top:18px;border-top:1px solid #303536;padding-top:12px;display:flex;gap:8px}footer button{flex:1;font-size:12px}
</style><body>
<header><h1>CHAT<span>.</span> MANAGER</h1><button id="add" class="primary">＋</button></header>
<input id="q" type="search" placeholder="案件・チャットを検索" autocomplete="off">
<nav id="groups"></nav><nav id="status"></nav>
<div id="notice" role="status">初期化中…</div><main id="list"></main>
<footer><button id="import">会話JSON取込</button><button id="new">新規チャット</button></footer>
<p class="hint">この一覧は端末内の索引です。ChatGPT・Notion本体の名称や保管状態は変更しません。</p>
<section class="edit" id="editor"><h2 id="et"></h2><div id="form"></div><div class="toolbar"><button id="cancel">取消</button><button id="save" class="primary">保存</button></div></section>
<script>
window.addEventListener('error',e=>{document.getElementById('notice').textContent='画面エラー: '+e.message});
window.addEventListener('unhandledrejection',e=>{document.getElementById('notice').textContent='画面エラー: '+String(e.reason)});
const groups=['TAXI','PERSONAL','MONEY','SYSTEM','HEALTH','LIFE','HOME','その他'],states=['進行中','完了','保管'];
let data=null,g='すべて',status='すべて',selected=null,edit=null,waiting=false,queue=[];
const $=x=>document.getElementById(x);
function e(tag,txt,cls){const el=document.createElement(tag);if(txt!=null)el.textContent=txt;if(cls)el.className=cls;return el}
function btn(label,fn,cls){let b=e('button',label,cls);b.onclick=fn;return b}
function send(a){if(waiting)return;waiting=true;$('notice').textContent='処理中…';queue.push(a)}
function take(){return queue.shift()||null}
function receive(payload){waiting=false;if(payload.data)data=payload.data;$('notice').textContent=payload.message||'';if(payload.saved){$('editor').style.display='none';edit=null}render()}
function chips(id,values,active,fn){let box=$(id);box.replaceChildren(...values.map(v=>btn(v,()=>fn(v),v===active?'on':'')))}
function matches(...v){let q=$('q').value.trim().toLowerCase();return !q||v.join(' ').toLowerCase().includes(q)}
function row(title,sub,right,action,editFn){let r=e('div',null,'line'),m=btn('',action,'main');m.append(e('b',title),e('small',sub));r.append(m);if(right)r.append(e('span',right,'count'));if(editFn)r.append(btn('⋯',editFn));return r}
function render(){if(!data)return;
 chips('groups',['すべて',...groups],g,v=>{g=v;selected=null;render()});
 chips('status',['すべて',...states,'未設定'],status,v=>{status=v;render()});
 let l=$('list');l.replaceChildren();const cs=data.cases,chs=data.chats;
 if(selected){const c=cs.find(c=>c.id===selected);if(!c){selected=null;return render()}
  l.append(btn('‹ 案件一覧',()=>{selected=null;render()}),e('div',c.title,'detail'),e('div',c.group+' / '+c.status,'muted'));
  const bar=e('div',null,'toolbar');if(c.source)bar.append(btn('正本',()=>send({type:'open',url:c.source})));bar.append(btn('引継ぎ',()=>send({type:'handoff',id:c.id})),btn('＋ チャット',()=>chatEdit(null,c.id),'primary'));l.append(bar);
  let list=chs.filter(x=>x.caseId===c.id&&(status==='すべて'||x.status===status)&&matches(x.title,x.url)).sort((a,b)=>b.updated-a.updated);
  if(!list.length)l.append(e('div','該当チャットなし','empty'));
  for(const x of list)l.append(row(x.title,x.status,'↗',()=>send({type:'open',url:x.url}),()=>chatEdit(x,c.id)));
 }else{
  let list=cs.filter(c=>(g==='すべて'||c.group===g)&&(status==='すべて'||c.status===status||chs.some(x=>x.caseId===c.id&&x.status===status))&&matches(c.title,c.group,...chs.filter(x=>x.caseId===c.id).map(x=>x.title)));
  l.append(e('div',list.length+' 案件 / '+chs.length+' 登録チャット','muted'));
  if(!list.length)l.append(e('div','該当案件なし','empty'));
  for(const c of list){let count=chs.filter(x=>x.caseId===c.id).length;l.append(row(c.title,c.group+' / '+c.status,count?String(count):'—',()=>{selected=c.id;render()},()=>caseEdit(c)))}
 }
}
function field(name,label,value,options,multi=false){const f=$('form');f.append(e('label',label));let x=e(options?'select':multi?'textarea':'input');x.id='f-'+name;if(options){for(const [v,t] of options){let o=e('option',t);o.value=v;x.append(o)}}x.value=value||'';f.append(x)}
function start(title,kind,item){edit={kind,item};$('et').textContent=title;$('form').replaceChildren();$('editor').style.display='block'}
const opts=a=>a.map(v=>[v,v]);
function caseEdit(c){start(c?'案件を編集':'新規案件','case',c);field('title','案件名',c?.title);field('group','分類',c?.group||'その他',opts(groups));field('status','管理状態',c?.status||'未設定',opts(['未設定',...states]));field('source','Notion正本URL',c?.source);for(const [k,t] of [['current','現在地'],['fixed','確定事項・保護条件'],['blocker','未完了・阻害要因'],['next','次の一手・完了条件']])field(k,t,c?.[k],null,true)}
function chatEdit(c,id){start(c?'チャットを編集':'チャットを登録','chat',c);field('title','チャット名',c?.title);field('url','本人専用URL（chatgpt.com/c/…）',c?.url);field('caseId','所属案件',c?.caseId||id,data.cases.map(x=>[x.id,x.group+' / '+x.title]));field('status','索引の状態',c?.status||'進行中',opts(states))}
$('save').onclick=()=>{if(!edit)return;let a={type:edit.kind,id:edit.item?.id,original:edit.item?.url};for(let el of $('form').querySelectorAll('input,select,textarea'))a[el.id.slice(2)]=el.value;send(a)};
$('cancel').onclick=()=>{$('editor').style.display='none';edit=null};
$('q').oninput=render;$('add').onclick=()=>selected?chatEdit(null,selected):caseEdit(null);
$('import').onclick=()=>send({type:'import'});$('new').onclick=()=>send({type:'open',url:'https://chatgpt.com/'});
</script></body></html>`;
async function run(){
 const fm=FileManager.local(),dir=fm.joinPath(fm.documentsDirectory(),'YOS GPT CHAT MANAGER R1');
 if(!fm.fileExists(dir))fm.createDirectory(dir,true);
 const slots=[0,1].map(i=>fm.joinPath(dir,'index-'+i+'.json'));
 let available=[],existing=0;for(const p of slots)if(fm.fileExists(p)){existing++;try{available.push(check(JSON.parse(fm.readString(p))))}catch(_){}}
 if(existing&&!available.length)throw Error('索引が破損しています。自動初期化せず保護しました。');
 let data=available.sort((a,b)=>b.rev-a.rev)[0]||initial();
 function save(n){
  // Never overwrite the newest valid slot, even after corruption of either slot.
  let validity=slots.map(p=>{try{return check(JSON.parse(fm.readString(p))).rev}catch(_){return -1}});
  let target=slots[validity[0]<=validity[1]?0:1],raw=JSON.stringify(n);
  fm.writeString(target,raw);if(fm.readString(target)!==raw)throw Error('保存照合失敗');data=n;
 }
 let group='すべて',status='すべて',query='',selected=null;
 const table=new UITable();table.showSeparators=true;
 async function info(title,message){const a=new Alert();a.title=title;a.message=message;a.addAction('OK');await a.presentAlert()}
 async function choose(title,items){const a=new Alert();a.title=title;for(const x of items)a.addAction(x);a.addCancelAction('取消');const i=await a.presentSheet();return i<0?null:items[i]}
 async function editFields(title,entries){const a=new Alert();a.title=title;for(const [label,value] of entries)a.addTextField(label,String(value??''));a.addAction('保存');a.addCancelAction('取消');if(await a.presentAlert()<0)return null;return entries.map((_,i)=>a.textFieldValue(i))}
 async function caseEdit(c){const g=await choose('分類',GROUPS);if(g===null)return;const st=await choose('状態',['未設定',...STATES]);if(st===null)return;const v=await editFields('案件編集',[['案件名',c?.title],['Notion URL',c?.source],['現在地',c?.current],['確定事項',c?.fixed],['阻害要因',c?.blocker],['次の一手',c?.next]]);if(v)save(change(data,{type:'case',id:c?.id,group:g,status:st,title:v[0],source:v[1],current:v[2],fixed:v[3],blocker:v[4],next:v[5]}))}
 async function chatEdit(c,id){const choices=data.cases.map((x,i)=>(i+1)+'. '+x.title);const choice=await choose('所属案件',choices);if(choice===null)return;const st=await choose('状態',STATES);if(st===null)return;const v=await editFields('チャット編集',[['名称',c?.title],['本人専用URL',c?.url]]);if(v)save(change(data,{type:'chat',original:c?.url,caseId:data.cases[choices.indexOf(choice)].id,status:st,title:v[0],url:v[1]}))}
 async function importFile(){const paths=await DocumentPicker.open(['public.json']);if(!paths?.length)return;const f=FileManager.local();if(f.fileSize(paths[0])>100*1024*1024)throw Error('100MB以下のJSONを選択');const r=importExport(data,JSON.parse(f.readString(paths[0])));if(r.added)save(r.data);await info('取込結果',r.added+'件追加 / '+r.skipped+'件除外')}
 function row(title,sub,fn){const r=new UITableRow();r.height=56;r.addText(title,sub||'');if(fn){r.dismissOnSelect=false;r.onSelect=async()=>{try{await fn()}catch(e){await info('操作エラー',String(e.message||e))}render();table.reload()}}table.addRow(r)}
 function matches(...v){return v.join(' ').toLowerCase().includes(query.toLowerCase())}
 function render(){table.removeAllRows();row('CHAT MANAGER','Native R1 / '+data.chats.length+' chats');row('検索',query||'すべて',async()=>{const v=await editFields('検索',[['検索語',query]]);if(v)query=v[0]});row('分類 / 状態',group+' / '+status,async()=>{const g=await choose('分類',['すべて',...GROUPS]);if(g!==null)group=g;const st=await choose('状態',['すべて','未設定',...STATES]);if(st!==null)status=st;selected=null});
 if(selected){const c=findCase(data,selected);row('‹ 案件一覧',c.title,()=>{selected=null});row('案件編集 / 引継ぎ','',async()=>{const a=await choose('案件操作',['編集','引継ぎコピー',...(c.source?['正本を開く']:[])]);if(a==='編集')await caseEdit(c);if(a==='引継ぎコピー')Pasteboard.copyString(handoff(c));if(a==='正本を開く')Safari.open(c.source)});row('＋ チャット登録','',()=>chatEdit(null,c.id));for(const x of data.chats.filter(x=>x.caseId===c.id&&(status==='すべて'||x.status===status)&&matches(x.title,x.url)).sort((a,b)=>b.updated-a.updated)){row(x.title,x.status,async()=>{const a=await choose(x.title,['開く','編集']);if(a==='開く')Safari.open(x.url);if(a==='編集')await chatEdit(x,c.id)})}}
 else{row('＋ 案件登録','',()=>caseEdit(null));for(const c of data.cases.filter(c=>(group==='すべて'||c.group===group)&&(status==='すべて'||c.status===status||data.chats.some(x=>x.caseId===c.id&&x.status===status))&&matches(c.title,c.group,...data.chats.filter(x=>x.caseId===c.id).map(x=>x.title))))row(c.title,c.group+' / '+c.status+' / '+data.chats.filter(x=>x.caseId===c.id).length,()=>{selected=c.id})}
 row('会話JSON取込','端末内のみ',importFile);row('新規チャット','',()=>Safari.open('https://chatgpt.com/'))}
 render();await table.present(true);
}
if(typeof module!=='undefined'&&typeof config==='undefined'){module.exports={initial,privateURL,notionURL,check,change,importExport,handoff,category,HTML}}
else {
 try {
 const canonical='YOS GPT CHAT MANAGER';
 if(Script.name()!==canonical){
  for(const fm of [FileManager.local(),FileManager.iCloud()]){
   const source=fm.joinPath(fm.documentsDirectory(),Script.name()+'.js'),target=fm.joinPath(fm.documentsDirectory(),canonical+'.js');
   if(!fm.fileExists(source))continue;
   if(fm.fileExists(target))break;
   if(fm.isFileStoredIniCloud(source))await fm.downloadFileFromiCloud(source);
   const raw=fm.readString(source);
   if(!raw.includes('// YOS_SCRIPT_NAME: '+canonical))throw Error('原本名称照合失敗');
   fm.copy(source,target);
   if(fm.readString(target)!==raw)throw Error('正式名称保存照合失敗');
   break;
  }
 }
 await run();
 }catch(err){const a=new Alert();a.title='CHAT MANAGER 起動エラー';a.message=String(err.message||err);a.addAction('閉じる');await a.presentAlert();}
 Script.complete();
}
