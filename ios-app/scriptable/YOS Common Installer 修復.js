// Variables used by Scriptable.
// icon-color: gray; icon-glyph: wrench;
// YOS_SCRIPT_NAME: YOS Common Installer 修復
// YOS Common Installer one-time recovery via the EXISTING Shared Installer.
// Issue #900. Never runs concurrently with the installer being replaced.
// No Keychain reads/writes, telemetry, credential collection, or device commands.
// This temporary Scriptable helper is not a second permanent installer.
const REPAIR_TWO=typeof args!=='undefined'&&args.queryParameters?.repair==='installer-2';
const OFFICIAL_NAME=REPAIR_TWO?'YOS Common Installer 2':'YOS Common Installer';
const PIN=REPAIR_TWO?'02a9e6a2976cc8179b83a00bdb27a28dcaf5bfd9':'452408b3a8addfd24d20a6cf28f5c4d04dd09e07';
const EXPECTED=REPAIR_TWO?'7fac36e383569b042399ac2ebd4835c149ab7cd8bdcf5a2767e6b2c19b2e23b7':'742761366f79641a0b296a55d30cc1f1ccc7ebcd6e0505536abed4cb0705036a';
const OLD_TRUSTED=new Set(REPAIR_TWO?[
 '8569eebead7a91788e74ad32dcdd3796e28a0b489833ec0f78e18306cb2f8812',
 'c113d032e377be85acb8767672a67ebd5c473e66fa0b3b0ee34d90dc6681c301'
]:[
 '0af0363c341fa315b128ece75a9a9a052bd3da5a6e35eb4a323d7d78744f1ea2',
 '3d060e578424543a0cb263d988c0a04358c9955f900128cf40471f6971a1edd9',
 'c89ad29d0dcd5b1531656cd1752dfe5ad30d04e5c1c3f425ef065934fb0b3863',
 // Previous installed official release.
 '1fd8e27aab18c267569312689d206899ba9713eb654e7dbdd41dd2cf7b77b8d4',
 // Exact official 69ca7064 body without its final LF (Scriptable editor export).
 'bed6310f82c4047f81a2314a2d93b5a4fbaf2b8e44c0994be97035c25db1a74a',
 '0f0af090deec3c9c523ee885d37f4d5394321bd009f8e04962deff91ea3fc0b0',
 'e8f6ad7ab426ee53cfca3c9528f12418b1659d6d5be88558181721a9cc221507',
 '92a40d07db2f89594f05e9daa8236035df93c0ee5bccd126cd8a94beac87ea5c',
 '1867267e2f4eeea9a4b3a8f7122e44a1c9b5e90296316266630a00eb92fcb743',
 '1b5559662a51067737f4d37e91e6399d65f617c13f2673b7b07b488a98c49bbb',
 'af7fc5faa4723a5fe7fc559c49f46ab7230e60f360dd4d602f33bdc440e9bdb7',
 '3a8efc66f8d196c74ad851534d8d9a73860026f6a4300a4df77ed5fff478b35f',
 '069c2a556fbdc5eb72ef9dfda5f545e41bb252baa45b59637a4f5d9f6d1ce547'
]);
const PICTURE='YOS BRAVIA Picture Off';
const PICTURE_OLD='402901e68dc2e21b6206dc0702d6d7cfdff0865b33fd0a49e589377140a6d2ce';
const PICTURE_NEW='a3fd9ef9193eb856ae3242626ae830d9020d8b4b2c2263cdc59d99fb8dc44a8d';
const RAW='https://raw.githubusercontent.com/yskn0008-bot/ProjectY/'+PIN+'/ios-app/scriptable/'+encodeURIComponent(OFFICIAL_NAME)+'.js';
const API='https://api.github.com/repos/yskn0008-bot/ProjectY/contents/ios-app/scriptable/'+encodeURIComponent(OFFICIAL_NAME)+'.js?ref='+PIN;
const DATA_DIR='YOS Common Installer Data';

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

function stores(){
 const a=[];
 try{const c=FileManager.iCloud();if(c&&c.documentsDirectory())a.push({fm:c,kind:'iCloud'});}
 catch(_){}
 const l=FileManager.local();
 if(!l||!l.documentsDirectory())throw Error('このiPhoneの保存先が取得できません');
 a.push({fm:l,kind:'local'});
 return a;
}
async function readFile(fm,path){
 if(fm.isFileStoredIniCloud&&fm.isFileStoredIniCloud(path)&&fm.downloadFileFromiCloud)
  await fm.downloadFileFromiCloud(path);
 return fm.readString(path);
}
function generatedHeaderOriginal(value){
 const match=value.match(/^\/\/ Variables used by Scriptable\.\n\/\/ These must be at the very top of the file\. Do not edit\.\n\/\/ icon-color: [a-z0-9-]+; icon-glyph: [a-z0-9-]+;\n(?=\/\/ Variables used by Scriptable\.)/);
 return match?value.slice(match[0].length):null;
}
function trustedCode(value){
 const candidate=generatedHeaderOriginal(value);
 return digest(value)===EXPECTED || OLD_TRUSTED.has(digest(value)) ||
   (candidate!==null&&(digest(candidate)===EXPECTED||OLD_TRUSTED.has(digest(candidate))));
}
async function loadPinned(){
 let raw=null;
 try{
  const r=new Request(RAW);r.timeoutInterval=20;
  raw=await r.loadString();
  if(r.response&&r.response.statusCode===200&&digest(raw)===EXPECTED)return raw;
 }catch(_){}
 try{
  const req=new Request(API);req.timeoutInterval=20;
  req.headers={Accept:'application/vnd.github+json','User-Agent':'YOS-Common-Installer-Repair'};
  const result=await req.loadJSON();
  if(req.response?.statusCode!==200||result.encoding!=='base64'||
      typeof result.content!=='string'||result.size>100000)throw Error('invalid GitHub API response');
  const bytes=Data.fromBase64String(result.content.replace(/\s/g,''));
  if(!bytes)throw Error('invalid Base64 content');
  raw=bytes.toRawString();
  if(digest(raw)===EXPECTED)return raw;
 }catch(_){}
 throw Error('GitHubの配布コードを検証できません。変更せず停止しました');
}
async function alert(title,message,confirm){
 const a=new Alert();a.title=title;a.message=message;
 a.addAction(confirm?'バックアップして更新':'閉じる');
 if(confirm)a.addCancelAction('中止');
 return await a.presentAlert()===0;
}
async function pictureSummary(locations){
 const found=[];
 for(const s of locations){
  const p=s.fm.joinPath(s.fm.documentsDirectory(),PICTURE+'.js');
  if(!s.fm.fileExists(p))continue;
  try{
   const data=await readFile(s.fm,p);
   const hash=digest(data);
   const normal=generatedHeaderOriginal(data);
   const normalized=normal===null?'':digest(normal);
   const state=[hash,normalized].includes(PICTURE_NEW)?'診断版と一致':
     [hash,normalized].includes(PICTURE_OLD)?'旧正式版と一致':'内容未照合（保護）';
   const receipt=s.fm.joinPath(s.fm.joinPath(s.fm.documentsDirectory(),DATA_DIR),
       encodeURIComponent(PICTURE)+'.receipt.json');
   let receiptStatus='受領証なし';
   if(s.fm.fileExists(receipt)){
    try{
     const x=JSON.parse(await readFile(s.fm,receipt));
     receiptStatus=x&&typeof x.sha256==='string'&&x.sha256===hash?'受領証一致':'受領証不一致／要確認';
    }catch(_){receiptStatus='受領証読取不可';}
   }
   found.push((s.kind==='iCloud'?'iCloud':'このiPhone')+'：'+state+'／'+receiptStatus+'（識別 '+hash.slice(0,12)+'）');
  }catch(_){found.push((s.kind==='iCloud'?'iCloud':'このiPhone')+'：読取不可（保護）');}
 }
 return found.length?found.join('\n'):'YOS BRAVIA Picture Off：見つかりません';
}
async function main(){
 const locations=stores();
 const matches=[];
 for(const s of locations){
  const path=s.fm.joinPath(s.fm.documentsDirectory(),OFFICIAL_NAME+'.js');
  if(s.fm.fileExists(path))matches.push({...s,path});
 }
 const picture=await pictureSummary(locations);
 if(matches.length!==1){
  await alert('共通インストーラー保護',
    '正式名の既存本体が'+matches.length+'件です。削除・改名せず停止しました。\n'+picture,false);
  return;
 }
 const chosen=matches[0],fm=chosen.fm,old=await readFile(fm,chosen.path);
 const currentHash=digest(old);
 const known=trustedCode(old);
 const where=chosen.kind==='iCloud'?'iCloud':'このiPhone内';
 if(!known){
  await alert('既存コードを保護して停止',
    OFFICIAL_NAME+'／'+where+'\nGitHub正式履歴に一致しません（識別 '+currentHash.slice(0,12)+'）。\nコード・受領証は一切変更していません。\n\n消画：'+picture,false);
  return;
 }
 if(currentHash===EXPECTED||digest(generatedHeaderOriginal(old)||'')===EXPECTED){
  await alert('共通インストーラーは最新版',
    '更新不要です。既存本体は変更していません。\n\n消画：'+picture+
    '\n消画の不一致原因をこの画面だけで判断せず、既存ファイルを保護してください。',false);
  return;
 }
 const newCode=await loadPinned();
 if(!newCode.startsWith('// Variables used by Scriptable.\n')||
    !newCode.split(/\r?\n/).includes('// YOS_SCRIPT_NAME: '+OFFICIAL_NAME)||
    !newCode.includes('async function install(entry)'))throw Error('配布コードの形式を確認できません');
 const ok=await alert('共通インストーラーだけ安全更新',
   '対象：'+OFFICIAL_NAME+'／'+where+
   '\nGitHubで正式公開された旧版と一致しています。' +
   '\n元コードをバックアップし、同じ名前の本体だけ更新します。' +
   '\n「最新版」など別名のスクリプトや受領証、家電設定は変更しません。',true);
 if(!ok)return;
 // Do not update on a stale observation; another app/Shortcuts may have edited it.
 if(!fm.fileExists(chosen.path)||await readFile(fm,chosen.path)!==old)
   throw Error('更新直前に内容が変わりました。何も変更せず停止');
 for(const s of locations){
  const p=s.fm.joinPath(s.fm.documentsDirectory(),OFFICIAL_NAME+'.js');
  if(s.fm!==fm&&s.fm.fileExists(p))throw Error('別の保存先で同名を発見。変更せず停止');
 }
 const dataDir=fm.joinPath(fm.documentsDirectory(),DATA_DIR);
 const backupDir=fm.joinPath(dataDir,'bootstrap-backups');
 if(!fm.fileExists(dataDir))fm.createDirectory(dataDir,true);
 if(!fm.fileExists(backupDir))fm.createDirectory(backupDir,true);
 const backup=fm.joinPath(backupDir,OFFICIAL_NAME+'-'+currentHash+'.js');
 if(fm.fileExists(backup)){
  if(await readFile(fm,backup)!==old)throw Error('既存バックアップの内容が異なります。変更せず停止');
 }else{
  fm.writeString(backup,old);
  if(await readFile(fm,backup)!==old)throw Error('バックアップ検証失敗。元コードは変更せず停止');
 }
 if(await readFile(fm,chosen.path)!==old)throw Error('更新直前の読戻し不一致。元コードは保護');
 try{
  fm.writeString(chosen.path,newCode);
  if(await readFile(fm,chosen.path)!==newCode ||
     digest(await readFile(fm,chosen.path))!==EXPECTED)throw Error('更新後の検証に失敗');
 }catch(error){
  let restored=false;
  try{
   const live=fm.fileExists(chosen.path)?await readFile(fm,chosen.path):null;
   // Never overwrite a third-party concurrently edited version.
   if(live===null||live===newCode||digest(live)===EXPECTED||trustedCode(live)){
    fm.writeString(chosen.path,old);
    restored=await readFile(fm,chosen.path)===old;
   }
  }catch(_){}
  throw Error(restored?'更新できなかったため元コードに復元しました。バックアップは保護':
     '更新・復元の確認ができません。バックアップを保護したので手作業で消去しないでください');
 }
 await alert('共通インストーラー更新完了',
   '同じ名前のコードだけを更新し、読戻しまで確認しました。元コードのバックアップは残っています。'+
   '\n\n消画：'+picture+
   '\n次は既存の共通インストーラーから必要なアプリ（消画・YOS TAXI等）を導入してください。',false);
}

 // Scoped recovery: only the missing TEST body corresponding to a verified receipt.
const REMOTE_TEST_NAME='YOS Remote Hub Quick TEST';
const REMOTE_TEST_ID='remote-hub-quick-test';
const REMOTE_TEST_PATH="ios-app/scriptable/remote-widgets/quick-media/YOS Remote Hub Quick TEST.js";
const REMOTE_TEST_HISTORY=Object.freeze({"917563c8307a6c1690af56229c34089bce24c276":"63fd950fc1077f8e114e5c5746adfdde56af604bb9bba711395d004a14a6ba9f","37d7c7f27593d9db2c5e9d73bf47dfe526814b04":"284a383393280652e30c4abb64f4839863c3ad41cb9ad22baa5d0760c798091d","bd7d6011179a670309c464f2e558b1ec814089c5":"dbf8f7c6dd0cdb0f41d3ae1ed256f3ff580d12b8366c2c179887d63355c2c758","0d263b2295cc19e9a2607a9511edc4963da38b44":"0a8844f3d0092416fb5a0ecbafd9f9c7f45b47eae845ccfb370d72434f3b5b0f","14f6ed6f87ee5197b82178210144b9ff40ca831f":"2b7564b8b53a9f3d6a2a4205bf1b6ab0941ce4f7e8da29094c9bd750fa7b4468","650ab77ce86f32fe25c87839bbdca35cacd8366b":"6d53de8b0b72d2f0ed1d49c3ccc049e82e3e0fa5f6b2766c07f9ad90b443deb3","fc177a476898936b7f9c138d2e4e3cdaae77a777":"5f9635dc061d274358121d6bc4dd9f90d8d09ce0a11bf083404117383a6b1847","3860a390c367781a0a717090438fd710d1a30486":"78356b48b86b2b9d4794e5ccaeb1785e78a2344629b096d38da191b3e3448efe","1d412ee7381918d05703bc8d8b42e791a3b59e5a":"2740cead1356849cf0028b39685c6ffc9c781482ac42d1f119b01825e4cf2df6"});
async function recoverRemoteTest(){
 const locations=stores();
 if(locations.length!==2)throw Error('iCloudと本体の両方を確認できません。変更しません');
 const paths=locations.map(({fm,kind})=>{
  const base=fm.joinPath(fm.documentsDirectory(),DATA_DIR);
  return {fm,kind,target:fm.joinPath(fm.documentsDirectory(),REMOTE_TEST_NAME+'.js'),
    receipt:fm.joinPath(base,encodeURIComponent(REMOTE_TEST_NAME)+'.receipt.json'),
    pending:fm.joinPath(base,encodeURIComponent(REMOTE_TEST_NAME)+'.pending.json')};
 });
 const assertAbsent=()=>{
  if(paths.some(x=>x.fm.fileExists(x.target)||x.fm.fileExists(x.pending)))throw Error('本体または中断記録が存在します。変更せず停止');
 };
 assertAbsent();
 const found=paths.filter(x=>x.fm.fileExists(x.receipt));
 if(found.length!==1)throw Error('管理記録が1件に確定できません。変更しません');
 const item=found[0],fm=item.fm;
 const raw=await readFile(fm,item.receipt);
 let r;try{r=JSON.parse(raw)}catch(_){throw Error('管理記録が読めません。変更しません')}
 if(!r||r.schema!==1||r.name!==REMOTE_TEST_NAME||r.id!==REMOTE_TEST_ID||r.path!==REMOTE_TEST_PATH||r.storage!==item.kind||
    !Object.prototype.hasOwnProperty.call(REMOTE_TEST_HISTORY,r.commit)||REMOTE_TEST_HISTORY[r.commit]!==r.sha256)
   throw Error('旧正式版と管理記録の一致を確認できません。変更しません');
 const req=new Request('https://raw.githubusercontent.com/yskn0008-bot/ProjectY/'+r.commit+'/'+REMOTE_TEST_PATH.split('/').map(encodeURIComponent).join('/'));
 req.timeoutInterval=30;
 const source=await req.loadString();
 if(req.response?.statusCode!==200||typeof source!=='string'||source.length>1200000||digest(source)!==r.sha256)
    throw Error('旧版の固定コードを検証できません。変更しません');
 const confirm=new Alert();confirm.title='リモコン本体の安全復元';confirm.message='対象：'+REMOTE_TEST_NAME+'\n保存先：'+item.kind+'\n管理記録に一致した正式版の本体だけを復元します。管理記録・家電設定は変更しません。その後通常のインストーラーで最新版へ更新します。';
 confirm.addAction('本体だけ復元');confirm.addCancelAction('中止');
 if(await confirm.presentAlert()!==0)return;
 assertAbsent();
 if(paths.filter(x=>x.fm.fileExists(x.receipt)).length!==1||!fm.fileExists(item.receipt)||await readFile(fm,item.receipt)!==raw)
   throw Error('管理記録が変わりました。変更しません');
 assertAbsent();
 if(paths.filter(x=>x.fm.fileExists(x.receipt)).length!==1||!fm.fileExists(item.receipt))throw Error('管理記録が変わりました。変更しません');
 fm.writeString(item.target,source);
 if(await readFile(fm,item.target)!==source||await readFile(fm,item.receipt)!==raw)
   throw Error('復元の読戻しが一致しません。管理記録は変更していません。既存ファイルを保護してください');
 const next=new Alert();next.title='リモコン本体の復元完了';next.message='正式版の本体と元の管理記録が一致しました。続けて共通インストーラーで最新版へ更新してください。';
 next.addAction('最新版に更新');next.addCancelAction('閉じる');
 if(await next.presentAlert()===0)Safari.open('https://open.scriptable.app/run/YOS%20Common%20Installer?script=remote-hub-quick-test');
}

const TAPO_NAME="YOS Tapo H110 Core";
const TAPO_ID="tapo-h110-core";
const TAPO_PATH="ios-app/scriptable/remote-widgets/YOS Tapo H110 Core.js";
const TAPO_HISTORY=Object.freeze({"2ebb071057aeb2014ead27cb36a0479711cd8516":"fcb0ae8627fcb36be009a9d0f6d3c059256c9a3c2b836059276ffcbdb147f19e"});
async function recoverTapoCore(){
 const locations=stores();
 if(locations.length!==2)throw Error('iCloudと本体の両方を確認できません。変更しません');
 const paths=locations.map(({fm,kind})=>{
  const base=fm.joinPath(fm.documentsDirectory(),DATA_DIR);
  return {fm,kind,target:fm.joinPath(fm.documentsDirectory(),TAPO_NAME+'.js'),
    receipt:fm.joinPath(base,encodeURIComponent(TAPO_NAME)+'.receipt.json'),
    pending:fm.joinPath(base,encodeURIComponent(TAPO_NAME)+'.pending.json')};
 });
 const assertAbsent=()=>{
  if(paths.some(x=>x.fm.fileExists(x.target)||x.fm.fileExists(x.pending)))throw Error('本体または中断記録が存在します。変更せず停止');
 };
 assertAbsent();
 const found=paths.filter(x=>x.fm.fileExists(x.receipt));
 if(found.length!==1)throw Error('管理記録が1件に確定できません。変更しません');
 const item=found[0],fm=item.fm;
 const raw=await readFile(fm,item.receipt);
 let r;try{r=JSON.parse(raw)}catch(_){throw Error('管理記録が読めません。変更しません')}
 if(!r||r.schema!==1||r.name!==TAPO_NAME||r.id!==TAPO_ID||r.path!==TAPO_PATH||r.storage!==item.kind||
    !Object.prototype.hasOwnProperty.call(TAPO_HISTORY,r.commit)||TAPO_HISTORY[r.commit]!==r.sha256)
   throw Error('旧正式版と管理記録の一致を確認できません。変更しません');
 const req=new Request('https://raw.githubusercontent.com/yskn0008-bot/ProjectY/'+r.commit+'/'+TAPO_PATH.split('/').map(encodeURIComponent).join('/'));
 req.timeoutInterval=30;
 const source=await req.loadString();
 if(req.response?.statusCode!==200||typeof source!=='string'||source.length>1200000||digest(source)!==r.sha256)
    throw Error('旧版の固定コードを検証できません。変更しません');
 const confirm=new Alert();confirm.title='Tapo通信モジュールの安全復元';confirm.message='対象：'+TAPO_NAME+'\n保存先：'+item.kind+'\n管理記録に一致した正式版の本体だけを復元します。管理記録・家電設定は変更しません。その後通常のインストーラーで最新版へ更新します。';
 confirm.addAction('本体だけ復元');confirm.addCancelAction('中止');
 if(await confirm.presentAlert()!==0)return;
 assertAbsent();
 if(paths.filter(x=>x.fm.fileExists(x.receipt)).length!==1||!fm.fileExists(item.receipt)||await readFile(fm,item.receipt)!==raw)
   throw Error('管理記録が変わりました。変更しません');
 assertAbsent();
 if(paths.filter(x=>x.fm.fileExists(x.receipt)).length!==1||!fm.fileExists(item.receipt))throw Error('管理記録が変わりました。変更しません');
 fm.writeString(item.target,source);
 if(await readFile(fm,item.target)!==source||await readFile(fm,item.receipt)!==raw)
   throw Error('復元の読戻しが一致しません。管理記録は変更していません。既存ファイルを保護してください');
 const next=new Alert();next.title='Tapo通信モジュールの復元完了';next.message='正式版の本体と元の管理記録が一致しました。続けて共通インストーラーで最新版へ更新してください。';
 next.addAction('最新版に更新');next.addCancelAction('閉じる');
 if(await next.presentAlert()===0)Safari.open('https://open.scriptable.app/run/YOS%20Common%20Installer?script=tapo-h110-core');
}

try{if(typeof args!=='undefined'&&args.queryParameters?.repair===REMOTE_TEST_ID)await recoverRemoteTest();else if(typeof args!=='undefined'&&args.queryParameters?.repair===TAPO_ID)await recoverTapoCore();else await main();}
catch(error){await alert('共通インストーラー修復は未完了',
 String(error?.message||error).slice(0,350)+'\n既存コードやバックアップを削除しないでください。',false);}
finally{Script.complete();}

