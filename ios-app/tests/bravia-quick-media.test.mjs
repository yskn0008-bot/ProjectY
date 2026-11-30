import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const source=fs.readFileSync(new URL('../scriptable/remote-widgets/quick-media/YOS Remote Hub Quick TEST.js',import.meta.url),'utf8');
const backendStart=source.indexOf('const QUICK_APP_MATCHERS=');
const backendEnd=source.indexOf('async function discoverSony(){',backendStart);
assert.ok(backendStart>0&&backendEnd>backendStart,'backend boundaries');
const backend=source.slice(backendStart,backendEnd);

function mockHub({unsupportedSound=false,aggregateSoundBlocked=false,appFailure=false,installed=['YouTube','Netflix','Prime Video','U-NEXT','Proton VPN'],hdmiConfirmed=true,delayedHDMI=false}={}){
  const requests=[];
  const audio={
    soundMode:{target:'soundMode',currentValue:'Standard',candidate:[{value:'Standard'},{value:'Cinema'}]},
    outputTerminal:{target:'outputTerminal',currentValue:'speaker',candidate:[{value:'speaker'},{value:'audioSystem'}]},
  };
  const apps=installed.map((title,i)=>({title,uri:'com.example.test.app'+i}));
  class Request {
    constructor(url){this.url=url;}
    async loadString(){
      const req=JSON.parse(this.body);requests.push({url:this.url,...req});
      if(this.url.endsWith('/sony/audio')){
        if(unsupportedSound) return JSON.stringify({error:[404,'Unknown method']});
        if(req.method==='getSoundSettings'){
          if(aggregateSoundBlocked&&req.params[0].target==='')return JSON.stringify({error:[404,'Unsupported aggregate']});
          const chosen=req.params[0].target;
          return JSON.stringify({result:[[...Object.values(audio).filter(x=>!chosen||x.target===chosen)]]});
        }
        if(req.method==='setSoundSettings'){
          const item=req.params[0].settings[0];
          if(!Object.hasOwn(audio,item.target))return JSON.stringify({error:[404,'Invalid target']});
          audio[item.target].currentValue=item.value;return JSON.stringify({result:[]});
        }
      }
      if(this.url.endsWith('/sony/appControl')){
        if(appFailure)return JSON.stringify({error:[404,'Unknown method']});
        if(req.method==='getApplicationList')return JSON.stringify({result:[apps]});
        if(req.method==='setActiveApp')return JSON.stringify({result:[]});
      }
      if(this.url.endsWith('/sony/avContent')){
        if(req.method==='setPlayContent')return JSON.stringify({result:[]});
        if(req.method==='getPlayingContentInfo'){
          const checks=requests.filter(x=>x.method==='getPlayingContentInfo').length;
          const success=hdmiConfirmed&&(!delayedHDMI||checks>=2);
          return JSON.stringify({result:[{source:'extInput:hdmi',uri:success?'extInput:hdmi?port=3':'extInput:hdmi?port=2'}]});
        }
      }
      throw Error('Unexpected fake API: '+req.method);
    }
  }
  const commandIndex=new Map([['digital','fake-tv-ircc-code']]);
  const sonyAction=async()=>requests.push({method:'irccTv'});
  const Timer={schedule(ms,repeats,fn){assert.equal(ms,450);assert.equal(repeats,false);fn();}};
  const evaluate=new Function('Request','sonyHost','sonyPSK','pictureProbe','discoverSony','commandIndex','sonyAction','Timer',
     backend+'; return {quickInstalledApps,quickLaunchApp,quickAudioRead,quickAudioWrite,quickHDMI3,quickTVTuner,quickProbe,quickAction,quickAppPick,quickSoundFlatten};');
  const funcs=evaluate(Request,()=>'192.168.0.15',()=>'mock-only',async()=>({entries:[],saved:{}}),async()=>{},commandIndex,sonyAction,Timer);
  return {funcs,requests,audio};
}
test('isolated v6.6 four-device UI and existing preset keys are preserved',()=>{
  for (const t of ['data-panel="tv"','data-panel="light"','data-panel="ac"','data-panel="floor"',
       'YOS Light Widget','YOS AC Widget','yos.tapo.floor.local-host','YOS Remote Hub v6.6',
       'yos.bravia.scriptable.picture-user-preset.v2.','YOS Remote Hub Quick TEST']) {
    if(t==='YOS Remote Hub Quick TEST')continue;
    assert.ok(source.includes(t),t);
  }
  assert.ok(!source.includes('const PICTURE_PRESET_PREFIX="yos.bravia.scriptable.picture-user-preset.v3."'));
  assert.match(source,/id="quickPictureModes"/);
  assert.match(source,/id="quickSoundModes"/);
  assert.match(source,/id="quickAudioOutputs"/);
  assert.match(source,/Fire TV（HDMI3）/);
});
test('sound mode and output expose only television-provided candidates',async()=>{
 const {funcs,requests}=mockHub();
 const vals=await funcs.quickAudioRead();
 assert.deepEqual(vals.soundMode.options,['Standard','Cinema']);
 assert.deepEqual(vals.outputTerminal.options,['speaker','audioSystem']);
 const response=await funcs.quickAudioWrite({target:'soundMode',value:'Cinema'});
 assert.equal(response.sound.soundMode.value,'Cinema');
 assert.ok(requests.some(x=>x.method==='setSoundSettings'&&x.params[0].settings[0].value==='Cinema'));
 await assert.rejects(()=>funcs.quickAudioWrite({target:'outputTerminal',value:'headphone'}),/候補値/);
 await assert.rejects(()=>funcs.quickAudioWrite({target:'brightness',value:'200'}),/未対応/);
});
test('sound unsupported stops without writing',async()=>{
 const {funcs,requests}=mockHub({unsupportedSound:true});
 assert.deepEqual(await funcs.quickAudioRead(),{});
 await assert.rejects(()=>funcs.quickAudioWrite({target:'outputTerminal',value:'audioSystem'}),/候補値/);
 assert.ok(!requests.some(x=>x.method==='setSoundSettings'));
});
test('apps launch by actual app list, not hard-coded package IDs',async()=>{
 const {funcs,requests}=mockHub();
 const available=await funcs.quickInstalledApps();
 for(const key of ['youtube','netflix','prime','unext','proton'])assert.equal(available[key],true,key);
 const out=await funcs.quickLaunchApp('unext');
 assert.match(out.message,/起動要求/);
 const set=requests.filter(x=>x.method==='setActiveApp');
 assert.equal(set.length,1);assert.equal(set[0].params[0].uri,'com.example.test.app3');
 await assert.rejects(()=>funcs.quickLaunchApp('unknown'),/未登録/);
});
test('missing apps fail closed: no fallback to invented URIs',async()=>{
 const {funcs,requests}=mockHub({installed:['YouTube']});
 await assert.rejects(()=>funcs.quickLaunchApp('netflix'),/インストール済みアプリ一覧にありません/);
 assert.ok(!requests.some(x=>x.method==='setActiveApp'));
});
test('Proton VPN is app launch only; no false VPN on/off claim',async()=>{
 const {funcs,requests}=mockHub();
 const v=await funcs.quickLaunchApp('proton');
 assert.match(v.message,/アプリ起動要求/);
 assert.equal(requests.filter(x=>x.method==='setActiveApp').length,1);
 assert.ok(!source.includes('setVpnConnection'));
 assert.match(source,/VPN接続・解除の直接操作はまだ非対応/);
});
test('Fire TV HDMI3 is selected and verified; DMM app is never falsely launched',async()=>{
 const {funcs,requests}=mockHub();
 const o=await funcs.quickHDMI3();
 assert.match(o.message,/HDMI3をテレビ側で確認/);
 const change=requests.find(x=>x.method==='setPlayContent');
 assert.deepEqual(change.params,[{uri:'extInput:hdmi?port=3'}]);
 assert.equal(requests.some(x=>x.method==='setActiveApp'),false);
});
test('HDMI3 readback mismatch must be an error',async()=>{
 const {funcs}=mockHub({hdmiConfirmed:false});
 await assert.rejects(()=>funcs.quickHDMI3(),/入力を確認できません/);
});
test('broadcast TV uses Sony IRCC only when advertised',async()=>{
 const {funcs,requests}=mockHub();
 assert.match((await funcs.quickTVTuner()).message,/送信/);
 assert.ok(requests.some(x=>x.method==='irccTv'));
});
test('quickProbe is read-only and does not mutate TV',async()=>{
 const {funcs,requests}=mockHub();
 const p=await funcs.quickProbe();
 assert.equal(p.apps.netflix,true);
 assert.equal(p.sound.outputTerminal.value,'speaker');
 assert.ok(p.picture);
 assert.ok(requests.every(x=>!['setActiveApp','setPlayContent','setSoundSettings'].includes(x.method)));
});

test('ACTUAL rendered Scriptable WebView script parses and starts the remote buttons',()=>{
  const tick=String.fromCharCode(96);
  const start=source.indexOf('const html = '+tick);
  const end=source.indexOf('</html>'+tick,start);
  assert.ok(start>0&&end>start,'HTML template boundaries');
  const template=source.slice(start+'const html = '.length,end+'</html>'.length+1);
  const render=new Function('REMOTES','TV_ACTIONS','TV_DEFAULT','CROSS_NAV','SWIPE_THRESHOLD','makeButtons','LIGHT_BUTTONS','AC_BUTTONS','return '+template);
  const actions=[{action:'play',icon:'▶',label:'再生'},{action:'up',icon:'↑',label:'上'}];
  const html=render({tv:'scriptable://run'},actions,['play','up'],{up:'up',down:'up',left:'up',right:'up',center:'play'},24,()=>'',[],[]);
  const begin=html.indexOf('<script>'),finish=html.indexOf('</script>',begin);
  assert.ok(begin>0&&finish>begin,'rendered script boundaries');
  const runtime=html.slice(begin+8,finish);
  assert.doesNotThrow(()=>new Function(runtime),'the rendered HTML must have valid JS');
  const nodes=new Map();
  class Node{
    constructor(){this.children=[];this.textContent='';this.style={};this.classList={add(){},remove(){},toggle(){}};this.dataset={};this.previousElementSibling={tagName:'H2',before(){}};}
    set innerHTML(s){this._html=s;this.children=[]}
    get innerHTML(){return this._html||''}
    appendChild(node){this.children.push(node);return node}
    addEventListener(type,handler){this.handlers=this.handlers||{};this.handlers[type]=handler}
    setAttribute(){}
    getAttribute(){return 'test device'}
    remove(){}
    removeAttribute(){}
    append(...nodes){this.children.push(...nodes)}
    replaceChildren(...nodes){this.children=[...nodes]}
    before(){}
    after(){}
    insertBefore(node){return node}
    querySelector(key){this.queries ||= new Map();if(!this.queries.has(key))this.queries.set(key,new Node());return this.queries.get(key)}
    querySelectorAll(key){if(key==='.homeDevice')return ['tv','light','ac','floor'].map(id=>{const n=new Node();n.dataset.homeId=id;return n});if(key==='.home-fixed-keys')return [this.querySelector('row0'),this.querySelector('row1')];if(key==='button'){if(!this.children.length)this.children=Array.from({length:4},()=>new Node());return this.children}return []}
  }
  const document={
    getElementById(id){if(!nodes.has(id))nodes.set(id,new Node());return nodes.get(id)},
    createElement(){return new Node()},querySelector(key){return this.getElementById(key)},querySelectorAll(){return []},
    addEventListener(){},hidden:false
  };
  const window={location:{href:''},addEventListener(){}};
  const localStorage={getItem(){return null},setItem(){}};
  const launch=new Function('window','document','localStorage','setInterval','clearInterval','setTimeout','clearTimeout',
    runtime+'; return {showQuickStatus,quickModeButtons,quickAppButtons};');
  const ui=launch(window,document,localStorage,()=>1,()=>{},()=>1,()=>{});
  assert.ok(nodes.get('tvGrid').children.length>=2,'navigation buttons must render');
  assert.equal(nodes.get('modeBadge').textContent,'カーソル','mode must not stay 判定中');
  assert.equal(window.location.href,'','HOME startup must not dispatch a native action before explicit selection');
  assert.equal(nodes.get('tvAppScroll').children.length,8,'eight initial lower slots must render');
  ui.showQuickStatus({ok:true,quick:{
    picture:{entries:[{target:'pictureMode',value:'custom',available:true,
      options:['custom','standard'],min:null,max:null,step:null}],saved:{day:false},message:'読取成功'},
    sound:{soundMode:{available:true,value:'Standard',options:['Standard','Cinema']},
      outputTerminal:{available:true,value:'speaker',options:['speaker','audioSystem']}},
    apps:{youtube:true,netflix:true}
  }});
  assert.equal(nodes.get('quickPictureModes').children.length,2,'one-tap picture modes must appear');
  assert.equal(nodes.get('quickPictureModesPanel').children.length,2);
  assert.equal(nodes.get('quickSoundModes').children.length,2,'sound mode choices must appear');
  assert.equal(nodes.get('quickAudioOutputs').children.length,2,'audio output choices must appear');
  assert.equal(nodes.get('quickApps').children.length,5,'all app names must appear');
  ui.showQuickStatus({ok:true,quick:{apps:{youtube:true,netflix:true}}});
  assert.equal(nodes.get('quickSoundModes').children.length,2,'launching app must not clear sound choices');
  assert.equal(nodes.get('quickAudioOutputs').children.length,2,'launching app must not clear output choices');
  window.location.href='';
  nodes.get('quickPictureModes').children[1].handlers.click({
    preventDefault(){},stopPropagation(){}
  });
  assert.ok(window.location.href.includes('device=picture'),'picture click must dispatch native action');
  assert.ok(window.location.href.includes('pictureMode'),'picture click must preserve target');
});

test('existing 12-key adaptive cursor/playback switching remains BYTE-FOR-BYTE identical to v6.6',()=>{
  const original=fs.readFileSync(new URL('../scriptable/remote-widgets/picture-v66/YOS Remote Hub.js',import.meta.url),'utf8');
  const segments=[
    ['const TV_ACTIONS =','const LIGHT_BUTTONS ='],
    ['function makeTVKey(','function modeLabel('],
    ['function setMode(','function renderConfig('],
    ['function loadMode()','async function sonyJSON('],
    ['async function inferMode()','function walk(']
  ];
  for(const [start,end] of segments){
    const i=original.indexOf(start),j=original.indexOf(end,i+1);
    const k=source.indexOf(start),m=source.indexOf(end,k+1);
    assert.ok(i>=0&&j>i&&k>=0&&m>k,'required existing source segment: '+start);
    assert.equal(source.slice(k,m),original.slice(i,j),'do not change adaptive control: '+start);
  }
  assert.match(source,/const CROSS_NAV = \{ up:"up", left:"left", center:"confirm", right:"right", down:"down" \}/);
  assert.ok(!source.includes('カーソル操作</button>'));
  assert.ok(!source.includes('再生操作</button>'));
});

test('Sony TVs rejecting aggregate getSoundSettings still expose individual supported targets',async()=>{
 const {funcs,requests}=mockHub({aggregateSoundBlocked:true});
 const sound=await funcs.quickAudioRead();
 assert.equal(sound.soundMode.value,'Standard');
 assert.equal(sound.outputTerminal.value,'speaker');
 assert.ok(requests.some(x=>x.method==='getSoundSettings'&&x.params[0].target==='soundMode'));
 assert.ok(requests.some(x=>x.method==='getSoundSettings'&&x.params[0].target==='outputTerminal'));
});
test('HDMI3 asynchronous switching is read back before reporting success',async()=>{
 const {funcs,requests}=mockHub({delayedHDMI:true});
 const result=await funcs.quickHDMI3();
 assert.match(result.message,/HDMI3をテレビ側で確認/);
 assert.equal(requests.filter(x=>x.method==='getPlayingContentInfo').length,2);
});
test('quick UI partial update does not wipe audio selection after launching app',()=>{
 assert.match(source,/hasOwnProperty\.call\(result\.quick,"sound"\)/);
 assert.match(source,/hasOwnProperty\.call\(result\.quick,"apps"\)/);
});



test('six HOME widget pages use a single script, small widgets only open the page, no render-time device calls',()=>{
 const prefix=source.slice(0,source.indexOf('const CONFIG = {'));
 class Stack {
  constructor(){this.children=[]}
  addStack(){const item=new Stack();this.children.push(item);return item}
  addText(text){const item={text};this.children.push(item);return item}
  addSpacer(){}setPadding(){}centerAlignContent(){}
 }
 const Font={boldSystemFont:()=>1,systemFont:()=>1,mediumSystemFont:()=>1};
 const Color=function(){};
 const render=new Function('ListWidget','Color','Font',prefix+';return renderHomeWidget')(Stack,Color,Font);
 function urls(w){return [...(w.url?[w.url]:[]),...(w.children||[]).flatMap(urls)]}
 for(const [p,commands] of [['home',0],['tv',4],['light',4],['ac',4],['floor',2],['settings',0]]){
  const w=render(p,'medium'),small=render(p,'small');
  assert.match(w.url,/\/run\/YOS%20Remote%20Hub%20Quick%20TEST\?/);
  assert.ok(w.url.endsWith('widgetPage='+p));
  assert.equal(urls(w).filter(x=>x.includes('widgetAction=')).length,commands);
  assert.equal(urls(small).filter(x=>x.includes('widgetAction=')).length,0);
 }
 assert.match(render('__proto__','medium').url,/widgetPage=home$/);
 // Full script in widget context must finish before Keychain, WebView or any appliance API.
 const AsyncFunction=Object.getPrototypeOf(async function(){}).constructor;
 let shown=null,completed=0;
 return new AsyncFunction('config','args','ListWidget','Color','Font','Script',source)({runsInWidget:true,widgetFamily:'medium'},{widgetParameter:'tv'},Stack,Color,Font,{setWidget:w=>shown=w,complete:()=>completed++}).then(()=>{
  assert.ok(shown.url.endsWith('widgetPage=tv'));assert.equal(completed,1);
 });
});

test('HOME widget direct launch is allowlisted and executes immediately after glass initialization',()=>{
 const prefix=source.slice(0,source.indexOf('const CONFIG = {'));
 const launch=new Function(prefix+';return widgetLaunchHTML')();
 const sample='installGlassM3();';
 for(const p of ['tv','light','ac','floor'])assert.equal(launch(sample,p),sample+"homeShow('remote',"+JSON.stringify(p)+");");
 assert.equal(launch(sample,'settings'),sample+"homeShow('settings');");
 for(const p of ['home','__proto__','bad;code',''])assert.equal(launch(sample,p),sample);
 assert.throws(()=>launch(sample+sample,'tv'),/起動位置/);
});

test('HOME widget commands dispatch only visible tiles and floor uses verified state path',async()=>{
 const prefix=source.slice(0,source.indexOf('const CONFIG = {')),calls=[];
 const dispatch=new Function('sonyAction','runExisting','CONFIG','m3Change',prefix+';return widgetCommand')(
  async a=>calls.push(['tv',a]),async(n,a)=>calls.push([n,a]),
  {light:{actionScript:'L'},ac:{actionScript:'A'}},async(p,a)=>{calls.push([p,a]);return 'ok'});
 for(const a of ['home','back','volumeDown','volumeUp'])await dispatch('tv',a);
 for(const a of ['on','off','all','night'])await dispatch('light',a);
 for(const a of ['cool','dry','heat','stop'])await dispatch('ac',a);
 for(const a of ['on','off'])await dispatch('floor',a);
 assert.equal(calls.length,14);
 assert.deepEqual(calls.slice(-2),[['floor','on'],['floor','off']]);
 for(const [p,a] of [['tv','power'],['floor','toggle'],['home','run'],['settings','save'],['__proto__','on'],['light','']])await assert.rejects(dispatch(p,a),/未対応/);
 assert.equal(calls.length,14);
});

test('HOME native state read uses real Scriptable milliseconds and invalidates timer on either outcome',async()=>{
 const start=source.indexOf('async function m3ReadBounded('),end=source.indexOf('async function m3Snapshot(',start);
 for(const hangs of [false,true]){
  let expire,invalidations=0;
  const Timer={schedule(ms,repeat,cb){assert.equal(ms,6000);assert.equal(repeat,false);expire=cb;return{invalidate(){invalidations++}}}};
  const bounded=new Function('m3Read','Timer',source.slice(start,end)+';return m3ReadBounded')(async()=>hangs?new Promise(()=>{}):{state:'on'},Timer);
  const p=bounded('floor');
  if(hangs){expire();await assert.rejects(p,/時間切れ/)}else assert.equal((await p).state,'on');
  assert.equal(invalidations,1);
 }
});

test('floor uses existing alternate module, retries only stale reads and verifies one explicit power write',async()=>{
 const part=source.slice(source.indexOf('const FLOOR_HOST_KEY='),source.indexOf('const homeScenes='));
 let clients=0,reads=0,writes=0,actual=false,failRead=false,ignoreWrite=false,invalid=false;
 const Keychain={contains:()=>true,get:()=>'192.168.1.8'};
 const Timer={schedule(ms,repeat,cb){assert.ok([6000,10000,28000].includes(ms));assert.equal(repeat,false);return{invalidate(){}}}};
 async function query(q,retry){
  if(q.method==='get_device_info'){reads++;if(failRead){failRead=false;throw Error('stale')};return {result:{device_on:invalid?'false':actual}}}
  assert.equal(q.method,'set_device_info');assert.equal(retry,false);writes++;if(!ignoreWrite)actual=q.params.device_on;return {};
 }
 const importModule=name=>{
  if(name==='YOS Tapo H110 Core')return {};
  assert.equal(name,'リモコン/内部/Tapo共通');
  return {clientForHost:async host=>{assert.equal(host,'192.168.1.8');clients++;return {query}}};
 };
 const api=new Function('CONFIG','Keychain','Timer','importModule','homeClosed',part+';return {readFloor,controlFloor}')({floor:{key:'floor'}},Keychain,Timer,importModule,false);
 assert.equal((await api.readFloor()).on,false);assert.equal(clients,1);
 failRead=true;assert.equal((await api.readFloor()).on,false);assert.equal(clients,2);
 await api.controlFloor('off');assert.equal(writes,0);
 assert.equal((await api.controlFloor('on')).floor.on,true);assert.equal(writes,1);
 ignoreWrite=true;await assert.rejects(api.controlFloor('off'),/自動再送なし/);assert.equal(writes,2);
 invalid=true;await assert.rejects(api.controlFloor('off'),/状態を取得/);assert.equal(writes,2);assert.ok(reads>5);
});
test('floor timeout invalidates a late connection and never writes an appliance',async()=>{
 const part=source.slice(source.indexOf('const FLOOR_HOST_KEY='),source.indexOf('const homeScenes='));
 let expire,resolveClient,clients=0,writes=0,invalidations=0;
 const intervals=[];const Timer={schedule(ms,repeat,cb){intervals.push(ms);expire=cb;return{invalidate(){invalidations++}}}};
 const Keychain={contains:()=>true,get:()=>'192.168.1.8'};
 const client={query:async q=>{if(q.method==='set_device_info')writes++;return {result:{device_on:false}}}};
 const importModule=()=>({clientForHost:async()=>{clients++;return clients===1?new Promise(r=>resolveClient=r):client}});
 const api=new Function('CONFIG','Keychain','Timer','importModule','homeClosed',part+';return {readFloor,controlFloor}')({floor:{key:'floor'}},Keychain,Timer,importModule,false);
 const pending=api.controlFloor('on');expire();await assert.rejects(pending,/時間切れ/);resolveClient(client);await Promise.resolve();await Promise.resolve();
 assert.equal(writes,0);assert.equal((await api.readFloor()).on,false);assert.equal(clients,2);assert.equal(invalidations,2);assert.deepEqual(intervals,[28000,6000]);
});

test('HOME extra-large variants preserve the six original widget routes and expose only valid links',async()=>{
 const prefix=source.slice(0,source.indexOf('const CONFIG = {'));
 class Stack{constructor(){this.children=[]}addStack(){const s=new Stack();this.children.push(s);return s}addText(t){const a={text:t};this.children.push(a);return a}addSpacer(){}layoutVertically(){}centerAlignContent(){}setPadding(){}}
 const Font={boldSystemFont:()=>1,mediumSystemFont:()=>1,systemFont:()=>1};
 const links=w=>[...(w.url?[w.url]:[]),...(w.children||[]).flatMap(links)];
 const render=new Function('ListWidget','Color','Font',prefix+';return renderHomeWidget')(Stack,function(){},Font);
 for(const family of ['extraLargePortrait','extraLarge','large','medium','small'])for(const page of ['home','tv','devices','light','ac','floor','settings']){
  const w=render(page,family);assert.ok(links(w).every(u=>u.startsWith('scriptable:///run/YOS%20Remote%20Hub%20Quick%20TEST?')));
  if(family==='extraLargePortrait'&&page==='home')assert.equal(links(w).filter(u=>u.includes('widgetAction=scene-')).length,9);
  if(family==='extraLargePortrait'&&page==='devices')assert.ok(links(w).filter(u=>u.endsWith('widgetPage=devices')).length>=3);
  if(family==='small')assert.equal(links(w).filter(u=>u.includes('widgetAction=')).length,0);
 }
 assert.match(render(' TV ','extraLargePortrait').url,/widgetPage=tv$/);
 const guard=new Function(prefix+';return homeXLPanelRequestAllowed')();
 const q=(device,action,label='',n='1')=>({device,action,label,slot:'',n});
 for(const v of [q('homeRead','floor'),q('light','bright'),q('floor','brightness','73'),q('floor','temp','2700'),q('floor','color','240')])assert.equal(guard(v),true);
 for(const v of [q('home','run'),q('floor','configure'),q('floor','brightness','101'),q('floor','brightness','0'),q('floor','brightness','1.5'),q('light','on','','0')])assert.equal(guard(v),false);
});

 test('XL widget uses documented URL path and allowlisted native action IDs',()=>{
 const p=source.slice(0,source.indexOf('const CONFIG = {'));const {widgetURL,homeXLNativeAction}=new Function(p+';return {widgetURL,homeXLNativeAction}')();
 assert.equal(widgetURL('tv','volumeUp'),'scriptable:///run/YOS%20Remote%20Hub%20Quick%20TEST?widgetPage=tv&widgetAction=volumeUp');
 assert.deepEqual(homeXLNativeAction({id:'yos-home:tv:volumeUp'},'tv','extraLargePortrait'),{page:'tv',action:'volumeUp'});
 assert.deepEqual(homeXLNativeAction({id:'yos-home:floor:on'},'devices','extraLargePortrait'),{page:'floor',action:'on'});
 for(const id of ['yos-home:floor:configure','yos-home:home:scene-sleep','yos-home:tv:power','__proto__'])assert.equal(homeXLNativeAction({id},'devices','extraLargePortrait'),null);
});

test('XL native tiles keep separate navigation targets and enlarge the actual rendered icons',()=>{
 const prefix=source.slice(0,source.indexOf('const CONFIG = {'));
 class Stack{constructor(){this.children=[]}addStack(){const s=new Stack();this.children.push(s);return s}addText(text){const e={text};this.children.push(e);return e}addImage(){const e={};this.children.push(e);return e}addSpacer(){}layoutVertically(){}centerAlignContent(){}setPadding(){}setAction(label,opts){this.action=opts.id}}
 const Font={boldSystemFont:()=>1,mediumSystemFont:()=>1,systemFont:()=>1};
 const render=new Function('ListWidget','Color','Font','Size','SFSymbol',prefix+';return renderHomeWidget')(Stack,function(){},Font,function(w,h){this.width=w;this.height=h},{named:()=>({image:{}})});
 for(const [page,count,size] of [['home',8,38],['tv',16,29],['devices',13,25]]){
  const w=render(page,'extraLargePortrait'),nodes=[w];for(let j=0;j<nodes.length;j++)nodes.push(...(nodes[j].children||[]));
  const actions=nodes.filter(x=>x.action),links=nodes.filter(x=>x.url);
  assert.equal(actions.length,count);assert.ok(actions.every(x=>!x.url));assert.equal(new Set(actions.map(x=>x.action)).size,count);
  assert.ok(links.every(x=>x.url.startsWith('scriptable:///run/YOS%20Remote%20Hub%20Quick%20TEST?')));
  assert.ok(nodes.filter(x=>x.imageSize).every(x=>x.imageSize.width===size));
  if(page==='home'){assert.ok(links.some(x=>x.url.endsWith('widgetAction=scene-sleep')));for(const p of ['tv','devices','settings'])assert.ok(links.some(x=>x.url.endsWith('widgetPage='+p)))}
 }
});

// Explicit floor setup: authenticate/read before storing, bounded diagnostic, no secret or writes.
test('floor setup only persists after verified read and displays bounded sanitized failure',async()=>{
 const part=source.slice(source.indexOf('const FLOOR_HOST_KEY='),source.indexOf('async function controlFloor'));
 for(const mode of ['ok','fail','secret','missing','cancel','timeout','closed']){
  let stored='192.168.1.20',saved=0,probes=0,alerts=[];
  const Keychain={contains:()=>true,get:()=>stored,set:(k,v)=>{stored=v;saved++}};
  class Alert{addTextField(){}addAction(){}addCancelAction(){}textFieldValue(){return '192.168.1.21'}async presentAlert(){alerts.push(this.message);return mode==='cancel'?-1:0}}
  const Timer={schedule(ms,repeat,fn){assert.equal(ms,28000);assert.equal(repeat,false);if(mode==='timeout')fn();return{invalidate(){}}}};
  const mod={probeForHost:async(host,report)=>{probes++;report('KLAP認証開始');if(mode==='timeout')return new Promise(()=>{});if(mode==='fail')throw Error('ランプ接続失敗：KLAP認証開始 (HTTP 403)');if(mode==='secret')throw Error('private raw detail');return {client:{query(){}},raw:{result:{device_on:true}}}}};
  const fn=new Function('CONFIG','Keychain','Timer','Alert','importModule','homeClosed',part+';return configureFloor')({floor:{key:'floor'}},Keychain,Timer,Alert,()=>mode==='missing'?{}:mod,mode==='closed');
  const out=await fn();assert.equal(saved,mode==='ok'?1:0);assert.equal(stored,mode==='ok'?'192.168.1.21':'192.168.1.20');assert.equal(out.ok,mode==='ok'||mode==='cancel');assert.ok(!JSON.stringify({out,alerts}).includes('private raw detail'));if(mode==='fail')assert.match(out.message,/HTTP 403/);if(mode==='cancel')assert.equal(probes,0);
 }
});

test('shared core floor probe uses read-only KLAP and exposes only controlled stages',async()=>{
 const core=fs.readFileSync(new URL('../scriptable/remote-widgets/YOS Tapo H110 Core.js',import.meta.url),'utf8');const probe=core.slice(core.indexOf('async function probeForHost'),core.indexOf('async function fireFriendly'));
 for(const mode of ['ok','403','auth','crypto','missing','invalidState','invalidHost']){
  const requests=[];class Box{async init(){if(mode==='crypto')throw Error('hidden')}}
  class Client{async post(path){requests.push(path);if(mode==='403'&&path==='handshake1'){const e=Error('hidden');e.status=403;throw e}return {}}async query(q,retry){assert.equal(q.method,'get_device_info');assert.equal(retry,false);await this.post('handshake1');if(mode==='auth')throw Error('hidden');await this.post('handshake2');await this.post('request');return {result:{device_on:mode==='invalidState'?'false':true}}}}
  const fn=new Function('getCredentials','WebCryptoBox','KlapV2',probe+';return probeForHost')(()=>{if(mode==='missing')throw Error('hidden');return {user:'fake',pass:'fake'}},Box,Client);
  const expected={403:'KLAP認証開始 (HTTP 403)',auth:'KLAP認証応答照合',crypto:'暗号処理初期化',missing:'保存済み認証情報確認',invalidState:'状態応答検証',invalidHost:'IP確認'};
  if(mode==='ok'){const out=await fn('192.168.1.1');assert.equal(out.raw.result.device_on,true);assert.ok(!Object.hasOwn(out.client,'post'));assert.deepEqual(requests,['handshake1','handshake2','request'])}else await assert.rejects(fn(mode==='invalidHost'?'8.8.8.8':'192.168.1.1'),e=>e.message==='ランプ接続失敗：'+expected[mode]);
 }
});
