import copy,hashlib,plistlib,uuid

def normalize(actions):
    ids={};groups={}
    for i,a in enumerate(actions):
        p=a.get('WFWorkflowActionParameters',{})
        if 'UUID' in p:ids[p['UUID'].lower()]=i
        if 'GroupingIdentifier' in p:groups.setdefault(p['GroupingIdentifier'].lower(),i)
    def walk(v):
        if isinstance(v,dict):return {k:(ids[x.lower()] if k in ('UUID','OutputUUID') else groups[x.lower()] if k=='GroupingIdentifier' else walk(x)) for k,x in v.items() if k!='UUID'}
        if isinstance(v,list):return [walk(x) for x in v]
        return v
    return walk(actions)

def patch(root,js):
    a=root['WFWorkflowActions'];p=lambda i:a[i-1].get('WFWorkflowActionParameters',{});clone=lambda i:copy.deepcopy(a[i-1]);
    assert len(a)==75 and p(62)['CustomOutputName']=='journalBoundText' and p(65)['CustomOutputName']=='notionText' and p(64)['fileName']=='YOS Clarity Inbox Bridge'
    assert p(66)['WFMatchTextPattern']=='YOS_JOURNAL_NOTION_VERIFIED:'
    uid=lambda k:str(uuid.uuid5(uuid.NAMESPACE_URL,'yos-journal-75-receipt-v1/'+k)).upper()
    def orig(i):return {'OutputName':p(i)['CustomOutputName'],'OutputUUID':p(i)['UUID'],'Type':'ActionOutput'}
    def ref(k):return {'OutputName':k,'OutputUUID':uid(k),'Type':'ActionOutput'}
    def txt(s,r=None):return {'WFSerializationType':'WFTextTokenString','Value':{'string':s,**({'attachmentsByRange':{'{0, 1}':r}} if r else {})}}
    def att(r):return {'WFSerializationType':'WFTextTokenAttachment','Value':r}
    packet=clone(63);v=packet['WFWorkflowActionParameters'];v.update(UUID=uid('journalReceiptInput'),CustomOutputName='journalReceiptInput');v['WFItems']['Value']['WFDictionaryFieldValueItems']=[{'WFItemType':0,'WFKey':txt(k),'WFValue':txt('\ufffc',orig(i))} for k,i in [('raw',62),('receipt',65)]]
    check=clone(3);v=check['WFWorkflowActionParameters'];v.update(UUID=uid('journalReceiptCheck'),CustomOutputName='journalReceiptCheck',script=txt(js+'\ntry{Script.setShortcutOutput(receiptGate(args.shortcutParameter))}catch(_){Script.setShortcutOutput("YOS_JOURNAL_RECEIPT_HOLD_V1")}finally{Script.complete()}'),parameter=att(ref('journalReceiptInput')))
    detect=clone(65);detect['WFWorkflowActionParameters'].update(UUID=uid('journalReceiptStatus'),CustomOutputName='journalReceiptStatus',WFInput=att(ref('journalReceiptCheck')))
    match=clone(66);match['WFWorkflowActionParameters'].update(WFMatchTextPattern='^YOS_JOURNAL_RECEIPT_OK_V1$',text=txt('\ufffc',ref('journalReceiptStatus')))
    notification=clone(74);notification['WFWorkflowActionParameters']['WFNotificationActionBody']=txt('既存Clarityの保存確認応答と対象原稿の受付IDが一致しました。出典独立照合・公開は未実施。')
    out=copy.deepcopy(root);out['WFWorkflowActions']=copy.deepcopy(a[:65])+[packet,check,detect,match]+copy.deepcopy(a[66:73])+[notification]+copy.deepcopy(a[74:]);return out

def validate(root,out):
    a=root['WFWorkflowActions'];b=out['WFWorkflowActions'];assert len(b)==78 and b[:65]==a[:65] and b[69:76]==a[66:73] and b[77:]==a[74:]
    seen=set();groups=[]
    def visit(v):
        if isinstance(v,dict):
            if v.get('Type')=='ActionOutput':assert v['OutputUUID'].lower() in seen
            for w in v.values():visit(w)
        elif isinstance(v,list):
            for w in v:visit(w)
    for x in b:
        p=x.get('WFWorkflowActionParameters',{});visit(p)
        if 'UUID' in p:assert p['UUID'].lower() not in seen;seen.add(p['UUID'].lower())
        if p.get('WFControlFlowMode')==0:groups.append(p['GroupingIdentifier'])
        if p.get('WFControlFlowMode')==2:assert groups.pop()==p['GroupingIdentifier']
    assert not groups
    assert sum(x['WFWorkflowActionIdentifier']=='is.workflow.actions.askllm' for x in b)==2
    assert sum(x['WFWorkflowActionIdentifier']=='is.workflow.actions.documentpicker.save' for x in b)==3
    assert plistlib.loads(plistlib.dumps(out,fmt=plistlib.FMT_BINARY,sort_keys=True))==out
