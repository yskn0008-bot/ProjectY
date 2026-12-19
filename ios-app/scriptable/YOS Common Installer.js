// Variables used by Scriptable.
// icon-color: gray; icon-glyph: arrow-down-circle;
// YOS_SCRIPT_NAME: YOS Common Installer
// YOS Common Installer v1.2 (2026-12-19; lazy menu, pinned catalog cache; same entry and receipts).
// Full staged catalog and immutable sources use private Notion, with existing receipts and rollback.
const OWNER='yskn0008-bot/ProjectY';
const ROOT='https://raw.githubusercontent.com/'+OWNER+'/';
const DATA_DIR='YOS Common Installer Data';
const SELF='YOS Common Installer';
const RESERVED_NAMES=new Set([SELF,'YOS Common Installer 2']);

// Remote Hub is deployed as the EXISTING Japanese on-device リモコン, not a new remote.
// Preserve all other scripts, existing layout keys and stored credentials.
const REMOTE_ID='remote-hub',REMOTE_NAME='リモコン',REMOTE_PATH='ios-app/scriptable/remote-widgets/YOS Remote Hub.js';
const REMOTE_PRIOR_HASHES=new Set([
 '49ca95b6ce3e0ad07397cfc561d4027d0b04764cf5362e959070956c5186a071',
 'd2784d53f571ed18c06b92f5c3b29a401ca0cd1980f37e485ff0042eee45304c',
 '43a354e348277dc5b65491b7131d0da1166c25c85b22f0380c70d33ed11f7324',
 '06366b88e0c2781dc7703952003074af538a7e3edbc504f9f7a15e715eb0ca66',
 '76088d615ab1add60ae0d41b591f55e631efa94ee79d8b320abee963e8abb90b'
]);
// A single verified historical sleep script from ProjectY commit 97a46cb9.
// This list is never a blanket bypass for unknown edits or forged receipts.
const SLEEP_PRIOR_ID='sleep-scene',SLEEP_PRIOR_NAME='YOS Sleep Scene';
const SLEEP_PRIOR_PATH='ios-app/scriptable/remote-widgets/YOS Sleep Scene.js';
const SLEEP_PRIOR_HASH='987664699fee3963f001e6610eafb5d371e3009cba990560785ed456171587f8';
const SLEEP_KNOWN_RECEIPT_HASHES=new Set([
 SLEEP_PRIOR_HASH,
 '5db5b1e0278e9ab0da3c25f2a74a0a5d8682962ad9ac2de3cfd29c8dc98ac47f',
 '7daf038a551ff9d01f2344a60509bcfd4640238b4f4942e4d0320bb204445357'
]);
// The user's exported YOS HOME M3 body and its exact Scriptable file variant.
// Only this known local edit with its original installer receipt may be repaired.
const HOME_M3_ID='remote-hub-quick-test',HOME_M3_NAME='YOS Remote Hub Quick TEST';
const HOME_M3_PATH='ios-app/scriptable/remote-widgets/quick-media/YOS Remote Hub Quick TEST.js';
const HOME_M3_EXPORT_HASH='f56c95e29db731f8cb5a5a9785d1db16a1331258260647294544e158650d03be';
const HOME_M3_FILE_HASH='06a2ebb814ede254c8da18a3fc86021120286247e9777c423db9169ed902c358';
const HOME_M3_RECEIPT_HASH='0a8844f3d0092416fb5a0ecbafd9f9c7f45b47eae845ccfb370d72434f3b5b0f';
const HOME_M3_RECEIPT_COMMIT='0d263b2295cc19e9a2607a9511edc4963da38b44';
const REMOTE_NAME_MAP=[
 ['YOS Remote Hub','リモコン'],['YOS BRAVIA Remote','テレビリモコン'],
 ['YOS BRAVIA Widget','テレビウィジェット'],['YOS AC Remote','エアコンリモコン'],
 ['YOS AC Widget','エアコンウィジェット'],['YOS Light Remote','照明リモコン'],
 ['YOS Light Widget','照明ウィジェット'],['YOS Tapo H110 Core','リモコン/内部/Tapo共通']
];
function isRemoteEntry(e){return !!e&&e.id===REMOTE_ID&&e.name===REMOTE_NAME&&e.path===REMOTE_PATH}
function localizedCode(entry,raw){
 if(!isRemoteEntry(entry))return raw;
 if(!/^\/\/ YOS Remote Hub v6\.5\b/.test(raw))throw Error('BRAVIA元コードの形式が不明なため更新しません');
 let output=raw;
 for(const [from,to] of REMOTE_NAME_MAP)output=output.split(from).join(to);
 if(!output.includes('テレビリモコン')||!output.includes('リモコン/内部/Tapo共通'))throw Error('日本語リモコンの参照先が不明です');
 return output;
}

function digest(text){
  const K=[0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,
  0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
  const H=[0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];
  const bytes=Array.from(unescape(encodeURIComponent(text)),x=>x.charCodeAt(0));
  const bitlen=bytes.length*8;if(bitlen>=0x20000000000000)throw Error('検証対象が大きすぎます');
  bytes.push(128);while(bytes.length%64!==56)bytes.push(0);
  for(let k=3;k>=0;k--)bytes.push((Math.floor(bitlen/0x100000000)>>>k*8)&255);
  for(let k=3;k>=0;k--)bytes.push(((bitlen>>>0)>>>k*8)&255);
  const rr=(x,n)=>(x>>>n)|(x<<(32-n));
  for(let i=0;i<bytes.length;i+=64){
    const w=new Array(64).fill(0);
    for(let j=0;j<16;j++)w[j]=(bytes[i+j*4]<<24)|(bytes[i+j*4+1]<<16)|(bytes[i+j*4+2]<<8)|bytes[i+j*4+3];
    for(let j=16;j<64;j++){const a=w[j-15],b=w[j-2];w[j]=(w[j-16]+(rr(a,7)^rr(a,18)^(a>>>3))+w[j-7]+(rr(b,17)^rr(b,19)^(b>>>10)))>>>0}
    let [a,b,c,d,e,f,g,h]=H;
    for(let j=0;j<64;j++){
      const s1=rr(e,6)^rr(e,11)^rr(e,25),choice=(e&f)^((~e)&g);
      const t1=(h+s1+choice+K[j]+w[j])>>>0;
      const s0=rr(a,2)^rr(a,13)^rr(a,22),majority=(a&b)^(a&c)^(b&c);
      const t2=(s0+majority)>>>0;
      h=g;g=f;f=e;e=(d+t1)>>>0;d=c;c=b;b=a;a=(t1+t2)>>>0;
    }
    for(const [j,v] of [a,b,c,d,e,f,g,h].entries())H[j]=(H[j]+v)>>>0;
  }
  return H.map(x=>x.toString(16).padStart(8,'0')).join('');
}
function scriptName(entry,code){
  if(isRemoteEntry(entry)){
    if(!/^\/\/ YOS Remote Hub v6\.5\b/.test(code))throw Error('BRAVIA元コードの形式が不正です');
    return REMOTE_NAME;
  }
  const first=code.split(/\r?\n/).slice(0,20).join('\n');
  const header=first.match(/^\/\/ YOS_SCRIPT_NAME:\s*(.+)\s*$/m);
  const base=entry.path.split('/').pop().slice(0,-3);
  const name=(header?header[1]:base).trim();
  if(name!==entry.name||!name||name.length>60||RESERVED_NAMES.has(name)||name.startsWith('Untitled Script')||/[\\/:*?"<>|\r\n]/.test(name)||name==='.'||name==='..')throw Error('正式名称が一致しません');
  return name;
}
function validateCatalog(data,allowEmpty=false,allowAdditional=true){
  if(!data||data.schema!==1||!Array.isArray(data.targets)||data.targets.length<(allowEmpty?0:1)||data.targets.length>30)throw Error('配布一覧が無効です');
  // Preserve the legacy 30-entry list for installed v1 clients; newer clients also validate the extension.
  const additional=data.additional_targets===undefined?[]:data.additional_targets;
  if(!Array.isArray(additional)||additional.length>30||(!allowAdditional&&additional.length))throw Error('追加配布一覧が無効です');
  const targets=[...data.targets,...additional];
  const ids=new Set(),names=new Set(),paths=new Set();
  for(const t of targets){
    if(!t||typeof t!=='object')throw Error('配布定義が無効です');
    if(typeof t.id!=='string'||!/^[a-z][a-z0-9-]{1,39}$/.test(t.id)||ids.has(t.id))throw Error('配布IDが無効です');
    if(typeof t.name!=='string'||!t.name||t.name.length>60||RESERVED_NAMES.has(t.name)||names.has(t.name)||/[\\/:*?"<>|\r\n]/.test(t.name))throw Error('配布名が無効です');
    if(typeof t.path!=='string'||!t.path.startsWith('ios-app/scriptable/')||!t.path.endsWith('.js')||/[\\?#%]/.test(t.path)||t.path.split('/').some(s=>!s||s==='.'||s==='..'))throw Error('配布先が無効です');
    if(paths.has(t.path)||/\/YOS Common Installer(?: 2)?\.js$/i.test(t.path))throw Error('共通導入器または配布先の重複を検出。変更していません');
    if(typeof t.commit!=='string'||!/^[0-9a-f]{40}$/.test(t.commit)||typeof t.sha256!=='string'||!/^[0-9a-f]{64}$/.test(t.sha256))throw Error('検証用ハッシュが無効です');
    if((t.id===REMOTE_ID||t.name===REMOTE_NAME||t.path===REMOTE_PATH)&&!isRemoteEntry(t))throw Error('日本語リモコン配布定義が不正です');
    ids.add(t.id);names.add(t.name);paths.add(t.path);
  }
  return targets;
}
// Notion full source adapter. Existing installation/rollback engine is unchanged.
const FULL_PAGE="41a5ca88-2895-819b-aff4-f5b43c5999f4";
const FULL_PIN="e73686633d0c6fc9a233edd86ae47ff7300f7b2188fb465bbc79a3ba0cdbccef";
let fullRowsPromise=null;
async function fullRows(){
  if(fullRowsPromise)return fullRowsPromise;
  fullRowsPromise=(async()=>{
    if(!Keychain.contains("YOS_NOTION_INTEGRATION_TOKEN"))throw Error("既存Notion認証がありません");
    const token=Keychain.get("YOS_NOTION_INTEGRATION_TOKEN");
    if(typeof token!=="string"||!token.trim())throw Error("Notion認証が無効です");
    const rows=[], seen=new Set(); let cursor=null;
    for(let page=0;page<100;page++){
      const req=new Request("https://api.notion.com/v1/blocks/"+FULL_PAGE+"/children?page_size=100"+(cursor?"&start_cursor="+encodeURIComponent(cursor):""));
      req.method="GET";req.timeoutInterval=30;
      req.headers={Authorization:"Bearer "+token,"Notion-Version":"2025-09-03"};
      const data=await req.loadJSON();
      if(req.response?.statusCode!==200||!data||!Array.isArray(data.results)||typeof data.has_more!=="boolean")throw Error("Notion配布一覧を取得できません");
      for(const block of data.results){
        if(block.type!=="code"||!Array.isArray(block.code?.rich_text))continue;
        const raw=block.code.rich_text.map(t=>t.plain_text??t.text?.content??"").join("");
        if(raw.startsWith("YOS_NOTION_CATALOG_FULL_V2\n")||raw.startsWith("YOS_NOTION_ARCHIVE_V1 ")||raw.split("\n").slice(0,20).includes("// YOS_NOTION_RELEASE: morning-today-note")){
          if(raw.length>1200000)throw Error("配布ブロック上限超過");
          rows.push(raw);
        }
      }
      if(!data.has_more)return rows;
      cursor=data.next_cursor;
      if(typeof cursor!=="string"||!cursor||seen.has(cursor))throw Error("Notionページング不整合");
      seen.add(cursor);
    }
    throw Error("Notion配布ページ上限超過");
  })();
  try{return await fullRowsPromise;}catch(e){fullRowsPromise=null;throw e;}
}
function parseFullManifest(rows){
  const found=rows.filter(x=>x.startsWith("YOS_NOTION_CATALOG_FULL_V2\n"));
  if(found.length!==1||![FULL_PIN,"bb7d133eb5198066ddad6a803f6c6747cd657acd34c3a9b7f3c688d3789ec20b"].includes(digest(found[0])))throw Error("Notion fullカタログが固定版と一致しません");
  const m=JSON.parse(found[0].slice(found[0].indexOf("\n")+1));
  if(m.schema!==1||m.source!=="notion-full-staged"||m.primary.repository!==OWNER||m.secondary.repository!==OWNER)throw Error("配布元不一致");
  const targets=[...validateCatalog(m.primary),...validateCatalog(m.secondary,true,false)];
  for(const key of ["id","name","path"])if(new Set(targets.map(t=>t[key])).size!==targets.length)throw Error("配布一覧重複");
  const old=targets.find(e=>e.id==="morning-today-note");
  const next=m.morningRelease;
  validateCatalog({schema:1,targets:[next]});
  if(!old||!isTodayMigrationEntry(old)||next.id!==old.id||next.name!==old.name||next.path!==old.path||next.sha256!=="b8f88b2053219033f3a8ace38908ff14e8887f6978ad07439b7880fe1a74d3b9"||next.commit!==next.sha256.slice(0,40))throw Error("Morning固定版不一致");
  return {targets,old,next};
}
function archiveSource(rows,entry){
  const prefix="YOS_NOTION_ARCHIVE_V1 "+entry.id+" "+entry.sha256+" ";
  const list=rows.filter(x=>x.startsWith(prefix));
  if(!list.length)throw Error("固定原本がありません："+entry.id);
  const parts=new Map();let count=0;
  for(const raw of list){
    const pos=raw.indexOf("\n");if(pos<0)throw Error("配布断片不正");
    const m=/^([1-9]\d*)\/([1-9]\d*)$/.exec(raw.slice(prefix.length,pos));
    if(!m)throw Error("配布断片番号不正");
    const i=Number(m[1]),total=Number(m[2]);if(total>50||i>total||(count&&count!==total)||parts.has(i))throw Error("配布断片重複");
    count=total;const chunk=JSON.parse(raw.slice(pos+1));
    if(typeof chunk!=="string"||!chunk.length||chunk.length>24000||(i<total&&chunk.length!==24000))throw Error("配布断片長不一致");
    parts.set(i,chunk);
  }
  if(parts.size!==count)throw Error("配布断片不足");
  const value=Array.from({length:count},(_,i)=>parts.get(i+1)).join("");
  if(value.length>1200000||digest(value)!==entry.sha256)throw Error("配布SHA256不一致："+entry.id);
  return value;
}
async function verifiedSource(entry,url){
  const rows=await fullRows(),m=parseFullManifest(rows);
  const authorized=[...m.targets,m.next].some(e=>["id","name","path","sha256","commit"].every(k=>e[k]===entry[k]));
  if(!authorized||url!==ROOT+entry.commit+"/"+entry.path.split("/").map(encodeURIComponent).join("/"))throw Error("固定配布定義不一致");
  if(entry.id===m.next.id&&entry.sha256===m.next.sha256){
    const candidates=rows.filter(x=>x.split("\n").slice(0,20).includes("// YOS_NOTION_RELEASE: morning-today-note")&&digest(x)===entry.sha256);
    if(candidates.length!==1)throw Error("Morning新UI固定原本が見つかりません");
    return candidates[0];
  }
  return archiveSource(rows,entry);
}
// Preserve old migration rules. Only a matching, managed, previously accepted
// old/new receipt and corresponding live file permits the new Morning revision.
function chooseMorningRevision(entry,m,record){
  if(entry.id!==m.old.id||!record||record.pending)return entry;
  for(const fixed of [m.old,m.next]){
    const r=record.receipt;
    if(receiptMatches(r,fixed,record.kind)&&r.sha256===fixed.sha256&&r.commit===fixed.commit&&
       (digest(record.body)===fixed.sha256||hasOnlyScriptableIconHeader(record.body,fixed.sha256)))return m.next;
  }
  return entry;
}
async function selectMorningRelease(entry){
  if(entry.id!=="morning-today-note")return entry;
  const m=parseFullManifest(await fullRows());
  assertTodayStores(entry.name);
  const locs=stores();
  const found=locs.filter(loc=>loc.fm.fileExists(loc.fm.joinPath(loc.fm.documentsDirectory(),entry.name+".js")));
  if(found.length!==1)return entry;
  const {fm,kind}=found[0];assertTodayStores(entry.name,fm.documentsDirectory());
  const pending=fm.fileExists(metadataPath(fm,entry.name,".pending.json"));
  if(pending)return entry;
  const receipt=await readJSON(fm,metadataPath(fm,entry.name,".receipt.json"));
  if(!receipt)return entry;
  const body=await readable(fm,fm.joinPath(fm.documentsDirectory(),entry.name+".js"));
  return chooseMorningRevision(entry,m,{kind,receipt,body,pending:false});
}
function stores(){
  const out=[];
  try{const cloud=FileManager.iCloud();if(cloud&&cloud.documentsDirectory())out.push({fm:cloud,kind:'iCloud'})}catch(_){}
  const local=FileManager.local();
  if(!local||!local.documentsDirectory())throw Error('Scriptableの保存先を取得できません');
  out.push({fm:local,kind:'local'});
  if(out.length!==2||new Set(out.map(s=>s.fm.documentsDirectory())).size!==2)throw Error('iCloudと本体の両方を確認できません。変更しません');
  return out;
}
async function readable(fm,path){
  if(fm.isFileStoredIniCloud&&fm.isFileStoredIniCloud(path)&&fm.downloadFileFromiCloud)await fm.downloadFileFromiCloud(path);
  return fm.readString(path);
}
function basePath(fm){return fm.joinPath(fm.documentsDirectory(),DATA_DIR)}
function metadataPath(fm,name,suffix){return fm.joinPath(basePath(fm),encodeURIComponent(name)+suffix)}
function ensureDir(fm,path){if(!fm.fileExists(path))fm.createDirectory(path,true);if(!fm.fileExists(path))throw Error('保存先の作成に失敗しました')}
async function readJSON(fm,path){
  if(!fm.fileExists(path))return null;
  return JSON.parse(await readable(fm,path));
}
function writeChecked(fm,path,content){
  fm.writeString(path,content);
  if(fm.readString(path)!==content)throw Error('保存後の読戻しに失敗しました');
}

// Scriptable adds an icon metadata banner on editing/opening scripts.
// Permit an update ONLY when removing this exact generated header restores
// a byte-for-byte match to the recorded, previously trusted script SHA-256.
// Never strip arbitrary edits, and always back up the original raw file.
function hasOnlyScriptableIconHeader(source,expectedHash){
  if(typeof source!=='string'||typeof expectedHash!=='string')return false;
  const header=/^\/\/ Variables used by Scriptable\.\n\/\/ These must be at the very top of the file\. Do not edit\.\n\/\/ icon-color: [a-z0-9-]+; icon-glyph: [a-z0-9-]+;\n(?=\/\/ Variables used by Scriptable\.)/;
  const match=source.match(header);
  return !!match&&digest(source.slice(match[0].length))===expectedHash;
}
// Morning: only exact historical source (or exact generated icon banner), no unknown edits.
const TODAY_MIGRATION_NAME="YOS Today Note", TODAY_MIGRATION_PRIOR="b75b4fcebb2408aa22dadce6b31f2a9ed9ce4769065d2b37216bf63cf971f945", TODAY_MIGRATION_NEXT="87b11dc93dd44d92b5a156cccd708b1771045761a6126953c275f8cdd9ba1e9b", TODAY_MIGRATION_COMMIT="be82d8b41e0b8799b425e8bce3f229dc2c68e624";
function isTodayMigrationPrior(source){
  if(typeof source!=='string')return false;
  if(digest(source)===TODAY_MIGRATION_PRIOR)return true;
  const header=/^\/\/ Variables used by Scriptable\.\n(?:\/\/ These must be at the very top of the file\. Do not edit\.\n)?\/\/ icon-color: [a-z0-9-]+; icon-glyph: [a-z0-9-]+;\n/;
  const match=source.match(header);
  return !!match&&digest(source.slice(match[0].length))===TODAY_MIGRATION_PRIOR;
}
function assertTodayStores(name,chosenPath=null){
  if(name!==TODAY_MIGRATION_NAME)return;
  const all=stores();
  if(all.length!==2||new Set(all.map(loc=>loc.fm.documentsDirectory())).size!==2)throw Error('Morning：iCloudと本体の両方を確認できません。変更しません');
  if(chosenPath!==null){
    if(!all.some(loc=>loc.fm.documentsDirectory()===chosenPath))throw Error('Morning：保存先が変わりました。変更しません');
    for(const loc of all)if(loc.fm.documentsDirectory()!==chosenPath&&(loc.fm.fileExists(loc.fm.joinPath(loc.fm.documentsDirectory(),name+'.js'))||loc.fm.fileExists(metadataPath(loc.fm,name,'.receipt.json'))||loc.fm.fileExists(metadataPath(loc.fm,name,'.pending.json'))))throw Error('Morning：別保存先の競合を保護しました');
  }
}
function isTodayMigrationEntry(entry){return entry.id==='morning-today-note'&&entry.name===TODAY_MIGRATION_NAME&&entry.path==='ios-app/scriptable/YOS Today Note.js'&&entry.commit===TODAY_MIGRATION_COMMIT&&entry.sha256===TODAY_MIGRATION_NEXT;}
function isVerifiedLegacySleep(entry,source,receipt,kind){
  if(!entry||entry.id!==SLEEP_PRIOR_ID||entry.name!==SLEEP_PRIOR_NAME||entry.path!==SLEEP_PRIOR_PATH||typeof source!=='string')return false;
  const exact=digest(source)===SLEEP_PRIOR_HASH||hasOnlyScriptableIconHeader(source,SLEEP_PRIOR_HASH);
  if(!exact)return false;
  return receipt===null||(receiptMatches(receipt,entry,kind)&&SLEEP_KNOWN_RECEIPT_HASHES.has(receipt.sha256));
}
function isVerifiedHomeM3(entry,source,receipt,kind){
  if(!entry||entry.id!==HOME_M3_ID||entry.name!==HOME_M3_NAME||entry.path!==HOME_M3_PATH||typeof source!=='string')return false;
  if(!receiptMatches(receipt,entry,kind)||receipt.sha256!==HOME_M3_RECEIPT_HASH||receipt.commit!==HOME_M3_RECEIPT_COMMIT)return false;
  const hash=digest(source);
  return hash===HOME_M3_EXPORT_HASH||hash===HOME_M3_FILE_HASH||hasOnlyScriptableIconHeader(source,HOME_M3_FILE_HASH);
}
function receiptFor(entry,hash,kind){return {schema:1,name:entry.name,id:entry.id,path:entry.path,sha256:hash,storage:kind,commit:entry.commit}}
function receiptMatches(receipt,entry,kind){
  return !!receipt&&receipt.schema===1&&receipt.name===entry.name&&receipt.id===entry.id&&receipt.path===entry.path&&receipt.storage===kind&&typeof receipt.sha256==='string'&&/^[0-9a-f]{64}$/.test(receipt.sha256)&&typeof receipt.commit==='string'&&/^[0-9a-f]{40}$/.test(receipt.commit);
}
function assertReceipt(receipt,entry,kind){
  if(!receiptMatches(receipt,entry,kind))throw Error('管理情報が不一致です。既存スクリプトは保護しました');
}
async function explainReceiptConflict(entry,kind,currentHash,previous,desiredHash=entry.sha256){
  const where=kind==='iCloud'?'iCloud':'このiPhone内';
  const exact=currentHash===desiredHash;
  const summary=exact?'コード本体は検証済み固定配布版と一致しています。':'同名コードが存在しますが、固定配布版とは内容が異なります。';
  const reason=previous?'管理記録の名前・配布ID・保存場所などが一致しません。':'このコードに対応する管理記録がありません。';
  await inform('管理記録の安全診断','対象：'+entry.name+'\n保存先：'+where+'\n'+summary+'\n'+reason+'\nコード・管理記録は変更していません。'+(exact?'編集画面から確認できます。':'上書きせず保護してください。'),exact?entry.name:null);
}
async function confirm(title,message,label){
  const a=new Alert();a.title=title;a.message=message;a.addAction(label);a.addCancelAction('中止');return (await a.presentAlert())===0;
}
async function inform(title,message,name){
  const a=new Alert();a.title=title;a.message=message;
  if(name)a.addAction('スクリプトを開く');
  a.addCancelAction('閉じる');
  const click=await a.presentAlert();
  if(name&&click===0)Safari.open('scriptable:///open/'+encodeURIComponent(name));
}
// Snapshot both device stores (read-only). Any conflicting body, receipt or marker blocks writes.
async function optionalText(fm,path){if(!fm.fileExists(path))return null;const value=await readable(fm,path);if(typeof value!=='string')throw Error('ファイルを読み取れません');return value;}
function pathsFor(loc,name){
  return {...loc,target:loc.fm.joinPath(loc.fm.documentsDirectory(),name+'.js'),
    receiptFile:metadataPath(loc.fm,name,'.receipt.json'),markerFile:metadataPath(loc.fm,name,'.pending.json'),
    lastFile:metadataPath(loc.fm,name,'.last-update.json')};
}
async function snapshot(name){
  const result=[];
  for(const loc of stores()){
    const p=pathsFor(loc,name),fm=p.fm;
    result.push({...p,body:await optionalText(fm,p.target),receiptRaw:await optionalText(fm,p.receiptFile),pendingRaw:await optionalText(fm,p.markerFile)});
  }
  return result;
}
function occupied(rows){return rows.filter(r=>r.body!==null||r.receiptRaw!==null||r.pendingRaw!==null);}
function snapshotEqual(a,b){
  return a.length===b.length&&a.every((r,i)=>r.kind===b[i].kind&&r.target===b[i].target&&r.body===b[i].body&&r.receiptRaw===b[i].receiptRaw&&r.pendingRaw===b[i].pendingRaw);
}
async function assertUnchanged(name,expected){
  if(!snapshotEqual(expected,await snapshot(name)))throw Error('処理中に端末状態が変化しました。変更しません');
}
const SHA256_RE=/^[a-f0-9]{64}$/;
function bodyHash(s){return s===null?null:digest(s);}
function backupPath(loc,name,hash){return loc.fm.joinPath(loc.fm.joinPath(basePath(loc.fm),'backups'),encodeURIComponent(name)+'-'+hash+'.txt');}
async function makeBackup(loc,name,body){
  if(body===null)return null;
  const fm=loc.fm,p=backupPath(loc,name,digest(body));
  ensureDir(fm,fm.joinPath(basePath(fm),'backups'));
  if(fm.fileExists(p)){if(await readable(fm,p)!==body)throw Error('バックアップが一致しません');}
  else writeChecked(fm,p,body);
  return p;
}
function validReceiptText(raw,name,kind){
  if(raw===null)return true;
  let x;try{x=JSON.parse(raw);}catch(_){return false;}
  return x&&x.schema===1&&x.name===name&&x.storage===kind&&typeof x.id==='string'&&
    typeof x.path==='string'&&SHA256_RE.test(x.sha256)&&/^[a-f0-9]{40}$/.test(x.commit);
}
function validateV2Marker(p,loc,name){
  if(!p||p.schema!==2||p.name!==name||p.kind!==loc.kind||p.target!==loc.target||p.receiptFile!==loc.receiptFile||
     !(p.oldHash===null||SHA256_RE.test(p.oldHash))||
     !(p.newHash===null||SHA256_RE.test(p.newHash))||
     p.backup!==(p.oldHash===null?null:backupPath(loc,name,p.oldHash))||
     !validReceiptText(p.oldReceipt,name,loc.kind)||!validReceiptText(p.newReceipt,name,loc.kind)||
     (p.oldHash===null&&p.newHash===null))throw Error('中断記録の照合に失敗しました。ファイルは保護しました');
  return p;
}
function setExact(fm,path,value){
  if(value===null){if(fm.fileExists(path))fm.remove(path);if(fm.fileExists(path))throw Error('削除の読戻しに失敗しました');}
  else writeChecked(fm,path,value);
}
async function recoverV2(name,loc,rows){
  const p=validateV2Marker(JSON.parse(loc.pendingRaw),loc,name),fm=loc.fm;
  if(occupied(rows).length!==1)throw Error('別保存先の競合があるため復旧できません');
  const oldBody=p.oldHash===null?null:await optionalText(fm,p.backup);
  if(bodyHash(oldBody)!==p.oldHash)throw Error('バックアップが一致しません');
  const h=bodyHash(loc.body);
  if(![p.oldHash,p.newHash].includes(h)||![p.oldReceipt,p.newReceipt].includes(loc.receiptRaw))
    throw Error('不明な変更を検出しました。自動復旧せずバックアップを保持します');
  await assertUnchanged(name,rows);
  // Undo only a verified, known interrupted operation. Unknown changes are never overwritten.
  if(h!==p.oldHash)setExact(fm,loc.target,oldBody);
  if(loc.receiptRaw!==p.oldReceipt)setExact(fm,loc.receiptFile,p.oldReceipt);
  if(await optionalText(fm,loc.target)!==oldBody||await optionalText(fm,loc.receiptFile)!==p.oldReceipt)throw Error('復旧読戻しに失敗しました');
  if(await optionalText(fm,loc.markerFile)!==loc.pendingRaw)throw Error('中断記録が変化しました');
  setExact(fm,loc.markerFile,null);
}
async function transact(name,loc,rows,body,receiptRaw,recordLast=true){
  if(loc.pendingRaw!==null||occupied(rows).length>1)throw Error('中断または重複を先に診断してください');
  await assertUnchanged(name,rows);
  const fm=loc.fm;
  ensureDir(fm,basePath(fm));
  const backup=await makeBackup(loc,name,loc.body);
  await assertUnchanged(name,rows);
  const p={schema:2,name,kind:loc.kind,target:loc.target,receiptFile:loc.receiptFile,
    oldHash:bodyHash(loc.body),newHash:bodyHash(body),backup,oldReceipt:loc.receiptRaw,newReceipt:receiptRaw};
  validateV2Marker(p,loc,name);
  const marker=JSON.stringify(p);
  writeChecked(fm,loc.markerFile,marker);
  try{
    const expected=rows.map(r=>r.kind===loc.kind?{...r,pendingRaw:marker}:r);
    await assertUnchanged(name,expected);
    if(loc.body!==body)setExact(fm,loc.target,body);
    if(loc.receiptRaw!==receiptRaw)setExact(fm,loc.receiptFile,receiptRaw);
    if(await optionalText(fm,loc.target)!==body||await optionalText(fm,loc.receiptFile)!==receiptRaw||
       await optionalText(fm,loc.markerFile)!==marker)throw Error('更新後の読戻し不一致');
    if(recordLast&&loc.body!==null&&body!==null)writeChecked(fm,loc.lastFile,marker);
    await assertUnchanged(name,expected.map(r=>r.kind===loc.kind?{...r,body,receiptRaw}:r));
    setExact(fm,loc.markerFile,null);
  }catch(e){
    try{
      const latest=await snapshot(name),owner=latest.find(r=>r.kind===loc.kind&&r.pendingRaw===marker);
      if(!owner)throw Error('中断記録未確認');
      await recoverV2(name,owner,latest);
    }catch(_){throw Error('処理が中断されました。未知の変更は上書きせず、バックアップと中断記録を保持します。');}
    throw Error('処理を中断し、変更前の状態へ復旧しました。');
  }
}
async function recoverChosen(entry,rows,loc){
  const p=JSON.parse(loc.pendingRaw);
  if(!await confirm('中断した処理の復旧',entry.name+'\n検証済みの変更前状態へ復旧します。','復旧'))return;
  await assertUnchanged(entry.name,rows);
  if(p.schema===2)await recoverV2(entry.name,loc,rows);
  else await recoverPending(loc.fm,loc.target,loc.markerFile,loc.receiptFile,entry.name);
  await inform('復旧完了',entry.name+'\n変更前の状態を確認しました。',null);
}
async function rollbackLast(entry){
  const rows=await snapshot(entry.name),active=occupied(rows);
  if(active.length!==1||active[0].pendingRaw!==null)throw Error('重複・中断・未登録の状態では戻せません');
  const loc=active[0],p=validateV2Marker(JSON.parse(await optionalText(loc.fm,loc.lastFile)),loc,entry.name);
  if(p.oldHash===null||p.newHash===null||bodyHash(loc.body)!==p.newHash||loc.receiptRaw!==p.newReceipt)throw Error('現在のコードまたは管理記録が直前の更新結果と一致しません');
  const oldBody=await optionalText(loc.fm,p.backup);
  if(bodyHash(oldBody)!==p.oldHash)throw Error('直前のバックアップが一致しません');
  if(!await confirm('直前の更新を戻す',entry.name+'\nコードと管理記録のみ。生活データは変更しません。','元に戻す'))return;
  await transact(entry.name,loc,rows,oldBody,p.oldReceipt,true);
  await inform('復元完了',entry.name+'\n直前のコードと管理記録へ戻しました。',entry.name);
}
async function recoverPending(fm,target,markerFile,receiptFile,name){
  const p=await readJSON(fm,markerFile);
  if(!p||p.schema!==1||p.name!==name||p.receiptFile!==receiptFile||typeof p.newHash!=='string'||!/^[0-9a-f]{64}$/.test(p.newHash))throw Error('中断記録の内容が不明です。元のコードを保護して停止しました');
  const live=fm.fileExists(target)?await readable(fm,target):null;
  const liveHash=live===null?null:digest(live);
  const actualReceipt=await readJSON(fm,receiptFile);
  const receiptHash=actualReceipt?.sha256||null;
  if(p.oldHash){
    const todayUnmanaged=name===TODAY_MIGRATION_NAME&&p.oldReceipt===null&&p.newHash===TODAY_MIGRATION_NEXT;
    const originalUnmanaged=(name===REMOTE_NAME&&p.oldReceipt===null&&REMOTE_PRIOR_HASHES.has(p.oldHash))||todayUnmanaged;
    if(!/^[0-9a-f]{64}$/.test(p.oldHash)||typeof p.backup!=='string'||p.backup!==fm.joinPath(fm.joinPath(basePath(fm),'backups'),encodeURIComponent(name)+'-'+p.oldHash+'.txt')||!fm.fileExists(p.backup)||(!originalUnmanaged&&typeof p.oldReceipt!=='string'))throw Error('復旧用バックアップを特定できません');
    const before=await readable(fm,p.backup),previous=originalUnmanaged?null:JSON.parse(p.oldReceipt);
    if(todayUnmanaged&&(!isTodayMigrationPrior(before)||(actualReceipt!==null&&(!receiptMatches(actualReceipt,{name:TODAY_MIGRATION_NAME,id:'morning-today-note',path:'ios-app/scriptable/YOS Today Note.js'},stores().find(loc=>loc.fm.documentsDirectory()===fm.documentsDirectory())?.kind)||actualReceipt.commit!==TODAY_MIGRATION_COMMIT||actualReceipt.sha256!==TODAY_MIGRATION_NEXT))))throw Error('Morning復旧記録の照合に失敗。変更しません');
    const oldReceiptHash=originalUnmanaged?p.oldHash:previous.sha256;
    const allowedReceiptHashes=originalUnmanaged?[null,p.newHash]:[oldReceiptHash,p.newHash];
    if(digest(before)!==p.oldHash||(previous&&(!((previous.sha256===p.oldHash)||hasOnlyScriptableIconHeader(before,previous.sha256))||previous.name!==name))||![p.oldHash,p.newHash].includes(liveHash)||!allowedReceiptHashes.includes(receiptHash))throw Error('復旧記録とファイルに矛盾があります。変更しません');
    if(todayUnmanaged)assertTodayStores(name,fm.documentsDirectory());
    if(liveHash!==p.oldHash)writeChecked(fm,target,before);
    if(originalUnmanaged){if(receiptHash===p.newHash)fm.remove(receiptFile);}
    else if(receiptHash!==p.oldHash)writeChecked(fm,receiptFile,p.oldReceipt);
    if(digest(await readable(fm,target))!==p.oldHash||(originalUnmanaged?fm.fileExists(receiptFile):JSON.parse(await readable(fm,receiptFile)).sha256!==oldReceiptHash))throw Error('復旧の確認に失敗しました');
  }else{
    if(p.oldHash!==null||p.backup!==null||p.oldReceipt!==null||![null,p.newHash].includes(liveHash)||![null,p.newHash].includes(receiptHash))throw Error('初回登録の中断状態が不明です。変更しません');
    if(liveHash===p.newHash)fm.remove(target);
    if(receiptHash===p.newHash)fm.remove(receiptFile);
    if(fm.fileExists(target)||fm.fileExists(receiptFile))throw Error('新規登録の復旧確認に失敗しました');
  }
  fm.remove(markerFile);
  if(fm.fileExists(markerFile))throw Error('中断記録を消去できませんでした');
}

// Read-only collision report: never writes, removes, renames, or executes either copy.
// Display only short SHA-256 fingerprints, not users' script contents or credentials.
async function diagnoseDuplicate(entry,existing,desiredHash=entry.sha256){
  const report=[];
  for(const {fm,kind,target} of existing){
    try{
      const data=await readable(fm,target);
      if(typeof data!=='string'||data.length>1200000)throw Error('invalid size');
      const sha=digest(data);
      report.push({kind,sha,match:sha===desiredHash,readable:true});
    }catch(_){report.push({kind,readable:false});}
  }
  const bothReadable=report.every(x=>x.readable);
  const same=bothReadable&&report[0].sha===report[1].sha;
  const canonical=report.filter(x=>x.match).map(x=>x.kind==='iCloud'?'iCloud':'このiPhone内');
  const result=!bothReadable?'一部を読み取れません。原因は未確定です。'
    :same?(canonical.length===2?'両方とも配布正本と同一です。':'両方の内容は同一ですが、配布正本とは異なります。')
    :canonical.length===1?'内容は異なります。配布正本と一致するのは'+canonical[0]+'側です。'
    :'内容が異なり、両方とも配布正本とは一致しません。';
  const detail=report.map(x=>(x.kind==='iCloud'?'iCloud':'このiPhone内')+'：'+
    (x.readable?'検証値 '+x.sha.slice(0,12)+'…／配布正本 '+(x.match?'一致':'不一致'):'読み取り不可')).join('\n');
  await inform('同名スクリプトの安全診断',
    '対象：'+entry.name+'\n'+detail+'\n'+result+'\nどちらも変更していません。削除・上書きせず保護してください。',null);
}

// The first installer is the single entry. Secondary entries use the exact same
// guarded engine and receipt format; the existing second installer remains compatible.
const OFFLINE_MANIFEST="YOS_NOTION_CATALOG_FULL_V2\n{\"schema\":1,\"source\":\"notion-full-staged\",\"primary\":{\"schema\":1,\"repository\":\"yskn0008-bot/ProjectY\",\"targets\":[{\"id\":\"timeline-auto\",\"name\":\"YOS Timeline Auto\",\"path\":\"ios-app/scriptable/YOS Timeline Auto.js\",\"commit\":\"230975fcc61370e0de3fc0fc9161a047a849b8ff\",\"sha256\":\"2e1002ee004576680ab3dc0c2fe68573f6c97907027d8a304536d2d2222ef5d0\"},{\"id\":\"journal\",\"name\":\"YOS JOURNAL\",\"path\":\"ios-app/scriptable/YOS JOURNAL.js\",\"commit\":\"200b35f2c8eb7c245cbce43c6008178075997ef2\",\"sha256\":\"bf92f564e445ed98c3cab577224666b03ea6ef5eba769f191a9e11369f7e59a4\"},{\"id\":\"daystream-preview\",\"name\":\"YOS DAYSTREAM Timeline 開発確認 20261105\",\"path\":\"ios-app/scriptable/YOS DAYSTREAM Timeline 開発確認 20261105.js\",\"commit\":\"97b420ffcccc53ff4538a764355f76fe683bb160\",\"sha256\":\"883ed5195eb03ef649748a22c0612f6b956339db6702874f519028dd7c520c9d\"},{\"id\":\"daystream-glass-20261111\",\"name\":\"YOS DAYSTREAM Glass 検証 20261111\",\"path\":\"ios-app/scriptable/YOS DAYSTREAM Glass 検証 20261111.js\",\"commit\":\"a072140d39aae8bd407fe6e63af438c2e48fdc0e\",\"sha256\":\"7f7631f47d4e6656b7ac71b923d052c6489520a18ab8f18db0f3755f8546248a\"},{\"id\":\"timeline-charcoal-20261111\",\"name\":\"YOS Timeline Charcoal 確認 20261111\",\"path\":\"ios-app/scriptable/YOS Timeline Charcoal 確認 20261111.js\",\"commit\":\"77ccee0b08538d7ad2c3939625a83fee0fe89a4f\",\"sha256\":\"22a59870dc28edd6c49056bc5347233d2bccc0ba4c43c5264a0a0e4e8eec0e97\"},{\"id\":\"bravia-smart-power\",\"name\":\"YOS BRAVIA Smart Power\",\"path\":\"ios-app/scriptable/remote-widgets/YOS BRAVIA Smart Power.js\",\"commit\":\"e924cf1792098ec32dcdce61395ec409af94862b\",\"sha256\":\"7812eb72e5373aeac3aa16402ca16d34c77d68707ac145b1504498c0d9a4c7a2\"},{\"id\":\"remote-direct-actions\",\"name\":\"YOS Remote Direct Actions\",\"path\":\"ios-app/scriptable/remote-widgets/YOS Remote Direct Actions.js\",\"commit\":\"fe3149177b95616b78742f70d01eb4b50c9476a0\",\"sha256\":\"ee8959104a4d239b8b277fa368824a8810a03e682183a18d95b90dd99fd64d9b\"},{\"id\":\"remote-power-toggle\",\"name\":\"YOS Remote Power Toggle\",\"path\":\"ios-app/scriptable/remote-widgets/YOS Remote Power Toggle.js\",\"commit\":\"78babcb2e338adc264382fca5865644b38781cc2\",\"sha256\":\"3faf56811245c177224b67f03360ccffcfcae903e3b6e94020824dc2db5ac98b\"},{\"id\":\"tapo-h110-core\",\"name\":\"YOS Tapo H110 Core\",\"path\":\"ios-app/scriptable/remote-widgets/YOS Tapo H110 Core.js\",\"commit\":\"2ebb071057aeb2014ead27cb36a0479711cd8516\",\"sha256\":\"fcb0ae8627fcb36be009a9d0f6d3c059256c9a3c2b836059276ffcbdb147f19e\"},{\"id\":\"sleep-scene\",\"name\":\"YOS Sleep Scene\",\"path\":\"ios-app/scriptable/remote-widgets/YOS Sleep Scene.js\",\"commit\":\"23b09502ea5b4fd854d4e055c393aaca804938a0\",\"sha256\":\"7daf038a551ff9d01f2344a60509bcfd4640238b4f4942e4d0320bb204445357\"},{\"id\":\"journal-book\",\"name\":\"YOS Journal Book\",\"path\":\"ios-app/scriptable/YOS Journal Book.js\",\"commit\":\"459f1c76c1a76ab87bb9221906b98b5f4ee1bbc8\",\"sha256\":\"3423e5853c6d30d75f8603bb015dbac9863bab700c6821cc89f1a614ac65a6ac\"},{\"id\":\"journal-notion-bridge\",\"name\":\"YOS Journal Notion Bridge\",\"path\":\"ios-app/scriptable/YOS Journal Notion Bridge.js\",\"commit\":\"f14674bfc52926e66e1f22d8490de23f6a2ba079\",\"sha256\":\"b47f46b56fc528353e0032d370bc56c6c004cf2490fb0af47c864a24e1721870\"},{\"id\":\"life-calendar-sync\",\"name\":\"YOS Life Calendar Sync\",\"path\":\"ios-app/scriptable/YOS Life Calendar Sync.js\",\"commit\":\"bb17b5af8f009fdbcb6c6d4c542edf7b79be6f6c\",\"sha256\":\"d3ed090e8a7ec8df84a744f1610ef209515578baed2e70700eb20313593df0a2\"},{\"id\":\"calendar-notion\",\"name\":\"YOS Calendar Notion\",\"path\":\"ios-app/scriptable/YOS Calendar Notion.js\",\"commit\":\"ff6589c359bc836e3b68ff937b5bee0e27607c27\",\"sha256\":\"7153bfcc066c3a357b2f1e44f03804417e0534861149a55f03c14dd85eb2aaf6\"},{\"id\":\"clarity-inbox-bridge\",\"name\":\"YOS Clarity Inbox Bridge\",\"path\":\"ios-app/scriptable/YOS Clarity Inbox Bridge.js\",\"commit\":\"eef480b98df270a4c0b08e7fda7b85a13bcc0409\",\"sha256\":\"473c6d5cba79aaa0066f3db9422116a7876dbebcda0f65c50a71d91f80b6b61f\"},{\"id\":\"daystream-notion\",\"name\":\"YOS DAYSTREAM Notion\",\"path\":\"ios-app/scriptable/YOS DAYSTREAM Notion.js\",\"commit\":\"33a1975d7be4d83e153fd8bd33670c671e493827\",\"sha256\":\"b2e5feec54752889b15a879cfdfba6a9b215a93f2a27b601e274fdcb034248e3\"},{\"id\":\"ikemen-magazine\",\"name\":\"YOS イケメン攻略本\",\"path\":\"ios-app/scriptable/YOS イケメン攻略本.js\",\"commit\":\"7c94cb39f25c3ec513167063514d4eb19346a48c\",\"sha256\":\"41dbc735247e3241a35ec0ccb0bfe141cb684b1f0bc98489104484916ff70281\"},{\"id\":\"bravia-picture-check\",\"name\":\"YOS BRAVIA Picture Check\",\"path\":\"ios-app/scriptable/remote-widgets/YOS BRAVIA Picture Check.js\",\"commit\":\"71504b0e8a7b51e6b403a312437c37152a7e7e20\",\"sha256\":\"e202fa7ecc4efcb0dd18dc5b4ad6cf788144a7775e83be2ac0a6868306e147b6\"},{\"id\":\"health-automation\",\"name\":\"YOS Health Automation\",\"path\":\"ios-app/scriptable/YOS Health Automation.js\",\"commit\":\"022655be1d3f19fd5046428b9ea404d3288e337e\",\"sha256\":\"63366cabebee9f5f8d0b1e0f5b78fa3a7de2fb2e67a2341e920663eca3e94f5b\"},{\"id\":\"bravia-picture-off\",\"name\":\"YOS BRAVIA Picture Off\",\"path\":\"ios-app/scriptable/remote-widgets/YOS BRAVIA Picture Off.js\",\"commit\":\"4b1ede82c2e1282f8441119371a0802331838c1e\",\"sha256\":\"a3fd9ef9193eb856ae3242626ae830d9020d8b4b2c2263cdc59d99fb8dc44a8d\"},{\"id\":\"remote-hub\",\"name\":\"リモコン\",\"path\":\"ios-app/scriptable/remote-widgets/YOS Remote Hub.js\",\"commit\":\"696eb3bd9d0bc0faf147c55ee4e73aa1c1ae9f44\",\"sha256\":\"cf7b6f441db5e715feee185971c77b51e3c6945675fac71c13a6e7050072235a\"},{\"id\":\"shopping\",\"name\":\"YOS Shopping\",\"path\":\"ios-app/scriptable/YOS Shopping.js\",\"commit\":\"983fd98c9511ab68384e8cb765273de713d82bb4\",\"sha256\":\"349d360cdd61e0b36d8a29bf6a955cf621ec0f212f88180bfaa6d1f1202bf70f\"},{\"id\":\"scriptable-inventory\",\"name\":\"YOS Scriptable 棚卸し\",\"path\":\"ios-app/scriptable/YOS Scriptable 棚卸し.js\",\"commit\":\"fa6c7d41013dcc89e74f4afdff96eaf3630b07d0\",\"sha256\":\"bbc3b709a9c2a1c10908c5a3eb8b5dd65d1dccbe117c727fc6f12566d0feffad\"},{\"id\":\"bravia-picture-integration\",\"name\":\"YOS BRAVIA 画質統合\",\"path\":\"ios-app/scriptable/YOS BRAVIA 画質統合.js\",\"commit\":\"2b61b650314c3cd05b62287134971d3bfa12edfd\",\"sha256\":\"78056b332397e98d2351f093f7268593c471a9c0b01c14fbf838a2ba446f7ed2\"},{\"id\":\"yos-lists\",\"name\":\"YOS Lists\",\"path\":\"ios-app/scriptable/YOS Lists.js\",\"commit\":\"ed750c0487b6332dc38423d8b4adb68fd36d90b6\",\"sha256\":\"44c72eaf539d20696835df8125657af7f3e2f7610eb6e7a30f30d4ff4e4fd3e1\"},{\"id\":\"home-scenes\",\"name\":\"YOS Home Scenes\",\"path\":\"ios-app/scriptable/remote-widgets/YOS Home Scenes.js\",\"commit\":\"d87ff1f6d67d4d3e6f0b9a2a9df2710b87287b5f\",\"sha256\":\"88ab9e9bb79719168c4b52041c1dd219c43bde612b4ab398c51b2dcaa6d8aef3\"},{\"id\":\"common-installer-repair\",\"name\":\"YOS Common Installer 修復\",\"path\":\"ios-app/scriptable/YOS Common Installer 修復.js\",\"commit\":\"12742b3c88c7c6c32169ba4490eb1843b8c76bb2\",\"sha256\":\"e444ffce9096e3ef96afc1941dfd06246f5475da1af81a537263b98e9f678df4\"},{\"id\":\"bravia-picture-off-repair\",\"name\":\"YOS BRAVIA 消画安全復旧\",\"path\":\"ios-app/scriptable/remote-widgets/YOS BRAVIA 消画安全復旧.js\",\"commit\":\"eb844731556779c4689b3fec7c41772ca98dba99\",\"sha256\":\"7a923fa373b4675070b93cbea78bfa8bdc23c2725ca50a7683eecf52502e008e\"},{\"id\":\"remote-hub-quick-test\",\"name\":\"YOS Remote Hub Quick TEST\",\"path\":\"ios-app/scriptable/remote-widgets/quick-media/YOS Remote Hub Quick TEST.js\",\"commit\":\"1d412ee7381918d05703bc8d8b42e791a3b59e5a\",\"sha256\":\"2740cead1356849cf0028b39685c6ffc9c781482ac42d1f119b01825e4cf2df6\"},{\"id\":\"self\",\"name\":\"Self\",\"path\":\"ios-app/scriptable/Self.js\",\"commit\":\"219e6a7c48218a9a215c32ce74bb9aa3e17aa301\",\"sha256\":\"215e6aac5867219a587e50d41be26d548211b83e67446c9b6495fcfd9feccb60\"}],\"additional_targets\":[{\"id\":\"yos-taxi\",\"name\":\"YOS TAXI\",\"path\":\"ios-app/scriptable/YOS TAXI.js\",\"commit\":\"a19d8aca2fd1c267a925d9aad65ea1040ee461d8\",\"sha256\":\"1727864d6cde79f3b0018d5efa59bd0a228572f93bc26f75784807a3aa2f5de4\"},{\"id\":\"aion-memory-read\",\"name\":\"YOS CORE Memory Read\",\"path\":\"ios-app/scriptable/YOS CORE Memory Read.js\",\"commit\":\"05ed6a1525ef85ea4ba7994db60236fc4154fb90\",\"sha256\":\"776686d8edd81b9924985ed585bf9c69c7238d1568d9ea9198c22ab9e5e8468a\"},{\"id\":\"aion-output\",\"name\":\"YOS AION OUTPUT\",\"path\":\"ios-app/scriptable/YOS AION OUTPUT.js\",\"commit\":\"64542e18641cdc7e6aafbf97a958e67b7148786f\",\"sha256\":\"04250e00afe44af8874ff642f1dff8daedd957c27ce87b671877784d8e118ccd\"},{\"id\":\"discovery-preflight-test\",\"name\":\"YOS DISCOVERY 実行検証 TEST\",\"path\":\"ios-app/scriptable/YOS DISCOVERY 実行検証 TEST.js\",\"commit\":\"767f22428d1727a91d68c0ab211129649bc1f4fa\",\"sha256\":\"a809794671f190b70779a2586454007407f43b77cc9bfab5ef4af22753c2af7d\"},{\"id\":\"operation-unified-test\",\"name\":\"YOS 操作 診断 TEST\",\"path\":\"ios-app/scriptable/YOS 操作 診断 TEST.js\",\"commit\":\"a7f0426142ab769189519c82582b0763ddde205b\",\"sha256\":\"1002105e1a506fbff746cb9977cc2ae5cd7752ee1c0eb48c5534c29ef2aa8f3b\"},{\"id\":\"morning-today-note\",\"name\":\"YOS Today Note\",\"path\":\"ios-app/scriptable/YOS Today Note.js\",\"commit\":\"be82d8b41e0b8799b425e8bce3f229dc2c68e624\",\"sha256\":\"87b11dc93dd44d92b5a156cccd708b1771045761a6126953c275f8cdd9ba1e9b\"},{\"id\":\"journal-widget\",\"name\":\"YOS JOURNAL Widget\",\"path\":\"ios-app/scriptable/widget05/YOS JOURNAL Widget.js\",\"commit\":\"f366f883865748a8c496f2584556ef197d337d2e\",\"sha256\":\"4cedc130e81320b99e2aea78f179bbbd6235eca25cd10804d72b5c3b1caf4901\"},{\"id\":\"money-widget\",\"name\":\"YOS Widget money\",\"path\":\"ios-app/scriptable/YOS Widget money.js\",\"commit\":\"6b9f52f857419ade3d0ffc812da00da7524b2e37\",\"sha256\":\"1d5626eb029184e896626473fde1cb568973c42ebd1a7a3f560d77c183c4d57b\"}]},\"secondary\":{\"schema\":1,\"repository\":\"yskn0008-bot/ProjectY\",\"targets\":[]},\"morningRelease\":{\"id\":\"morning-today-note\",\"name\":\"YOS Today Note\",\"path\":\"ios-app/scriptable/YOS Today Note.js\",\"commit\":\"b8f88b2053219033f3a8ace38908ff14e8887f69\",\"sha256\":\"b8f88b2053219033f3a8ace38908ff14e8887f6978ad07439b7880fe1a74d3b9\"}}";
let menuCatalogState='固定38件・未照合';
function menuCachePath(fm){return fm.joinPath(fm.documentsDirectory(),'.yos-installer-menu-v12.json');}
function cachedMenu(){
  try{
    const fm=FileManager.local(),p=menuCachePath(fm);
    if(fm.fileExists(p)){
      const raw=fm.readString(p),m=parseFullManifest([raw]);
      menuCatalogState='固定'+m.targets.length+'件・キャッシュ（配布未照合）';
      return m.targets;
    }
  }catch(_){}
  menuCatalogState='固定38件・配布未照合';
  return parseFullManifest([OFFLINE_MANIFEST]).targets;
}
async function unifiedTargets(chosenId,refresh=false){
  if(!chosenId&&!refresh)return cachedMenu();
  try{
    const rows=await fullRows(),m=parseFullManifest(rows);
    try{const fm=FileManager.local();fm.writeString(menuCachePath(fm),rows.find(x=>x.startsWith("YOS_NOTION_CATALOG_FULL_V2\n")));}catch(_){}
    menuCatalogState='固定'+m.targets.length+'件・照合済み';
    return m.targets;
  }catch(e){
    if(refresh)throw e;
    return cachedMenu();
  }
}
function filterTargets(targets,query){
  const normalize=s=>String(s).normalize('NFKC').toLowerCase();
  const words=normalize(query).trim().split(/\s+/).filter(Boolean);
  return targets.filter(t=>words.every(w=>normalize(t.name+' '+t.id).includes(w)));
}
async function inspectTarget(entry){
  try{
    const rows=await snapshot(entry.name),active=occupied(rows);
    if(active.length>1)return {label:'競合・保護',kind:'conflict'};
    if(!active.length)return {label:'未登録',kind:'missing'};
    const loc=active[0];
    if(loc.pendingRaw!==null)return {label:'中断・復旧',kind:'pending'};
    if(loc.body===null)return {label:'本体なし・要照合',kind:'orphan'};
    const h=digest(loc.body),r=loc.receiptRaw===null?null:JSON.parse(loc.receiptRaw);
    if(h===entry.sha256||hasOnlyScriptableIconHeader(loc.body,entry.sha256)){
      if(r!==null&&(!receiptMatches(r,entry,loc.kind)||r.sha256!==entry.sha256||r.commit!==entry.commit))return {label:'管理情報不一致',kind:'conflict'};
      return {label:r===null?'固定版一致・管理登録可':'固定版一致',kind:r===null?'adoptable':'same'};
    }
    if(r&&receiptMatches(r,entry,loc.kind)&&(r.sha256===h||hasOnlyScriptableIconHeader(loc.body,r.sha256)))
      return {label:'管理済み・版照合',kind:'managed'};
    return {label:'未管理・保護',kind:'protected'};
  }catch(_){return {label:'確認不可・保護',kind:'conflict'};}
}
async function entryAction(entry){
  const rows=await snapshot(entry.name),active=occupied(rows);
  if(active.length>1){await inform('保存先の競合',entry.name+'\n本体・管理記録・中断記録の重複を保護しました。',null);return;}
  if(active.length===1&&active[0].pendingRaw!==null){await recoverChosen(entry,rows,active[0]);return;}
  const loc=active[0];
  if(loc&&loc.body!==null&&loc.fm.fileExists(loc.lastFile)){
    const a=new Alert();a.title=entry.name;
    a.addAction('配布版を照合・導入');a.addAction('直前の更新を戻す');a.addCancelAction('閉じる');
    const choice=await a.presentAlert();
    if(choice===1){await rollbackLast(entry);return;}
    if(choice!==0)return;
  }
  await install(await selectMorningRelease(entry));
}
async function chooseUnifiedTarget(targets){
  // Native scrolling list, no web bridge, no executable content from the catalog.
  if(typeof UITable==='undefined'||typeof UITableRow==='undefined'){
    const a=new Alert();a.title='YOS Common Installer';a.message='正式名称で安全に導入します。';
    for(const t of targets)a.addAction(t.name);
    a.addCancelAction('中止');
    const i=await a.presentAlert();
    return i>=0?targets[i]:undefined;
  }
  const table=new UITable();table.showSeparators=true;
  const statuses=new Map();
  let query='',selected,filter='all';
  const draw=()=>{
    table.removeAllRows();
    const header=new UITableRow();header.isHeader=true;header.height=48;
    header.addText('YOS Common Installer',menuCatalogState);header.dismissOnSelect=false;table.addRow(header);
    const search=new UITableRow();search.height=54;search.addText(query?'検索：'+query:'検索', '名前・キーワードで絞り込み');search.dismissOnSelect=false;
    search.onSelect=async()=>{
      const a=new Alert();a.title='アプリを検索';a.addTextField('名前・キーワード',query);
      a.addAction('検索');a.addAction('すべて表示');a.addCancelAction('中止');
      const i=await a.presentAlert();
      if(i===0||i===1){query=i===1?'':a.textFieldValue(0);draw();table.reload();}
    };table.addRow(search);
    const refreshRow=new UITableRow();refreshRow.height=48;refreshRow.addText('配布一覧を更新','Notionの固定版を照合');refreshRow.dismissOnSelect=false;
    refreshRow.onSelect=async()=>{try{fullRowsPromise=null;targets=await unifiedTargets('',true);statuses.clear();filter='all';draw();table.reload();}catch(e){await inform('一覧更新不可',String(e.message||e),null);}};table.addRow(refreshRow);
    const statusRow=new UITableRow();statusRow.height=48;statusRow.addText(filter==='all'?'端末状態を確認':'すべて表示','全件確認は必要時のみ');statusRow.dismissOnSelect=false;statusRow.onSelect=async()=>{if(filter==='all'){for(const t of targets)statuses.set(t.id,await inspectTarget(t));filter='attention';}else filter='all';draw();table.reload();};table.addRow(statusRow);
    const visible=filterTargets(targets,query).filter(t=>filter==='all'||statuses.get(t.id)?.kind!=='same');
    if(!visible.length){const empty=new UITableRow();empty.addText('該当するアプリがありません','検索条件を変更してください');empty.dismissOnSelect=false;table.addRow(empty);}
    for(const t of visible){
      const row=new UITableRow();row.height=58;row.addText(t.name,statuses.get(t.id)?.label||'選択して確認');row.dismissOnSelect=true;
      row.onSelect=()=>{selected=t;};table.addRow(row);
    }
  };
  draw();await table.present();return selected;
}

async function install(entry){
  const path=entry.path.split('/').map(encodeURIComponent).join('/');
  const url=ROOT+entry.commit+'/'+path;
  const raw=await verifiedSource(entry,url);
  if(!(raw.startsWith('// Variables used by Scriptable.')||(isRemoteEntry(entry)&&/^\/\/ YOS Remote Hub v6\.5\b/.test(raw))))throw Error('Notion原本の形式が不一致です。変更していません');
  const name=scriptName(entry,raw),code=localizedCode(entry,raw),desiredHash=digest(code);
  const rows=await snapshot(name),active=occupied(rows);
  if(active.length>1){await inform('保存先の競合',name+'\n本体・管理記録・中断記録の重複を保護しました。',null);return;}
  const chosen=active[0]||rows[0],fm=chosen.fm,locations=rows;
  const {target,receiptFile,markerFile}=chosen;
  if(chosen.pendingRaw!==null){await recoverChosen(entry,rows,chosen);return;}
  const current=chosen.body,currentHash=bodyHash(current),previous=chosen.receiptRaw===null?null:JSON.parse(chosen.receiptRaw);
  if(isRemoteEntry(entry)&&current===null&&previous===null)throw Error('既存の「リモコン」がありません。重複防止のため作成しません');
  // A malformed receipt must never be replaced automatically.
  if(chosen.receiptRaw!==null&&!validReceiptText(chosen.receiptRaw,name,chosen.kind))throw Error('管理記録が不正です。変更しません');
  if(currentHash===desiredHash||(current!==null&&hasOnlyScriptableIconHeader(current,desiredHash))){
    if(previous&&(!receiptMatches(previous,entry,chosen.kind)||previous.sha256!==desiredHash||previous.commit!==entry.commit)){await explainReceiptConflict(entry,chosen.kind,currentHash,previous,desiredHash);return;}
    // Matching unmanaged code may be adopted with explicit approval; body and data remain untouched.
    if(previous===null){
      if(!await confirm('検証済みコードを管理登録',name+'\n本体は固定配布版と一致します。コードを書き換えず、管理記録だけ作成します。','管理登録'))return;
      await transact(name,chosen,rows,current,JSON.stringify(receiptFor(entry,desiredHash,chosen.kind)),false);
      await inform('管理登録完了',name+'\n本体は変更していません。',name);return;
    }
    await inform('登録済み','「'+name+'」は既に同じコードです。既存ファイルは変更していません。',name);
    return;
  }
  if(current!==null){
    const trustedPrior=isRemoteEntry(entry)&&previous===null&&REMOTE_PRIOR_HASHES.has(currentHash);
    const trustedSleepPrior=isVerifiedLegacySleep(entry,current,previous,chosen.kind);
    const trustedHomeM3=isVerifiedHomeM3(entry,current,previous,chosen.kind);
    const trustedToday=isTodayMigrationEntry(entry)&&previous===null&&isTodayMigrationPrior(current);
    if(trustedToday&&locations.some(loc=>loc.fm!==fm&&(loc.fm.fileExists(metadataPath(loc.fm,name,'.receipt.json'))||loc.fm.fileExists(metadataPath(loc.fm,name,'.pending.json')))))throw Error('別保存先の管理記録を保護しました');
    if(!trustedPrior&&!trustedSleepPrior&&!trustedHomeM3&&!trustedToday&&!receiptMatches(previous,entry,chosen.kind)){await explainReceiptConflict(entry,chosen.kind,currentHash,previous,desiredHash);return;}
    if(!trustedPrior&&!trustedSleepPrior&&!trustedHomeM3&&!trustedToday&&previous.sha256!==currentHash&&!hasOnlyScriptableIconHeader(current,previous.sha256))throw Error('Scriptable内で変更されたコードです。上書きしません');
    const approved=await confirm(trustedPrior?'既存リモコンの安全更新':trustedSleepPrior?'YOS Sleep Scene｜旧正式版の安全更新':trustedHomeM3?'YOS HOME｜確認済みM3の修復':trustedToday?'YOS Today Note｜旧正式版の安全更新':'更新の確認',
      trustedPrior?'既知の旧版「リモコン」と完全一致しました。現在の本体をバックアップし、テレビ・照明・エアコンを保持した新しい画質機能付きリモコンに更新しますか？':
      trustedSleepPrior?'現在のYOS Sleep Sceneは確認済みの初期版と完全一致します。管理記録が異なる場合も、元のコードをバックアップし、確認された配布版へ更新しますか？ 他のスクリプトは変更しません。':
      trustedHomeM3?'本人提供のHOME M3本体と旧管理記録が完全一致しました。現在の本体と管理記録をバックアップしてから、画面操作修復版へ更新しますか？ 他のスクリプトは変更しません。':
      trustedToday?'旧正式版と端末本体が完全一致しました。現在のコードをバックアップしてから、同じ名称のMorning対応版へ更新します。':'「'+name+'」を固定配布版へ切り替えます。新旧順は未確認です。現在のコードをバックアップしてから変更します。','バックアップして更新');
    if(!approved)return;
    if(trustedToday){
      assertTodayStores(name,fm.documentsDirectory());
      if(!fm.fileExists(target)||await readable(fm,target)!==current||fm.fileExists(receiptFile)||fm.fileExists(markerFile)||locations.some(loc=>loc.fm!==fm&&(loc.fm.fileExists(loc.fm.joinPath(loc.fm.documentsDirectory(),name+'.js'))||loc.fm.fileExists(metadataPath(loc.fm,name,'.receipt.json'))||loc.fm.fileExists(metadataPath(loc.fm,name,'.pending.json')))))throw Error('Morning更新直前の状態変更を検出。変更しません');
    }
  }else if(previous){
    if(!receiptMatches(previous,entry,chosen.kind)||previous.sha256!==desiredHash||previous.commit!==entry.commit){
      await inform('保存本体が見つからない安全診断',name+'\n管理記録と固定版が一致しません。変更しません。',null);return;
    }
    if(!await confirm('検証済みコードの本体だけ復元',name+'\n管理記録は変更せず、本体のみ復元します。','本体だけ復元'))return;
    await transact(name,chosen,rows,code,chosen.receiptRaw,false);
    await inform('本体の復元完了',name+'\n本体と管理記録を読戻し確認しました。',name);return;
  }else{
    if(!await confirm('新規導入',name+'\n固定版を登録します。自動実行しません。','導入'))return;
  }
  await transact(name,chosen,rows,code,JSON.stringify(receiptFor(entry,desiredHash,chosen.kind)));
  await inform(current===null?'登録完了':'更新完了',name+'\n保存・読戻し済み。自動実行しません。',name);
}

try{
  const targets=await unifiedTargets(typeof args==='undefined'?'':String(args.shortcutParameter||args.queryParameters?.script||''));
  const chosenId=typeof args==='undefined'?'':String(args.shortcutParameter||args.queryParameters?.script||'');
  let entry;
  if(chosenId){
    entry=targets.find(x=>x.id===chosenId);
    if(!entry)throw Error('指定された配布IDが見つかりません');
  }else entry=await chooseUnifiedTarget(targets);
  if(entry){fullRowsPromise=null;await entryAction(entry);}
}catch(error){await inform('YOS導入・更新は未完了',String(error.message||error)+'\n元のコードを確認してから再試行してください。',null)}
finally{Script.complete()}
