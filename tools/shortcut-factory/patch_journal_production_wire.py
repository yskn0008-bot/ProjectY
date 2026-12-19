"""Connect the existing public Factory's 114-action JOURNAL candidate to #968.
No user shortcut, credentials or personal records. Input is the public Factory
unsigned result AFTER convert_to_clarity, before signing. Fail closed on shape.
"""
import copy,hashlib,json,plistlib,uuid
from pathlib import Path

MODE='yos-journal-production-v1'
HOLD='YOS_JOURNAL_WIRE_HOLD_V1'
JS=r'''function wire(kind,p){
 const HOLD='YOS_JOURNAL_WIRE_HOLD_V1',mode='yos-journal-production-v1';
 try{
  if(Array.isArray(p)&&p.length===1)p=p[0];
  if(typeof p==='string')p=JSON.parse(p);
  if(!p||typeof p!=='object'||Array.isArray(p))return HOLD;
  const parse=s=>{if(typeof s!=='string'||s.length>200000)throw Error('reply');return JSON.parse(s)};
  const r=parse(p.reply), id=r.runId;
  const run=()=>{if(typeof id!=='string'||!/^[a-z0-9]{8,16}-[a-z0-9]{6,16}$/.test(id))throw Error('run')};
  const prompt=stage=>{run();if(r.status!=='prompt'||r.stage!==stage||typeof r.prompt!=='string'||r.prompt.length<20||r.prompt.length>180000||!r.prompt.startsWith(stage==='final'?'あなたは執筆担当とは別のYOS JOURNAL':'あなたはYOS JOURNAL'))throw Error('stage')};
  const raw=()=>{run();const q=r.payload;if(r.status!=='clarity_required'||!q||q.source!=='journal'||q.captureId!=='journal:auto'||q.routeMode!=='raw-only'||typeof q.rawText!=='string'||q.rawText.length>36000||!q.rawText.startsWith('【YOS_EDITORIAL_DRAFT_V1】\n【資料と照合状況】\n')||!q.rawText.endsWith('<<YOS_FINAL_REVIEW_RECEIPT_V1>>\nYOS_FINAL_REVIEW_PASS_V1'))throw Error('raw');return q.rawText};
  if(kind.startsWith('prompt:')){prompt(kind.slice(7));return r.prompt;}
  if(kind.startsWith('advance:')){const stage=kind.slice(8);prompt(stage);if(typeof p.answer!=='string'||!p.answer.trim()||p.answer.length>55000)throw Error('answer');return JSON.stringify({mode,op:'advance',runId:id,stage,answer:p.answer});}
  if(kind==='raw')return raw();
  if(kind==='reflect'){raw();if(typeof p.receipt!=='string'||p.receipt.length>3000||!p.receipt.startsWith('YOS_JOURNAL_NOTION_VERIFIED: '))throw Error('receipt');return JSON.stringify({mode,op:'reflect',runId:id,receipt:p.receipt});}
  if(kind==='verified'&&r.status==='verified'&&['YOS_JOURNAL_READING_VERIFIED:ALREADY_SAVED','YOS_JOURNAL_READING_VERIFIED:SAVED_AND_READBACK'].includes(r.result))return r.result;
 }catch(_){}
 return HOLD;
}'''

def patch(root):
 a=root['WFWorkflowActions'];q=lambda i:a[i-1].get('WFWorkflowActionParameters',{});ident=lambda i:a[i-1]['WFWorkflowActionIdentifier']
 checks={1:'date',2:'format.date',4:'detect.text',5:'text.match',6:'count',23:'conditional',31:'askllm',49:'askllm',76:'askllm',33:'documentpicker.save',74:'documentpicker.save',78:'documentpicker.save',90:'dictionary',101:'documentpicker.save',113:'notification',114:'exit'}
 assert len(a)==114 and all(ident(i)=='is.workflow.actions.'+v for i,v in checks.items())
 assert ident(3)=='dk.simonbs.Scriptable.RunScriptInlineIntent' and ident(91)=='dk.simonbs.Scriptable.ParameterizedRunScriptIntent' and q(91)['fileName']=='YOS Clarity Inbox Bridge'
 assert all(q(i)['WFLLMModel']=='ChatGPT' and q(i)['FollowUp'] is False and q(i)['WFGenerativeResultType']=='Text' for i in (31,49,76))
 assert all(q(i)['WFSaveFileOverwrite'] is False and q(i)['WFAskWhereToSave'] is False for i in (33,74,78,101))
 out=copy.deepcopy(root);actions=copy.deepcopy(a[:2]);uid=lambda n:str(uuid.uuid5(uuid.NAMESPACE_URL,'yos-journal-production-wire-v1/'+n)).upper();clone=lambda i:copy.deepcopy(a[i-1])
 def ref(n):return {'OutputName':n,'OutputUUID':uid(n),'Type':'ActionOutput'}
 def att(n):return {'Value':ref(n),'WFSerializationType':'WFTextTokenAttachment'}
 def txt(s,refs=()):
  val={'string':s};idx=[len(s[:i].encode('utf-16-le'))//2 for i,c in enumerate(s) if c=='\ufffc'];assert len(idx)==len(refs)
  if refs:val['attachmentsByRange']={f'{{{i}, 1}}':ref(n) for i,n in zip(idx,refs)}
  return {'Value':val,'WFSerializationType':'WFTextTokenString'}
 def emit(i,n=None,**kw):
  x=clone(i);p=x.setdefault('WFWorkflowActionParameters',{});p.update(kw)
  if n is not None:p.update(UUID=uid(n),CustomOutputName=n)
  actions.append(x);return n
 def text(n,s):return emit(30,n,WFTextActionText=txt(s))
 def detect(n,src):return emit(4,n,WFInput=att(src))
 def guard(n,src,pattern):
  m=emit(5,n+'Match',WFMatchTextPattern=pattern,text=txt('\ufffc',[src]));c=emit(6,n+'Count',Input=att(m));g=uid(n+'Group');emit(23,GroupingIdentifier=g,WFInput={'Type':'Variable','Variable':att(c)})
  emit(16,WFAlertActionTitle='YOS JOURNAL',WFAlertActionMessage='制作・保存確認を保留しました。既存原稿は保持します。自動再送は行いません。');emit(9);emit(10);emit(27,GroupingIdentifier=g,UUID=uid(n+'End'));emit(28)
 def packet(n,fields):
  items=[{'WFItemType':0,'WFKey':txt(k),'WFValue':txt('\ufffc',[v]) if dynamic else txt(v)} for k,v,dynamic in fields]
  return emit(90,n,WFItems={'WFSerializationType':'WFDictionaryFieldValue','Value':{'WFDictionaryFieldValueItems':items}})
 def wire(n,kind,reply,other=()):
  pkt=packet(n+'Input',[('reply',reply,True),*other]);body=JS+'\ntry{Script.setShortcutOutput(wire('+json.dumps(kind)+',args.shortcutParameter))}catch(_){Script.setShortcutOutput('+json.dumps(HOLD)+')}finally{Script.complete()}'
  s=emit(3,n+'Output',script=txt(body),parameter=att(pkt));return detect(n,s)
 def call(n,src,name='YOS JOURNAL'):
  r=emit(91,n+'Output',fileName=name,parameter=att(src));return detect(n,r)
 def backup(i,src):emit(i,WFInput=att(src))
 p=text('journalPrepare',json.dumps({'mode':MODE,'op':'prepare'},separators=(',',':')));reply=call('journalPrepareReply',p)
 for stage,ask,save in [('review',31,33),('draft',49,74),('final',76,78)]:
  prompt=wire(stage+'Prompt','prompt:'+stage,reply);guard(stage+'PromptGuard',prompt,'^あなたは'+('執筆担当とは別のYOS JOURNAL' if stage=='final' else 'YOS JOURNAL'))
  answer=emit(ask,stage+'ModelOutput',WFLLMPrompt=txt('\ufffc',[prompt]));answer=detect(stage+'Answer',answer);backup(save,answer)
  cmd=wire(stage+'Command','advance:'+stage,reply,[('answer',answer,True)]);guard(stage+'CommandGuard',cmd,r'^\{"mode":"yos-journal-production-v1","op":"advance",');reply=call(stage+'Reply',cmd)
 raw=wire('journalRaw','raw',reply);guard('journalRawGuard',raw,r'^【YOS_EDITORIAL_DRAFT_V1】');pkt=packet('journalClarityPacket',[('source','journal',False),('captureId','journal:auto',False),('routeMode','raw-only',False),('rawText',raw,True)]);receipt=call('journalReceipt',pkt,'YOS Clarity Inbox Bridge');guard('journalReceiptGuard',receipt,r'^YOS_JOURNAL_NOTION_VERIFIED: ');backup(101,receipt)
 reflect=wire('journalReflect','reflect',reply,[('receipt',receipt,True)]);guard('journalReflectGuard',reflect,r'^\{"mode":"yos-journal-production-v1","op":"reflect",');result=call('journalReflectReply',reflect);verified=wire('journalVerified','verified',result);guard('journalVerifiedGuard',verified,r'^YOS_JOURNAL_READING_VERIFIED:(?:ALREADY_SAVED|SAVED_AND_READBACK)$');emit(113,WFNotificationActionBody=txt('非公開読書版の保存・読戻し確認済み。全文独立審査・外部公開は未実施。結果：\ufffc',[verified]));emit(114)
 out['WFWorkflowActions']=actions;return out

def validate(root):
 seen=set();groups=[];ids=[]
 def visit(v):
  if isinstance(v,dict):
   if v.get('Type')=='ActionOutput':assert v['OutputUUID'].lower() in seen
   if 'attachmentsByRange' in v:
    raw=v['string'].encode('utf-16-le');assert all(raw[2*int(k[1:].split(',')[0]):][:2]==b'\xfc\xff' for k in v['attachmentsByRange'])
   for x in v.values():visit(x)
  elif isinstance(v,list):
   for x in v:visit(x)
 for a in root['WFWorkflowActions']:
  p=a.get('WFWorkflowActionParameters',{});visit(p)
  if 'UUID' in p:assert p['UUID'].lower() not in seen;seen.add(p['UUID'].lower())
  if p.get('WFControlFlowMode')==0:groups.append(p['GroupingIdentifier'])
  if p.get('WFControlFlowMode')==2:assert groups.pop()==p['GroupingIdentifier']
  ids.append(a['WFWorkflowActionIdentifier'])
 assert not groups and ids.count('is.workflow.actions.askllm')==3 and ids.count('is.workflow.actions.documentpicker.save')==4
 named=[a['WFWorkflowActionParameters']['fileName'] for a in root['WFWorkflowActions'] if a['WFWorkflowActionIdentifier']=='dk.simonbs.Scriptable.ParameterizedRunScriptIntent'];assert named==['YOS JOURNAL']*4+['YOS Clarity Inbox Bridge','YOS JOURNAL']
 assert all('api.notion.com' not in str(a) and 'Keychain' not in str(a) for a in root['WFWorkflowActions'])

if __name__=='__main__':
 import sys
 path=Path(sys.argv[1]);out=Path(sys.argv[2]);assert path!=out
 root=plistlib.loads(path.read_bytes());result=patch(root);validate(result);data=plistlib.dumps(result,fmt=plistlib.FMT_XML,sort_keys=False);assert plistlib.loads(data)==result;out.write_bytes(data);print('Production adapter static PASS',len(result['WFWorkflowActions']),hashlib.sha256(data).hexdigest())
