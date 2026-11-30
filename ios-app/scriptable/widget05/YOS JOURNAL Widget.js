// Variables used by Scriptable.
// icon-color: gray; icon-glyph: book-open;
// YOS_SCRIPT_NAME: YOS JOURNAL Widget
// YOS WIDGET 05: Read-only private reviewed headlines; existing white JOURNAL design.
// Does not change the existing YOS JOURNAL reader or publish personal content.
const PAGE='4215ca88-2895-816f-bdd3-c48c6cf700ae';
const TOKEN_KEY='YOS_NOTION_INTEGRATION_TOKEN';
const MARKERS=[
  '本人用の非公開読書版。原著の主要箇所と照合済み。外部公開・配信は行っていない。',
  '本人用の非公開読書版。原著抜粋とGPTの執筆前・最終照合を実施。全文の独立審査は未実施。外部公開・配信は行っていない。'
];
const HEAD=/^YOS JOURNAL｜(\d{4})\.(\d{2})\.(\d{2})(?:\s|$)/u;
const STORY=/^0([123])\s*\/\s*([A-Z]+)｜(.+)$/u;
const READER='scriptable:///run?scriptName='+encodeURIComponent('YOS JOURNAL');
const plain=b=>(b?.[b.type]?.rich_text||[]).map(x=>x.plain_text??x.text?.content??'').join('');
function parseLegacyEdition(blocks,today){
  if(!Array.isArray(blocks)||blocks.length>3000)throw Error('INVALID_BLOCKS');
  const starts=blocks.map((b,i)=>b?.type==='heading_2'&&HEAD.test(plain(b))?i:-1).filter(i=>i>=0);
  if(!starts.length)throw Error('NO_REVIEWED_ISSUE');
  const options=starts.map(i=>({i,date:HEAD.exec(plain(blocks[i])).slice(1).join('-')}));
  if(new Set(options.map(x=>x.date)).size!==options.length)throw Error('DUPLICATE_DATE');
  options.sort((a,b)=>b.date.localeCompare(a.date));
  for(const {i:start,date} of options){
  try{
  const dt=new Date(date+'T00:00:00Z');
  if(!Number.isFinite(+dt)||dt.toISOString().slice(0,10)!==date||date>today)throw Error('INVALID_DATE');
  const end=starts.filter(i=>i>start).sort((a,b)=>a-b)[0]??blocks.length;
  const issue=blocks.slice(start,end),header=issue.slice(1,4).map(plain);
  if(header.length!==3||!header[0]||!header[1]||!MARKERS.includes(header[2]))throw Error('NOT_REVIEWED');
  let p=4;const articles=[];
  for(let n=1;n<=3;n++){
    if(issue[p]?.type==='divider')p++;
    const b=issue[p++],m=b?.type==='heading_3'&&STORY.exec(plain(b));
    if(!m||Number(m[1])!==n)throw Error('INVALID_STORY');
    const parts=issue.slice(p,p+5);p+=5;
    if(parts.length!==5||parts.some(x=>x?.type!=='paragraph'))throw Error('INVALID_STORY_BODY');
    const [summary,reason,action,limit,source]=parts.map(plain);
    if(!summary||!reason||!action.startsWith('日常への視点')||!limit.startsWith('研究の限界')||!source.startsWith('原著論文'))throw Error('UNREVIEWED_STORY');
    const links=(parts[4].paragraph.rich_text||[]).map(x=>x.href??x.text?.link?.url).filter(Boolean);
    if(links.length!==1||!/^https:\/\/doi\.org\/10\.\d{4,9}\/[A-Za-z0-9._;()/:%-]{1,300}$/u.test(links[0]))throw Error('UNVERIFIED_SOURCE');
    articles.push({category:m[2],title:m[3],link:links[0]});
  }
  if(issue[p]?.type!=='divider'||new Set(articles.map(x=>x.link.toLowerCase())).size!==3)throw Error('INVALID_BOUNDARY');
  return {date,headline:header[0],articles};
  }catch(_){continue}
  }
  throw Error('NO_VALID_REVIEWED_ISSUE');
}

const COMPACT_MARKER="本人用の非公開読書版。17:16受付原稿を基に編集し、第3記事のみ既刊重複のため差し替えた。原典主要箇所確認済み。画像なし。外部公開なし。";
const safeLink=s=>/^https:\/\/doi\.org\/10\.\d{4,9}\/[A-Za-z0-9._;()/:%-]{1,300}$/u.test(s)?s:'';
const NOTION_READER='https://app.notion.com/p/'+PAGE.replace(/-/g,'');
function parseReaderEdition(blocks){
 const marker="本人用の非公開読書版。17:16受付原稿を基に編集し、第3記事のみ既刊重複のため差し替えた。原典主要箇所確認済み。画像なし。外部公開なし。";
 if(!Array.isArray(blocks)||blocks.length>3000)throw Error('reader capacity');
 if(!blocks.slice(1,4).some(b=>b?.type==='paragraph'&&plain(b)===marker))throw Error('NOT_COMPACT_FORMAT');
 const h=blocks[0]?.type==='heading_2'&&HEAD.exec(plain(blocks[0]));
 if(!h)throw Error('reader heading');
 const issuedOn=h.slice(1).join('-'),dt=new Date(issuedOn+'T00:00:00Z');
 if(issuedOn!=='2026-11-30'||!Number.isFinite(+dt)||dt.toISOString().slice(0,10)!==issuedOn)throw Error('reader date');
 const markerIndex=blocks.findIndex((b,i)=>i>0&&i<4&&b?.type==='paragraph'&&plain(b)===marker);
 const header=blocks.slice(1,markerIndex);
 const rich=b=>b?.[b.type]?.rich_text||[];
 const urls=b=>rich(b).map(x=>x.href??x.text?.link?.url).filter(Boolean);
 const isPlain=b=>b?.type==='paragraph'&&plain(b).trim()&&!urls(b).length;
 if(![1,2].includes(header.length)||!header.every(isPlain))throw Error('reader header');
 const articles=[],seen=new Set();
 let i=markerIndex+1;
 for(let n=1;n<=3;n++){
  if(blocks[i]?.type==='divider')i++;
  const b=blocks[i++],m=b?.type==='heading_3'&&STORY.exec(plain(b));
  if(!m||Number(m[1])!==n||urls(b).length)throw Error('reader article heading');
  const parts=[];
  while(blocks[i]?.type==='paragraph'){parts.push(blocks[i++]);if(parts.length>20)throw Error('reader article capacity')}
  const sourceBlock=parts.pop();
  if(!sourceBlock||!plain(sourceBlock).trim())throw Error('reader source absent');
  const sources=rich(sourceBlock).filter(x=>x.href??x.text?.link?.url).map(x=>({label:(x.plain_text??x.text?.content??'').trim(),url:x.href??x.text?.link?.url}));
  if(!sources.length||sources.length>4||rich(sourceBlock).some(x=>!(x.href??x.text?.link?.url)&&!/^[\s／/]*$/u.test(x.plain_text??x.text?.content??'')))throw Error('reader source format');
  const doi=s=>/^原著(?:論文)?｜/u.test(s.label)&&!!safeLink(s.url);
  const guardian=s=>s.label==='Guardian報道'&&/^https:\/\/www\.theguardian\.com\/science\/2026\/nov\/29\/[a-z0-9-]+$/u.test(s.url);
  const esa=s=>s.label==='ESA公式案内'&&/^https:\/\/www\.esa\.int\/events\/[a-z0-9-]+$/u.test(s.url);
  const news=m[2]==='WORLD'&&sources.length===2&&sources.some(guardian)&&sources.some(esa);
  if(!news&&!sources.every(doi))throw Error('reader source not allowed');
  for(const x of sources){const k=x.url.toLowerCase();if(seen.has(k))throw Error('reader duplicate source');seen.add(k)}
  const prefix=(b,p)=>plain(b).startsWith(p+'：')||plain(b).startsWith(p+':');
  const caveat=parts.length&&prefix(parts[parts.length-1],'研究の限界')?parts.pop():null;
  const action=parts.pop();
  if(!action||!prefix(action,'日常への視点')||!isPlain(action)||(!caveat&&!news)||(caveat&&!isPlain(caveat))||!parts.length||!parts.every(b=>isPlain(b)&&!prefix(b,'日常への視点')&&!prefix(b,'研究の限界')))throw Error('reader body contract');
  const strip=(b,p)=>plain(b).slice(p.length+1).trim();
  if(!strip(action,'日常への視点')||(caveat&&!strip(caveat,'研究の限界')))throw Error('reader empty metadata');
  articles.push({category:m[2],title:m[3],summary:plain(parts[0]),reason:parts.slice(1).map(plain).join('\n\n'),action:strip(action,'日常への視点'),caveat:caveat?strip(caveat,'研究の限界'):'',source:sources.map(x=>x.label).join(' ／ '),link:sources[0].url,sources,keyPoints:[]});
 }
 if(blocks[i]?.type!=='divider'||i!==blocks.length-1)throw Error('reader boundary');
 return {issuedOn,headline:plain(header[0]),lead:header[1]?plain(header[1]):'',articles,reviewScope:'private_editorial_source_checked'};
}
function parseEdition(blocks,today){
 if(!Array.isArray(blocks)||blocks.length>3000)throw Error('INVALID_BLOCKS');
 const starts=blocks.map((b,i)=>b?.type==='heading_2'&&HEAD.test(plain(b))?i:-1).filter(i=>i>=0);
 const options=starts.map(i=>({i,date:HEAD.exec(plain(blocks[i])).slice(1).join('-')}));
 if(!options.length||new Set(options.map(x=>x.date)).size!==options.length)throw Error('INVALID_HISTORY');
 const issues=[],skipped=[];
 for(const {i,date} of options.slice().sort((a,b)=>b.date.localeCompare(a.date))){
  try{
   const dt=new Date(date+'T00:00:00Z');
   if(!Number.isFinite(+dt)||dt.toISOString().slice(0,10)!==date||date>today)throw Error('INVALID_DATE');
   const end=starts.find(x=>x>i)??blocks.length, slice=blocks.slice(i,end);
   const isCompact=slice.slice(1,4).some(b=>b?.type==='paragraph'&&plain(b)===COMPACT_MARKER);
   const e=isCompact?parseReaderEdition(slice):parseLegacyEdition(slice,today);
   const headings=slice.filter(b=>b?.type==='heading_3'&&STORY.test(plain(b)));
   if(headings.length!==3)throw Error('INVALID_HEADINGS');
   const articles=e.articles.map((a,n)=>{
    const id=headings[n]?.id,anchor=typeof id==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)?'#'+id.replace(/-/g,''):'';
    return {date,category:a.category,title:a.title,url:NOTION_READER+anchor,link:a.link,reviewScope:isCompact?'private_editorial_source_checked':'private_reviewed'};
   });
   issues.push({date,articles});
  }catch(_){skipped.push(date)}
 }
 if(!issues.length)throw Error('NO_VALID_REVIEWED_ISSUE');
 const entries=[],seen=new Set();
 for(const e of issues)for(const a of e.articles){const key=a.link.toLowerCase();if(!seen.has(key)){seen.add(key);entries.push(a)}}
 return {date:issues[0].date,articles:entries.slice(0,5),skipped};
}

async function reviewedEdition(){
  if(!Keychain.contains(TOKEN_KEY))throw Error('NOT_CONNECTED');
  const token=Keychain.get(TOKEN_KEY);
  if(typeof token!=='string'||token.length<10)throw Error('NOT_CONNECTED');
  const seen=new Set();let blocks=[],cursor='',deadline=Date.now()+18000;
  for(let n=0;n<30;n++){
    const remain=deadline-Date.now();if(remain<700)throw Error('READ_TIMEOUT');
    const r=new Request('https://api.notion.com/v1/blocks/'+PAGE+'/children?page_size=100'+(cursor?'&start_cursor='+encodeURIComponent(cursor):''));
    r.method='GET';r.timeoutInterval=Math.min(5,remain/1000);r.onRedirect=()=>null;
    r.headers={Authorization:'Bearer '+token,'Notion-Version':'2025-09-03',Accept:'application/json'};
    const data=await r.loadJSON();
    if(r.response?.statusCode!==200||!Array.isArray(data?.results)||typeof data.has_more!=='boolean')throw Error('READ_FAILED');
    blocks.push(...data.results);
    if(blocks.length>3000)throw Error('READ_LIMIT');
    if(!data.has_more){
      const today=new Date(Date.now()+9*3600000).toISOString().slice(0,10);
      return parseEdition(blocks,today);
    }
    cursor=data.next_cursor;
    if(typeof cursor!=='string'||!cursor||cursor.length>200||seen.has(cursor))throw Error('BAD_CURSOR');
    seen.add(cursor);
  }
  throw Error('READ_LIMIT');
}

// Article-specific media: reviewed separately, never used to validate editorial text.
// Existing journal-v2 media fields; optional registry on existing development page.
const MEDIA_PAGE='40d5ca88-2895-81fc-8709-f07d9750aa32';
const MEDIA_PREFIX='YOS JOURNAL MEDIA v1\n';
const FIXED_MEDIA=[{"date":"2026-11-30","link":"https://doi.org/10.1371/journal.pone.0352101","title":"良い会話は、始まり方にヒントがある？","image":"https://upload.wikimedia.org/wikipedia/commons/thumb/a/af/CSIRO_ScienceImage_2241_A_man_and_woman_chatting_outside_a_cafe.jpg/330px-CSIRO_ScienceImage_2241_A_man_and_woman_chatting_outside_a_cafe.jpg","imageSourceUrl":"https://commons.wikimedia.org/wiki/File:CSIRO_ScienceImage_2241_A_man_and_woman_chatting_outside_a_cafe.jpg","imageLicenseUrl":"https://creativecommons.org/licenses/by/3.0/","credit":"CSIRO / CC BY 3.0","visualVerified":true,"reference":true},{"date":"2026-11-26","link":"https://doi.org/10.1371/journal.pone.0361148","title":"詳しくなるほど、未知のものを見落とす？","image":"https://upload.wikimedia.org/wikipedia/commons/2/2d/Birdwatchers_taking_a_closer_look_through_their_binoculars.jpg","imageSourceUrl":"https://commons.wikimedia.org/wiki/File:Birdwatchers_taking_a_closer_look_through_their_binoculars.jpg","imageLicenseUrl":"https://creativecommons.org/publicdomain/mark/1.0/","credit":"Jackson Elizabeth / USFWS","visualVerified":true,"reference":true}];
function validMedia(m){
 return !!m&&m.visualVerified===true&&m.reference===true&&/^\d{4}-\d{2}-\d{2}$/.test(m.date||'')&&typeof m.title==='string'&&m.title.length>0&&m.title.length<=200&&typeof m.link==='string'&&m.link.length<=500&&typeof m.credit==='string'&&m.credit.length>0&&m.credit.length<=80&&typeof m.image==='string'&&m.image.length<=700&&/^https:\/\/upload\.wikimedia\.org\/wikipedia\/commons\/(?:thumb\/)?[0-9a-f]\/([0-9a-f]{2})\/[^?#\s]+\.(?:jpe?g|png)$/i.test(m.image)&&typeof m.imageSourceUrl==='string'&&/^https:\/\/commons\.wikimedia\.org\/wiki\/File:[^?#\s]+$/i.test(m.imageSourceUrl)&&m.imageSourceUrl.length<=700&&/^https:\/\/creativecommons\.org\/(?:licenses\/by(?:-sa)?\/[234]\.0\/|publicdomain\/(?:zero|mark)\/1\.0\/)$/i.test(m.imageLicenseUrl||'');
}
function mediaKey(x){return [x.date,x.link.toLowerCase(),x.title].join('|')}
function approvedMedia(blocks){
 const map=new Map(FIXED_MEDIA.filter(validMedia).map(m=>[mediaKey(m),m])),seen=new Set();
 for(const b of blocks||[]){
  if(b?.type!=='code')continue;
  const s=plain(b);
  if(!s.startsWith(MEDIA_PREFIX)||s.length>16000)continue;
  try{const list=JSON.parse(s.slice(MEDIA_PREFIX.length));if(!Array.isArray(list)||list.length>20)continue;
   for(const m of list){if(!validMedia(m))continue;const key=mediaKey(m);if(seen.has(key))continue;seen.add(key);map.set(key,m)}
  }catch(_){}
 }
 return map;
}
async function readMediaRegistry(){
 try{
  if(!Keychain.contains(TOKEN_KEY))return [];
  const token=Keychain.get(TOKEN_KEY);if(typeof token!=='string'||token.length<10)return [];
  const r=new Request('https://api.notion.com/v1/blocks/'+MEDIA_PAGE+'/children?page_size=100');
  r.method='GET';r.timeoutInterval=3;r.onRedirect=()=>null;r.headers={Authorization:'Bearer '+token,'Notion-Version':'2025-09-03',Accept:'application/json'};
  const x=await r.loadJSON();return r.response?.statusCode===200&&Array.isArray(x?.results)?x.results:[];
 }catch(_){return []}
}
async function loadMedia(issue,family){
 if(!issue||family==='small'||typeof DrawContext==='undefined')return;
 const map=approvedMedia(await readMediaRegistry());
 const entries=issue.articles.slice(0,family==='medium'?2:5);
 // Fetch in sequence to limit widget memory; short deadline; no Notion token sent.
 const deadline=Date.now()+9000;
 for(const a of entries){
  const m=map.get(mediaKey(a));if(!m||Date.now()>deadline)continue;
  try{
   const r=new Request(m.image);r.method='GET';r.timeoutInterval=Math.min(3,Math.max(1,(deadline-Date.now())/1000));r.onRedirect=()=>null;
   const image=await r.loadImage();
   if(r.response?.statusCode!==200||!image||!image.size||image.size.width<1||image.size.height<1||image.size.width*image.size.height>14000000)continue;
   const width=312,height=234,scale=Math.max(width/image.size.width,height/image.size.height);
   const dw=image.size.width*scale,dh=image.size.height*scale;
   const d=new DrawContext();d.size=new Size(width,height);d.opaque=true;d.respectScreenScale=false;
   d.drawImageInRect(image,new Rect((width-dw)/2,(height-dh)/2,dw,dh));
   const thumb=d.getImage();if(thumb){a.media={...m,thumbnail:thumb}}
  }catch(_){}
 }
}

function text(parent,label,size=12,bold=false,color='#202020',lines=1){
  const x=parent.addText(label);
  x.font=bold?Font.boldSystemFont(size):Font.systemFont(size);
  x.textColor=new Color(color);x.lineLimit=lines;x.minimumScaleFactor=.72;
  return x;
}

function line(parent){const x=parent.addStack();x.size=new Size(0,1);x.backgroundColor=new Color('#DADADA')}
function story(parent,entry,index,compact,xl=false){
 const row=parent.addStack();row.layoutHorizontally();row.centerAlignContent();row.url=entry.url||NOTION_READER;
 const photo=row.addStack();photo.size=new Size(xl?104:compact?49:80,xl?78:compact?40:46);
 photo.backgroundColor=new Color('#EEEEEE');photo.layoutHorizontally();photo.centerAlignContent();
 if(entry.media?.thumbnail){photo.backgroundImage=entry.media.thumbnail;photo.url=entry.media.imageSourceUrl;}else{photo.addSpacer();text(photo,entry.category,xl?11:compact?8:9,false,'#858585');photo.addSpacer();}
 row.addSpacer(xl?14:10);
 const col=row.addStack();col.layoutVertically();col.addSpacer();
 text(col,entry.date+'  |  '+entry.category,xl?12:compact?9:10,false,'#777777');col.addSpacer(2);
 text(col,entry.title,xl?17:compact?11:13,true,'#202020',xl?3:2);
 if(entry.media){const credit=text(col,'参考写真：'+entry.media.credit+'（切り抜き）',xl?8:7,false,'#777777',1);credit.url=entry.media.imageLicenseUrl;}col.addSpacer();
}
function draw(issue,family,error){
 const xl=family==='extraLargePortrait';
 const w=new ListWidget();w.backgroundColor=new Color('#FFFFFF');w.setPadding(xl?18:13,xl?18:14,xl?18:12,xl?18:14);w.url=NOTION_READER;
 w.refreshAfterDate=new Date(Date.now()+30*60000);
 text(w,'YOS JOURNAL',xl?25:family==='small'?15:18,true,'#202020');w.addSpacer(xl?12:6);
 if(!issue){text(w,'記事の取得は未確認',12,true,'#555555',2);w.addSpacer();text(w,'JOURNALを開く ↗',10,false,'#555555');return w}
 const count=family==='small'?1:family==='medium'?2:5,entries=issue.articles.slice(0,count);
 if(family==='small'){text(w,entries[0].date+' | '+entries[0].category,9,false,'#777777');w.addSpacer(4);text(w,entries[0].title,13,true,'#202020',4);w.addSpacer();text(w,'JOURNALを開く ↗',10,false,'#555555');return w}
 line(w);w.addSpacer(5);
 const h=w.addStack();h.centerAlignContent();text(h,entries.length+'記事の見出し',xl?13:10,false,'#333333');h.addSpacer();
 text(h,issue.skipped.length?'一部取得保留':'非公開データ取得済み',xl?11:9,false,'#777777');
 w.addSpacer(4);
 entries.forEach((a,i)=>{story(w,a,i,family==='medium',xl);w.addSpacer(xl?6:3);line(w);if(i<entries.length-1)w.addSpacer(xl?6:3)});
 w.addSpacer();
 const foot=w.addStack();foot.addSpacer();text(foot,'JOURNALを開く ↗',xl?13:10,false,'#333333');return w;
}
async function main(){
  let issue=null,error='';
  try{issue=await reviewedEdition()}catch(e){error=String(e?.message||'READ_FAILED')}
  const family=['small','medium','large','extraLargePortrait'].includes(config.widgetFamily)?config.widgetFamily:(config.runsInWidget?'medium':(typeof ListWidget.prototype?.presentExtraLargePortrait==='function'?'extraLargePortrait':'large'));
  await loadMedia(issue,family);
  const widget=draw(issue,family,error);
  if(config.runsInWidget){Script.setWidget(widget);Script.complete();return}
  if(family==='small')await widget.presentSmall();
  else if(family==='extraLargePortrait'){
    try{if(typeof widget.presentExtraLargePortrait!=='function')throw Error('preview unavailable');await widget.presentExtraLargePortrait()}catch(_){await draw(issue,'large',error).presentLarge()}
  }else if(family==='large')await widget.presentLarge();
  else await widget.presentMedium();
  Script.complete();
}
await main();