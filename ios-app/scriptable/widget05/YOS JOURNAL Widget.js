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
function parseEdition(blocks,today){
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
function text(parent,label,size=12,bold=false,color='#202020',lines=1){
  const x=parent.addText(label);
  x.font=bold?Font.boldSystemFont(size):Font.systemFont(size);
  x.textColor=new Color(color);x.lineLimit=lines;x.minimumScaleFactor=.72;
  return x;
}
function story(parent,entry,index,compact){
  const row=parent.addStack();row.layoutHorizontally();row.centerAlignContent();row.url=READER;
  const photo=row.addStack();photo.size=new Size(compact?38:58,compact?38:58);
  photo.backgroundColor=new Color('#F1F1F1');photo.cornerRadius=5;photo.centerAlignContent();
  text(photo,String(index+1).padStart(2,'0'),compact?10:12,true,'#555555');
  row.addSpacer(10);
  const col=row.addStack();col.layoutVertically();
  text(col,entry.category,compact?8:9,false,'#777777');
  col.addSpacer(3);
  text(col,entry.title,compact?11:13,true,'#202020',compact?2:3);
}
function draw(issue,family,error){
  const w=new ListWidget();w.backgroundColor=new Color('#FFFFFF');w.setPadding(12,14,12,14);w.url=READER;
  const h=w.addStack();h.centerAlignContent();
  text(h,'YOS JOURNAL',family==='small'?14:17,true,'#1C1C1C');
  h.addSpacer();text(h,issue?.date||'非公開読書版',family==='small'?8:10,false,'#777777');
  w.addSpacer(8);
  if(!issue){
    text(w,'JOURNALを開いて最新号を確認',family==='small'?11:14,true,'#323232',3);
    w.addSpacer(6);text(w,'記事の取得は未確認',10,false,'#777777',2);
    return w;
  }
  if(family==='small'){
    text(w,issue.articles[0].category,9,false,'#777777');
    w.addSpacer(5);text(w,issue.articles[0].title,13,true,'#202020',4);
    w.addSpacer();text(w,'記事を読む ›',10,true,'#3D3D3D');return w;
  }
  const count=family==='medium'?2:3;
  issue.articles.slice(0,count).forEach((a,i)=>{
    if(i)w.addSpacer(family==='medium'?5:13);
    story(w,a,i,family==='medium');
  });
  w.addSpacer();text(w,'最新号を開く ›',10,true,'#555555');
  return w;
}
async function main(){
  let issue=null,error='';
  try{issue=await reviewedEdition()}catch(e){error=String(e?.message||'READ_FAILED')}
  const family=['small','medium','large'].includes(config.widgetFamily)?config.widgetFamily:'medium';
  const widget=draw(issue,family,error);
  if(config.runsInWidget){Script.setWidget(widget);Script.complete();return}
  if(family==='small')await widget.presentSmall();
  else if(family==='large')await widget.presentLarge();
  else await widget.presentMedium();
  Script.complete();
}
await main();