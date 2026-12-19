function receiptGate(p){
 const hold='YOS_JOURNAL_RECEIPT_HOLD_V1';
 try{
  if(Array.isArray(p)&&p.length===1)p=p[0];
  if(typeof p==='string')p=JSON.parse(p);
  if(!p||typeof p!=='object'||Array.isArray(p)||typeof p.raw!=='string'||typeof p.receipt!=='string')return hold;
  const raw=p.raw;if(!raw.trim()||raw.length>36000||p.receipt.length>3000)return hold;
  let a=2166136261,b=2246822519;
  for(let i=0;i<raw.length;i++){const ch=raw.charCodeAt(i);a=Math.imul(a^ch,16777619)>>>0;b=Math.imul(b^ch,3266489917)>>>0;}
  const id='journal:'+a.toString(16).padStart(8,'0')+b.toString(16).padStart(8,'0')+'-'+raw.length;
  const lines=p.receipt.split(/\r?\n/);
  if(lines.length!==3||lines[0]!=='YOS_JOURNAL_NOTION_VERIFIED: Notion Inbox保存確認済み'||!['保存済み','以前の送信をNotionで確認','Notion Inbox保存・読戻し成功'].includes(lines[1])||lines[2]!==id)return hold;
  return 'YOS_JOURNAL_RECEIPT_OK_V1';
 }catch(_){return hold;}
}
