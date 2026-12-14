// Variables used by Scriptable.
// icon-color: teal; icon-glyph: list-alt;
// YOS_SCRIPT_NAME: YOS SCRIPT MANAGER
// YOS SCRIPT MANAGER R1 — existing Scriptable environment only.
// No network or permanent purge. Explicit review before changing files.
const ARCHIVE = "YOS Script Archive";
const norm = s => String(s ?? "").normalize("NFKC").toLocaleLowerCase();
const PROTECTED_CATALOG = new Set(["YOS Timeline Auto","YOS JOURNAL","YOS DAYSTREAM Timeline 開発確認 20261105","YOS DAYSTREAM Glass 検証 20261111","YOS Timeline Charcoal 確認 20261111","YOS BRAVIA Smart Power","YOS Remote Direct Actions","YOS Remote Power Toggle","YOS Tapo H110 Core","YOS Sleep Scene","YOS Journal Book","YOS Journal Notion Bridge","YOS Life Calendar Sync","YOS Calendar Notion","YOS Clarity Inbox Bridge","YOS DAYSTREAM Notion","YOS イケメン攻略本","YOS BRAVIA Picture Check","YOS Health Automation","YOS BRAVIA Picture Off","リモコン","YOS Shopping","YOS Scriptable 棚卸し","YOS BRAVIA 画質統合","YOS Lists","YOS Home Scenes","YOS Common Installer 修復","YOS BRAVIA 消画安全復旧","YOS Remote Hub Quick TEST","Self","YOS TAXI","YOS CORE Memory Read","YOS AION OUTPUT","YOS DISCOVERY 実行検証 TEST","YOS 操作 診断 TEST","YOS Today Note","YOS JOURNAL Widget","YOS Widget money","BRAVIA R12 家電ウィジェット","YOS HOME 可変速 TEST"].map(norm));
const base = s => String(s).replace(/\.js$/i, "");
const safeFile = s => typeof s === "string" && s.length > 0 && s.length <= 180 &&
  !/[/\\:\u0000-\u001f]/.test(s) && s !== "." && s !== ".." && /\.js$/i.test(s);
const validName = s => typeof s === "string" && s.trim() === s && s.length <= 150 &&
  s.length > 0 && !/[/\\:\u0000-\u001f]/.test(s) && !/^\./.test(s) && !/\.js$/i.test(s);
const unnamed = s => /^(?:untitled(?: script)?|new script|script|名称未設定|無題|新規スクリプト|名前なし)(?:[\s_-]*\(?\d+\)?)?$/i.test(norm(s).trim());
const critical = s => PROTECTED_CATALOG.has(norm(s)) || /\b(?:installer|bootstrap|recovery|manifest)\b|インストーラ|復旧|^yos(?:\b|[_-])|daystream|ride on|sun rise|sun set|^stash$|^clarity$/i.test(s);
function category(name, code) {
  const s=norm(name+" "+(code||"").slice(0,1400));
  for(const [k,re] of [["SYSTEM",/installer|bootstrap|manifest|shortcut factory|script manager|system/],
    ["TAXI",/taxi|ride on|タクシー/],["HOME",/bravia|fire tv|home control|リモコン|照明/],
    ["MONEY",/money|家計|財務/],["HEALTH",/health|水分|睡眠|健康/],
    ["PERSONAL",/daystream|timeline|morning|night|life on/],["AION",/aion|journal|notification|通知/]])
    if(re.test(s)) return k;
  return "その他";
}
function declaredName(code) {
  const m=String(code??"").slice(0,1400).match(/^\s*\/\/\s*(?:YOS_SCRIPT_NAME\s*:|@name\b|@title\b|title\s*:|name\s*:)\s*([^\n\r]{1,100})/mi);
  const n=m?m[1].trim():"";return validName(n)&&!unnamed(n)?n:"";
}
function suggestion(row) {
  if(!row.unnamed || row.code == null) return "";
  const name=declaredName(row.code);
  if(validName(name) && !unnamed(name)) return name;
  if(row.code.trim()==="") return "空スクリプト";
  return row.category==="その他" ? "用途未特定" : row.category+" - 要確認";
}
function refsTo(row, rows) {
  const n=norm(row.name);
  return rows.filter(o => o.id!==row.id && typeof o.code==="string" &&
    n.length>0 && [n,norm(encodeURIComponent(row.name)),norm(row.file)].some(x=>norm(o.code).includes(x)))
    .map(o=>o.name);
}
function classify(rows, self, partial=false) {
  for(const r of rows) {
    r.name=base(r.file); r.unnamed=unnamed(r.name); r.category=category(r.name,r.code);
    r.protected=critical(r.name)||norm(r.name)===norm(self)||Boolean(declaredName(r.code)&&critical(declaredName(r.code)));
  }
  for(const r of rows) {
    r.duplicates= r.bytes==null ? [] : rows.filter(o=>o.id!==r.id&&o.bytes===r.bytes).map(o=>o.name+" ("+o.store+")");
    r.ambiguous=rows.some(o=>o.id!==r.id&&norm(base(o.file))===norm(r.name));
    r.refs=refsTo(r,rows.filter(o=>norm(o.name)!==norm(self))); // literal references only; external callers are UNKNOWN.
    r.unknown=r.bytes==null; r.suggested=suggestion(r);
    r.locked=partial||r.protected||r.unknown||r.ambiguous||r.refs.length>0;
    r.review=r.unnamed||r.duplicates.length>0||r.ambiguous||r.unknown;
  }
  return rows;
}
function raw(fm,p) {
  const d=fm.read(p); if(!d) throw Error("ファイルを取得できない");
  return d.toBase64String();
}
function rootsOf() {
  const roots=[], errors=[];
  for (const [store,get] of [["端末",()=>FileManager.local()],["iCloud",()=>FileManager.iCloud()]]) {
    try {
      const fm=get(),dir=fm.documentsDirectory();
      if(!roots.some(r=>r.dir===dir)) roots.push({store,fm,dir});
    } catch(e) { errors.push(store+" 未取得"); }
  }
  return {roots,errors};
}
function scan(self) {
  const {roots,errors}=rootsOf(); const rows=[], archives=[];
  for(const root of roots) {
    const {fm,dir,store}=root;
    try {
      for(const file of fm.listContents(dir)) {
        if(!/\.js$/i.test(file)) continue;
        if(!safeFile(file)) {errors.push(store+"：管理対象外のファイル名あり");continue;}
        const path=fm.joinPath(dir,file);
        if(fm.isDirectory(path))continue;
        const r={id:store+"|"+file,store,file,path,root,code:null,bytes:null,modified:"",size:null};
        try {
          if(!fm.isFileDownloaded(path)) throw Error("iCloud未取得");
          const length=fm.fileSize(path);if(Number.isFinite(length)&&length>4*1024*1024)throw Error("読取上限超過");
          r.bytes=raw(fm,path); r.code=fm.readString(path);
          if(typeof r.code!=="string"){r.bytes=null;r.code=null;}
        } catch(e) {r.bytes=null;r.code=null;}
        try {const d=fm.modificationDate(path); if(d)r.modified=d.toISOString().slice(0,10);r.size=fm.fileSize(path);}catch(e){}
        rows.push(r);
      }
    } catch(e){errors.push(store+" 一覧取得失敗");}
    try {
      const arc=fm.joinPath(dir,ARCHIVE);
      if(!fm.fileExists(arc))continue;
      for(const key of fm.listContents(arc)) {
        if(!/^\d{13}-[a-z0-9]{8}$/.test(key)) continue;
        const folder=fm.joinPath(arc,key);
        if(!fm.isDirectory(folder))continue;
        const meta=fm.joinPath(folder,"record.json"),bak=fm.joinPath(folder,"original.js.bak");
        try {
          const record=JSON.parse(fm.readString(meta));
          if(record.schema!==1||!safeFile(record.file)||!["archive","rename"].includes(record.kind)||!fm.fileExists(bak))continue;
          archives.push({id:"backup|"+store+"|"+key,store,file:record.file,name:base(record.file),kind:record.kind,when:record.when,root,bak,category:"退避"});
        } catch(e){errors.push(store+" 退避記録の一部未取得");}
      }
    } catch(e){errors.push(store+" 退避一覧取得失敗");}
  }
  classify(rows,self,errors.length>0||rows.some(r=>r.bytes==null));
  return {rows,archives,errors};
}
function backup(row,kind) {
  const {fm,dir}=row.root; const a=fm.joinPath(dir,ARCHIVE);
  if(!fm.fileExists(a))fm.createDirectory(a,true);
  if(!fm.isDirectory(a))throw Error("退避場所の衝突");
  const key=Date.now()+"-"+Math.random().toString(36).slice(2).padEnd(8,"0").slice(0,8);
  const folder=fm.joinPath(a,key);
  if(fm.fileExists(folder))throw Error("退避ID衝突");
  fm.createDirectory(folder,false);
  const bak=fm.joinPath(folder,"original.js.bak");
  fm.copy(row.path,bak);
  if(raw(fm,bak)!==row.bytes)throw Error("退避の照合失敗。元ファイルを保持");
  const meta=fm.joinPath(folder,"record.json");
  const record=JSON.stringify({schema:1,file:row.file,kind,when:new Date().toISOString()});
  fm.writeString(meta,record);
  if(fm.readString(meta)!==record)throw Error("退避記録の保存失敗。元ファイルを保持");
  return bak;
}
function change(row,kind,newName,all) {
  const {fm,dir}=row.root;
  if(row.locked||row.bytes==null||!safeFile(row.file)||!fm.fileExists(row.path)||raw(fm,row.path)!==row.bytes)
    throw Error("保護対象または一覧取得後に変更あり");
  if(!["rename","archive"].includes(kind))throw Error("不正な操作");
  const dest=kind==="rename"&&validName(newName)?fm.joinPath(dir,newName+".js"):null;
  if(kind==="rename"&&(!dest||all.some(r=>norm(r.name)===norm(newName))||fm.fileExists(dest)))
    throw Error("名前が無効または既存名と重複");
  const bak=backup(row,kind);
  if(dest) {
    fm.copy(row.path,dest); // copy refuses overwrite; move does not.
    if(raw(fm,dest)!==row.bytes)throw Error("改名先の照合失敗。元ファイルを保持");
  }
  if(raw(fm,bak)!==row.bytes||raw(fm,row.path)!==row.bytes)
    throw Error("直前照合失敗。元ファイルを保持");
  fm.remove(row.path); // only after independent verified recoverable backup.
  if(fm.fileExists(row.path))throw Error("元ファイルの移動未確認");
}
function restore(item,all) {
  const {fm,dir}=item.root, dest=fm.joinPath(dir,item.file);
  if(!safeFile(item.file)||all.some(r=>norm(r.name)===norm(item.name))||fm.fileExists(dest))
    throw Error("同名ファイルを保護。復元できない");
  const bytes=raw(fm,item.bak); fm.copy(item.bak,dest);
  if(raw(fm,dest)!==bytes)throw Error("復元照合失敗。退避原本を保持");
}
const publicRows = s => ({
  errors:s.errors, rows:s.rows.map(({id,name,store,category,modified,size,unnamed,protected:protect,duplicates,ambiguous,refs,unknown,suggested,locked,review})=>({id,name,store,category,modified,size,unnamed,protect,duplicates,ambiguous,refs,unknown,suggested,locked,review})),
  archives:s.archives.map(({id,name,store,kind,when,category})=>({id,name,store,kind,when,category}))
});
const safeJSON = x => JSON.stringify(x).replace(/</g,"\\u003c").replace(/\u2028/g,"\\u2028").replace(/\u2029/g,"\\u2029");
function html(data) { return `<!doctype html><html lang="ja"><head><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'"><style>
:root{color-scheme:dark;--bg:#101217;--line:#252a34;--muted:#a0a9bb;--accent:#a2f3d2}*{box-sizing:border-box}body{margin:0;background:var(--bg);color:#f4f6fa;font:15px -apple-system,system-ui,sans-serif}.head{position:sticky;top:0;background:#101217;z-index:2;padding:17px 16px 10px;border-bottom:1px solid var(--line)}header{display:flex;align-items:center;justify-content:space-between;gap:7px}header h1{flex:1;min-width:0;font-size:21px}#export{font-size:12px;padding:7px 9px;white-space:nowrap;}h1{font-size:25px;letter-spacing:-.9px;margin:0;line-height:1.2}button{font:inherit;border:0;border-radius:11px;background:#222833;color:#f3f5fa;min-height:44px;padding:9px 13px}#refresh{font-size:21px;width:44px;padding:0;color:var(--accent)}#counts{font-size:12px;color:var(--muted);margin:8px 0 12px}input{display:block;width:100%;background:#1d222b;border:1px solid #303643;color:#fff;border-radius:12px;padding:13px;font-size:16px;outline:none}input:focus{border-color:var(--accent)}nav{display:flex;gap:6px;margin-top:10px}nav button{flex:1;padding:8px 4px;background:transparent;font-size:13px;min-height:38px;color:var(--muted)}nav button.active{background:#2b3837;color:var(--accent);font-weight:650}.item{display:flex;width:100%;align-items:center;gap:12px;text-align:left;border-radius:0;background:none;border-bottom:1px solid var(--line);padding:13px 16px;min-height:64px}.mark{flex:none;height:36px;width:36px;display:grid;place-items:center;background:#222936;border-radius:9px;color:#c1ccd9;font-size:19px}.mark.warn{background:#3a3020;color:#ffd17d}.mark.lock{background:#20342c;color:var(--accent)}.main{flex:1;min-width:0}.name{font-size:15px;font-weight:680;overflow-wrap:anywhere}.meta{font-size:12px;color:var(--muted);margin-top:4px;line-height:1.4}.arrow{color:#718097;font-size:20px}.status{margin:9px 16px;color:#ffcf8a;font-size:12px}.note{color:var(--muted);font-size:12px;padding:14px 16px}.empty{text-align:center;padding:30px 14px;color:var(--muted)}#toast{color:var(--accent);padding:0 16px;font-size:12px}</style></head><body>
<div class="head"><header><h1>SCRIPT MANAGER<span style="color:#a2f3d2">.</span></h1><button id="export" aria-label="棚卸し情報をコピー">コピー</button><button id="refresh" aria-label="再取得">↻</button></header><div id="counts"></div><input id="search" type="search" placeholder="名前・用途・日付で検索" autocapitalize="off" autocomplete="off"><nav aria-label="分類"><button data-tab="all" class="active">すべて</button><button data-tab="review">整理候補</button><button data-tab="protect">保護</button><button data-tab="archive">退避</button></nav></div>
<div id="toast" role="status"></div><div id="errors" class="status"></div><div id="list"></div><div class="note">端末で読めたスクリプトの一覧。外部の起動参照は未確認。整理操作は個別確認・復元可能な退避のみ。</div>
<script>
let data=${safeJSON(data)},tab="all",waiting=null,queue=[],busy=false;
const $=id=>document.getElementById(id),norm=s=>String(s??"").normalize("NFKC").toLowerCase();
function send(action){if(busy)return;busy=true;if(waiting){const cb=waiting;waiting=null;cb(action)}else queue.push(action)}
window.listen=cb=>{if(queue.length)cb(queue.shift());else waiting=cb};
window.applyState=(d,msg)=>{data=d;busy=false;$("toast").textContent=msg||"";render()};
function label(r){return r.unknown?"未取得":r.protect?"保護":r.ambiguous?"同名":r.duplicates?.length?"内容一致":r.unnamed?"名前なし":r.refs?.length?"参照あり":r.kind==="rename"?"改名前バックアップ":r.kind==="archive"?"退避済":""}
function render(){let rows=tab==="archive"?data.archives:data.rows.filter(r=>tab==="all"||(tab==="review"&&r.review)||(tab==="protect"&&r.locked));
let q=norm($("search").value).trim(); rows=rows.filter(r=>norm([r.name,r.store,r.category,r.modified,r.when,label(r),r.suggested].join(" ")).includes(q)).sort((a,b)=>a.name.localeCompare(b.name,"ja"));
$("counts").textContent=data.rows.length+" 本取得 ・ "+data.rows.filter(r=>r.review).length+" 件要確認 ・ "+data.archives.length+" 件退避";
$("errors").textContent=data.errors.join(" / ");const list=$("list");list.replaceChildren();
if(!rows.length){const p=document.createElement("div");p.className="empty";p.textContent="該当なし";list.append(p);return}
for(const r of rows){const b=document.createElement("button");b.className="item";const mark=document.createElement("span");mark.className="mark "+(r.locked?"lock":r.review?"warn":"");mark.textContent=r.locked?"◆":r.review?"!":r.kind?"↺":"⌘";
const main=document.createElement("div");main.className="main";const n=document.createElement("div");n.className="name";n.textContent=r.name;const m=document.createElement("div");m.className="meta";m.textContent=[r.category,r.store,r.modified||r.when?.slice(0,10),label(r),r.unnamed&&r.suggested?"候補: "+r.suggested:""].filter(Boolean).join(" · ");main.append(n,m);const arrow=document.createElement("span");arrow.className="arrow";arrow.textContent="›";b.append(mark,main,arrow);b.onclick=()=>send({type:"select",id:r.id});list.append(b)}
}
$("search").oninput=render;document.querySelectorAll("nav button").forEach(b=>b.onclick=()=>{tab=b.dataset.tab;document.querySelectorAll("nav button").forEach(x=>x.classList.toggle("active",x===b));render()});$("refresh").onclick=()=>send({type:"refresh"});$("export").onclick=()=>send({type:"export"});render();</script></body></html>`; }
async function confirm(title,message,action){const a=new Alert();a.title=title;a.message=message;a.addAction(action);a.addCancelAction("キャンセル");return await a.presentAlert()===0;}
async function select(s,id,self) {
  const r=s.rows.find(x=>x.id===id);
  if(!r){
    const x=s.archives.find(x=>x.id===id); if(!x)return "";
    if(s.errors.length||s.rows.some(r=>r.unknown))throw Error("全保存先の確認後に復元してください");
    if(await confirm("退避から復元",x.name+"\n元の名前でコピーします。同名は上書きしません。","復元")){
      const fresh=scan(self), current=fresh.archives.find(a=>a.id===id);
      if(!current||fresh.errors.length||fresh.rows.some(r=>r.unknown))throw Error("最新一覧を確認できない");
      restore(current,fresh.rows);return "復元済み";
    }return "";
  }
  const a=new Alert();a.title=r.name;a.message=[r.category+" / "+r.store,r.modified,r.suggested?"名前候補: "+r.suggested:"",r.duplicates.length?"内容一致: "+r.duplicates.join("、"):"",r.refs.length?"内部参照: "+r.refs.join("、"):"",r.locked?"保護または取得不完全。変更不可。":"ショートカット・ウィジェット等の外部参照は未確認。"].filter(Boolean).join("\n");
  const choices=[];
  if(!r.ambiguous&&!r.unknown&&norm(r.name)!==norm(self)){a.addAction("Scriptableで開く");choices.push("open");}
  if(!r.locked){a.addAction("名前を変更");choices.push("rename");a.addAction("退避（復元可）");choices.push("archive");}
  if(!choices.length){a.addAction("閉じる");choices.push("close");}
  a.addCancelAction("キャンセル");const choice=choices[await a.presentSheet()];if(!choice||choice==="close")return "";
  if(choice==="open"){
    const fresh=scan(self),target=fresh.rows.find(x=>x.id===id);
    if(!target||target.ambiguous||target.unknown||target.bytes!==r.bytes)throw Error("起動先を確認できない");
    Safari.open("scriptable:///open/"+encodeURIComponent(target.name));return "開く要求を送信";
  }
  let newName=null,kind=choice;
  if(kind==="rename"){
    const n=new Alert();n.title="名前を変更";n.message="参照先が旧名の場合は起動できなくなるため、外部参照がない場合のみ実行してください。";n.addTextField("新しい名前",r.suggested||r.name);n.addAction("名前を確認");n.addCancelAction("キャンセル");if(await n.presentAlert()!==0)return "";newName=n.textFieldValue(0).trim();if(!validName(newName))throw Error("名前が無効");
  }
  if(!await confirm(kind==="rename"?"改名してよい？":"一覧から退避してよい？",r.name+(newName?" → "+newName:"")+"\nショートカット・ウィジェット等の外部参照がないと確認した場合のみ。元の内容を退避し、復元できます。",kind==="rename"?"改名する":"退避する"))return "";
  const fresh=scan(self), target=fresh.rows.find(x=>x.id===id);
  if(!target||target.bytes!==r.bytes||target.locked)throw Error("最新状態確認で停止。変更なし");
  change(target,kind,newName,fresh.rows);return kind==="rename"?"改名済み":"退避済み";
}
function inventoryReport(state) {
  // Only a compact inventory; no source, hashes, secrets, paths or external transmission.
  const {rows,archives,errors}=publicRows(state);
  return JSON.stringify({schema:1,generatedAt:new Date().toISOString(),complete:!errors.length&&!rows.some(r=>r.unknown),errors,items:rows.map(r=>({name:r.name,store:r.store,category:r.category,modified:r.modified,size:r.size,unnamed:r.unnamed,protected:r.protect,duplicates:r.duplicates,ambiguous:r.ambiguous,internalReferences:r.refs,unread:r.unknown,suggested:r.suggested,locked:r.locked})),archived:archives.map(x=>({name:x.name,kind:x.kind,store:x.store}))});
}
async function main() {
  const self=Script.name();let state=scan(self);
  if(typeof args!=="undefined"&&args.shortcutParameter==="inventory"){Script.setShortcutOutput(inventoryReport(state));Script.complete();return;}
  const w=new WebView();await w.loadHTML(html(publicRows(state)));
  const closed=w.present(true).then(()=>({closed:true}));while(true){
    const response=await Promise.race([closed,w.evaluateJavaScript("window.listen(completion)",true).then(v=>({action:v}))]);
    if(response.closed)break;const action=response.action;let message="";
    try{if(action?.type==="select")message=await select(state,action.id,self);
      if(action?.type==="export"){state=scan(self);Pasteboard.copyString(inventoryReport(state));message="棚卸し結果をコピーしました。コード本文は含みません。";}
      if(action?.type==="refresh"){
        let missing=state.rows.filter(r=>r.unknown&&r.store==="iCloud"),fail=0;
        if(missing.length && await confirm("iCloudから取得",missing.length+" 本の未取得スクリプトを端末内に読み込みます。内容を外部には送りません。","取得する")){
          for(const r of missing)try{await r.root.fm.downloadFileFromiCloud(r.path);}catch(e){fail++;}
          message=fail?fail+"件取得失敗":"再取得";
        }
      }}
    catch(e){message="停止: "+String(e.message||e);}
    state=scan(self);
    await w.evaluateJavaScript("window.applyState("+safeJSON(publicRows(state))+","+safeJSON(message)+")");
  }Script.complete();
}
await main();
