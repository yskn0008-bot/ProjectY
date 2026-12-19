"""Migrate only three JOURNAL actions, using the observed iOS Run Script specimen.
The text key is observed with inputType=json; runtime dictionary transport is NOT verified.
Never use this as evidence of device acceptance.
"""
import copy, hashlib, plistlib, sys
from pathlib import Path
NEW='dk.simonbs.Scriptable.UnifiedRunScriptIntent'
DESC={'TeamIdentifier':'8NQFWJHC63','BundleIdentifier':'dk.simonbs.Scriptable','Name':'Scriptable','AppIntentIdentifier':'UnifiedRunScriptIntent'}
BRIDGE='YOS Clarity Inbox Bridge'
SAVED={'title':{'key':BRIDGE},'symbol':{'systemName':'curlybraces'},'identifier':BRIDGE}
OLD_INLINE='dk.simonbs.Scriptable.RunScriptInlineIntent'
OLD_SAVED='dk.simonbs.Scriptable.ParameterizedRunScriptIntent'
TARGET={3:OLD_INLINE,64:OLD_SAVED,67:OLD_INLINE}
RESEARCH='bf1d6a83fb9389b75ea62eddaea6904d99cd07d64545d664c507ed8fda867f79'
RECEIPT='1b2bbd96eab94dc15a279f92960afa1f54a6a097c2c34f74cc6ed7430db9530b'
def sha(s):return hashlib.sha256(s).hexdigest()
def migrate(root):
    a=root['WFWorkflowActions']; assert len(a)==78
    out=copy.deepcopy(root); b=out['WFWorkflowActions']
    for i,ident in TARGET.items():
        old=a[i-1]; assert old['WFWorkflowActionIdentifier']==ident
        p=old['WFWorkflowActionParameters']
        expected={'runInApp','UUID','CustomOutputName','parameter','ShowWhenRun'}|({'script'} if ident==OLD_INLINE else {'fileName'})
        assert set(p)==expected and p['runInApp'] is False and p['ShowWhenRun'] is False
        q={'UUID':p['UUID'],'CustomOutputName':p['CustomOutputName'],'inputType':'json','AppIntentDescriptor':copy.deepcopy(DESC),'ShowWhenRun':False,'OpenWhenRun':False}
        if ident==OLD_INLINE:
            assert p['script']['WFSerializationType']=='WFTextTokenString' and set(p['script']['Value'])=={'string'}
            code=p['script']['Value']['string'];assert sha(code.encode())==({3:RESEARCH,67:RECEIPT}[i])
            q.update(source='javaScript',javaScript=code)
        else:
            assert p['fileName']==BRIDGE
            q['savedScript']=copy.deepcopy(SAVED)
        if i==3: assert p['parameter']==''
        else:
            ref=p['parameter']; assert ref['WFSerializationType']=='WFTextTokenAttachment'
            v=ref['Value']; prior=a[i-2]['WFWorkflowActionParameters']; assert v=={'OutputUUID':prior['UUID'],'OutputName':prior['CustomOutputName'],'Type':'ActionOutput'}
            q['text']=copy.deepcopy(ref) # actual specimen uses text with inputType=json; runtime acceptance still required.
        b[i-1]={'WFWorkflowActionIdentifier':NEW,'WFWorkflowActionParameters':q}
    return out

def validate(root,out):
    a=root['WFWorkflowActions'];b=out['WFWorkflowActions'];assert len(a)==len(b)==78
    assert {k:v for k,v in root.items() if k!='WFWorkflowActions'}=={k:v for k,v in out.items() if k!='WFWorkflowActions'}
    assert [i+1 for i,(x,y) in enumerate(zip(a,b)) if x!=y]==[3,64,67]
    for i in TARGET:
        p=a[i-1]['WFWorkflowActionParameters'];q=b[i-1]['WFWorkflowActionParameters']
        assert b[i-1]['WFWorkflowActionIdentifier']==NEW and q['AppIntentDescriptor']==DESC
        assert q['UUID']==p['UUID'] and q['CustomOutputName']==p['CustomOutputName']
        assert q['ShowWhenRun'] is q['OpenWhenRun'] is False
        if i in (3,67):assert q['javaScript']==p['script']['Value']['string']
        if i==64:assert q['savedScript']==SAVED
        if i==3:assert 'text' not in q
        else:assert q['text']==p['parameter'] and q['inputType']=='json'
    seen=set();refs=[]
    def walk(v,i):
        if isinstance(v,dict):
            if v.get('Type')=='ActionOutput':
                assert v['OutputUUID'].lower() in seen;refs.append((i,v['OutputUUID'].lower(),v.get('OutputName')))
            for w in v.values():walk(w,i)
        elif isinstance(v,list):
            for w in v:walk(w,i)
    def graph(actions):
        seen.clear();refs.clear()
        for i,x in enumerate(actions,1):
            p=x.get('WFWorkflowActionParameters',{});walk(p,i)
            if 'UUID' in p:
                u=p['UUID'].lower();assert u not in seen;seen.add(u)
        return list(refs)
    assert graph(a)==graph(b)
    assert sum(x['WFWorkflowActionIdentifier']=='is.workflow.actions.askllm' for x in b)==2
    assert sum(x['WFWorkflowActionIdentifier']=='is.workflow.actions.documentpicker.save' for x in b)==3
    assert plistlib.loads(plistlib.dumps(out,fmt=plistlib.FMT_BINARY,sort_keys=True))==out
    return len(graph(b))
if __name__=='__main__':
    inp,output=map(Path,sys.argv[1:]);raw=inp.read_bytes()
    assert sha(raw)=='f7fc8c5707c6dc15e5fd2b19672815cfb4e5dd873c9d13a4459cc997843f8cd2'
    orig=plistlib.loads(raw);new=migrate(orig);refs=validate(orig,new)
    data=plistlib.dumps(new,fmt=plistlib.FMT_XML,sort_keys=False);output.write_bytes(data)
    print(f'78 actions; exactly 3 migrated; 75 unchanged; {refs} references unchanged; SHA256 {sha(data)}')
