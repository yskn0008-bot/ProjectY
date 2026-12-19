// Variables used by Scriptable.
// icon-color: blue; icon-glyph: tv;
// YOS_SCRIPT_NAME: YOS HOME ジョイスティック TEST
// YOS Remote Hub — integrated isolated TEST; v6.6 four-device core retained
// YOS Remote Hub v6.6 — tap-first adaptive cross + reliable center gesture + top quick actions + user layout editor.
// Reliability rule: a center tap must always win over gesture convenience.
// Navigation: Above/Left/Play/Right/Below => Up/Left/OK/Right/Down.
// Playback: every slot keeps the user's configured button.
// Hybrid: Above/Below => Up/Down; Left/Play/Right keep configured media actions.
// Center swipe is handled directly by the real center button; no transparent overlay can swallow OK taps.
// Top safe-frame space is used for fixed Input/Home quick actions.
// Light brightness: tap stays one step; sustained hold uses two IR commands per round trip after the first step.


/* YOS HOME JOYSTICK R23.25 — separate local bookmarks and saved videos on TV remote; no appliance routing. */
/* YOS HOME JOYSTICK R23.20 — three-column compact flow, real editing slots. */
/* YOS HOME JOYSTICK R23.19 — real empty slots and compact five-column layout. */
/* YOS HOME JOYSTICK R23.18 — eight-direction cursor, serial cardinal IRCC commands. */
/* YOS HOME R23.17 (legacy action IDs across all widget pages); R23.13: exclusive native/URL bindings and direct explicit TV power; existing bindings retained. */
const widgetTile=(label,page,action,icon)=>[label,page,action,icon];
const widgetTV=[
 ['電源 入','on','power'],['電源 切','off','power'],['入力','input','rectangle.portrait.and.arrow.right'],['HDMI 3','hdmi3','tv'],
 ['戻る','back','arrow.uturn.backward'],['ホーム','home','house'],['クイック','quick','bolt'],['メニュー','menu','line.3.horizontal'],
 ['左','left','chevron.left'],['上','up','chevron.up'],['決定','confirm','circle'],['下','down','chevron.down'],['右','right','chevron.right'],
 ['巻戻し','rewind','backward.fill'],['再生','play','play.fill'],['一時停止','pause','pause.fill'],['早送り','fastForward','forward.fill'],['停止','stop','stop.fill'],
 ['音量−','volumeDown','speaker.minus'],['ミュート','mute','speaker.slash'],['音量＋','volumeUp','speaker.plus'],
 ['明るさ−','brightnessDown','sun.min'],['明るさ＋','brightnessUp','sun.max'],
 ['昼','presetDay','sun.max'],['夜','presetNight','moon'],['映画','presetMovie','film'],
 ['CH−','channelDown','chevron.down'],['CH＋','channelUp','chevron.up'],['前','prev','backward.end.fill'],['次','next','forward.end.fill'],
 ['シャープ−','sharpnessDown','minus'],['シャープ＋','sharpnessUp','plus'],['コントラスト−','contrastDown','minus'],['コントラスト＋','contrastUp','plus']
].map(([l,a,i])=>widgetTile(l,'tv',a,i));
const widgetLight=[['点灯','on','lightbulb'],['消灯','off','power'],['常夜灯','night','moon'],['全灯','all','sun.max'],['暗く','dark','minus'],['明るく','bright','plus']].map(([l,a,i])=>widgetTile(l,'light',a,i));
const widgetAC=[['冷房','cool','snowflake'],['除湿','dry','drop'],['暖房','heat','sun.max'],['停止','stop','stop.fill'],['温度−','tempDown','minus'],['温度＋','tempUp','plus'],['風量','fan','fan'],['風向','wind','wind']].map(([l,a,i])=>widgetTile(l,'ac',a,i));
const widgetFloor=[['点灯','on','lamp.floor'],['消灯','off','power'],['暗く','brightnessDown','minus'],['明るく','brightnessUp','plus'],['暖色','warm','sun.min'],['自然色','neutral','sun.max'],['昼光色','daylight','sun.max'],['青','blue','circle.fill'],['紫','purple','circle.fill']].map(([l,a,i])=>widgetTile(l,'floor',a,i));
const widgetScenes=[['外出','departure','door.left.hand.open'],['帰宅','arrival','house'],['就寝 ›','sleep','moon'],['起床','wake','sunrise'],['夜','night','moon.stars'],['映画','movie','film'],['リラックス','relax','cup.and.saucer'],['掃除','clean','sparkles'],['集中','focus','scope']].map(([l,a,i])=>widgetTile(l,'home','scene-'+a,i));
const widgetOpen=(label,page,icon)=>widgetTile(label+' ›',page,null,icon);
const widgetNav=[widgetOpen('テレビ','tv','tv'),widgetOpen('家電','devices','lightbulb'),widgetOpen('設定','settings','gearshape')];
const widgetPages={
 home:['YOS HOME','生活モード',widgetScenes],
 tv:['BRAVIA','テレビ',widgetTV],
 light:['天井照明','照明',widgetLight],
 ac:['エアコン','エアコン',widgetAC],
 floor:['フロアランプ','ランプ',widgetFloor],
 settings:['シーン設定','保存内容の編集',[]]
};
function yosIconAccent(kind,device,action){
 const a=String(action||"").toLowerCase();
 const scene={departure:"#AAB8D4",arrival:"#FFA16B",sleep:"#AC8CFF",wake:"#FFD05C",night:"#709BFF",movie:"#F58BCD",relax:"#E5B38B",clean:"#54D9F8",focus:"#5EE2A0"};
 const devices={tv:"#AC8CFF",light:"#FFD05C",ac:"#54D9F8",floor:"#FFA16B",settings:"#AAB8D4",devices:"#FFA16B",home:"#FFA16B"};
 if(kind==="scene"||a.startsWith("scene-"))return scene[a.replace(/^scene-/,"")]||"#FFA16B";
 if(kind==="open")return devices[device]||"#FFA16B";
 if(kind==="local")return a==="homecontrol"?"#FFA16B":a==="audio"?"#5EE2A0":"#FFD05C";
 if(kind==="preset")return "#FFD05C";
 if(kind==="feature")return "#AC8CFF";
 if(kind==="shortcut")return "#FFA16B";
 if(kind==="app"){
  if(/music|spotify|音楽|radiko|amazon music/.test(a))return "#5EE2A0";
  if(/youtube|netflix|prime video|fod|abema|apple tv|dmm|tver|disney|u-next|tsutaya|movie|ムービー|pictures|動画|映画|player/.test(a))return "#F58BCD";
  if(/テレビ|hdmi|broadcast/.test(a))return "#AC8CFF";
  if(/eco|省エネ|設定|vpn|store|ストア|連携/.test(a))return "#AAB8D4";
  return "#709BFF";
 }
 if(["power","on","off"].includes(a)||device==="ac"&&a==="stop")return "#FF7777";
 if(device==="light"||device==="ac"||device==="floor")return devices[device];
 if(["input","hdmi1","hdmi2","hdmi3","hdmi4","broadcast"].includes(a))return "#AC8CFF";
 if(["rewind","play","pause","fastforward","stop","prev","next"].includes(a))return "#54D9F8";
 if(a.includes("volume")||a==="mute")return "#5EE2A0";
 if(a.includes("brightness")||a.includes("sharpness")||a.includes("contrast")||a.startsWith("preset")||a==="pictureoff")return "#FFD05C";
 return "#709BFF";
}
function yosManualAccent(color){
 return ({sand:"#FFD05C",sky:"#709BFF",mint:"#5EE2A0",lilac:"#AC8CFF",rose:"#F58BCD",cyan:"#54D9F8",orange:"#FFA16B",coral:"#FF7777",indigo:"#9CA6FF",slate:"#AAB8D4"})[color]||"";
}
const yosSlotAllow={"tv":["power","input","home","quick","menu","back","up","down","left","right","confirm","volumeDown","mute","volumeUp","channelDown","channelUp","rewind","play","fastForward","pause","stop","prev","next","pictureOff","on","off","brightnessDown","brightnessUp","sharpnessDown","sharpnessUp","contrastDown","contrastUp"],"light":["on","off","all","bright","dark","night"],"ac":["cool","dry","heat","stop","tempDown","tempUp","fan","wind"],"floor":["on","off"]};
const yosSlotPresets=["day","night","movie","extra1","extra2","extra3","extra4","extra5"];
function sharedWidgetRecord(){
 const core=unifiedSlots(yosSlotAllow,yosSlotPresets);
 const record=homeLayoutStore(core,Keychain).read();
 return {layout:record.value?.layout||core.initial(null),flick:record.value?.flick||{pad:"middle",bars:"default"},raw:record.raw};
}
function sharedSlotId(area,index,slot){return "yos-shared:"+area+":"+index+":"+encodeURIComponent(JSON.stringify(slot))}
function sharedSlotResolve(id){
 if(typeof id!=="string"||id.length>1500)return null;
 const m=/^yos-shared:(upper|lower):(0|[1-9][0-9]*):(.+)$/.exec(id);if(!m)return null;
 const [,area,n]=m,index=Number(n);
 try{const slot=sharedWidgetRecord().layout[area][index];if(!slot||sharedSlotId(area,index,slot)!==id)return null;return {area,index,slot,id}}catch(_){return null}
}
function sharedWidgetTile(slot,area,index){
 const remoteLabels={power:["電源","power"],home:["TVホーム","house"],input:["入力","rectangle.portrait.and.arrow.right"],quick:["クイック","bolt"],menu:["メニュー","line.3.horizontal"],back:["戻る","arrow.uturn.backward"],up:["上","chevron.up"],down:["下","chevron.down"],left:["左","chevron.left"],right:["右","chevron.right"],confirm:["決定","circle"],pictureOff:["画面消","moon"],channelUp:["CH＋","chevron.up"],channelDown:["CH−","chevron.down"]};
 const locals={mediaBookmarks:["ブックマーク","bookmark"],mediaVideos:["保存動画","play.rectangle"],homeControl:["家電ホーム","house"],audio:["音声出力","headphones"],presets:["画質プリセット","slider.horizontal.3"],guide:["画質の見本","book"],saved:["保存画質","star"],editor:["画質調整","slider.horizontal.3"]};
 const custom={power:"power",home:"house",tv:"tv",sun:"sun.max",moon:"moon",lamp:"lamp.floor",snow:"snowflake",play:"play.fill",stop:"stop.fill",volume:"speaker.wave.2",star:"star",film:"film",bolt:"bolt",shortcut:"arrow.up.right"};
 if(!slot)return ["","tv",null,"",null,"#888888"];
 let label,icon;
 if(slot.kind==="remote"){const tile=[...widgetTV,...widgetLight,...widgetAC,...widgetFloor].find(x=>x[1]===slot.device&&x[2]===slot.action);[label,icon]=tile?[tile[0],tile[3]]:(slot.device==="tv"?remoteLabels[slot.action]:null)||[slot.action,"circle"];if(slot.device!=="tv")label=widgetPages[slot.device][0]+" "+label}
 else if(slot.kind==="local"){[label,icon]=locals[slot.id]||[slot.id,"circle"]}
 else if(slot.kind==="url"){label=slot.title;icon="link"}
 else if(slot.kind==="feature"){label=slot.id==="broadcast"?"テレビ放送":"HDMI "+slot.id.slice(-1);icon="tv"}
 else if(slot.kind==="preset"){label=({day:"昼",night:"夜",movie:"映画"})[slot.id]||"追加"+slot.id.slice(-1);icon=({day:"sun.max",night:"moon",movie:"film"})[slot.id]||"star"}
 else if(slot.kind==="scene"){const tile=widgetScenes.find(x=>x[2]==="scene-"+slot.mode);label=tile?.[0]||slot.mode;icon=tile?.[3]||"moon"}
 else{label=slot.title||slot.name;icon=slot.kind==="app"?({"#5EE2A0":"music.note","#F58BCD":"play.rectangle","#AC8CFF":"tv","#AAB8D4":"slider.horizontal.3","#709BFF":"globe"})[yosIconAccent("app",null,slot.title)]||"square.grid.2x2":"arrow.up.right"}
 if(slot.label)label=slot.label;if(custom[slot.icon])icon=custom[slot.icon];
 return [label,"tv",null,icon,{id:sharedSlotId(area,index,slot),kind:slot.kind,local:slot.id,shortcut:slot.kind==="shortcut",sleep:slot.kind==="scene"&&slot.mode==="sleep"},yosManualAccent(slot.color)||yosIconAccent(slot.kind,slot.device,slot.action||slot.id||slot.mode||slot.title||slot.name)];
}
function sharedWidgetRows(family,pageNum){
 const {layout,flick}=sharedWidgetRecord();
 const row=(area,ids)=>ids.map(i=>sharedWidgetTile(layout[area][i],area,i));
 const ids=[[20,21,22,23,24,29],[8,9,10,11,18,27],[0,1,2,3,16,25],[4,5,6,7,17,26],[12,13,14,15,19,28]];
 let rows=ids.map(a=>row("upper",layout.upper[a[5]]?a:layout.upper[a[4]]?a.slice(0,5):a.slice(0,4)));
 const fixed=action=>{const t=widgetTV.find(x=>x[2]===action);if(!t)throw Error("未定義の操作");return [...t,{id:"yos-home:tv:"+action,kind:"fixed",fixed:true},yosIconAccent("remote","tv",action)]};
 // The gesture surface is represented by five ordinary direction buttons in widgets.
 const padIndex=({top:2,middle:3,bottom:4,controls:0,media:1,keys:2,volume:3,quick:4,end:5})[flick.pad]??3;
 rows.splice(padIndex,0,["left","up","confirm","down","right"].map(fixed));
 for(let i=0;i<layout.lower.length;i+=5){const a=Array.from({length:layout.lower[i+4]?5:4},(_,n)=>i+n);if(a.some(j=>layout.lower[j]))rows.push(row("lower",a))}
 // Retain the previous widget-only functions, after the shared layout.
 const included=new Set([...layout.upper,...layout.lower].filter(x=>x?.kind==="remote"&&x.device==="tv").map(x=>x.action));
 for(const a of ["left","up","confirm","down","right"])included.add(a);
 for(const x of [...layout.upper,...layout.lower]){if(x?.kind==="feature"&&x.id==="hdmi3")included.add("hdmi3");if(x?.kind==="preset"&&["day","night","movie"].includes(x.id))included.add("preset"+x.id[0].toUpperCase()+x.id.slice(1))}
 const missing=widgetTV.filter(x=>!included.has(x[2])).map(x=>fixed(x[2]));
 for(let i=0;i<missing.length;i+=4)rows.push(missing.slice(i,i+4));
 rows=rows.flatMap(r=>r.length===6?[r.slice(0,3),r.slice(3)]:[r]);
 // Small widgets cannot fit four/five buttons in one row with readable labels.
 if(family==="small")rows=rows.flatMap(r=>Array.from({length:Math.ceil(r.length/2)},(_,i)=>r.slice(i*2,i*2+2)));
 const per=family==="extraLargePortrait"?8:family==="extraLarge"?6:family==="large"?6:2;
 const pages=Math.max(1,Math.ceil(rows.length/per)),page=Math.min(Math.max(1,pageNum||1),pages);
 return {groups:[{title:"",accent:"#E8BE7A",rows:rows.slice((page-1)*per,page*per)}],page,pages};
}
function widgetSharedPage(raw){const m=typeof raw==="string"?/^tv(?::([1-9][0-9]?))?$/.exec(raw.trim().toLowerCase()):null;return m?Number(m[1]||1):0}
function sharedWidgetCommandURL(id){return widgetURL("tv")+"&widgetSlot="+encodeURIComponent(id)}
function sharedWidgetNativeKind(meta){return meta&&meta.kind!=="local"&&!meta.shortcut}
function widgetPageValid(page){return typeof page==='string'&&Object.prototype.hasOwnProperty.call(widgetPages,page)}
function widgetPageName(raw){const p=typeof raw==='string'?raw.trim().toLowerCase():'';return widgetSharedPage(p)?'tv':p==='devices'||widgetPageValid(p)?p:'home'}
function widgetURL(page,action){
 return 'scriptable:///run/'+encodeURIComponent(typeof Script!=='undefined'&&typeof Script.name==='function'?Script.name():'BRAVIA R12 家電ウィジェット')+'?widgetPage='+encodeURIComponent(page)+(action?'&widgetAction='+encodeURIComponent(action):'');
}
const widgetNativeFamilies=['small','medium','large','extraLarge','extraLargePortrait'];
function homeXLSize(family,page){return ['extraLarge','extraLargePortrait'].includes(family)||family==='large'&&page==='devices'}
function widgetPick(source,keys){return keys.map(key=>{const item=source.find(x=>x[2]===key);if(!item)throw Error('未定義ウィジェット操作');return item})}
function widgetGroups(page,family){
 const small=family==='small',medium=family==='medium',xl=homeXLSize(family,page);
 const group=(title,accent,rows)=>({title,accent,rows});
 const rows=(source,sets)=>sets.map(set=>widgetPick(source,set));
 if(page==='home'){
  if(small)return [group('','#E8BE7A',rows(widgetScenes,[['scene-departure','scene-arrival'],['scene-wake','scene-night']]))];
  if(medium)return [group('','#E8BE7A',rows(widgetScenes,[['scene-departure','scene-arrival','scene-wake'],['scene-night','scene-movie','scene-relax']]))];
  return [group('','#E8BE7A',[...rows(widgetScenes,[['scene-departure','scene-arrival','scene-sleep'],['scene-wake','scene-night','scene-movie'],['scene-relax','scene-clean','scene-focus']]),widgetNav])];
 }
 if(page==='tv'){
  if(small)return [group('','#E8BE7A',rows(widgetTV,[['volumeDown','volumeUp'],['on','off']]))];
  if(medium)return [group('','#E8BE7A',rows(widgetTV,[['on','off','home','back'],['volumeDown','mute','volumeUp','play']]))];
  const base=rows(widgetTV,[['on','off','input','hdmi3'],['back','home','quick','menu'],['left','up','confirm','down','right'],['rewind','play','pause','fastForward','stop'],['volumeDown','mute','volumeUp'],['brightnessDown','brightnessUp','presetDay','presetNight','presetMovie']]);
  if(xl)base.push(...rows(widgetTV,[['channelDown','channelUp','prev','next'],['sharpnessDown','sharpnessUp','contrastDown','contrastUp']]));
  return [group('','#E8BE7A',base)];
 }
 if(page==='light'){
  return [group('','#FFD18D',rows(widgetLight,small?[['on','off'],['dark','bright']]:[['on','off','night','all'],['dark','bright']]))];
 }
 if(page==='ac'){
  return [group('','#A4E2F5',rows(widgetAC,small?[['cool','heat'],['dry','stop']]:[['cool','dry','heat','stop'],['tempDown','tempUp','fan','wind']]))];
 }
 if(page==='floor'){
  return [group('','#D9B6FF',rows(widgetFloor,small?[['on','off'],['brightnessDown','brightnessUp']]:medium?[['on','off','brightnessDown','brightnessUp'],['warm','neutral','blue','purple']]:[['on','off','brightnessDown','brightnessUp'],['warm','neutral','daylight','blue','purple']]))];
 }
 if(page==='devices'){
  if(small||medium){
   const label=(item,name)=>[name,item[1],item[2],item[3]];
   const ac=widgetPick(widgetAC,['cool','stop']).map((x,i)=>label(x,['冷房','AC停止'][i]));
   const light=widgetPick(widgetLight,['on','off']).map((x,i)=>label(x,['照明 入','照明 切'][i]));
   const floor=widgetPick(widgetFloor,['on','off']).map((x,i)=>label(x,['ランプ 入','ランプ 切'][i]));
   return [group('','#FFD18D',small?[light,ac]:[light.concat(ac),floor])];
  }
  return [
   group('エアコン','#A4E2F5',rows(widgetAC,[['cool','dry','heat','stop'],['tempDown','tempUp','fan','wind']])),
   group('天井照明','#FFD18D',rows(widgetLight,[['on','off','night','all'],['dark','bright']])),
   group('フロアランプ','#D9B6FF',rows(widgetFloor,[['on','off','brightnessDown','brightnessUp'],['warm','neutral','daylight','blue','purple']]))
  ];
 }
 return [group('','#E8BE7A',[[widgetOpen('設定を開く','settings','gearshape')]])];
}
// Widget-only layout preferences; the remote layout and all device settings remain untouched.
function widgetLayoutId(tile){return tile[1]+":"+String(tile[2]??"open")}
function widgetLayoutKey(page,family){return "yos.home.widget.layout.v1."+page+"."+family}
function widgetLayoutInitial(groups){return groups.map(g=>g.rows.flat().map(widgetLayoutId))}
function widgetLayoutValid(groups,order){
 const defaults=widgetLayoutInitial(groups);
 return Array.isArray(order)&&order.length===defaults.length&&defaults.every((a,i)=>Array.isArray(order[i])&&order[i].length===a.length&&new Set(order[i]).size===a.length&&order[i].every(x=>typeof x==="string"&&a.includes(x)));
}
function widgetLayoutRead(page,family){
 const groups=widgetGroups(page,family),key=widgetLayoutKey(page,family);let raw=null;
 try{if(Keychain.contains(key))raw=Keychain.get(key)}catch(_){}
 let order;try{order=JSON.parse(raw)}catch(_){}
 return {raw,order:widgetLayoutValid(groups,order)?order:widgetLayoutInitial(groups)};
}
function widgetLayoutApply(groups,order){
 if(!widgetLayoutValid(groups,order))return groups;
 return groups.map((g,i)=>{const byId=new Map(g.rows.flat().map(x=>[widgetLayoutId(x),x]));let n=0;return {...g,rows:g.rows.map(row=>row.map(()=>byId.get(order[i][n++])))}})
}
function widgetLayoutSave(page,family,base,order){
 const groups=widgetGroups(page,family),key=widgetLayoutKey(page,family);
 if(!widgetLayoutValid(groups,order))throw Error("不正な配置です");
 if(widgetLayoutRead(page,family).raw!==base)throw Error("配置が変更されています。開き直してください");
 const raw=JSON.stringify(order);Keychain.set(key,raw);
 if(Keychain.get(key)!==raw)throw Error("保存を確認できません");
 return raw;
}
function widgetLayoutURL(page,family){return widgetURL(page)+"&widgetEdit=1&widgetFamily="+encodeURIComponent(family)}
function widgetLayoutEditorJS(){
 const model=JSON.parse(document.getElementById("model").textContent);
 let order=model.order.map(a=>a.slice()),selected=null,busy=false,seq=0;
 const root=document.getElementById("rows"),status=document.getElementById("status"),save=document.getElementById("save"),reset=document.getElementById("reset");
 function draw(){
  root.replaceChildren();
  model.groups.forEach((g,gi)=>{
   if(g.title){const h=document.createElement("h2");h.textContent=g.title;root.append(h)}
   const entries=new Map(g.rows.flat().map(t=>[t[1]+":"+String(t[2]??"open"),t[0]]));let n=0;
   g.rows.forEach(row=>{const line=document.createElement("div");line.className="line";line.style.gridTemplateColumns="repeat("+row.length+",minmax(0,1fr))";
    row.forEach(()=>{const pos=n++,b=document.createElement("button");b.textContent=entries.get(order[gi][pos]);b.className="tile";b.disabled=busy;b.setAttribute("aria-pressed",String(selected?.gi===gi&&selected.pos===pos));b.onclick=()=>{
     if(busy)return;
     if(selected?.gi===gi&&selected.pos!==pos){const old=order[gi][selected.pos];order[gi][selected.pos]=order[gi][pos];order[gi][pos]=old;selected=null;status.textContent="未保存の変更"}
     else selected=selected?.gi===gi&&selected.pos===pos?null:{gi,pos};
     draw();
    };line.append(b)});root.append(line)});
  });
  save.disabled=busy||JSON.stringify(order)===JSON.stringify(model.order);reset.disabled=busy;
 }
 reset.onclick=()=>{if(busy)return;order=model.groups.map(g=>g.rows.flat().map(t=>t[1]+":"+String(t[2]??"open")));selected=null;status.textContent="初期配置（未保存）";draw()};
 save.onclick=()=>{if(busy||save.disabled)return;busy=true;selected=null;draw();status.textContent="保存中";window.location.href="/save?data="+encodeURIComponent(JSON.stringify({base:model.raw,order,n:++seq}))};
 window.layoutReply=(r)=>{busy=false;if(r.ok){model.raw=r.raw;model.order=order.map(a=>a.slice());status.textContent="保存済み。ホーム画面の ↻ で更新"}else status.textContent=r.message||"保存できませんでした";draw()};
 draw();
}
function widgetLayoutEditorHTML(page,family){
 const record=widgetLayoutRead(page,family),title=page==="devices"?"家電コントロール":widgetPages[page][0];
 const model=JSON.stringify({groups:widgetGroups(page,family),...record}).replace(/</g,"\\u003c");
 return '<!doctype html><html lang="ja"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><meta charset="utf-8"><style>*{box-sizing:border-box}body{margin:0;background:#000;color:#fff;font:15px -apple-system,BlinkMacSystemFont,sans-serif;padding:74px 16px 26px}h1{font-size:24px;margin:0 0 6px}h2{font-size:15px;color:#e8be7a;margin:16px 0 5px}p{color:#b8b4ad;margin:4px 0 12px}.line{display:grid;gap:5px;margin:5px 0}button{font:inherit;color:#fff;border:1px solid transparent;border-radius:10px;background:#111113;min-height:46px;padding:7px 3px;overflow-wrap:anywhere}.tile[aria-pressed=true]{background:#1A2436;color:#709BFF;border-color:#709BFF}.actions{display:flex;gap:8px;margin-top:14px}.actions button{flex:1}#save{background:#e8be7a;color:#111;font-weight:700}button:disabled{opacity:.45}</style><h1>'+title+'　配置編集</h1><p>2つのボタンをタップして入れ替え。同じ家電グループ内で変更できます。</p><div id="rows"></div><div class="actions"><button id="reset">初期配置</button><button id="save">保存</button></div><p id="status" role="status"></p><script type="application/json" id="model">'+model+'</script><script>('+widgetLayoutEditorJS.toString()+')()</script></html>';
}
async function presentWidgetLayoutEditor(page,family){
 const editor=new WebView();let last=0;
 editor.shouldAllowRequest=request=>{
  const url=String(request.url||"");
  if(!url.startsWith("https://yos-widget-layout.local/save?data="))return url==="about:blank"||url==="https://yos-widget-layout.local/"||url==="https://yos-widget-layout.local";
  let reply;
  try{const q=JSON.parse(decodeURIComponent(url.split("?data=")[1]));if(!Number.isSafeInteger(q.n)||q.n<=last)throw Error("重複操作");last=q.n;reply={ok:true,raw:widgetLayoutSave(page,family,q.base,q.order)}}
  catch(e){reply={ok:false,message:String(e.message||e)}}
  editor.evaluateJavaScript("layoutReply("+JSON.stringify(reply)+")").catch(()=>{});return false;
 };
 await editor.loadHTML(widgetLayoutEditorHTML(page,family),"https://yos-widget-layout.local/");await editor.present(true);
}
function visibleWidgetControls(page,family){
 return widgetGroups(widgetPageName(page),family).flatMap(g=>g.rows.flat());
}
function widgetActionReference(raw){const m=typeof raw?.id==='string'?/^yos-home:(home|tv|ac|light|floor):([A-Za-z0-9-]+)$/.exec(raw.id):null;return m?{page:m[1],action:m[2]}:null}
function homeXLNativeAction(raw,page,family){
 const ref=widgetActionReference(raw);
 if(!ref||!widgetNativeFamilies.includes(family)||ref.action==='scene-sleep')return null;
 return visibleWidgetControls(page,family).some(x=>x[1]===ref.page&&x[2]===ref.action)?ref:null;
}
function widgetAllowedCommand(page,action){
 return widgetPageValid(page)&&typeof action==='string'&&widgetPages[page][2].some(e=>e[1]===page&&e[2]===action);
}
// Widget action identity includes the rendered page and family. Older cached IDs are accepted only with known context.
function widgetActionID(raw,family,id){
 const p=widgetSharedPage(raw)?'tv:'+widgetSharedPage(raw):widgetPageName(raw);
 return 'yos-v2|'+p+'|'+family+'|'+id;
}
function widgetActionContext(raw,family,action){
 if(typeof action?.id!=='string'||!action.id)return null;
 const m=/^yos-v2\|(home|devices|light|ac|floor|settings|tv:[1-9][0-9]?)\|(small|medium|large|extraLarge|extraLargePortrait)\|(.+)$/.exec(action.id);
 if(!m){
  if(action.id.startsWith('yos-v2|')||!widgetNativeFamilies.includes(family))return null;
  return {raw,family,action};
 }
 const [,p,f,id]=m;
 if(family&&family!==f)return null;
 if(typeof raw==='string'&&raw.trim()&&widgetActionID(raw,f,id)!==action.id)return null;
 return {raw:p,family:f,action:{...action,id}};
}
function widgetNativeResolve(context){
 if(!context)return null;
 const {raw,family,action}=context;
 return widgetSharedPage(raw)?sharedNativeRequest(action,raw,family):homeXLNativeAction(action,widgetPageName(raw),family);
}
function renderHomeWidget(raw,family,status=''){
 const page=widgetPageName(raw),small=family==='small',medium=family==='medium',xl=homeXLSize(family,page),portrait=family==='extraLargePortrait',accessory=!widgetNativeFamilies.includes(family);
 let shared=null,layoutProblem=false;
 if(page==="tv"&&!accessory){try{shared=sharedWidgetRows(family,widgetSharedPage(raw))}catch(_){layoutProblem=true}}
 const groups=shared?.groups||(layoutProblem?[]:widgetLayoutApply(widgetGroups(page,family),widgetLayoutRead(page,family).order)),title=page==='devices'?'家電コントロール':widgetPages[page][0];
 const w=new ListWidget(),fg='#FFFFFF',muted='#9999A3';
 w.backgroundColor=new Color('#000000');w.setPadding(small?8:10,small?8:12,small?8:10,small?8:12);
 function txt(st,s,size=12,color=fg,bold=false){const t=st.addText(s);t.font=bold?Font.boldSystemFont(size):Font.mediumSystemFont(size);t.textColor=new Color(color);t.lineLimit=1;t.minimumScaleFactor=.55;return t}
 const head=w.addStack();head.centerAlignContent();txt(head,title+(shared&&shared.pages>1?" "+shared.page+"/"+shared.pages:""),small?14:portrait?24:18,fg,true);head.addSpacer();
 if(!small){
  if(!accessory&&page!=="settings"){const edit=head.addStack();edit.url=shared?widgetURL("tv")+"&widgetRemoteEdit=1":widgetLayoutURL(page,family);txt(edit,"配置",10,"#E8BE7A");head.addSpacer(5);if(typeof head.addRefreshButton==="function"){head.addRefreshButton("↻");head.addSpacer(5)}}
  if(!accessory&&page!=="home"){const home=head.addStack();home.url=widgetURL("home");txt(home,"⌂ HOME",10,"#FFB879",true);head.addSpacer(5)}
  const detail=head.addStack();detail.url=widgetURL(page==="devices"?"home":page);txt(detail,"詳細 ›",10,"#E8BE7A");
 }
 if(accessory){w.url=widgetURL(page);txt(w,'タップして開く',10,muted);return w}
 if(layoutProblem){w.url=widgetURL("tv");txt(w,"配置読込エラー・詳細で確認",10,muted);return w}
 if(status){w.addSpacer(2);txt(w,status,small?9:10,muted)}
 w.addSpacer(small?4:6);
 let fallback=false;
 const rowCount=groups.reduce((n,g)=>n+g.rows.length,0);
 const height=small?36:medium?38:portrait?Math.max(36,Math.min(86,Math.floor((530-20*groups.filter(g=>g.title).length-(rowCount-1)*4)/rowCount))):xl&&family==='extraLarge'?Math.max(26,Math.min(48,Math.floor((260-16*groups.filter(g=>g.title).length)/rowCount))):Math.max(26,Math.min(52,Math.floor((245-16*groups.filter(g=>g.title).length-(rowCount-1)*4)/rowCount)));
 const iconSize=small||medium?13:height>=62?27:height>=44?18:13;
 for(const [gi,g] of groups.entries()){
  if(g.title){txt(w,g.title,portrait?15:12,g.accent,true);w.addSpacer(3)}
  for(let ri=0;ri<g.rows.length;ri++){
   const row=w.addStack();row.spacing=4;row.centerAlignContent();
   for(const [label,p,a,icon,meta,tint] of g.rows[ri]){
    const c=row.addStack();c.layoutVertically();c.centerAlignContent();c.backgroundColor=new Color('#111113');c.borderWidth=0;c.cornerRadius=small?8:10;c.setPadding(2,3,2,3);
    if(typeof Size!=='undefined')c.size=new Size(0,height);
    const id=meta?.id||'yos-home:'+p+':'+a,native=meta?sharedWidgetNativeKind(meta):a&&homeXLNativeAction({id},page,family);
    if(shared&&!meta){c.backgroundColor=new Color("#111113");c.borderWidth=0;c.addSpacer();continue}
    const actionId=id;
    // Bind only one interaction path; URL is installed only if native binding fails.
    const fallbackURL=meta&&!meta.fixed?sharedWidgetCommandURL(meta.id):widgetURL(p,a);
    if(native&&typeof c.setAction!=='function'&&typeof c.addButton==='function'){
     try{c.addSpacer();c.addButton(label,{id:actionId});c.addSpacer();continue}catch(_){}
    }
    c.addSpacer();const ir=c.addStack();ir.addSpacer();
    if(typeof SFSymbol!=='undefined'&&typeof Size!=='undefined'){try{const im=ir.addImage(SFSymbol.named(icon).image);im.tintColor=new Color((tint||yosIconAccent(a?'remote':'open',p,a)));im.imageSize=new Size(iconSize,iconSize)}catch(_){txt(ir,'•',iconSize,(tint||yosIconAccent(a?'remote':'open',p,a)),true)}}else txt(ir,'•',iconSize,(tint||yosIconAccent(a?'remote':'open',p,a)),true);
    ir.addSpacer();if(height>=36)c.addSpacer(2);
    const tr=c.addStack();tr.addSpacer();txt(tr,label,small?10:portrait?12:11);tr.addSpacer();c.addSpacer();
    let bound=false;
    if(native&&typeof c.setAction==='function'){try{c.setAction(label,{id:actionId});bound=true}catch(_){}}
    if(!bound&&!small)c.url=fallbackURL;
    if(native&&!bound&&small)fallback=true;
   }
   if(ri+1<g.rows.length)w.addSpacer(4);
  }
  if(gi+1<groups.length)w.addSpacer(portrait?8:5);
 }
 if(small){w.url=widgetURL(page==="devices"?"home":page);if(fallback){w.addSpacer(2);txt(w,'詳細画面で操作',9,'#E8BE7A')}}
 return w;
}

function homeXLPanelJS(){
 const $=id=>document.getElementById(id);
 let pending=null,locked=false,seq=0,timer=null;
 function busy(on){for(const el of document.querySelectorAll('button,input'))el.disabled=on}
 function request(device,action,label=''){
  if(locked||pending)return;
  pending={device,action};busy(true);$('message').textContent='処理中…';
  timer=setTimeout(()=>{locked=true;busy(true);$('message').textContent='応答未確認。自動再送しません。画面を閉じて確認してください。'},25000);
  window.location.href='/__action?device='+encodeURIComponent(device)+'&action='+encodeURIComponent(action)+'&label='+encodeURIComponent(label)+'&slot=&n='+ ++seq;
 }
 window.nativeResult=function(result){
  if(!pending||locked)return;
  clearTimeout(timer);const p=pending;pending=null;busy(false);
  if(!result||result.ok===false){$('message').textContent='未確認：'+String(result?.message||'通信失敗');if(p.device==='floor'||p.action==='floor')$('floorState').textContent='応答未確認';return}
  if(result.floor){const state=result.floor;$('floorState').textContent=state.ready&&typeof state.on==='boolean'?(state.on?'点灯中':'消灯中'):'状態未確認';if(state.ready&&state.brightnessKnown===true&&Number.isInteger(state.brightness)&&state.brightness>=1&&state.brightness<=100){$('floorSlider').value=String(state.brightness);$('floorValue').textContent='実測 '+state.brightness+'%'}else{$('floorValue').textContent='明るさ未確認'}}
  if(p.device==='ac')$('acState').textContent='指示送信・ハブ記録と実動作は別';
  if(p.device==='light')$('lightState').textContent='指示送信・実状態未確認';
  $('message').textContent='結果を受信しました';
 };
 for(const el of document.querySelectorAll('[data-device]'))el.addEventListener('click',()=>request(el.dataset.device,el.dataset.action,el.dataset.value||''));
 const light=$('lightSlider'),floor=$('floorSlider');
 const cancelled=new WeakSet();
 for(const el of [light,floor]){
  el.addEventListener('pointerdown',()=>cancelled.delete(el));
  el.addEventListener('keydown',()=>cancelled.delete(el));
  el.addEventListener('pointercancel',()=>{cancelled.add(el);if(el===light){el.value='0';$('lightValue').textContent='相対調整'}else{$('floorValue').textContent='取消・未送信'}});
 }
 light.addEventListener('input',()=>{$('lightValue').textContent=Number(light.value)<0?'暗く':Number(light.value)>0?'明るく':'調整'});
 light.addEventListener('change',()=>{if(cancelled.has(light))return;const n=Number(light.value);light.value='0';$('lightValue').textContent='相対調整';if(n!==0)request('light',n<0?'dark':'bright')});
 floor.addEventListener('input',()=>{$('floorValue').textContent='指定 '+floor.value+'%'});
 floor.addEventListener('change',()=>{if(cancelled.has(floor))return;const n=Number(floor.value);if(Number.isInteger(n)&&n>=1&&n<=100)request('floor','brightness',String(n))});
 $('refresh').addEventListener('click',()=>request('homeRead','floor'));
 request('homeRead','floor');
}

function homeXLDeviceHTML(){
 return `<!doctype html><html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><style>
 *{box-sizing:border-box}body{margin:0;color:#eef2ff;background:linear-gradient(150deg,#111724,#172238 70%,#26355b);font:15px -apple-system,BlinkMacSystemFont,sans-serif;padding:16px 14px 24px;min-height:100vh}h1{font-size:27px;margin:0 0 4px}header{margin-bottom:12px}header p{margin:0;color:#adbedb}section{background:linear-gradient(145deg,#303d56,#222d43);border:1px solid #667aa25a;border-radius:20px;padding:13px;margin-bottom:12px;box-shadow:inset 0 1px 4px #a4b9e122}h2{font-size:18px;margin:0}small{color:#c0cbdf}button{min-height:44px;border:1px solid #7e91b244;border-radius:12px;background:#3a4864;color:#eef2ff;font:inherit;padding:8px 5px}button:disabled,input:disabled{opacity:.55}button:active{background:#556c9d}.grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;margin-top:10px}.three{grid-template-columns:repeat(3,minmax(0,1fr))}.head{display:flex;justify-content:space-between;align-items:center;gap:8px}.bar{margin-top:12px}.bar label{display:flex;justify-content:space-between;font-size:13px}input[type=range]{width:100%;height:44px;margin:0;accent-color:#d8b7ff;touch-action:pan-x}#lightSlider{accent-color:#ffd18d}.ac h2{color:#a4e2f5}.light h2{color:#ffd18d}.floor h2{color:#d9b6ff}#message{min-height:24px;font-size:12px;color:#c6d4ef}#refresh{padding:6px 12px}

 body{background:#000;color:#fff}section{background:#111113;border:0;box-shadow:none}button{background:#171719;border:0;color:#fff}button:active{background:#24242A}.ac h2,.ac button{color:#54D9F8}.light h2,.light button{color:#FFD05C}.floor h2,.floor button{color:#FFA16B}button[data-action=on],button[data-action=off],button[data-action=stop]{color:#FF7777}#message,small,header p{color:#9999A3}
 </style></head><body><header><h1>YOS HOME</h1><p>家電コントロール</p></header>
 <section class="ac"><div class="head"><h2>エアコン</h2><small id="acState">状態未確認（ハブ）</small></div><div class="grid"><button data-device="ac" data-action="cool">冷房</button><button data-device="ac" data-action="dry">除湿</button><button data-device="ac" data-action="heat">暖房</button><button data-device="ac" data-action="stop">停止</button></div><div class="grid three"><button data-device="ac" data-action="tempDown">温度−</button><button data-device="ac" data-action="tempUp">温度＋</button><button data-device="ac" data-action="fan">風量</button></div></section>
 <section class="light"><div class="head"><h2>天井照明</h2><small id="lightState">実状態未確認</small></div><div class="grid"><button data-device="light" data-action="on">点灯</button><button data-device="light" data-action="off">消灯</button><button data-device="light" data-action="night">常夜灯</button><button data-device="light" data-action="all">全灯</button></div><div class="bar"><label for="lightSlider">明るさ <span id="lightValue">相対調整</span></label><input type="range" id="lightSlider" min="-1" max="1" step="1" value="0" aria-label="暗く・明るく"><small>左で暗く、右で明るく。1操作1段階。</small></div></section>
 <section class="floor"><div class="head"><h2>フロアランプ</h2><small id="floorState">状態取得前</small></div><div class="grid"><button data-device="floor" data-action="on">点灯</button><button data-device="floor" data-action="off">消灯</button><button data-device="floor" data-action="temp" data-value="2700">暖色</button><button data-device="floor" data-action="color" data-value="240">青</button></div><div class="grid three"><button data-device="floor" data-action="color" data-value="275">紫</button><button data-device="floor" data-action="temp" data-value="3500">自然色</button><button data-device="floor" data-action="temp" data-value="6500">昼光色</button></div><div class="bar"><label for="floorSlider">明るさ <span id="floorValue">指定値未設定</span></label><input type="range" id="floorSlider" min="1" max="100" step="1" value="50" aria-label="ランプの設定明るさ"><small>スライドして離すと指定値を送信（点灯）。</small></div></section>
 <button id="refresh">↻ ランプ状態更新</button><p id="message" role="status"></p><script>(${homeXLPanelJS.toString()})();</script></body></html>
`;
}

async function homeXLCommand(page,action,deps){
 const {sonyAction,controlFloor,homeNative}=deps;
 const tv=['quick','input','up','down','left','right','confirm','rewind','play','fastForward','mute','stop','menu','pause','prev','next','channelDown','channelUp'];
 if(page==='tv'&&tv.includes(action)){await sonyAction(action);return 'テレビへ指示送信・実動作未確認'}
 if(page==='floor'&&['warm','neutral','daylight','blue','purple'].includes(action)){
  const p={warm:['temp','2700'],neutral:['temp','3500'],daylight:['temp','6500'],blue:['color','240'],purple:['color','275']}[action];
  const result=await controlFloor(...p);if(!result?.ok||!result.floor?.ready)throw Error('ランプ応答未確認');
  return 'ランプ設定指示送信・指定色未確認';
 }
 if(page==='home'&&/^scene-(departure|arrival|sleep|wake|night|movie|relax|clean|focus)$/.test(action)){
  const mode=action.slice(6);
  const r=await homeNative({action:"run",slot:mode});
  if(!r.ok)throw Error(r.message||'結果未確認');return r.message||'実行結果を確認してください';
 }
 return null;
}
async function widgetPictureStep(action){
 const target=action.replace(/(?:Down|Up)$/,'');
 if(!['brightness','contrast','sharpness'].includes(target))throw Error('画質対象外');
 const entry=(await pictureAll()).get(target),range=pictureRange(entry);
 if(!range||!validPictureValue(entry,entry.currentValue))throw Error('テレビ側の現在値・範囲未確認');
 const now=Number(entry.currentValue);
 if(!Number.isFinite(now))throw Error('テレビ側の現在値未確認');
 const maxIndex=Math.floor((range.max-range.min)/range.step+1e-7);
 const i=Math.max(0,Math.min(maxIndex,Math.round((now-range.min)/range.step)+(action.endsWith('Up')?1:-1)));
 const next=String(Number((range.min+i*range.step).toFixed(8)));
 if(!validPictureValue(entry,next))throw Error('テレビ側の許可値未確認');
 if(Number(next)===now)return '既に調整限界・送信なし';
 await writePicture(target,next);return ({brightness:'明るさ',contrast:'コントラスト',sharpness:'シャープネス'}[target])+next+'・TV読戻し確認';
}
async function widgetFloorStep(action){
 const before=await readFloor();
 if(!before.ready||!before.brightnessKnown)throw Error('ランプの明るさ未確認');
 const next=Math.max(1,Math.min(100,before.brightness+(action==='brightnessUp'?10:-10)));
 if(next===before.brightness&&before.on)return '明るさ'+next+'%・送信なし';
 const result=await controlFloor('brightness',String(next)),after=result?.floor;
 if(!result?.ok||!after?.ready||!after.on||!after.brightnessKnown||after.brightness!==next)throw Error('ランプの明るさ読戻し未確認');
 return '明るさ '+next+'%・確認済み';
}

function homeXLPanelRequestAllowed(q){
 if(!q||typeof q.label!=='string'||q.slot!==''||!Number.isSafeInteger(Number(q.n))||Number(q.n)<1)return false;
 if(q.device==='homeRead')return q.action==='floor'&&q.label==='';
 if(q.device==='ac')return ['cool','dry','heat','stop','tempDown','tempUp','fan'].includes(q.action)&&q.label==='';
 if(q.device==='light')return ['on','off','night','all','bright','dark'].includes(q.action)&&q.label==='';
 if(q.device!=='floor')return false;
 if(['on','off'].includes(q.action))return q.label==='';
 if(q.action==='brightness')return /^(?:[1-9]|[1-9][0-9]|100)$/.test(q.label);
 if(q.action==='temp')return ['2700','3500','6500'].includes(q.label);
 if(q.action==='color')return ['240','275'].includes(q.label);
 return false;
}
function widgetLaunchHTML(source,page,local=null,edit=false){
 if(page==="devices")return homeXLDeviceHTML();
 if(!widgetPageValid(page)||page==='home')return source;
 const anchor='installGlassM3();';
 if(source.split(anchor).length!==2)throw Error('ページ起動位置を確認できません');
 const js=local==="homeControl"?"homeShow('home');":page==='settings'?"homeShow('settings');":"window.yosWidgetLocal="+JSON.stringify(local)+";window.yosWidgetEdit="+JSON.stringify(edit)+";homeShow('remote',"+JSON.stringify(page)+");";
 return source.replace(anchor,()=>anchor+js);
}
async function widgetCommand(page,action){
 if(!widgetAllowedCommand(page,action))throw Error('未対応のウィジェット操作');
 // Reuse existing transports and saved settings. No UI is presented from native actions.
 if(page==='tv'){
  if(action==='on'||action==='off'){if(homeClosed)throw Error('画面終了');await m3TV('setPowerStatus',[{status:action==='on'}]);return 'テレビ電源指示送信・実状態未確認'}
  if(action==='hdmi3')return (await quickHDMI(3)).message;
  if(/^(brightness|contrast|sharpness)(Down|Up)$/.test(action))return await widgetPictureStep(action);
  if(['presetDay','presetNight','presetMovie'].includes(action)){
   const key={presetDay:'day',presetNight:'night',presetMovie:'movie'}[action];
   const result=await pictureLoad(key);return result.message;
  }
 }
 if(page==='floor'&&['brightnessDown','brightnessUp'].includes(action))return await widgetFloorStep(action);
 const xl=await homeXLCommand(page,action,{sonyAction:(...a)=>sendTVAction(...a),controlFloor:(...a)=>controlFloor(...a),homeNative:(...a)=>homeNative(...a)});if(xl!==null)return xl;
 if(page==='tv'){await sendTVAction(action);return 'テレビに指示送信・実動作未確認'}
 if(page==='light'){await runExisting(CONFIG.light.actionScript,action);return '照明に指示送信・実状態未確認'}
 if(page==='ac'){await runExisting(CONFIG.ac.actionScript,action);return 'エアコンに指示送信・実動作未確認'}
 if(page==='floor')return await m3Change('floor',action);
 throw Error('未対応のウィジェット操作');
}
const widgetRawParameter=typeof args!=='undefined'?args.widgetParameter:null;
const widgetIncomingAction=typeof args!=='undefined'?args.widgetAction:null;
const widgetIncomingFamily=typeof config!=='undefined'?config.widgetFamily:null;
const widgetContext=widgetActionContext(widgetRawParameter,widgetIncomingFamily,widgetIncomingAction);
const widgetRawPage=widgetContext?.raw??widgetRawParameter;
const widgetRenderFamily=widgetContext?.family??widgetIncomingFamily;
const widgetNativePage=widgetPageName(widgetRawPage);
function widgetResultKey(page){return "yos.home.widget.last.v1."+page}
function readWidgetResult(page){
 try{const v=JSON.parse(Keychain.get(widgetResultKey(page)));if(typeof v?.label==="string"&&Date.now()-v.at<1800000&&Date.now()>=v.at)return v.label.slice(0,34)}catch(_){}
 return "";
}
function recordWidgetResult(page,label){
 try{Keychain.set(widgetResultKey(page),JSON.stringify({label:String(label).slice(0,34),at:Date.now()}))}catch(_){}
}
function sharedNativeRequest(raw,page,family){
 if(!widgetSharedPage(page)||!widgetNativeFamilies.includes(family))return null;
 const fixed=widgetActionReference(raw);
 if(fixed?.page==="tv")try{if(sharedWidgetRows(family,widgetSharedPage(page)).groups.some(g=>g.rows.some(r=>r.some(t=>t[4]?.fixed&&t[4].id===raw.id))))return fixed}catch(_){}
 const ref=sharedSlotResolve(raw?.id);if(!ref||!sharedWidgetNativeKind({kind:ref.slot.kind,shortcut:ref.slot.kind==="shortcut",sleep:ref.slot.kind==="scene"&&ref.slot.mode==="sleep"}))return null;
 try{return sharedWidgetRows(family,widgetSharedPage(page)).groups.some(g=>g.rows.some(r=>r.some(t=>t[4]?.id===ref.id)))?ref:null}catch(_){return null}
}
const widgetNativeRequested=widgetNativeResolve(widgetContext);
if(!widgetNativeRequested&&(widgetIncomingAction?.id||typeof config!=='undefined'&&config.runsInWidget)){
 const status=widgetIncomingAction?.id?'操作未送信・配置を更新してください':readWidgetResult(widgetNativePage);
 if(widgetIncomingAction?.id)recordWidgetResult(widgetNativePage,status);
 if(widgetRenderFamily)Script.setWidget(renderHomeWidget(widgetRawPage,widgetRenderFamily,status));
 Script.complete();return;
}

const widgetEditRequest=typeof args!=="undefined"&&args.queryParameters||{};
if(widgetEditRequest.widgetEdit==="1"&&widgetEditRequest.widgetPage!=="tv"&&!widgetEditRequest.widgetAction&&widgetNativeFamilies.includes(widgetEditRequest.widgetFamily)&&["home","tv","devices","light","ac","floor"].includes(widgetEditRequest.widgetPage)){
 await presentWidgetLayoutEditor(widgetEditRequest.widgetPage,widgetEditRequest.widgetFamily);Script.complete();return;
}

const CONFIG = {
  tv: { remoteScript: "YOS BRAVIA Remote" },
  light: { remoteScript: "YOS Light Remote", actionScript: "YOS Light Widget" },
  floor: { key: "yos.tapo.floor.local-host" },
  ac: { remoteScript: "YOS AC Remote", actionScript: "YOS AC Widget" }
}

const TV_ACTIONS = [
  { action:"power", icon:"⏻", label:"電源" },
  { action:"input", icon:"↪︎", label:"入力" },
  { action:"home", icon:"⌂", label:"ホーム" },
  { action:"quick", icon:"⚙︎", label:"クイック" },
  { action:"menu", icon:"≡", label:"MENU" },
  { action:"back", icon:"‹", label:"戻る" },
  { action:"up", icon:"↑", label:"上" },
  { action:"down", icon:"↓", label:"下" },
  { action:"left", icon:"←", label:"左" },
  { action:"right", icon:"→", label:"右" },
  { action:"confirm", icon:"○", label:"OK" },
  { action:"volumeDown", icon:"−", label:"音量−" },
  { action:"mute", icon:"⊘", label:"ミュート" },
  { action:"volumeUp", icon:"＋", label:"音量＋" },
  { action:"channelDown", icon:"↓", label:"CH−" },
  { action:"channelUp", icon:"↑", label:"CH＋" },
  { action:"rewind", icon:"≪", label:"巻き戻し" },
  { action:"play", icon:"▷", label:"再生" },
  { action:"fastForward", icon:"≫", label:"早送り" },
  { action:"pause", icon:"Ⅱ", label:"一時停止" },
  { action:"stop", icon:"□", label:"停止" },
  { action:"prev", icon:"|‹", label:"前" },
  { action:"next", icon:"›|", label:"次" }
]

const TV_DEFAULT = [
  "input", "home", "quick",
  "volumeDown", "mute", "volumeUp",
  "rewind", "play", "fastForward",
  "back", "pause", "stop"
]
const TOP_TV_ACTIONS = ["input","home"]
const CROSS_NAV = { up:"up", left:"left", center:"confirm", right:"right", down:"down" }
const HYBRID_CURSOR_ROLES = new Set(["up","down"])

const LIGHT_BUTTONS = [
  ["on","⏻","点灯"],["off","○","消灯"],["all","◎","全灯"],
  ["bright","＋","明るい"],["dark","−","暗い"],["night","◐","常夜灯"]
]
const AC_BUTTONS = [
  ["cool","❄︎","冷房"],["dry","◌","除湿"],["heat","≋","暖房"],["stop","⏻","停止"],
  ["tempDown","−","温度−"],["tempUp","＋","温度＋"],["fan","◎","風量 自動"],["wind","≈","風向"]
]

const STORAGE = {
  host:"yos.bravia.scriptable.host",
  psk:"yos.bravia.scriptable.psk",
  quick:"yos.bravia.scriptable.quick-command",
  mode:"yos.bravia.scriptable.auto-mode-v1"
}
const ALIASES = {
  power:["poweroff","power"], input:["input"], home:["home"],
  quick:["quick","options","actionmenu","settings"], pictureOff:["pictureoff","picoff"], menu:["actionmenu","options","androidmenu"],
  broadcast:["dtv","digital","tv","tvinput"],
  searchOpen:["search"], back:["return","back"], up:["up"], down:["down"], left:["left"], right:["right"], confirm:["confirm","enter"],
  volumeDown:["volumedown"], volumeUp:["volumeup"], mute:["mute"], channelDown:["channeldown"], channelUp:["channelup"],
  play:["play"], playPause:["playpause","play_pause"], pause:["pause"], stop:["stop"], prev:["prev"], next:["next"], rewind:["rewind","backward"], fastForward:["forward","fastforward"]
}
const NAV_ACTIONS = new Set(["input","home","quick","menu","back","up","down","left","right","confirm"])
const MEDIA_ACTIONS = new Set(["play","pause","stop","rewind","fastForward","prev","next"])
const HYBRID_KEEP_ACTIONS = new Set(["up","down","rewind","fastForward","prev","next"])
const NAVIGATION_GRACE_MS = 2200
const RECENT_MEDIA_MS = 120000
const SWIPE_THRESHOLD = 24
const TV_SEEK_ACTIONS = new Set(["rewind","fastForward"])

function assertHubIntegrity(){
  const actionNames=new Set(TV_ACTIONS.map(item=>item.action))
  const required=[...TV_DEFAULT,...TOP_TV_ACTIONS,"confirm","up","down","left","right"]
  for(const action of required)if(!actionNames.has(action))throw new Error("Remote Hub action定義不足: "+action)
  if(TV_DEFAULT.filter(action=>action==="play").length!==1)throw new Error("再生ボタンは12枠に1つ必要です")
  if(CROSS_NAV.center!=="confirm")throw new Error("中央キーはconfirm固定です")
  if(!(ALIASES.confirm||[]).some(x=>["confirm","enter"].includes(String(x).toLowerCase())))throw new Error("BRAVIA confirm alias不足")
}
assertHubIntegrity()

function runURL(name){ return "scriptable:///run?scriptName=" + encodeURIComponent(name) }
const REMOTES = { tv:runURL(CONFIG.tv.remoteScript), light:runURL(CONFIG.light.remoteScript), ac:runURL(CONFIG.ac.remoteScript) }
function makeButtons(device, items){
  return items.map(([action,icon,label]) => {
    if(device==="light"&&(action==="bright"||action==="dark")){
      return `<button class="key light-hold-key" data-light-hold="${action}" data-light-label="${label}"><span class="icon" style="color:${yosIconAccent("remote",device,action)}">${icon}</span><span class="label">${label}</span></button>`
    }
    const labelId=device==="ac"&&action==="fan"?' id="acFanLabel"':""
    return `<button class="key" onclick="sendOther(event,'${device}','${action}','${label}')"><span class="icon" style="color:${yosIconAccent("remote",device,action)}">${icon}</span><span class="label"${labelId}>${label}</span></button>`
  }).join("")
}

const html = `<!doctype html><html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover"><style>
*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
html,body{margin:0;width:100%;height:100%;overflow:hidden;background:#000;color:#fff;font-family:-apple-system,BlinkMacSystemFont,"SF Pro Display","Helvetica Neue",sans-serif}
body{padding:0 8px}
.device-tabs{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;margin:0 2px 4px;flex:0 0 54px}
.device-tab{border:1px solid #343944;border-radius:15px;background:#15181c;color:#8995a5;font-weight:750;font-size:11px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px}
.device-tab .tab-icon{font-size:20px;line-height:1.1;color:#438eff}
.device-tab.active{background:#24384f;border-color:#548deb;color:white}
.remote-panel{display:none;min-height:0}
.remote-panel.active{display:block}
.tv-card:before{display:none}.tv-card .top-shortcuts{position:relative;top:auto;left:auto;right:auto;height:32px;margin-bottom:8px}
.floor-card{padding:13px}
.floor-power{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:10px 0}
.floor-power button,.floor-temp button{border:1px solid #373d48;border-radius:14px;background:#1b1f24;color:white;min-height:49px;font-weight:750;font-size:13px}
.floor-power button:active,.floor-temp button:active{background:#274265}
.floor-heading{font-size:13px;font-weight:800;margin:17px 2px 9px;color:#c0c7d0}
.floor-presets{display:flex;justify-content:space-between;gap:7px}
.floor-swatch{width:43px;height:43px;min-width:0;border-radius:100%;border:2px solid #50545c;box-shadow:0 2px 10px #0005}
.floor-slider{width:100%;height:36px;accent-color:#438eff;touch-action:pan-x}
.floor-temp{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}
.floor-rainbow{appearance:none;-webkit-appearance:none;width:100%;height:56px;border-radius:18px;border:0;background:linear-gradient(90deg,#f44,#ff0,#0f0,#0ff,#00f,#f0f,#f44);margin-top:4px;touch-action:pan-x}
.floor-rainbow::-webkit-slider-thumb{appearance:none;-webkit-appearance:none;width:24px;height:66px;background:#ffffff80;border:2px solid #fff;border-radius:12px;box-shadow:0 0 6px #0008}
.floor-footnote{font-size:11px;line-height:1.5;color:#8995a5;margin:16px 0}
.floor-state{font-size:11px;color:#a9b5c5;min-height:18px}
.floor-card .tool{height:33px}

.page{width:100%;max-width:500px;height:100dvh;margin:0 auto;padding:max(58px,calc(env(safe-area-inset-top) + 4px)) 0 max(8px,env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:6px;overflow:hidden}
.card{margin:0;padding:8px 10px 9px;border:1px solid #45484e;border-radius:22px;background:linear-gradient(155deg,#101215,#050506)}
.tv-card{position:relative}
.tv-card:before{content:"";position:absolute;left:20%;right:20%;top:-35px;height:36px;border:1px solid #45484e;border-bottom:0;border-radius:22px 22px 0 0;background:linear-gradient(155deg,#101215,#050506);pointer-events:none}
.top-shortcuts{position:absolute;z-index:3;left:24%;right:24%;top:-31px;height:27px;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px}
.top-shortcut{min-width:0;border:1px solid #353941;border-radius:9px;background:#15171b;color:#438eff;font-size:10px;font-weight:800;touch-action:manipulation}
.top-shortcut:active{transform:scale(.97);background:#25282d}
.head{height:28px;display:flex;align-items:center;justify-content:space-between;margin-bottom:6px}
.title{display:inline-flex;align-items:center;gap:6px;padding:2px 3px 2px 0;font-size:18px;font-weight:800;touch-action:manipulation}
.title:after{content:"›";font-size:19px;color:#5b8fdc}
.tools,.ac-meta{display:flex;align-items:center;gap:5px}
.mode-badge{font-size:9px;font-weight:700;color:#8e8e93;min-width:44px;text-align:right}
.tool{height:28px;padding:0 8px;border:1px solid #353941;border-radius:10px;background:#15171b;color:#438eff;font-size:11px;font-weight:750}
.grid{display:grid;gap:6px}.grid-3{grid-template-columns:repeat(3,1fr)}.grid-4{grid-template-columns:repeat(4,1fr)}
.key{position:relative;min-width:0;height:62px;padding:7px;border:1px solid #26292f;border-radius:18px;background:linear-gradient(145deg,#1c1e22,#15171a);color:#fff;display:flex;flex-direction:column;align-items:flex-start;justify-content:center;gap:4px;touch-action:manipulation;-webkit-touch-callout:none;user-select:none}
.key.gesture-center,.key.light-hold-key{touch-action:none}.key.gesture-center{z-index:2}
.key:active,.key.holding{transform:scale(.97);background:#25282d}.key.adaptive{border-color:#343942}.key.ok{background:#24384f}
.icon{font-family:-apple-system,BlinkMacSystemFont,"SF Pro Display","Helvetica Neue",sans-serif;font-size:23px;font-weight:500;line-height:1;color:#438eff;font-variant-emoji:text}
.label{font-size:11px;font-weight:700;white-space:nowrap}.alt-label{position:absolute;right:7px;bottom:5px;font-size:7px;font-weight:700;color:#777b83;line-height:1;white-space:nowrap}.brand{font-size:10px;color:#8d8f95}.ac-temp{font-size:17px;font-weight:800;color:#fff;min-width:34px;text-align:right}
.picture-quick{display:grid;grid-template-columns:1.35fr 1.25fr 0.8fr;gap:5px;margin-top:6px}
.picture-quick button{min-height:31px;border:1px solid #41464d;border-radius:10px;background:#181b21;color:#fff;font-size:11px;font-weight:650}

/* Additive BRAVIA quick studio: no changes to the 12 TV buttons. */
.tv-card{max-height:calc(100dvh - 133px);overflow-y:auto;overscroll-behavior:contain;scrollbar-width:none}
.tv-card::-webkit-scrollbar{display:none}
.tv-studio{margin-top:10px;border-top:1px solid #2a3441;padding-top:8px}
.tv-studio h3{margin:0 0 7px;color:#b3c5da;font-size:11px;font-weight:600;letter-spacing:.12em}
.tv-studio .scene-picks{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px;margin-bottom:10px}
.tv-studio button{border:1px solid #2d4054;border-radius:10px;background:#17212b;color:#e7f1fc;min-height:35px;font:500 12px -apple-system,BlinkMacSystemFont,sans-serif}
.tv-studio button:disabled{opacity:.35}
.tv-studio .compact-adjust{display:grid;grid-template-columns:78px minmax(0,1fr) 35px;align-items:center;gap:7px;margin:4px 0}
.tv-studio .compact-adjust label{font-size:11px;color:#b0bfd1}
.tv-studio .compact-adjust input{min-width:0;width:100%;accent-color:#70a9eb}
.tv-studio .compact-adjust output{color:#b0c9e5;font-variant-numeric:tabular-nums;text-align:right;font-size:11px}
.tv-studio .tv-app-scroll{display:grid;grid-auto-flow:column;grid-auto-columns:calc((100% - 15px)/4);gap:5px;overflow-x:auto;overscroll-behavior-x:contain;scroll-snap-type:x proximity;padding:1px 0 7px;scrollbar-width:none}
.tv-studio .tv-app-scroll button{scroll-snap-align:start;white-space:normal;overflow:hidden;text-overflow:ellipsis;min-height:44px;font-size:10px}
#tvTextEntry{display:flex;flex-wrap:wrap;gap:6px;margin-top:7px;align-items:center}#tvTextReply{flex:0 0 100%;font-size:12px;color:#FF7777}#tvTextReply[hidden]{display:none} .r10-editing #tvTextEntry{touch-action:none;outline:1px dashed #b9a075;user-select:none}.r10-editing #tvTextEntry>*{pointer-events:none}
#tvTextEntry input{min-width:0;flex:1;background:#121923;border:1px solid #3a4c60;border-radius:10px;color:#eef6ff;padding:8px;font-size:14px}
#tvTextEntry button{flex:0 0 64px;min-height:44px}
.tv-studio .tv-studio-note{font-size:10px;color:#879bb2;line-height:1.4;margin:5px 0 0}
.tv-studio .tv-extra-line{display:flex;gap:8px;align-items:center;margin-top:8px}
.tv-studio .tv-extra-line button{padding:0 10px}
.tv-studio .tv-extra-status{min-width:0;flex:1;font-size:10px;color:#879bb2;line-height:1.4;overflow-wrap:anywhere}
.quick-modes{display:flex;gap:5px;overflow-x:auto;margin-top:5px;min-height:29px;scrollbar-width:none}
.quick-modes button,.quick-action{padding:8px 9px;min-height:32px;white-space:nowrap;border-radius:10px;border:1px solid #414b58;background:#1d2631;color:#e4ecfa;font-size:11px;font-weight:650}
.quick-modes button.selected,.quick-action.selected{background:#305a88;border-color:#82b4ed}
.quick-modes button:disabled,.quick-action:disabled{opacity:.35}
.quick-buttons{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;padding:8px 0}
.quick-action{white-space:normal;min-height:45px;text-align:center;font-size:13px}
.quick-info{font-size:12px;color:#a1afc2;line-height:1.6}
.quick-section{border-top:1px solid #313740;margin-top:10px;padding-top:10px}
.quick-section h3{font-size:14px;margin:0 0 8px;color:#c4d6ef}
.pic-section{padding:10px 0 2px;border-top:1px solid #2e3138}
.pic-section h3{font-size:13px;letter-spacing:.02em;margin:0 0 8px;color:#bdc5d0}
.pic-item{padding:9px 0;border-top:1px solid #25282d;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px}
.pic-name{font-size:13px;min-width:110px;flex:1;color:#e4e8ee}
.pic-manual{color:#747c87;font-size:11px}
.pic-slider-wrap{display:flex;align-items:center;gap:8px;width:100%}
.pic-slider-wrap input[type=range]{width:100%;height:30px;accent-color:#6b9fff;flex:1}
.pic-slider-wrap output{min-width:44px;text-align:right;font-size:13px;color:#a5c2ff}
.pic-enum{min-width:145px;max-width:200px;padding:9px 6px;background:#202832;border:1px solid #414854;border-radius:10px;color:#eef1f7}
.pic-effect{grid-column:1/-1;font-size:13px;line-height:1.55;color:#c4c9d2;margin:4px 0 8px;overflow-wrap:anywhere}
.pic-preset{display:grid;grid-template-columns:minmax(0,1fr) auto auto auto;align-items:center;gap:7px;padding:10px 0;border-top:1px solid #2e3138}
.pic-preset button{border:1px solid #464d58;color:#fff;background:#151c26;border-radius:10px;padding:10px 11px}
.pic-preset button:disabled{opacity:.35}
#presetEditor{border-top:1px solid #394451;padding:12px 0}
#presetEditor input[type=text],#presetEditor input[type=number],#presetEditor select,#remoteAppearance select{width:100%;min-width:0;padding:9px;color:#eaf1fa;background:#202832;border:1px solid #404b5a;border-radius:9px;font-size:14px}
.preset-edit-row{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:8px;align-items:center;padding:9px 0;border-bottom:1px solid #30353c}
.preset-edit-row label{display:flex;align-items:center;gap:8px;font-size:13px}
#presetHome{display:grid;grid-auto-flow:column;grid-template-columns:none;grid-auto-columns:calc((100% - 10px)/3);gap:5px;overflow-x:auto;scroll-snap-type:x proximity}
#presetHome button{min-height:44px;scroll-snap-align:start;white-space:normal;color:#e7f1fc;background:#17212b;border:1px solid #2d4054;border-radius:10px}
#presetHome button:disabled{opacity:.35}
#tvGrid[data-size=compact] .key{height:48px}
#tvGrid[data-size=large] .key{height:76px}
#remoteAppearance{display:grid;gap:8px;margin:12px 0}
.tv-studio .compact-adjust input,.pic-slider-wrap input[type=range],.pic-big-bar{min-height:44px;appearance:none;-webkit-appearance:none;background:transparent}
.tv-studio .compact-adjust input::-webkit-slider-runnable-track,.pic-slider-wrap input[type=range]::-webkit-slider-runnable-track,.pic-big-bar::-webkit-slider-runnable-track{height:10px;border-radius:10px;background:#53677f}
.tv-studio .compact-adjust input::-webkit-slider-thumb,.pic-slider-wrap input[type=range]::-webkit-slider-thumb,.pic-big-bar::-webkit-slider-thumb{-webkit-appearance:none;width:26px;height:26px;margin-top:-8px;background:#dbe9fa;border-radius:50%;border:1px solid #9ab7d9}
.pic-status{font-size:12px;line-height:1.6;color:#9db0c7;white-space:pre-line;padding:10px;background:#121924;border-radius:10px;margin:10px 0}
.pic-big-bar{width:100%;height:52px;accent-color:#7aa5ff}
.config-layer{display:none;position:fixed;inset:0;z-index:50;background:rgba(0,0,0,.94);padding:max(58px,calc(env(safe-area-inset-top) + 4px)) 10px max(12px,env(safe-area-inset-bottom));overflow:auto}
.config-layer.open{display:block}
.config-card{width:100%;max-width:500px;margin:0 auto;padding:12px;border:1px solid #45484e;border-radius:22px;background:#0d0f12}
.config-head{display:flex;align-items:center;justify-content:space-between;margin-bottom:10px}.config-title{font-size:20px;font-weight:800}.config-actions{display:flex;gap:6px}
.config-help{font-size:11px;line-height:1.4;color:#a4a6ab;margin:0 0 10px}
.config-grid,.palette{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}.config-grid{margin-bottom:12px}
.config-slot,.palette-key{height:54px;border:1px solid #2d3137;border-radius:15px;background:#17191d;color:#fff;display:flex;align-items:center;justify-content:center;gap:5px;font-weight:700;font-size:11px}
.config-slot.selected{border-color:#438eff;background:#24384f}.palette-key.used{opacity:.45}.palette-key:disabled{opacity:.25}.palette-key .picon{font-size:18px;color:#438eff}.palette-key .plabel{font-size:10px}
.section-label{font-size:11px;font-weight:800;color:#8e8e93;margin:4px 0 7px}
@media(max-height:800px){.page{padding-top:max(52px,calc(env(safe-area-inset-top) + 2px));gap:4px}.tv-card:before{top:-29px;height:30px}.top-shortcuts{top:-26px;height:23px}.card{padding:6px 8px 7px}.head{height:24px;margin-bottom:4px}.title{font-size:17px}.grid{gap:5px}}
#yosHome{box-sizing:border-box;background:#101522;color:#fff;font-family:-apple-system,BlinkMacSystemFont,"Hiragino Sans",sans-serif;height:100dvh;max-width:530px;margin:auto;padding:max(72px,env(safe-area-inset-top)) 14px max(10px,env(safe-area-inset-bottom));display:grid;grid-template-rows:32px 22px minmax(132px,3fr) 22px minmax(88px,1.8fr) minmax(0,auto) 58px;gap:10px;overflow:hidden}#yosHome *{box-sizing:border-box}#yosHome header{display:flex;align-items:center;justify-content:space-between}#yosHome h1{font-size:22px;margin:0;letter-spacing:-.03em}#yosHome h2{font-size:14px;color:#aab5ce;font-weight:500;margin:0;align-self:end}#yosHome button{font:inherit;color:#fff;border:0;min-width:0;cursor:pointer;-webkit-tap-highlight-color:transparent}#yosHome svg{width:24px;height:24px;stroke:#c4c7ff;fill:none;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round;flex-shrink:0}#yosHome .homeGear{background:none;min-height:44px;min-width:44px}#yosHome .homeScenes,#yosHome .homeDevices{display:grid;gap:9px;min-height:0}#yosHome .homeScenes{grid-template-columns:repeat(3,minmax(0,1fr));grid-template-rows:repeat(3,minmax(0,1fr))}#yosHome .homeDevices{grid-template-columns:repeat(2,minmax(0,1fr));grid-template-rows:repeat(2,minmax(0,1fr))}#yosHome .homeTile,#yosHome .homeDevice{background:#222b42;border-radius:18px;min-height:44px;display:flex;align-items:center;justify-content:center;gap:6px;padding:6px;font-size:clamp(12px,3.8vw,17px)}#yosHome .homeTile{flex-direction:column}#yosHome .homeDevice{justify-content:flex-start;padding-inline:10px;gap:7px;text-align:left}#yosHome .homeDevice span{flex:1;line-height:1.2}#yosHome .homeDevice svg:last-child{width:16px}#yosHome nav{display:grid;grid-template-columns:repeat(3,1fr);border-top:1px solid #30394c;padding-top:6px}#yosHome .homeNav{display:grid;place-items:center;align-content:center;gap:3px;background:none;color:#aab5ce;font-size:12px}#yosHome .homeNav.active{color:#c4c7ff}#yosHome button:focus-visible{outline:2px solid #c4c7ff;outline-offset:-2px}#yosHome button:disabled{opacity:.5}#homeFeedback{font-size:12px;color:#aab5ce;max-height:36px;overflow:auto}#homeFeedback:empty{display:none}@media(max-height:650px){#yosHome{gap:6px;padding-left:10px;padding-right:10px;grid-template-rows:28px 18px minmax(132px,3fr) 18px minmax(88px,1.8fr) minmax(0,auto) 48px}#yosHome .homeTile,#yosHome .homeDevice{border-radius:14px}#yosHome svg{width:21px;height:21px}}
#yosHome[hidden],#homeSettings[hidden],#homeDetailNav[hidden],.page[hidden]{display:none!important}
#yosHome nav{grid-row:7}#homeFeedback{grid-row:6}
#homeDetailNav{position:fixed;bottom:0;left:0;right:0;display:grid;grid-template-columns:repeat(3,1fr);gap:8px;padding:6px 12px max(8px,env(safe-area-inset-bottom));background:#101522;z-index:3}
#homeDetailNav button,#homeSettings button{min-height:44px;background:#222b42;color:white;border:1px solid #30394c;border-radius:12px}
#homeDetailNav button[aria-current="page"],#homeSettings button[aria-pressed="true"]{border-color:#c4c7ff;color:#c4c7ff}
body:has(#homeDetailNav:not([hidden])) .page{height:calc(100dvh - 66px - env(safe-area-inset-bottom))}
#homeSettings{background:#101522;color:#fff;height:calc(100dvh - 66px - env(safe-area-inset-bottom));max-width:530px;margin:auto;padding:max(72px,env(safe-area-inset-top)) 12px 10px;overflow:auto}
#homeSettings h1{font-size:22px;margin:0 0 6px}#homeSettings p{font-size:12px;color:#aab5ce;margin:6px 0}
#homeModeTabs{display:grid;grid-template-columns:repeat(3,1fr);gap:5px}#homeSettingRows>div{display:grid;grid-template-columns:1.2fr repeat(3,1fr);gap:5px;align-items:center;margin:8px 0;font-size:13px}
#homeSave,#homeReload{width:100%;margin-top:6px}
#homeFlickPad{touch-action:none;display:grid;place-items:center;min-height:58px;margin:4px 0;background:#222b42;color:#c4c7ff;border:1px solid #414c67;border-radius:16px;font-size:13px;user-select:none}
@media(max-height:650px){#yosHome{padding-top:max(58px,env(safe-area-inset-top));gap:5px}#homeSettings{padding-top:max(58px,env(safe-area-inset-top))}}
#homePageSwitch{display:grid;grid-template-columns:44px 1fr 44px;align-items:center;text-align:center;touch-action:none;min-height:44px;color:#c4c7ff}#homePageSwitch button{min-height:44px;border:0;background:transparent;color:inherit;font-size:24px}#homePageSwitch button:disabled{opacity:.25}#homePageSwitch output{pointer-events:none}.remote-panel{background:#171c26!important;box-shadow:none!important}#homeFlickPad{min-height:100px}#homeLauncherHandle{width:100%;min-height:44px;touch-action:none;background:#222936;color:#e4e8f1;border:1px solid #414957;border-radius:12px}#tvAppScroll{display:grid!important;grid-template-columns:repeat(4,minmax(0,1fr));grid-auto-flow:row!important;grid-auto-columns:auto!important;grid-auto-rows:minmax(44px,auto);overflow:hidden!important;scroll-snap-type:none;gap:5px}#tvAppScroll>*:nth-child(n+9){display:none!important}#tvAppScroll.home-expanded{grid-template-columns:repeat(3,minmax(0,1fr));max-height:240px;overflow-y:auto!important;overflow-x:hidden!important}#tvAppScroll.home-expanded>*:nth-child(n+9){display:block!important}#tvAppScroll>*{min-width:0!important;max-width:100%;overflow:hidden} .home-fixed-keys{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:5px;margin:4px 0}.home-fixed-keys button{min-height:44px;background:#252c38;color:#edf0f6;border:1px solid #414957;border-radius:10px;font-size:12px}.tv-card .top-shortcuts{display:none!important}.tv-card:before{display:none!important}#homeCustomKeys summary{min-height:44px;display:flex;align-items:center;color:#c4c7ff;font-size:13px}#homeFlickPad{min-height:120px} #homeTVExtras>summary{display:flex;align-items:center;justify-content:center;min-height:44px;color:#c4c7ff;font-size:13px;cursor:pointer}#homeTVExtras[open]{border-top:1px solid #30394c}#homeTVExtras .compact-adjust{display:grid;grid-template-columns:78px minmax(0,1fr) 35px;align-items:center;gap:7px;margin:4px 0}#homeTVExtras .compact-adjust input{width:100%;min-width:0;min-height:44px;accent-color:#70a9eb}#homeLayoutEditor label{display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:44px;color:#e4e8f1;font-size:13px}#homeLayoutEditor select{min-height:44px;max-width:58%;background:#222b42;color:white;border:1px solid #414957;border-radius:8px}#homeLayoutEditor button{min-height:44px} .tv-card .homePower{min-width:44px;min-height:44px}.tv-card .head{height:auto;min-height:44px;gap:4px}.tv-card .head .tools{flex-wrap:wrap;justify-content:flex-end}.tv-card .head .tool{min-height:44px}.tv-card .tv-studio{margin-top:5px;padding-top:5px}.tv-card .tv-studio .scene-picks{margin-bottom:2px}.tv-card #presetHome button{min-height:44px}.home-launcher-bar{display:grid;grid-template-columns:minmax(0,1fr) 60px;gap:5px;align-items:center}.home-launcher-bar .tool{min-height:44px}#homeFlickPad{min-height:clamp(84px,14dvh,136px)}#tvAppScroll{padding-bottom:2px}.tv-card:has(#homeTVExtras:not([open])){scrollbar-width:none} .home-layout-bar{display:flex;align-items:center;gap:6px;flex-wrap:wrap;font-size:12px;margin:4px 0}.home-layout-bar button,#homeUnifiedEditor button,#homeUnifiedEditor select,#homeUnifiedEditor input{min-height:44px;color:#fff;background:#252c38;border:1px solid #414957;border-radius:8px;padding:5px}#homeUnifiedEditor[hidden]{display:none!important}#homeUnifiedEditor{display:grid;gap:5px;padding:8px;border:1px solid #626d9b;border-radius:12px;margin:5px 0}#homeUnifiedEditor label{display:flex;align-items:center;justify-content:space-between;gap:5px}#homeUnifiedEditor select,#homeUnifiedEditor input{max-width:100%;min-width:0}#homeUnifiedEditor [hidden]{display:none!important}.home-selected{outline:2px solid #aab9ff!important}body:has(#homeUnifiedEditor:not([hidden])) [data-home-slot]{touch-action:none} [data-home-slot]{user-select:none;overflow-wrap:anywhere} #homeAllApps summary{min-height:44px;display:flex;align-items:center}#homeAllApps>div{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px;max-height:240px;overflow-y:auto}#homeAllApps button{min-height:44px;overflow-wrap:anywhere;background:#252c38;color:white;border:1px solid #414957;border-radius:8px}
/* YOS HOME Glass M — approved compact layout, no background image */
:root{color-scheme:dark;--glass-bg:#101522;--glass-ink:#f4f5fc;--glass-muted:#aebbd1;--glass-edge:#667798;--glass-accent:#b4c8ff;--glass-button:linear-gradient(155deg,#34415a,#222a3d 65%,#29354c);--glass-shadow:inset 0 1px 1px #dce5ff22,0 3px 8px #05091344}
html,body{background:var(--glass-bg);color:var(--glass-ink)}
body{padding:0 10px}
.page{position:relative;gap:5px;padding-top:max(58px,env(safe-area-inset-top));padding-bottom:8px}
#homePageSwitch{min-height:44px;color:#cbd6ef;font-size:14px;letter-spacing:.025em}
#homePageSwitch button{color:#b9caff}
.remote-panel{--glass-accent:#b4c8ff;background:transparent!important;border:0!important;border-radius:20px;padding:7px 8px;overflow-y:auto;scrollbar-width:none;overscroll-behavior:contain}
.remote-panel.active{flex:1 1 0;min-height:0;max-height:none}
.remote-panel::-webkit-scrollbar{display:none}
.remote-panel .head{min-height:44px;height:auto;margin-bottom:8px;gap:5px}
.remote-panel .title{font-size:24px;font-weight:750;letter-spacing:-.035em}
.remote-panel .title:after{color:var(--glass-accent)}
.remote-panel .brand,.floor-state,.floor-footnote{color:var(--glass-muted)}
.remote-panel .key,.remote-panel .tool,.home-fixed-keys button,#homeLauncherHandle,#tvAppScroll button,.floor-power button,.floor-temp button{background:var(--glass-button);border:1px solid #6d80a36b;border-radius:17px;box-shadow:var(--glass-shadow);color:var(--glass-ink);transition:transform .14s ease,filter .14s ease;min-height:44px}
.remote-panel button:active{transform:scale(.96);filter:brightness(1.2)}
.remote-panel button:focus-visible,#homeDetailNav button:focus-visible{outline:2px solid var(--glass-accent);outline-offset:-3px}
.remote-panel button:disabled{opacity:.45}
.remote-panel .tool{color:var(--glass-accent);font-size:13px}
.tv-card .head{flex-wrap:wrap;justify-content:center;gap:6px;margin-bottom:7px}
.tv-card .head .title{flex:1 1 100%;justify-content:center;font-size:26px;min-height:32px}
.tv-card .head .tools{width:100%;justify-content:flex-end;gap:5px}
.tv-card .head .tools .tool{border:0;box-shadow:none;background:transparent;color:#c6d2ef;min-height:44px;min-width:44px;padding:0 7px}
.tv-card .head .tools .homePower{margin-right:auto;background:linear-gradient(145deg,#594653,#342a3b);border:1px solid #a37c94;color:#ffd4df;border-radius:15px}
.tv-card .mode-badge{color:#aebbd1}
.home-fixed-keys{gap:8px;margin:8px 0}
.home-fixed-keys button{min-height:clamp(54px,8dvh,74px);padding:5px 3px;font-size:12px;line-height:1.2;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px}
.tv-card .home-fixed-keys button,.tv-card #tvAppScroll button,.tv-card #presetHome button,.tv-card #r2PictureProfiles button{box-sizing:border-box!important;height:64px!important;min-height:64px!important;max-height:64px!important;min-width:0!important;overflow:hidden!important}
[data-panel="tv"] .home-fixed-keys,[data-panel="tv"] #tvAppScroll,[data-panel="tv"] #tvAppScroll.home-expanded{display:grid!important;grid-template-columns:repeat(4,minmax(0,1fr))!important;gap:8px!important;padding-left:0!important;padding-right:0!important;width:100%!important;box-sizing:border-box!important}
[data-panel="tv"] .home-fixed-keys>button,[data-panel="tv"] #tvAppScroll>button{width:100%!important;height:64px!important;min-height:64px!important;max-height:64px!important;box-sizing:border-box!important;min-width:0!important;overflow:hidden!important;white-space:normal!important;overflow-wrap:anywhere!important}
.home-fixed-keys button[data-glass-icon]:not([data-glass-icon=""])::before{content:attr(data-glass-icon);font-size:23px;line-height:1.05;color:#d6e4ff;font-weight:500}
#homeFlickPad{position:relative;min-height:clamp(116px,23dvh,204px);border-radius:24px;background:radial-gradient(ellipse at 90% 100%,#778cff66,transparent 64%),linear-gradient(150deg,#344467,#1e2b4b 63%,#354c80);border:1px solid #819de0;box-shadow:inset 0 0 20px #91a8ff20,0 3px 12px #10162d55;color:#dbe5ff;font-size:13px;gap:8px;align-content:center}
#homeFlickPad .glass-pad-icon{width:92px;height:92px;pointer-events:none;stroke:#d3deff;fill:none;stroke-linecap:round;stroke-linejoin:round;stroke-width:2}
#homeFlickPad span{pointer-events:none}
.tv-card .tv-studio{border:0;margin-top:10px;padding:0}
#presetHome{gap:8px}
.tv-card #presetHome button{min-height:46px;background:var(--glass-button);border:1px solid #6d80a36b;box-shadow:var(--glass-shadow);border-radius:999px;color:#f2f5ff;font-size:14px}
#presetHome button::before{display:inline-block;margin-right:7px;color:#c7d8ff;font-size:19px;vertical-align:middle}
#tvPresetDay::before{content:"☀"}#tvPresetNight::before{content:"☾"}#tvPresetMovie::before{content:"▤"}
.tv-studio .compact-adjust{margin:8px 0;min-height:44px;color:var(--glass-muted)}
.tv-studio .compact-adjust input::-webkit-slider-runnable-track{background:linear-gradient(90deg,#8ea8f3,#46536d)}
.tv-studio .compact-adjust input::-webkit-slider-thumb{background:#f1f4ff;border:1px solid #dbe5ff}
.home-launcher-bar{margin-top:10px;grid-template-columns:minmax(0,1fr);border-top:1px solid #66779866;padding-top:8px}
#homeLauncherHandle{background:transparent;border:0;box-shadow:none;min-height:58px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;font-size:14px;color:#e1e9ff}
#homeLauncherHandle::before{content:"";height:4px;width:34px;background:#9cabc6;border-radius:999px;pointer-events:none}
.tv-card:not(:has(#tvAppScroll.home-expanded)) .home-launcher-bar .tool,.tv-card:not(:has(#tvAppScroll.home-expanded)) #homeTVExtras{display:none!important}
#tvAppScroll:not(.home-expanded){display:none!important}
#tvAppScroll.home-expanded{grid-template-columns:repeat(3,minmax(0,1fr));max-height:220px;padding:4px 0;gap:8px}
#tvAppScroll.home-expanded button{min-height:48px;font-size:12px}
.tv-card #tvAppScroll.home-expanded > button[data-glass-empty="true"]{display:none!important}
.tv-card:has(#homeUnifiedEditor:not([hidden])) #tvAppScroll.home-expanded > button[data-glass-empty="true"]{display:block!important}
#homeTVExtras{margin-top:8px}
#homeTVExtras>summary{color:#d2dfff}
#homeTVExtras .home-layout-bar{padding:6px 0;color:var(--glass-muted)}
#homeUnifiedEditor{background:#273247;border-color:#7182a2}
[data-panel="light"]{--glass-accent:#ffd398}
[data-panel="ac"]{--glass-accent:#a7e5ff}
[data-panel="floor"]{--glass-accent:#e5bbff}
[data-panel="light"].active,[data-panel="ac"].active{display:flex;flex-direction:column}
[data-panel="light"]>.grid,[data-panel="ac"]>.grid{margin-top:auto;margin-bottom:clamp(8px,7dvh,60px);gap:10px}
[data-panel="light"]>.grid .key,[data-panel="ac"]>.grid .key{height:clamp(76px,13dvh,116px);align-items:center;justify-content:center;text-align:center;gap:8px}
.remote-panel .icon{color:var(--glass-accent);font-size:28px}
.remote-panel .label{font-size:13px;white-space:normal}
[data-panel="ac"] .ac-temp{font-size:31px;color:var(--glass-accent)}
.floor-power button{min-height:54px}.floor-heading{color:#dce3f5}
.floor-swatch{border-color:#c8d2f380}.floor-slider{min-height:44px;accent-color:#e5bbff}.floor-temp button{min-height:48px}
#yosHome,#homeSettings{background:var(--glass-bg)}
#yosHome h1{font-size:26px;letter-spacing:-.04em}
#yosHome .homeTile,#yosHome .homeDevice{background:var(--glass-button);border:1px solid #6d80a35c;box-shadow:var(--glass-shadow);border-radius:20px}
#yosHome .homeTile svg,#yosHome .homeDevice svg{stroke:var(--scene,#c8d8ff)}
#yosHome [data-home-id="arrival"],#yosHome [data-home-id="wake"],#yosHome [data-home-id="light"]{--scene:#ffd398}
#yosHome [data-home-id="sleep"],#yosHome [data-home-id="night"],#yosHome [data-home-id="movie"],#yosHome [data-home-id="floor"]{--scene:#e5bbff}
#yosHome [data-home-id="relax"],#yosHome [data-home-id="clean"]{--scene:#a4e8c9}
#yosHome [data-home-id="ac"]{--scene:#a7e5ff}
#homeDetailNav{background:#151c2c;border-top:1px solid #6d80a355;gap:4px}
#homeDetailNav button{background:transparent;border:0;box-shadow:none;color:#aebbd1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;font-size:12px;min-height:54px}
#homeDetailNav button::before{font-size:22px;line-height:1.1;color:inherit}
#homeDetailNav button[data-detail="home"]::before{content:"⌂"}#homeDetailNav button[data-detail="remote"]::before{content:"☷"}#homeDetailNav button[data-detail="settings"]::before{content:"⚙"}
#homeDetailNav button[aria-current="page"]{border:0;color:#c9d9ff;background:radial-gradient(ellipse at bottom,#536ec566,transparent 75%)}
@media(max-width:360px){.remote-panel{padding-inline:4px}.home-fixed-keys{gap:5px}.home-fixed-keys button{font-size:11px}#homeFlickPad{min-height:112px}}
@media(max-height:700px){.tv-card .head .title{font-size:22px;min-height:26px}.home-fixed-keys button{min-height:50px}.home-fixed-keys{margin:5px 0}#homeFlickPad{min-height:110px}.remote-panel{padding-block:3px}.home-launcher-bar{padding-top:4px;margin-top:4px}#homeLauncherHandle{min-height:48px}.tv-card .tv-studio{margin-top:5px}}
@media(prefers-reduced-motion:reduce){.remote-panel button{transition:none}}

/* Glass M presentation fidelity and meaningful status */
#homePageSwitch.glass-tv-page{grid-template-rows:32px 44px;min-height:76px}
#homePageSwitch.glass-tv-page #homeTVBrand{grid-row:1;grid-column:2;background:transparent;border:0;color:#f4f5fc;font-weight:750;font-size:26px;line-height:1.1;min-height:32px;justify-content:center;padding:0;letter-spacing:.025em}
#homeTVBrand::after{display:none}
#homePageSwitch.glass-tv-page [data-prev]{grid-row:2;grid-column:1}
#homePageSwitch.glass-tv-page output{grid-row:2;grid-column:2}
#homePageSwitch.glass-tv-page [data-next]{grid-row:2;grid-column:3}
#homeTVBrand:focus-visible{outline:2px solid #b4c8ff;outline-offset:-3px}
.tv-card .head .tools{justify-content:flex-end}
.glass-layout-status{display:block;color:#c5d2ed;font-size:11px;line-height:1.4;overflow-wrap:anywhere;padding:4px 6px;min-height:18px}
.glass-layout-status[data-glass-show="false"]{display:none}
.home-fixed-keys button[data-glass-icon]:not([data-glass-icon=""])::before{content:"";width:24px;height:24px;display:block;flex-shrink:0;background:#d6e4ff;-webkit-mask-repeat:no-repeat;mask-repeat:no-repeat;-webkit-mask-position:center;mask-position:center;-webkit-mask-size:contain;mask-size:contain}
.home-fixed-keys button[data-glass-icon="back"]::before{-webkit-mask-image:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22black%22%20stroke-width%3D%221.9%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22M9%2010H4l5-5M4%2010h11a5%205%200%201%201%200%2010h-3%22%2F%3E%3C%2Fsvg%3E");mask-image:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22black%22%20stroke-width%3D%221.9%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22M9%2010H4l5-5M4%2010h11a5%205%200%201%201%200%2010h-3%22%2F%3E%3C%2Fsvg%3E")}
.home-fixed-keys button[data-glass-icon="home"]::before{-webkit-mask-image:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22black%22%20stroke-width%3D%221.9%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22m3%2010%209-7%209%207v10a1%201%200%200%201-1%201h-5v-7H9v7H4a1%201%200%200%201-1-1Z%22%2F%3E%3C%2Fsvg%3E");mask-image:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22black%22%20stroke-width%3D%221.9%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22m3%2010%209-7%209%207v10a1%201%200%200%201-1%201h-5v-7H9v7H4a1%201%200%200%201-1-1Z%22%2F%3E%3C%2Fsvg%3E")}
.home-fixed-keys button[data-glass-icon="quick"]::before{-webkit-mask-image:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22black%22%20stroke-width%3D%221.9%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22m13%202-9%2012h7l-1%208%2010-13h-7z%22%2F%3E%3C%2Fsvg%3E");mask-image:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22black%22%20stroke-width%3D%221.9%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22m13%202-9%2012h7l-1%208%2010-13h-7z%22%2F%3E%3C%2Fsvg%3E")}
.home-fixed-keys button[data-glass-icon="input"]::before{-webkit-mask-image:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22black%22%20stroke-width%3D%221.9%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22M13%204h5a2%202%200%200%201%202%202v12a2%202%200%200%201-2%202h-5M3%2012h12m-5-5%205%205-5%205%22%2F%3E%3C%2Fsvg%3E");mask-image:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22black%22%20stroke-width%3D%221.9%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22M13%204h5a2%202%200%200%201%202%202v12a2%202%200%200%201-2%202h-5M3%2012h12m-5-5%205%205-5%205%22%2F%3E%3C%2Fsvg%3E")}
.home-fixed-keys button[data-glass-icon="volumeDown"]::before{-webkit-mask-image:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22black%22%20stroke-width%3D%221.9%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22M4%209h4l5-4v14l-5-4H4zM17%2012h5%22%2F%3E%3C%2Fsvg%3E");mask-image:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22black%22%20stroke-width%3D%221.9%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22M4%209h4l5-4v14l-5-4H4zM17%2012h5%22%2F%3E%3C%2Fsvg%3E")}
.home-fixed-keys button[data-glass-icon="mute"]::before{-webkit-mask-image:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22black%22%20stroke-width%3D%221.9%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22M4%209h4l5-4v14l-5-4H4zM17%209l5%206m0-6-5%206%22%2F%3E%3C%2Fsvg%3E");mask-image:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22black%22%20stroke-width%3D%221.9%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22M4%209h4l5-4v14l-5-4H4zM17%209l5%206m0-6-5%206%22%2F%3E%3C%2Fsvg%3E")}
.home-fixed-keys button[data-glass-icon="volumeUp"]::before{-webkit-mask-image:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22black%22%20stroke-width%3D%221.9%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22M3%209h4l5-4v14l-5-4H3zM16%208a6%206%200%200%201%200%208m3-11a10%2010%200%200%201%200%2014%22%2F%3E%3C%2Fsvg%3E");mask-image:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22black%22%20stroke-width%3D%221.9%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22M3%209h4l5-4v14l-5-4H3zM16%208a6%206%200%200%201%200%208m3-11a10%2010%200%200%201%200%2014%22%2F%3E%3C%2Fsvg%3E")}
.home-fixed-keys button[data-glass-icon="stop"]::before{-webkit-mask-image:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22black%22%20stroke-width%3D%221.9%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Crect%20x%3D%225%22%20y%3D%225%22%20width%3D%2214%22%20height%3D%2214%22%20rx%3D%223%22%2F%3E%3C%2Fsvg%3E");mask-image:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22black%22%20stroke-width%3D%221.9%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Crect%20x%3D%225%22%20y%3D%225%22%20width%3D%2214%22%20height%3D%2214%22%20rx%3D%223%22%2F%3E%3C%2Fsvg%3E")}
@media(max-height:700px){#homePageSwitch.glass-tv-page{grid-template-rows:26px 44px;min-height:70px}#homePageSwitch.glass-tv-page #homeTVBrand{font-size:22px;min-height:26px}}

/* Glass M2: uninterrupted scroll and compact controls */
.tv-card.active{overflow-y:auto!important;overflow-x:hidden!important;touch-action:pan-y;min-height:0}
#homeTVHead:empty{display:none!important}
#homeTVToolbar{display:flex!important;flex-wrap:wrap;align-items:center;justify-content:flex-end;gap:4px;margin:0 0 6px;min-height:44px;width:100%;overflow:visible!important;position:relative;flex:none}
#homeTVToolbar .tool{display:inline-flex!important;align-items:center;justify-content:center;flex:0 0 auto;min-height:44px;min-width:44px;padding:0 8px;border:0;background:transparent;box-shadow:none;color:#c6d2ef;font-size:13px;border-radius:12px}
#homeTVToolbar .homePower{margin-right:auto;background:#423342;color:#ffd4df;border:1px solid #a37c94}
#homeTVToolbar #homeLayoutOpen{background:#34415a;border:1px solid #6d80a36b}
#homeTVToolbar .mode-badge{font-size:11px;color:#aebbd1}
.tv-card .home-launcher-bar{display:flex!important;justify-content:space-between;align-items:center;gap:8px;border-top:1px solid #66779866;padding:3px 0 0;margin:5px 0 2px;min-height:44px}
#homeLauncherHandle{display:none!important}
#homeAppsTitle{font-size:15px;font-weight:650;color:#d5e0fa;margin:0}
.tv-card .home-launcher-bar .tool{display:inline-flex!important;align-items:center;justify-content:center;width:auto!important;min-width:48px;min-height:44px;padding:0 10px;background:transparent;border:0;box-shadow:none;font-size:13px;color:#b4c8ff}
#tvAppScroll.home-expanded{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important;max-height:none!important;height:auto!important;overflow:visible!important;gap:7px;padding:0 0 4px}
#tvAppScroll.home-expanded>button{min-width:0;overflow-wrap:anywhere;white-space:normal}
#homeAllApps>div{max-height:none!important;overflow:visible!important}
#homeTVExtras{display:block!important;margin:2px 0 6px}
#homeTVExtras>summary{min-height:44px}
#homeUnifiedEditor .m2FieldLabel{font-size:12px;color:#cbd8f1;margin:8px 0 2px}
#homeUnifiedEditor select,#homeUnifiedEditor input{max-width:100%;width:100%}
#homeFlickPad{touch-action:none!important;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}
#homeFlickPad[data-m2-hold]{border-color:#d7e5ff;box-shadow:inset 0 0 26px #a0b6ff55}
.glass-layout-status{position:fixed!important;bottom:calc(76px + env(safe-area-inset-bottom));left:16px;right:16px;z-index:50;background:#273247;border:1px solid #7487b0;border-radius:12px;padding:10px;pointer-events:none;box-shadow:0 4px 18px #070c17aa}
.glass-layout-status[data-glass-show="false"]{display:none!important}
#presetHome{width:100%;min-width:0;display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important}
#presetHome button{min-width:0!important;width:100%;padding-inline:4px}

/* Glass M3 home power cards */
#yosHome{grid-template-rows:32px 22px minmax(150px,3fr) 44px minmax(174px,1.9fr) minmax(0,auto) 58px;gap:8px;overflow-y:auto}
#yosHome .homeScenes{min-height:150px}
#yosHome .homeDevices{min-height:174px;grid-template-rows:repeat(2,minmax(82px,1fr))}
#yosHome .m3DeviceCard{display:grid;grid-template-columns:minmax(0,1fr) 54px;grid-template-rows:minmax(44px,1fr) 44px;gap:0 4px;background:var(--glass-button);border:1px solid #6d80a35c;box-shadow:var(--glass-shadow);border-radius:20px;min-width:0;padding:4px 7px}
#yosHome .m3DeviceCard .homeDevice{grid-column:1/-1;background:transparent;border:0;box-shadow:none;padding:0 2px;min-height:44px;font-size:clamp(12px,3.6vw,16px);gap:6px}
#yosHome .m3DeviceCard .homeDevice>svg:first-child{width:23px;color:inherit}
#yosHome .m3State{align-self:center;font-size:11px;line-height:1.2;white-space:normal;color:#aebbd1}
#yosHome .m3State:before{content:"";display:inline-block;width:8px;height:8px;margin-right:4px;border-radius:50%;background:#e4b94c}
#yosHome .m3DeviceCard[data-state="on"] .m3State:before{background:#68eaa0}
#yosHome .m3DeviceCard[data-state="off"] .m3State:before{background:#b7c6e3}
#yosHome .m3Power{border:1px solid #8c9ab777;box-shadow:inset 0 1px 2px #fff2;background:linear-gradient(150deg,#536079,#344056);border-radius:999px;min-height:44px;min-width:48px;align-self:center;display:grid;place-items:center;font-size:23px;line-height:1}
#yosHome .m3DeviceCard[data-state="on"] .m3Power{background:linear-gradient(150deg,#53dc87,#159f52);border-color:#79f0a3;box-shadow:0 0 12px #44cf6650,inset 0 1px 2px #fff4}
#yosHome .m3DeviceCard[data-state="unknown"] .m3Power{border-color:#d7b66a88}
#yosHome .m3Head{display:flex;align-items:center;justify-content:space-between;gap:4px;min-height:44px}
#yosHome .m3Head h2{align-self:center}
#yosHome .m3Head button{background:transparent;color:#c9d8f3;min-height:44px;padding:0 8px;font-size:12px}
#yosHome .m3Legend{grid-row:6;font-size:10px;color:#aebbd1;text-align:center;align-self:center}
#yosHome #homeFeedback:not(:empty){position:fixed;bottom:calc(75px + env(safe-area-inset-bottom));left:14px;right:14px;z-index:30;padding:8px;background:#263147;border-radius:12px;max-height:90px}
@media(max-height:720px){#yosHome{grid-template-rows:30px 18px minmax(135px,3fr) 44px minmax(168px,1.9fr) minmax(0,auto) 52px;gap:5px}#yosHome .homeScenes{min-height:135px}}

/* YOS_AMBER_20261201_HOME */
:root{--glass-bg:#111111;--glass-ink:#F7F3EB;--glass-muted:#B8B4AD;--glass-edge:#4C4943;--glass-accent:#E8BE7A;--glass-button:linear-gradient(155deg,#30302F,#20201F 65%,#292827);--glass-shadow:inset 0 1px 1px #FFFFFF16,0 3px 8px #00000044}
html,body,#yosHome,#homeSettings{background:#111111;color:#F7F3EB}
.remote-panel,[data-panel=light],[data-panel=ac],[data-panel=floor]{--glass-accent:#E8BE7A}
.remote-panel .key,.remote-panel .tool,.home-fixed-keys button,#homeLauncherHandle,#tvAppScroll button,.floor-power button,.floor-temp button,#yosHome .homeTile,#yosHome .m3DeviceCard{background:var(--glass-button);border-color:#494844;box-shadow:var(--glass-shadow);color:var(--glass-ink)}
#homeFlickPad{background:linear-gradient(150deg,#2E2D2B,#222221 65%,#33322F);border-color:#77736A;box-shadow:inset 0 0 20px #FFFFFF08;color:#F7F3EB}
#homeFlickPad[data-m2-hold]{border-color:#E8BE7A;box-shadow:inset 0 0 26px #E8BE7A33}
.home-fixed-keys button[data-glass-icon]::before{background:#F7F3EB}
#homeTVToolbar .tool,#homePageSwitch,#homeAppsTitle,.tv-card .home-launcher-bar .tool,#yosHome .m3Head button{color:#F7F3EB}
#homeTVToolbar .homePower,#homeTVToolbar #homeLayoutOpen{background:#42382A;color:#F4D7A4;border-color:#AE905D}
#presetHome button{accent-color:#E8BE7A}
.tv-studio .compact-adjust input::-webkit-slider-runnable-track{background:linear-gradient(90deg,#E8BE7A,#54514B)}
.tv-studio .compact-adjust input::-webkit-slider-thumb{background:#F7F3EB;border-color:#F7F3EB}
#yosHome .homeTile svg,#yosHome .homeDevice svg{stroke:#F7F3EB}
#yosHome .m3Power{background:linear-gradient(150deg,#41403D,#282725);border-color:#68645D}
#yosHome .m3DeviceCard[data-state=on] .m3Power{background:#E8BE7A;color:#111111;border-color:#E8BE7A;box-shadow:none}
#yosHome .m3DeviceCard[data-state=on] .m3State:before{background:#E8BE7A}
#yosHome .m3DeviceCard[data-state=off] .m3State:before{background:#96938E}
#yosHome .m3DeviceCard[data-state=unknown] .m3Power{border-color:#D7B66A}
#yosHome .m3State,#yosHome .m3Legend{color:#B8B4AD}
.floor-slider{accent-color:#E8BE7A}

/* YOS_HOME_SECTION_20261201 */
#yosHome:not([hidden])[data-yos-home-section]{display:flex;flex-direction:column;gap:10px}
#yosHome[data-yos-home-section] > nav{margin-top:auto;flex-shrink:0}
#yosHome .yosHomeSectionTabs{display:grid;grid-template-columns:1fr 1fr;gap:8px;flex-shrink:0}
#yosHome .yosHomeSectionTabs button{min-height:48px;border:1px solid #4C4943;border-radius:14px;background:#222221;color:#F7F3EB;font-weight:700}
#yosHome .yosHomeSectionTabs button[aria-pressed=true]{background:#E8BE7A;color:#111111;border-color:#E8BE7A}
#yosHome[data-yos-home-section=devices] > .yosHomeSceneHeading,#yosHome[data-yos-home-section=devices] > .homeScenes,#yosHome[data-yos-home-section=scenes] > .m3Head,#yosHome[data-yos-home-section=scenes] > .homeDevices,#yosHome[data-yos-home-section=scenes] > .m3Legend{display:none!important}
#yosHome[data-yos-home-section=scenes] > .homeScenes{flex:1;min-height:300px}
#yosHome[data-yos-home-section=devices] > .homeDevices{flex:1;min-height:240px;grid-template-rows:repeat(2,minmax(112px,1fr))}
#yosHome[data-yos-home-section] .m3DeviceCard .homeDevice>svg:first-child{width:30px}

#homePageSwitch.glass-tv-page{grid-template-rows:24px 28px;min-height:52px}
#homePageSwitch.glass-tv-page #homeTVBrand{font-size:20px;min-height:44px;grid-row:1 / 3;align-self:start;align-items:start;padding-top:3px}
#homePageSwitch.glass-tv-page [data-prev],#homePageSwitch.glass-tv-page [data-next]{grid-row:1 / 3}
#homePageSwitch.glass-tv-page output{pointer-events:none;align-self:center;font-size:12px}
#homeTVTopSlots{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin:4px 0 8px}
#homeTVTopSlots button{min-width:0;min-height:44px;padding:4px;font-size:14px;line-height:1.12;overflow-wrap:anywhere;background:#25324a;color:#eef2fb;border:1px solid #516282;border-radius:12px}
button[data-seek-button]{touch-action:none!important;-webkit-touch-callout:none;user-select:none}
button[data-seeking="true"]{outline:2px solid #a6b9ed;outline-offset:-2px;background:#3b537a!important}
#homeTVTopSlots button.home-selected{outline:2px solid #b4c8ff}
#homeTVTopSlots button svg{display:block;margin:auto;width:21px;height:21px;stroke:currentColor;fill:none;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
#tvPictureBar{padding:7px 9px 3px;margin:8px 0;background:#1a2435;border:1px solid #485673;border-radius:14px}
#tvPictureBar .picture-selector{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:3px}
#tvPictureBar .picture-selector button{min-width:0;min-height:44px;padding:3px 1px;color:#bac6df;font-size:clamp(10px,3.15vw,13px);font-weight:650;background:transparent;border:1px solid transparent;border-radius:9px}
#tvPictureBar .picture-selector button[aria-pressed="true"]{color:#fff;background:#374c73;border-color:#849fce}
#tvPictureBar .compact-adjust{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;align-items:center;margin:0;padding:0}
#tvPictureBar input{min-width:0;width:100%;min-height:44px;accent-color:#a4b9ee;touch-action:pan-y}
#tvPictureBar input[type="range"]{appearance:none;-webkit-appearance:none;background:transparent}
#tvPictureBar input[type="range"]::-webkit-slider-runnable-track{height:9px;border-radius:8px;background:#526180}
#tvPictureBar input[type="range"]::-webkit-slider-thumb{appearance:none;-webkit-appearance:none;width:24px;height:24px;margin-top:-7.5px;border-radius:50%;border:1px solid #a6b9ed;background:#edf2ff}
#tvPictureBar output{min-width:48px;text-align:right;color:#dbe5fb;font-size:12px;font-variant-numeric:tabular-nums}

.guide-entry,#tvAudioOpen{display:block;width:100%;min-height:44px;color:#dbe6ff;background:#252e43;border:1px solid #4b5e83;border-radius:9px;font-size:13px;font-weight:650}
.guide-entry{margin:0 0 5px}
#tvAudioOpen{margin:5px 0}
#tvExampleLayer,#tvAudioLayer{z-index:62}
#tvExampleMode{display:block;width:100%;min-height:44px;margin:5px 0 8px;background:#27344c;border:1px solid #63779a;border-radius:9px;color:#f4f6ff;font-size:15px;padding:0 10px}
.guide-jumps{list-style:none;margin:0 0 10px;padding:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px}
.guide-jumps button,.audio-choices button{min-height:44px;width:100%;padding:3px;background:#252e42;color:#d6e1ff;border:1px solid #526283;border-radius:9px;font-size:13px}
.guide-jumps button[aria-pressed="true"],.audio-choices button[aria-pressed="true"]{background:#405477;border-color:#aac5f2;color:#fff}
.audio-choices button:disabled{opacity:.62}
.audio-choices{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}
.audio-quick{margin-top:12px;min-height:44px}
#tvExampleRows{margin:0;display:grid;gap:2px}
#tvExampleRows div{display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,1fr);gap:8px;align-items:center;padding:5px 8px;min-height:30px;background:#1d2535;border-radius:6px}
#tvExampleRows dt{font-size:13px;color:#c8d3e9;overflow-wrap:anywhere}
#tvExampleRows dd{margin:0;text-align:right;color:#fff;font-size:15px;font-weight:650;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}

@keyframes r10-jiggle{0%,100%{transform:rotate(-1.5deg)}50%{transform:rotate(1.5deg)}}
.r10-editing [data-home-slot]{animation:r10-jiggle .31s ease-in-out infinite;touch-action:none;user-select:none;-webkit-touch-callout:none;outline:1px dashed #8497ba;outline-offset:-2px}
.tv-card.r10-editing #tvAppScroll.home-expanded > button[data-glass-empty="true"]{display:block!important}
.r10-editing [data-home-slot]:nth-child(2n){animation-delay:-.15s}
.r10-editing [data-home-slot]:nth-child(3n){animation-delay:-.09s}
.r10-editing [data-home-slot].r10-drag-source{opacity:.28;animation:none}
.r10-editing [data-home-slot].r10-drop{outline:2px solid #c4deff;outline-offset:-2px;animation:none}
.r10-ghost{position:fixed;z-index:99;transform:translate(-50%,-50%) scale(1.06);pointer-events:none;border-radius:12px;background:#435777;color:#fff;border:1px solid #c5d6ff;box-shadow:0 8px 16px #0008}
.r10-ghost svg{width:22px;height:22px;fill:none;stroke:#fff;stroke-width:1.8}
@media(prefers-reduced-motion:reduce){.r10-editing [data-home-slot]{animation:none}}
#homeEditRibbon{position:sticky;top:0;z-index:5;background:#222b3c;display:flex;flex-wrap:wrap;align-items:center;gap:5px;padding:5px 6px;border-radius:10px;margin:4px 0 8px;color:#dbe4f8;font-size:12px}
#homeEditRibbon span{flex:1 1 100%}
#homeEditRibbon button{min-height:44px;min-width:44px;padding:6px 9px;background:#27354c;color:#e5edfb;border:1px solid #556b90;border-radius:9px}
#homeEditRibbon .r10-done{margin-left:auto;background:#435777;color:#fff}
#homeFunctionSheet,#homeUnifiedEditor{position:fixed!important;z-index:80;left:8px;right:8px;bottom:max(8px,env(safe-area-inset-bottom));max-height:58dvh;overflow:auto;overscroll-behavior:contain;padding:10px 12px;border-radius:18px;background:#1e2636;color:#eef3ff;border:1px solid #5e7396;box-shadow:0 0 0 100vmax #0008}
#homeFunctionSheet[hidden],#homeUnifiedEditor[hidden],#homeEditRibbon[hidden],#homeUnifiedEditor [data-r10-internal]{display:none!important}
.r10-sheet-head{position:sticky;top:0;background:#1e2636;display:flex;justify-content:space-between;align-items:center;gap:12px;z-index:1}
.r10-sheet-head button,.r10-function-list button{min-height:44px;background:#27354c;color:#edf4ff;border:1px solid #475b7d;border-radius:9px} .r10-sheet-head button{padding:6px 10px}
.r10-function-list{display:grid;gap:4px}
.r10-function-list button{text-align:left;padding:7px 11px}
.r10-function-list button[aria-current="true"]{border-color:#a9c7ff;background:#384a68}

.r11-state{margin:clamp(12px,3dvh,26px) 0 10px;padding:12px 14px;border:1px solid var(--glass-line,#454340);border-radius:16px;background:var(--glass-button,#222220);color:inherit}
.r11-row{display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:13px}
.r11-row[hidden]{display:none!important}
.r11-row button{min-height:44px;min-width:44px;padding:4px 10px;border:1px solid var(--glass-line,#595653);border-radius:9px;background:transparent;color:var(--glass-accent);font-size:12px}
.r11-state strong{display:block;color:var(--glass-accent);font-size:clamp(23px,7vw,33px);font-variant-numeric:tabular-nums;margin:0 0 7px}
.r11-data{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.r11-data div{border-top:1px solid var(--glass-line,#454340);padding-top:5px}
.r11-data small,.r11-note{color:var(--glass-muted,#b7b7b7);font-size:12px}
.r11-data b{display:block;font-size:21px;margin-top:3px;font-variant-numeric:tabular-nums}
.r11-note{margin-top:7px;line-height:1.45}
#r11LightRange{display:block;width:100%;min-height:44px;accent-color:var(--glass-accent);touch-action:none}
#r11LightSteps{width:58px;min-height:44px}
#r11LightSetupRow{padding-top:8px}
.tv-card #presetHome,.tv-card .guide-entry{display:none!important}
.tv-card #tvAudioOpen{display:none!important;align-items:center;justify-content:center;gap:7px;width:auto;min-width:44px;min-height:44px;margin:4px 0 6px auto;padding:0 12px;background:#111113!important;color:#5EE2A0!important;border:0!important;border-radius:12px}
.tv-card #tvAudioOpen svg{flex:none}
[data-panel="tv"] #homeTVTopSlots,[data-panel="tv"] #r13Quick,[data-panel="tv"] .home-fixed-keys,[data-panel="tv"] #tvAppScroll{grid-template-columns:repeat(var(--r13-cols,4),minmax(0,1fr))!important}
[data-panel="tv"] #r13Quick{display:grid;gap:8px;margin:8px 0}
[data-panel="tv"] [data-home-slot]{width:100%;min-width:0!important;height:64px!important;min-height:64px!important;max-height:64px!important;position:relative;overflow:hidden;touch-action:pan-y}
[data-panel="tv"].r10-editing [data-home-slot]{touch-action:none}
[data-panel="tv"] [data-r13-fifth][hidden]{display:none!important}
.r13-tile-glyph{display:block;font-size:21px;line-height:23px}
[data-panel="tv"] [data-r13-kind]{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;font-size:11px!important;line-height:1.15}
[data-panel="tv"] [data-r13-color="sand"]{--r13-ink:#ffe4a8;--r13-fill:#493722}
[data-panel="tv"] [data-r13-color="sky"]{--r13-ink:#d5e8ff;--r13-fill:#273d5b}
[data-panel="tv"] [data-r13-color="mint"]{--r13-ink:#c9ffec;--r13-fill:#24483e}
[data-panel="tv"] [data-r13-color="lilac"]{--r13-ink:#f2ddff;--r13-fill:#443455}
[data-panel="tv"] [data-r13-color="rose"]{--r13-ink:#ffd9dd;--r13-fill:#502f37}
[data-panel="tv"] [data-r13-color="cyan"]{--r13-ink:#75D9E9;--r13-fill:#203e44}
[data-panel="tv"] [data-r13-color="orange"]{--r13-ink:#FFB879;--r13-fill:#493522}
[data-panel="tv"] [data-r13-color="coral"]{--r13-ink:#FF9F97;--r13-fill:#4b2d2a}
[data-panel="tv"] [data-r13-color="indigo"]{--r13-ink:#B9B7FF;--r13-fill:#323359}
[data-panel="tv"] [data-r13-color="slate"]{--r13-ink:#B9C3D3;--r13-fill:#313b48}
[data-panel="tv"] button[data-home-slot]:not([data-r13-color])::before{background-color:var(--yos-icon-ink,#F7F3EB)!important}
[data-panel="tv"] button[data-home-slot]:not([data-r13-color]) svg{color:var(--yos-icon-ink,#F7F3EB)!important;stroke:currentColor!important}
[data-panel="tv"] button[data-home-slot]:not([data-r13-color]):is(:not([data-glass-icon]),[data-glass-icon=""]):not([data-r13-kind]){color:var(--yos-icon-ink,#F7F3EB)!important}
#homeDetailNav button[data-detail="home"]::before{color:#FFB879!important}
#homePageSwitch #yosHomeControl{display:none}
#homePageSwitch.glass-tv-page{grid-template-columns:44px minmax(0,1fr) 44px 44px}
#homePageSwitch.glass-tv-page #yosHomeControl{display:block;grid-column:4;grid-row:1 / 3;min-height:44px;font-size:25px;color:#FFB879!important}

[data-panel="tv"] button[data-r13-color]{color:var(--r13-ink)!important;background:var(--r13-fill)!important;border-color:var(--r13-ink)!important}
#homeEditRibbon button[aria-pressed="true"]{background:#57472e;border-color:#e8be7a;color:#ffe2a5}
#homeFunctionSheet{background:#1c1c22;border-color:#54515b;max-height:78vh;max-height:78dvh;color:#f4f0e8}
#homeFunctionSheet .r10-sheet-head{background:#1c1c22;padding-bottom:7px}
#homeFunctionSheet .r10-function-list{display:block}
.r13-categories{display:flex;gap:6px;overflow:auto;scrollbar-width:none;padding:2px 0 8px}
#homeFunctionSheet .r13-categories button{display:grid;text-align:center;place-items:center;flex:0 0 auto;min-width:54px;padding:3px 7px;line-height:1.1;background:#292831;border-color:#494750;color:#e9e5da}
.r13-categories button span{font-size:19px}.r13-categories button small{font-size:10px}
#homeFunctionSheet .r13-categories button[aria-pressed="true"]{background:#4a3c2b;border-color:#e8be7a;color:#ffe5af}
.r13-wheel-frame{position:relative;background:#15151a;border-radius:13px;overflow:hidden}
.r13-wheel-frame::after{content:"";position:absolute;inset:42px 4px auto;height:42px;box-sizing:border-box;pointer-events:none;border:1px solid #89714d;border-radius:10px}
.r13-wheel{height:126px;box-sizing:border-box;padding:42px 6px;overflow:auto;scroll-snap-type:y mandatory;scrollbar-width:none;overscroll-behavior:contain;touch-action:pan-y}
#homeFunctionSheet .r13-wheel button{height:42px;min-height:42px;width:100%;box-sizing:border-box;display:flex;align-items:center;justify-content:center;gap:9px;scroll-snap-align:center;background:transparent;color:#9e99a4;border:0;padding:1px 6px;text-align:center}
#homeFunctionSheet .r13-wheel button[aria-selected="true"]{background:#2d2930;color:#fff0ce;font-size:15px;font-weight:700}
.r13-hint{text-align:center;color:#b8b1bf;font-size:11px;margin:5px 0}
.r13-colors{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));justify-items:center;gap:2px;margin:4px 0 6px}
#homeFunctionSheet .r13-colors button{position:relative;width:44px;min-height:44px;background:none;border:1px solid transparent;padding:0}
.r13-colors button::after{content:"";position:absolute;inset:9px;background:var(--swatch);border-radius:50%}
#homeFunctionSheet .r13-colors button[aria-pressed="true"]{border-color:#e8be7a}
#homeFunctionSheet .r13-apply{width:100%;text-align:center;background:#51402d;border-color:#95774e;color:#fff1d2;font-weight:700}
#homeFunctionSheet input:not([hidden]){width:100%;min-height:44px;background:#26242b;color:white;border:1px solid #5a535e;border-radius:8px;padding:8px;box-sizing:border-box}
.tv-card #r2PictureProfiles:not(.r13-presets-open){display:none!important}
.tv-card #homeTVTopSlots>button{background:var(--glass-button);border-color:#494844;border-radius:17px;color:var(--glass-ink);box-shadow:var(--glass-shadow)}
[data-panel="tv"] #tvAppScroll.home-expanded{grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:8px!important}
[data-panel="tv"] #tvAppScroll.home-expanded>button{width:100%!important;justify-self:stretch}
.r14-expand{outline:2px solid #e8be7a;outline-offset:3px;border-radius:12px}
.r10-ghost.r14-edge{border:2px solid #e8be7a}
.tv-card.r10-editing #tvAppScroll.home-expanded>button[data-r13-fifth][hidden]{display:none!important}
[data-home-slot] svg{width:24px;height:24px;stroke:currentColor;fill:none;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;flex:none}
#homeTVTopSlots button svg{width:24px;height:24px}
#homeTVToolbar{display:none!important}
.tv-card #r15Controls button{background:var(--glass-button);color:var(--glass-ink);border-color:#494844}
#homeFlickPad{box-sizing:border-box!important;height:136px!important;min-height:136px!important;max-height:136px!important}
#tvPictureBar{box-sizing:border-box;height:64px;min-height:64px;padding:3px 5px!important;margin:6px 0;display:grid;grid-template-rows:25px 27px;gap:3px}
#tvPictureBar .picture-selector{margin:0;padding:0;height:25px}
#tvPictureBar .picture-selector button{min-height:25px;height:25px;padding:1px 3px;font-size:11px}
#tvPictureBar .compact-adjust{height:27px;margin:0;padding:0}
#tvPictureBar input{height:26px;margin:0}
.r10-editing #homeFlickPad,.r10-editing #tvPictureBar{animation:r10-jiggle .34s ease-in-out infinite;touch-action:none;user-select:none;outline:1px dashed #b9a075}
.r10-editing #tvPictureBar>*{pointer-events:none}
@media(prefers-reduced-motion:reduce){.r10-editing #homeFlickPad,.r10-editing #tvPictureBar{animation:none}}
.r15-target{outline:2px solid #e8be7a;outline-offset:2px;border-radius:9px}
.r15-ghost{position:fixed;pointer-events:none;z-index:101;transform:translate(-50%,-50%);border:1px solid #e8be7a;border-radius:11px;background:#2e281f;color:#fff4dc;padding:8px 12px}

#homeFlickPad[data-r16-pad-height="3"]{height:208px!important;min-height:208px!important;max-height:208px!important}
#homeFlickPad{position:relative}
#homeFlickPad .yosDpad{position:absolute;inset:0;width:100%;height:100%;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));grid-template-rows:repeat(3,minmax(0,1fr));gap:0;align-items:stretch;padding:0;touch-action:none}
#homeFlickPad .yosDpad button{min-width:0;min-height:0;height:100%;width:100%;padding:0;border:0;border-radius:12px;background:transparent;color:#d3deff;font-size:28px;font-weight:600;touch-action:none;-webkit-touch-callout:none;user-select:none}
#homeFlickPad .yosDpad button[data-dir="confirm"]{background:#24252b;font-size:17px}
#homeFlickPad .yosDpad button:active,#homeFlickPad .yosDpad button[data-pressed="true"]{background:#263853;color:white}
#homeFlickPad .yosDpad button[data-dir="up"]{grid-area:1/2}#homeFlickPad .yosDpad button[data-dir="left"]{grid-area:2/1}#homeFlickPad .yosDpad button[data-dir="confirm"]{grid-area:2/2}#homeFlickPad .yosDpad button[data-dir="right"]{grid-area:2/3}#homeFlickPad .yosDpad button[data-dir="down"]{grid-area:3/2}
#homeFlickPad .yosDpad{display:grid;place-items:center;grid-template:1fr / 1fr;overflow:hidden}
#homeFlickPad .yosDpad button:not([data-dir="confirm"]){display:none}
#homeFlickPad .yosDpad button[data-dir="confirm"]{grid-area:1/1;width:56px;height:56px;min-height:56px;border-radius:50%;border:1px solid #819de0;background:#24252b;z-index:1;box-shadow:0 3px 10px #0006}
#homeFlickPad .yosDpad button[data-pressed="true"]{background:#344d77}
#homeFlickPad .yosDpad:before{content:"";grid-area:1/1;width:124px;height:124px;border-radius:50%;border:1px solid #819de0;pointer-events:none}
#homeFlickPad .r16-pad-size:not([hidden]){position:absolute;right:0;bottom:0;z-index:2}
.r16-pad-size[hidden]{display:none!important}
.r16-pad-size{position:absolute;z-index:2;right:6px;bottom:6px;display:flex;gap:4px}
.r16-pad-size button{min-width:44px;min-height:44px;border:1px solid #61584c;border-radius:10px;background:#262523;color:#e5ddd0;font-size:12px;touch-action:manipulation}
.r16-pad-size button[aria-pressed="true"]{background:#4c3d2b;color:#ffe3af;border-color:#e8be7a}

/* R23.11 Pure Black — paint only, no layout migrations */
:root{--glass-bg:#000;--glass-ink:#fff;--glass-muted:#9999A3;--glass-edge:#222225;--glass-accent:#709BFF;--glass-button:#111113;--glass-shadow:none}
html,body,#yosHome,#homeSettings,.page{background:#000!important;color:#fff}
#yosHome .m3DeviceCard,#yosHome .homeTile,.remote-panel .key,.remote-panel .tool,.home-fixed-keys button,#tvAppScroll button,#homeTVTopSlots button,.floor-power button,.floor-temp button,#presetHome button,#r2PictureProfiles button,#homeFlickPad,#tvPictureBar,.r11-state,.config-card,#homeFunctionSheet,#homeSettings button,#homeSettings input,#homeSettings select,.m3Choice,.m3Choice button{background:#111113!important;border-color:transparent!important;box-shadow:none!important;color:#fff}
#yosHome .m3DeviceCard .homeDevice{background:transparent!important;border:0!important;box-shadow:none!important}
#yosHome .homeTile,#yosHome .m3DeviceCard{border-radius:20px}
#yosHome .homeTile svg,#yosHome .homeDevice>svg:first-child,#yosHome .homeNav svg,#yosHome .homeGear svg{stroke:var(--scene,#AAB8D4)!important}
#yosHome .homeDevice>svg:last-child{stroke:#9999A3!important}
#yosHome [data-home-id="tv"]{--scene:#AC8CFF}#yosHome [data-home-id="light"]{--scene:#FFD05C}#yosHome [data-home-id="ac"]{--scene:#54D9F8}#yosHome [data-home-id="floor"]{--scene:#FFA16B}
#yosHome [data-home-id="departure"]{--scene:#AAB8D4}#yosHome [data-home-id="arrival"],#yosHome [data-home-id="home"]{--scene:#FFA16B}#yosHome [data-home-id="sleep"]{--scene:#AC8CFF}#yosHome [data-home-id="wake"]{--scene:#FFD05C}#yosHome [data-home-id="night"],#yosHome [data-home-id="remote"]{--scene:#709BFF}#yosHome [data-home-id="movie"]{--scene:#F58BCD}#yosHome [data-home-id="relax"]{--scene:#E5B38B}#yosHome [data-home-id="clean"]{--scene:#54D9F8}#yosHome [data-home-id="focus"]{--scene:#5EE2A0}
#yosHome .yosHomeSectionTabs button{background:transparent;border:0;color:#9999A3;box-shadow:none}
#yosHome .yosHomeSectionTabs button[aria-pressed=true]{background:#111113;color:#fff;border:0}
#yosHome .m3Power{background:#000!important;color:#9999A3!important;border:0!important;box-shadow:none!important}
#yosHome .m3DeviceCard[data-state=on] .m3Power{background:#15382A!important;color:#5EE2A0!important}
#yosHome .m3DeviceCard[data-state=on] .m3State:before{background:#5EE2A0}
#yosHome .m3DeviceCard[data-state=on] .m3State{color:#5EE2A0}
#yosHome .m3DeviceCard[data-state=off] .m3State:before{background:#9999A3}
#yosHome .m3DeviceCard[data-state=unknown] .m3State:before{background:#FFD05C}
#yosHome .m3DeviceCard[data-yos-no-response=true] .m3State:before{background:#FF7777}
#yosHome .m3Legend,#yosHome h2,#yosHome .m3Head button{color:#9999A3}
#yosHome .homeNav,#homeDetailNav button{background:transparent!important;box-shadow:none!important;border:0!important;color:#9999A3}
#yosHome .homeNav.active,#homeDetailNav button[aria-current=page]{color:#fff!important}
#homeDetailNav,#yosHome nav{background:#000!important;border-color:#222225!important;box-shadow:none}
#homeDetailNav button::before{content:"";display:block;width:24px;height:24px;background:var(--nav-ink);mask-size:contain;mask-repeat:no-repeat;-webkit-mask-size:contain;-webkit-mask-repeat:no-repeat}
#homeDetailNav button[data-detail=home]{--nav-ink:#FFA16B}#homeDetailNav button[data-detail=remote]{--nav-ink:#709BFF}#homeDetailNav button[data-detail=settings]{--nav-ink:#AAB8D4}
[data-panel=tv] button[data-home-slot]{background:#111113!important;border-color:transparent!important;box-shadow:none!important;color:#fff!important}
[data-panel=tv] button[data-home-slot]::before{background-color:var(--yos-icon-ink,#709BFF)!important}
[data-panel=tv] button[data-home-slot] svg{color:var(--yos-icon-ink,#709BFF)!important;stroke:currentColor!important}
[data-panel=tv] button[data-home-slot]:not([data-r13-kind]):is(:not([data-glass-icon]),[data-glass-icon=""]){color:var(--yos-icon-ink,#709BFF)!important}
[data-panel=tv] button[data-home-slot] span{color:#fff}
[data-panel=tv] button[data-home-slot][data-glass-empty=true]{color:#9999A3!important}
#homeFlickPad{color:#709BFF!important}
#homeFlickPad[data-m2-hold],button[data-seeking=true]{outline:2px solid #709BFF!important;outline-offset:-2px}
#tvPictureBar .picture-selector button[aria-pressed=true]{background:#27251B!important;color:#FFD05C!important;border-color:transparent!important}
#tvPictureBar input[type=range]::-webkit-slider-runnable-track{background:#34302A}
#tvPictureBar input[type=range]::-webkit-slider-thumb{background:#FFD05C;border-color:#FFD05C}
#homeSettings button[aria-pressed=true],#homeEditRibbon button[aria-pressed=true],#homeFunctionSheet .r13-wheel button[aria-selected=true]{color:#709BFF!important;background:#1A2436!important}
[data-panel=light]{--glass-accent:#FFD05C}[data-panel=ac]{--glass-accent:#54D9F8}[data-panel=floor]{--glass-accent:#FFA16B}
.floor-slider{accent-color:#FFA16B}.floor-power button{color:#FF7777!important}.floor-temp button{color:#FFA16B!important}
.floor-swatch{box-shadow:none!important}
.glass-layout-status{background:#111113!important;border-color:#222225!important;box-shadow:none!important;color:#fff}
#homePageSwitch.glass-tv-page #yosHomeControl{color:#FFA16B!important}
#homeDetailNav button[data-detail=home]::before{content:""!important;-webkit-mask-image:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22black%22%20stroke-width%3D%221.8%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22M3%2011l9-8%209%208v9h-6M3%2011v9h6m0-4v-3m6%203v-3m-7%203h8v1a4%204%200%200%201-4%204v1%22%2F%3E%3C%2Fsvg%3E");mask-image:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22black%22%20stroke-width%3D%221.8%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22M3%2011l9-8%209%208v9h-6M3%2011v9h6m0-4v-3m6%203v-3m-7%203h8v1a4%204%200%200%201-4%204v1%22%2F%3E%3C%2Fsvg%3E")}
#homeDetailNav button[data-detail=remote]::before{content:""!important;-webkit-mask-image:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22black%22%20stroke-width%3D%221.8%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22M6%207h12a4%204%200%200%201%204%204l-1%205a3%203%200%200%201-5%201l-2-2h-4l-2%202a3%203%200%200%201-5-1l-1-5a4%204%200%200%201%204-4zm0%204h4m-2-2v4m7-2h.1m3%202h.1%22%2F%3E%3C%2Fsvg%3E");mask-image:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22black%22%20stroke-width%3D%221.8%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22M6%207h12a4%204%200%200%201%204%204l-1%205a3%203%200%200%201-5%201l-2-2h-4l-2%202a3%203%200%200%201-5-1l-1-5a4%204%200%200%201%204-4zm0%204h4m-2-2v4m7-2h.1m3%202h.1%22%2F%3E%3C%2Fsvg%3E")}
#homeDetailNav button[data-detail=settings]::before{content:""!important;-webkit-mask-image:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22black%22%20stroke-width%3D%221.8%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22M4%206h16M4%2012h16M4%2018h16M8%203v6m8%200v6m-6%200v6%22%2F%3E%3C%2Fsvg%3E");mask-image:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22black%22%20stroke-width%3D%221.8%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22M4%206h16M4%2012h16M4%2018h16M8%203v6m8%200v6m-6%200v6%22%2F%3E%3C%2Fsvg%3E")}

/* R23.19 fixed slot geometry: all five positions are real targets while editing. */
[data-panel="tv"] [data-yos-slot-row],[data-panel="tv"] #tvAppScroll.home-expanded{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:5px!important;margin:3px 0!important;min-width:0}
.tv-card.remote-panel.active[data-panel="tv"]{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr));grid-auto-flow:row;grid-auto-rows:max-content;align-content:start;column-gap:6px;row-gap:5px}
.tv-card.remote-panel.active[data-panel="tv"]>*{grid-column:1/-1;min-width:0}
.tv-card.remote-panel.active[data-panel="tv"]>[data-yos-slot-row]{display:grid!important}
[data-panel="tv"] [data-yos-slot-row].r15-target>button:not([hidden]){outline:2px solid #e8be7a;outline-offset:-2px}
[data-panel="tv"]:not(.r10-editing) [data-yos-slot-row]:not(:has(>button:not([hidden]))){display:none!important}
[data-panel="tv"] [data-home-slot][hidden]{display:none!important}
[data-panel="tv"].r10-editing [data-home-slot][data-glass-empty="true"]:not([hidden]){display:flex!important;align-items:center;justify-content:center;animation:none!important;outline:1px dashed #667798!important;background:#09090b!important;color:#aab8d4!important}
[data-panel="tv"].r10-editing [data-home-slot][data-glass-empty="true"].r10-drop{outline:2px solid #b4d2ff!important;background:#1a2436!important}
[data-panel="tv"] [data-yos-slot-row]>button,[data-panel="tv"] #tvAppScroll.home-expanded>button{box-sizing:border-box!important;height:clamp(44px,5.8dvh,52px)!important;min-height:clamp(44px,5.8dvh,52px)!important;max-height:clamp(44px,5.8dvh,52px)!important;border-radius:13px!important;padding:3px!important;font-size:11px!important;line-height:1.15!important}
[data-panel="tv"] [data-home-slot] svg{width:20px!important;height:20px!important}
[data-panel="tv"] [data-home-slot] span{max-width:100%;overflow-wrap:anywhere}
[data-panel="tv"] #homeFlickPad{margin:3px 0!important;grid-column:1/-1;min-width:0}
[data-panel="tv"] #homeMediaFallback:not([hidden]){display:flex;align-items:center;justify-content:flex-end;gap:6px}
[data-panel="tv"] #homeMediaFallback[hidden],[data-panel="tv"] #homeMediaFallback button[hidden]{display:none!important}
#homeMediaFallback button{display:inline-flex;align-items:center;gap:5px;min-height:44px;padding:0 10px;border:1px solid #454a56;border-radius:12px;background:#151821;color:#eef4ff;font-size:12px}
#homeMediaFallback svg{width:18px;height:18px;stroke:currentColor;stroke-width:1.7;fill:none}
.r25-pad-drop-line{position:fixed;z-index:102;height:3px;pointer-events:none;background:#e8be7a;border-radius:4px;box-shadow:0 0 0 1px #2e281f}
[data-panel="tv"] #tvTextEntry{display:grid!important;grid-template-columns:minmax(0,1fr) 64px;grid-template-rows:minmax(0,1fr);grid-column:1/-1;gap:5px;align-items:stretch;margin:0!important;box-sizing:border-box;height:clamp(44px,5.8dvh,52px);min-height:44px;min-width:0;width:100%;overflow:visible!important}
[data-panel="tv"] #tvTextEntry>input,[data-panel="tv"] #tvTextEntry>button{box-sizing:border-box;height:100%!important;min-height:44px!important;max-height:none!important}
[data-panel="tv"] #tvTextReply:not([hidden]){position:fixed;z-index:220;bottom:calc(8px + env(safe-area-inset-bottom));left:12px;right:12px;padding:8px 10px;background:#181316;border:1px solid #813742;border-radius:9px;text-align:center;pointer-events:none}
[data-panel="tv"] [data-home-slot].r24-search-target{outline:2px solid #e8be7a!important;outline-offset:-2px}
[data-panel="tv"] #tvAppScroll.home-expanded{grid-auto-rows:minmax(0,auto)!important;padding:0!important}
[data-panel="tv"] #tvAppScroll.home-expanded>button:not([hidden]){display:flex!important;align-items:center;justify-content:center}
[data-panel="tv"] #tvAppScroll.home-expanded>button[hidden]{display:none!important}
/* R23.21 permanent three-column cells, including blank positions */
.tv-card.remote-panel.active[data-panel="tv"]:not(.r10-editing)>[data-yos-slot-row]:not(:has(>button:not([hidden]))){display:none!important}
.tv-card[data-panel="tv"]:not(.r10-editing) #tvAppScroll.home-expanded>button[data-glass-empty="true"]:not([hidden]){display:flex!important;background:transparent!important;color:transparent!important}
.tv-card[data-panel="tv"].r10-editing #tvAppScroll.home-expanded>button[data-glass-empty="true"]:not([hidden]){display:flex!important}
[data-panel="tv"] [data-yos-slot-row],[data-panel="tv"] #tvAppScroll.home-expanded{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:5px!important;margin:3px 0!important}
[data-panel="tv"]:not(.r10-editing) [data-yos-slot-row]:not(:has(>button:not([hidden]))){display:none!important}
[data-panel="tv"] [data-yos-slot-row]>button,[data-panel="tv"] #tvAppScroll.home-expanded>button{height:clamp(44px,5.8dvh,52px)!important;min-height:clamp(44px,5.8dvh,52px)!important;max-height:clamp(44px,5.8dvh,52px)!important;border-radius:13px!important}
[data-panel="tv"] button[data-home-slot][hidden]{display:none!important}
[data-panel="tv"]:not(.r10-editing) button[data-home-slot][data-glass-empty="true"]:not([hidden]){display:flex!important;background:transparent!important;color:transparent!important;box-shadow:none!important}
[data-panel="tv"].r10-editing button[data-home-slot][data-glass-empty="true"]:not([hidden]){display:flex!important;align-items:center;justify-content:center;animation:none!important;color:#aab8d4!important;outline:1px dashed #667798!important;background:#09090b!important}
[data-panel="tv"].r10-editing button[data-home-slot].r10-drop{outline:2px solid #b4d2ff!important;background:#1a2436!important}
</style></head><body><section id="yosHome" aria-label="YOS HOME"><header><h1>YOS HOME</h1><button type="button" class="homeGear" data-home-kind="nav" data-home-id="settings" aria-label="設定"><svg aria-hidden="true" viewBox="0 0 24 24"><use href="#icon-gear"></use></svg></button></header><h2>生活モード</h2><div class="homeScenes"><button type="button" class="homeTile" data-home-kind="scene" data-home-id="departure" aria-label="外出"><svg aria-hidden="true" viewBox="0 0 24 24"><use href="#icon-departure"></use></svg><span>外出</span></button><button type="button" class="homeTile" data-home-kind="scene" data-home-id="arrival" aria-label="帰宅"><svg aria-hidden="true" viewBox="0 0 24 24"><use href="#icon-arrival"></use></svg><span>帰宅</span></button><button type="button" class="homeTile" data-home-kind="scene" data-home-id="sleep" aria-label="就寝"><svg aria-hidden="true" viewBox="0 0 24 24"><use href="#icon-sleep"></use></svg><span>就寝</span></button><button type="button" class="homeTile" data-home-kind="scene" data-home-id="wake" aria-label="起床"><svg aria-hidden="true" viewBox="0 0 24 24"><use href="#icon-wake"></use></svg><span>起床</span></button><button type="button" class="homeTile" data-home-kind="scene" data-home-id="night" aria-label="夜"><svg aria-hidden="true" viewBox="0 0 24 24"><use href="#icon-night"></use></svg><span>夜</span></button><button type="button" class="homeTile" data-home-kind="scene" data-home-id="movie" aria-label="映画"><svg aria-hidden="true" viewBox="0 0 24 24"><use href="#icon-movie"></use></svg><span>映画</span></button><button type="button" class="homeTile" data-home-kind="scene" data-home-id="relax" aria-label="リラックス"><svg aria-hidden="true" viewBox="0 0 24 24"><use href="#icon-relax"></use></svg><span>リラックス</span></button><button type="button" class="homeTile" data-home-kind="scene" data-home-id="clean" aria-label="掃除"><svg aria-hidden="true" viewBox="0 0 24 24"><use href="#icon-clean"></use></svg><span>掃除</span></button><button type="button" class="homeTile" data-home-kind="scene" data-home-id="focus" aria-label="集中"><svg aria-hidden="true" viewBox="0 0 24 24"><use href="#icon-focus"></use></svg><span>集中</span></button></div><h2>家電リモコン</h2><div class="homeDevices"><button type="button" class="homeDevice" data-home-kind="device" data-home-id="tv" aria-label="テレビ"><svg aria-hidden="true" viewBox="0 0 24 24"><use href="#icon-tv"></use></svg><span>テレビ</span><svg aria-hidden="true" viewBox="0 0 24 24"><use href="#icon-chevron"></use></svg></button><button type="button" class="homeDevice" data-home-kind="device" data-home-id="light" aria-label="天井照明"><svg aria-hidden="true" viewBox="0 0 24 24"><use href="#icon-light"></use></svg><span>天井照明</span><svg aria-hidden="true" viewBox="0 0 24 24"><use href="#icon-chevron"></use></svg></button><button type="button" class="homeDevice" data-home-kind="device" data-home-id="ac" aria-label="エアコン"><svg aria-hidden="true" viewBox="0 0 24 24"><use href="#icon-ac"></use></svg><span>エアコン</span><svg aria-hidden="true" viewBox="0 0 24 24"><use href="#icon-chevron"></use></svg></button><button type="button" class="homeDevice" data-home-kind="device" data-home-id="floor" aria-label="フロアランプ"><svg aria-hidden="true" viewBox="0 0 24 24"><use href="#icon-floor"></use></svg><span>フロアランプ</span><svg aria-hidden="true" viewBox="0 0 24 24"><use href="#icon-chevron"></use></svg></button></div><output id="homeFeedback" role="status" aria-live="polite"></output><nav aria-label="画面切替"><button type="button" class="homeNav active" data-home-kind="nav" data-home-id="home" aria-label="ホーム"><svg aria-hidden="true" viewBox="0 0 24 24"><use href="#icon-homeplug"></use></svg><span>ホーム</span></button><button type="button" class="homeNav" data-home-kind="nav" data-home-id="remote" aria-label="リモコン"><svg aria-hidden="true" viewBox="0 0 24 24"><use href="#icon-remote-new"></use></svg><span>リモコン</span></button><button type="button" class="homeNav" data-home-kind="nav" data-home-id="settings" aria-label="設定"><svg aria-hidden="true" viewBox="0 0 24 24"><use href="#icon-gear"></use></svg><span>設定</span></button></nav></section><svg aria-hidden="true" style="position:absolute;width:0;height:0"><symbol id="icon-tv" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8m-4-4v4"/></symbol><symbol id="icon-light" viewBox="0 0 24 24"><path d="M5 3h14M12 3v4M6 7h12l3 7H3zM7 17l-2 3m7-3v4m5-4 2 3"/></symbol><symbol id="icon-ac" viewBox="0 0 24 24"><rect x="2.5" y="5" width="19" height="10" rx="2"/><path d="M6 11h12m-12 8v-2m6 4v-4m6 2v-2"/></symbol><symbol id="icon-floor" viewBox="0 0 24 24"><path d="M8 4h8l3 8H5zM12 12v9m-5 0h10"/></symbol><symbol id="icon-departure" viewBox="0 0 24 24"><path d="M10 4H5v16h5m3-12 4 4-4 4m-5-4h13"/></symbol><symbol id="icon-arrival" viewBox="0 0 24 24"><path d="m3 11 9-8 9 8v9H3zM9 20v-7h6v7"/></symbol><symbol id="icon-sleep" viewBox="0 0 24 24"><path d="M20 16a8 8 0 0 1-12-12 8 8 0 1 0 12 12Z"/></symbol><symbol id="icon-wake" viewBox="0 0 24 24"><path d="M2 19h20M4 15h3m2-6 1 3m9-3-2 3m0 3h3M8 16a4 4 0 0 1 8 0M12 3v4"/></symbol><symbol id="icon-night" viewBox="0 0 24 24"><path d="M20 16a8 8 0 0 1-12-12 8 8 0 1 0 12 12Zm-3-12v6m-3-3h6"/></symbol><symbol id="icon-movie" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 4v16M17 4v16M3 9h4m10 0h4M3 15h4m10 0h4m-11-9 0 0m6 4-4 3V10l4 3Z"/></symbol><symbol id="icon-relax" viewBox="0 0 24 24"><path d="M4 10h15v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM19 11h2v4l-3 2M8 3c-3 2 2 3 0 5M13 3c-3 2 2 3 0 5"/></symbol><symbol id="icon-clean" viewBox="0 0 24 24"><path d="m12 2 2.1 5.9L20 10l-5.9 2.1L12 18l-2.1-5.9L4 10l5.9-2.1L12 2ZM20 16l1 2-1 2-1-2-2-2 3 0Z"/></symbol><symbol id="icon-focus" viewBox="0 0 24 24"><path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5"/><circle cx="12" cy="12" r="3"/></symbol><symbol id="icon-gear" viewBox="0 0 24 24"><path d="m10 2-.4 2-2 1-2-.8-2 3 1.5 1.7v2.2L3.5 13l2 3 2-.8 2 1 .5 2h4l.4-2 2-1 2 .8 2-3-1.5-1.7V9l1.5-1.8-2-3-2 .8-2-1L14 2h-4Z"/><circle cx="12" cy="10" r="2"/></symbol><symbol id="icon-homeplug" viewBox="0 0 24 24"><path d="M3 11l9-8 9 8v9h-6M3 11v9h6m0-4v-3m6 3v-3m-7 3h8v1a4 4 0 0 1-4 4v1"/></symbol><symbol id="icon-remote-new" viewBox="0 0 24 24"><path d="M6 7h12a4 4 0 0 1 4 4l-1 5a3 3 0 0 1-5 1l-2-2h-4l-2 2a3 3 0 0 1-5-1l-1-5a4 4 0 0 1 4-4zm0 4h4m-2-2v4m7-2h.1m3 2h.1"/></symbol><symbol id="icon-stack" viewBox="0 0 24 24"><path d="m12 2 9 6-9 6-9-6 9-6Zm-9 11 9 6 9-6m-18 4 9 5 9-5"/></symbol><symbol id="icon-controls" viewBox="0 0 24 24"><path d="M3 5h18M3 12h18M3 19h18"/><path d="M8 3v4m8 3v4m-6 3v4"/></symbol><symbol id="icon-chevron" viewBox="0 0 24 24"><path d="m9 6 6 6-6 6"/></symbol></svg><nav id="homeDetailNav" hidden aria-label="画面切替"><button data-detail="home">ホーム</button><button data-detail="remote">リモコン</button><button data-detail="settings">設定</button></nav><section id="homeSettings" hidden><h1>生活モード設定</h1><p>家電ごとに ON／OFF／維持を選択。保存のみでは操作しません。</p><div id="homeModeTabs"></div><div id="homeSettingRows"></div><p id="homeSettingStatus" role="status" aria-live="polite"></p><button id="homeSave" disabled>設定を保存</button><button id="homeReload">設定を読み直す（未保存変更は破棄）</button></section><div class="page" hidden><nav id="homePageSwitch" aria-label="左右スライドで家電切替"><button data-prev aria-label="前の家電">‹</button><output aria-live="polite">テレビ 1/4</output><button data-next aria-label="次の家電">›</button></nav>
<section class="card tv-card remote-panel active" data-panel="tv"><div class="top-shortcuts"><button class="top-shortcut" onclick="sendTVShortcut(event,'input','入力')">↪︎ 入力</button><button class="top-shortcut" onclick="sendTVShortcut(event,'home','ホーム')">⌂ ホーム</button></div><div class="head" id="homeTVHead"><button type="button" class="title" id="homeTVBrand" aria-label="BRAVIA 詳細リモコン" onclick="openRemote('tv')">BRAVIA</button><div class="tools"><button type="button" class="tool homePower" aria-label="テレビ電源" onclick="sendTVShortcut(event,'power','電源')">⏻</button><span id="modeBadge" class="mode-badge">判定中</span><button class="tool" onclick="openPictureEditor(event)">画質</button><button class="tool" id="homeLayoutOpen" aria-label="配置編集">⚙</button><button class="tool" onclick="sendMenu(event)">MENU</button></div></div><div class="home-fixed-keys"><button onclick="sendTVShortcut(event,'back','戻る')">戻る</button><button onclick="sendTVShortcut(event,'home','ホーム')">ホーム</button><button onclick="sendTVShortcut(event,'quick','クイック')">クイック</button><button onclick="sendTVShortcut(event,'input','入力')">入力</button></div><div id="homeFlickPad" role="group" aria-label="ジョイスティック"><div class="yosDpad"><button type="button" data-dir="up" aria-label="上">⌃</button><button type="button" data-dir="left" aria-label="左">‹</button><button type="button" data-dir="confirm" aria-label="決定">OK</button><button type="button" data-dir="right" aria-label="右">›</button><button type="button" data-dir="down" aria-label="下">⌄</button></div></div><div class="home-fixed-keys"><button onclick="sendTVShortcut(event,'volumeDown','音量−')">音量−</button><button onclick="sendTVShortcut(event,'mute','消音')">消音</button><button onclick="sendTVShortcut(event,'volumeUp','音量＋')">音量＋</button><button onclick="sendTVShortcut(event,'stop','停止')">停止</button></div>


<div class="tv-studio" aria-label="BRAVIA クイックスタジオ">
 
 <span id="homePresetAnchor" hidden></span><div class="scene-picks" id="presetHome"><button onclick="loadPicturePreset(event,'day')" id="tvPresetDay" disabled>昼</button><button onclick="loadPicturePreset(event,'night')" id="tvPresetNight" disabled>夜</button><button onclick="loadPicturePreset(event,'movie')" id="tvPresetMovie" disabled>映画</button></div>
 <details id="r2PictureProfiles"><summary>画質プリセット（解像度・HDR・用途別）</summary><p class="pic-manual">現在の映像がSDRの場合だけSDRボタンを押してください。解像度・HDRの自動判定は未確認。設定値は研究候補です。直接操作はテレビの許可値と読戻しで判定。HDRは誤設定を防ぐため案内のみ。保存済み昼・夜・映画は変更しません。</p><section class="pic-section"><button type="button" aria-label="240p SDR一括適用" onclick="nativeAction('picture','researchProfile','画質プリセット','p240')">240p 適用</button><p class="pic-effect">粗い映像のノイズを抑える。細部は復元できず、柔らかく見える。</p><details><summary>推奨値・テレビ側設定</summary><p>クイック設定 → 画質設定（または設定 → 画面と音声 → 画質）</p><p>基本：スタンダード。明るさ：25／コントラスト90／ガンマ0／黒レベル50／黒補正切／自動コントラスト補正弱／ローカルディミング強／ピーク輝度中。</p><p>色：色の濃さ55／色合い0／色温度中間色／ライブカラー弱。</p><p>くっきりすっきり：シャープネス50／リアリティークリエーション マニュアル・精細度25／ランダムNR 弱／デジタルNR 強／スムースグラデーション 弱。</p><p>動き：モーションフロー カスタム（なめらかさ／くっきりさ 1/1）／シネマドライブ強（スポーツは素材に応じる）。</p><p class="pic-manual">直接操作候補：画質モード・明るさ・コントラスト・色・シャープネス・色温度・ローカルディミング・ピーク輝度。その他はテレビ側のみ（追加API未検証）。項目名・階層は実機照合前の案内です。</p></details></section><section class="pic-section"><button type="button" aria-label="360p SDR一括適用" onclick="nativeAction('picture','researchProfile','画質プリセット','p360')">360p 適用</button><p class="pic-effect">低画質動画のざらつきを抑えつつ輪郭を補う。</p><details><summary>推奨値・テレビ側設定</summary><p>クイック設定 → 画質設定（または設定 → 画面と音声 → 画質）</p><p>基本：スタンダード。明るさ：25／コントラスト90／ガンマ0／黒レベル50／黒補正切／自動コントラスト補正弱／ローカルディミング強／ピーク輝度中。</p><p>色：色の濃さ55／色合い0／色温度中間色／ライブカラー弱。</p><p>くっきりすっきり：シャープネス55／リアリティークリエーション マニュアル・精細度40／ランダムNR 弱／デジタルNR 中／スムースグラデーション 弱。</p><p>動き：モーションフロー カスタム（なめらかさ／くっきりさ 1/1）／シネマドライブ強（スポーツは素材に応じる）。</p><p class="pic-manual">直接操作候補：画質モード・明るさ・コントラスト・色・シャープネス・色温度・ローカルディミング・ピーク輝度。その他はテレビ側のみ（追加API未検証）。項目名・階層は実機照合前の案内です。</p></details></section><section class="pic-section"><button type="button" aria-label="480p SDR一括適用" onclick="nativeAction('picture','researchProfile','画質プリセット','p480')">480p 適用</button><p class="pic-effect">DVD程度の映像を見やすく補正。輪郭の強調しすぎに注意。</p><details><summary>推奨値・テレビ側設定</summary><p>クイック設定 → 画質設定（または設定 → 画面と音声 → 画質）</p><p>基本：スタンダード。明るさ：25／コントラスト90／ガンマ0／黒レベル50／黒補正切／自動コントラスト補正弱／ローカルディミング強／ピーク輝度中。</p><p>色：色の濃さ55／色合い0／色温度中間色／ライブカラー弱。</p><p>くっきりすっきり：シャープネス60／リアリティークリエーション マニュアル・精細度50／ランダムNR 弱／デジタルNR 中／スムースグラデーション 弱。</p><p>動き：モーションフロー カスタム（なめらかさ／くっきりさ 1/1）／シネマドライブ強（スポーツは素材に応じる）。</p><p class="pic-manual">直接操作候補：画質モード・明るさ・コントラスト・色・シャープネス・色温度・ローカルディミング・ピーク輝度。その他はテレビ側のみ（追加API未検証）。項目名・階層は実機照合前の案内です。</p></details></section><section class="pic-section"><button type="button" aria-label="720p SDR一括適用" onclick="nativeAction('picture','researchProfile','画質プリセット','p720')">720p 適用</button><p class="pic-effect">髪や字幕の輪郭を強調し、HD動画を鮮明に見せる方向。</p><details><summary>推奨値・テレビ側設定</summary><p>クイック設定 → 画質設定（または設定 → 画面と音声 → 画質）</p><p>基本：シネマ。明るさ：30／コントラスト90／ガンマ0／黒レベル50／黒補正切／自動コントラスト補正弱／ローカルディミング強／ピーク輝度中。</p><p>色：色の濃さ58／色合い0／色温度中間色／ライブカラー弱。</p><p>くっきりすっきり：シャープネス60／リアリティークリエーション マニュアル・精細度55／ランダムNR 切／デジタルNR 弱／スムースグラデーション 弱。</p><p>動き：モーションフロー カスタム（なめらかさ／くっきりさ 1/1）／シネマドライブ強（スポーツは素材に応じる）。</p><p class="pic-manual">直接操作候補：画質モード・明るさ・コントラスト・色・シャープネス・色温度・ローカルディミング・ピーク輝度。その他はテレビ側のみ（追加API未検証）。項目名・階層は実機照合前の案内です。</p></details></section><section class="pic-section"><button type="button" aria-label="1080p SDR一括適用" onclick="nativeAction('picture','researchProfile','画質プリセット','p1080')">1080p 適用</button><p class="pic-effect">フルHDの細部を活かし、ノイズ除去によるぼけを避ける。</p><details><summary>推奨値・テレビ側設定</summary><p>クイック設定 → 画質設定（または設定 → 画面と音声 → 画質）</p><p>基本：シネマ。明るさ：30／コントラスト90／ガンマ0／黒レベル50／黒補正切／自動コントラスト補正弱／ローカルディミング強／ピーク輝度中。</p><p>色：色の濃さ58／色合い0／色温度中間色／ライブカラー弱。</p><p>くっきりすっきり：シャープネス60／リアリティークリエーション マニュアル・精細度45／ランダムNR 切／デジタルNR 切／スムースグラデーション 弱。</p><p>動き：モーションフロー カスタム（なめらかさ／くっきりさ 1/1）／シネマドライブ強（スポーツは素材に応じる）。</p><p class="pic-manual">直接操作候補：画質モード・明るさ・コントラスト・色・シャープネス・色温度・ローカルディミング・ピーク輝度。その他はテレビ側のみ（追加API未検証）。項目名・階層は実機照合前の案内です。</p></details></section><section class="pic-section"><button type="button" aria-label="1440p SDR一括適用" onclick="nativeAction('picture','researchProfile','画質プリセット','p1440')">1440p 適用</button><p class="pic-effect">高解像度の細部を保ち、過剰な輪郭補正を抑える。</p><details><summary>推奨値・テレビ側設定</summary><p>クイック設定 → 画質設定（または設定 → 画面と音声 → 画質）</p><p>基本：シネマ。明るさ：30／コントラスト90／ガンマ0／黒レベル50／黒補正切／自動コントラスト補正弱／ローカルディミング強／ピーク輝度中。</p><p>色：色の濃さ58／色合い0／色温度中間色／ライブカラー弱。</p><p>くっきりすっきり：シャープネス55／リアリティークリエーション マニュアル・精細度30／ランダムNR 切／デジタルNR 切／スムースグラデーション 弱。</p><p>動き：モーションフロー カスタム（なめらかさ／くっきりさ 1/1）／シネマドライブ強（スポーツは素材に応じる）。</p><p class="pic-manual">直接操作候補：画質モード・明るさ・コントラスト・色・シャープネス・色温度・ローカルディミング・ピーク輝度。その他はテレビ側のみ（追加API未検証）。項目名・階層は実機照合前の案内です。</p></details></section><section class="pic-section"><button type="button" aria-label="4K SDR SDR一括適用" onclick="nativeAction('picture','researchProfile','画質プリセット','sdr4k')">4K SDR 適用</button><p class="pic-effect">4K本来の細部と自然な色を重視。</p><details><summary>推奨値・テレビ側設定</summary><p>クイック設定 → 画質設定（または設定 → 画面と音声 → 画質）</p><p>基本：カスタム。明るさ：30／コントラスト90／ガンマ0／黒レベル50／黒補正切／自動コントラスト補正弱／ローカルディミング強／ピーク輝度中。</p><p>色：色の濃さ55／色合い0／色温度エキスパート1／ライブカラー弱。</p><p>くっきりすっきり：シャープネス50／リアリティークリエーション マニュアル・精細度20／ランダムNR 切／デジタルNR 切／スムースグラデーション 切。</p><p>動き：モーションフロー カスタム（なめらかさ／くっきりさ 1/1）／シネマドライブ強（スポーツは素材に応じる）。</p><p class="pic-manual">直接操作候補：画質モード・明るさ・コントラスト・色・シャープネス・色温度・ローカルディミング・ピーク輝度。その他はテレビ側のみ（追加API未検証）。項目名・階層は実機照合前の案内です。</p></details></section><section class="pic-section"><button type="button" aria-label="HDR10 設定案内" onclick="nativeAction('picture','researchProfile','画質プリセット','hdr10')">HDR10 設定案内</button><p class="pic-effect">光や反射の迫力と明暗の階調を重視。HDR10再生中の案内。</p><details><summary>推奨値・テレビ側設定</summary><p>クイック設定 → 画質設定（または設定 → 画面と音声 → 画質）</p><p>基本：カスタム。明るさ：最大／コントラスト90／ガンマ0／黒レベル50／黒補正切／自動コントラスト補正切／ローカルディミング強／ピーク輝度強。</p><p>色：色の濃さ55／色合い0／色温度中間色／ライブカラー弱。</p><p>くっきりすっきり：シャープネス50／リアリティークリエーション マニュアル・精細度20／ランダムNR 切／デジタルNR 切／スムースグラデーション 切。</p><p>動き：モーションフロー カスタム（なめらかさ／くっきりさ 1/0）／シネマドライブ強（スポーツは素材に応じる）。 映像信号：HDRモード自動。HDR10は階調優先（項目がある場合）。</p><p class="pic-manual">直接操作候補：画質モード・明るさ・コントラスト・色・シャープネス・色温度・ローカルディミング・ピーク輝度。その他はテレビ側のみ（追加API未検証）。項目名・階層は実機照合前の案内です。</p></details></section><section class="pic-section"><button type="button" aria-label="Dolby Vision 設定案内" onclick="nativeAction('picture','researchProfile','画質プリセット','dv')">Dolby Vision 設定案内</button><p class="pic-effect">Dolby Vision対応映像を明るめに見せる方向。</p><details><summary>推奨値・テレビ側設定</summary><p>クイック設定 → 画質設定（または設定 → 画面と音声 → 画質）</p><p>基本：Dolby Vision ブライト。明るさ：最大／コントラスト90／ガンマ0／黒レベル50／黒補正切／自動コントラスト補正切／ローカルディミング強／ピーク輝度強。</p><p>色：色の濃さ55／色合い0／色温度中間色／ライブカラー弱。</p><p>くっきりすっきり：シャープネス50／リアリティークリエーション マニュアル・精細度20／ランダムNR 切／デジタルNR 切／スムースグラデーション 切。</p><p>動き：モーションフロー カスタム（なめらかさ／くっきりさ 1/0）／シネマドライブ強（スポーツは素材に応じる）。 映像信号：HDRモード自動。HDR10は階調優先（項目がある場合）。</p><p class="pic-manual">直接操作候補：画質モード・明るさ・コントラスト・色・シャープネス・色温度・ローカルディミング・ピーク輝度。その他はテレビ側のみ（追加API未検証）。項目名・階層は実機照合前の案内です。</p></details></section><section class="pic-section"><button type="button" aria-label="HLG 設定案内" onclick="nativeAction('picture','researchProfile','画質プリセット','hlg')">HLG 設定案内</button><p class="pic-effect">HLG放送などの明暗と圧縮ノイズのバランスを重視。</p><details><summary>推奨値・テレビ側設定</summary><p>クイック設定 → 画質設定（または設定 → 画面と音声 → 画質）</p><p>基本：カスタム。明るさ：最大／コントラスト90／ガンマ0／黒レベル50／黒補正切／自動コントラスト補正切／ローカルディミング強／ピーク輝度強。</p><p>色：色の濃さ55／色合い0／色温度中間色／ライブカラー弱。</p><p>くっきりすっきり：シャープネス55／リアリティークリエーション マニュアル・精細度25／ランダムNR 切／デジタルNR 弱／スムースグラデーション 切。</p><p>動き：モーションフロー カスタム（なめらかさ／くっきりさ 1/0）／シネマドライブ強（スポーツは素材に応じる）。 映像信号：HDRモード自動。HDR10は階調優先（項目がある場合）。</p><p class="pic-manual">直接操作候補：画質モード・明るさ・コントラスト・色・シャープネス・色温度・ローカルディミング・ピーク輝度。その他はテレビ側のみ（追加API未検証）。項目名・階層は実機照合前の案内です。</p></details></section><section class="pic-section"><button type="button" aria-label="映画（SDR） SDR一括適用" onclick="nativeAction('picture','researchProfile','画質プリセット','movie')">映画（SDR） 適用</button><p class="pic-effect">暗めの部屋で映画らしい落ち着いた明るさと色を狙う。</p><details><summary>推奨値・テレビ側設定</summary><p>クイック設定 → 画質設定（または設定 → 画面と音声 → 画質）</p><p>基本：シネマ。明るさ：25／コントラスト90／ガンマ0／黒レベル50／黒補正切／自動コントラスト補正弱／ローカルディミング強／ピーク輝度中。</p><p>色：色の濃さ58／色合い0／色温度中間色／ライブカラー弱。</p><p>くっきりすっきり：シャープネス60／リアリティークリエーション オート／ランダムNR 切／デジタルNR オート／スムースグラデーション 弱。</p><p>動き：モーションフロー カスタム（なめらかさ／くっきりさ 1/1）／シネマドライブ強（スポーツは素材に応じる）。</p><p class="pic-manual">直接操作候補：画質モード・明るさ・コントラスト・色・シャープネス・色温度・ローカルディミング・ピーク輝度。その他はテレビ側のみ（追加API未検証）。項目名・階層は実機照合前の案内です。</p></details></section><section class="pic-section"><button type="button" aria-label="スポーツ（SDR） SDR一括適用" onclick="nativeAction('picture','researchProfile','画質プリセット','sport')">スポーツ（SDR） 適用</button><p class="pic-effect">明るく見やすく、動きの滑らかさを重視する方向。</p><details><summary>推奨値・テレビ側設定</summary><p>クイック設定 → 画質設定（または設定 → 画面と音声 → 画質）</p><p>基本：カスタム。明るさ：35／コントラスト90／ガンマ0／黒レベル50／黒補正切／自動コントラスト補正弱／ローカルディミング強／ピーク輝度中。</p><p>色：色の濃さ58／色合い0／色温度中間色／ライブカラー弱。</p><p>くっきりすっきり：シャープネス60／リアリティークリエーション オート／ランダムNR 切／デジタルNR オート／スムースグラデーション 弱。</p><p>動き：モーションフロー カスタム（なめらかさ／くっきりさ 2/1）／シネマドライブ強（スポーツは素材に応じる）。</p><p class="pic-manual">直接操作候補：画質モード・明るさ・コントラスト・色・シャープネス・色温度・ローカルディミング・ピーク輝度。その他はテレビ側のみ（追加API未検証）。項目名・階層は実機照合前の案内です。</p></details></section><section class="pic-section"><button type="button" aria-label="おまかせ（SDR） SDR一括適用" onclick="nativeAction('picture','researchProfile','画質プリセット','auto')">おまかせ（SDR） 適用</button><p class="pic-effect">普段のSDR動画向け。細部とノイズ補正のバランスを狙う。</p><details><summary>推奨値・テレビ側設定</summary><p>クイック設定 → 画質設定（または設定 → 画面と音声 → 画質）</p><p>基本：カスタム。明るさ：25／コントラスト90／ガンマ0／黒レベル50／黒補正切／自動コントラスト補正弱／ローカルディミング強／ピーク輝度中。</p><p>色：色の濃さ58／色合い0／色温度中間色／ライブカラー弱。</p><p>くっきりすっきり：シャープネス60／リアリティークリエーション オート／ランダムNR 切／デジタルNR オート／スムースグラデーション 弱。</p><p>動き：モーションフロー カスタム（なめらかさ／くっきりさ 1/1）／シネマドライブ強（スポーツは素材に応じる）。</p><p class="pic-manual">直接操作候補：画質モード・明るさ・コントラスト・色・シャープネス・色温度・ローカルディミング・ピーク輝度。その他はテレビ側のみ（追加API未検証）。項目名・階層は実機照合前の案内です。</p></details></section><section class="pic-section"><button type="button" aria-label="人物（HD以上・SDR） SDR一括適用" onclick="nativeAction('picture','researchProfile','画質プリセット','portrait')">人物（HD以上・SDR） 適用</button><p class="pic-effect">肌色や髪の質感を自然に見せる方向。</p><details><summary>推奨値・テレビ側設定</summary><p>クイック設定 → 画質設定（または設定 → 画面と音声 → 画質）</p><p>基本：カスタム。明るさ：25／コントラスト90／ガンマ0／黒レベル50／黒補正切／自動コントラスト補正弱／ローカルディミング強／ピーク輝度中。</p><p>色：色の濃さ55／色合い0／色温度エキスパート1／ライブカラー弱。</p><p>くっきりすっきり：シャープネス55／リアリティークリエーション マニュアル・精細度35／ランダムNR 切／デジタルNR オート／スムースグラデーション 弱。</p><p>動き：モーションフロー カスタム（なめらかさ／くっきりさ 1/1）／シネマドライブ強（スポーツは素材に応じる）。</p><p class="pic-manual">直接操作候補：画質モード・明るさ・コントラスト・色・シャープネス・色温度・ローカルディミング・ピーク輝度。その他はテレビ側のみ（追加API未検証）。項目名・階層は実機照合前の案内です。</p></details></section></details>
 <section id="tvPictureBar" aria-label="画質調整">
   <button type="button" class="guide-entry" onclick="openTVExamples(event)">画質の見本 ›</button>
  <div class="picture-selector" role="group" aria-label="画質項目">
   <button type="button" data-picture-target="brightness">明るさ</button>
   <button type="button" data-picture-target="sharpness">シャープネス</button>
   <button type="button" data-picture-target="contrast">コントラスト</button>
  </div>
  <div class="compact-adjust"><input id="tvPictureRange" type="range" aria-label="明るさ" disabled oninput="previewTVCompact(event)" onchange="commitTVCompact(event)"><output id="tvPictureValue" for="tvPictureRange">未取得</output></div>
 <p id="compactPicEffect" class="pic-effect"></p>
 </section>
 <button type="button" id="tvAudioOpen" onclick="openTVAudio(event)">音声出力 ›</button><div class="home-launcher-bar"><button id="homeLauncherHandle" type="button" aria-expanded="false" aria-controls="tvAppScroll">アプリ一覧　⌃</button>
 <button class="tool" onclick="nativeAction('tvApps','list','アプリ一覧')">更新</button></div>
 <div id="tvAppScroll" class="tv-app-scroll" aria-label="BRAVIAアプリ一覧"><button onclick="nativeAction('tvApps','list','アプリ一覧')">アプリ取得</button></div>
 
 
</div><details id="homeTVExtras"><summary>詳細操作・配置編集</summary><button class="tool" onclick="openLayoutEditor(event)">旧12枠・配置設定</button><div class="tv-studio home-extra-content"><details id="homeCustomKeys"><summary>カスタム操作・長押し</summary><div id="tvGrid" class="grid grid-3"></div></details><div class="picture-quick">
  <button onclick="openQuickEditor(event)">⚡ メディア</button>
  <button onclick="sendTVShortcut(event,'pictureOff','消画')">▣ 消画</button>
  <button onclick="openShortcuts(event)">☆ 保存画質</button>
</div><div id="quickPictureModes" class="quick-modes" aria-label="画質モード切替"><span class="pic-manual">画質モードを確認中…</span></div><div class="tv-text-entry" id="tvTextEntry"><input id="tvTextInput" type="text" maxlength="140" placeholder="テレビ検索" aria-label="BRAVIAへ送るテキスト"><button type="button" id="tvTextSend" onclick="sendTVText(event)">送信</button><output id="tvTextReply" role="status" hidden></output></div>
 <p class="tv-studio-note">文字はテレビの検索欄が開いているときのみ。パスワード等の機密情報は入力しないでください。</p><div class="tv-extra-line"><button onclick="openTVVPN(event)">VPNアプリ</button><span class="tv-extra-status" id="tvExtraStatus">VPNのON/OFFは接続アプリの対応確認後</span></div></div></details></section>
<section class="card remote-panel" data-panel="light"><div class="head"><div class="title" onclick="openRemote('light')">照明</div><div class="brand">Panasonic</div></div><section class="r11-state" id="r11Light">
 <div class="r11-row"><span id="r11LightPower">明るさ</span><button type="button" id="r11LightSetup" aria-expanded="false">調光段数</button></div>
 <strong id="r11LightValue" role="status">未確認</strong>
 <input type="range" id="r11LightRange" min="-1" max="1" step="1" value="0" aria-label="照明の明るさ">
 <div class="r11-note" id="r11LightNote">左で暗く、右で明るく（1段ずつ）</div>
 <div class="r11-row" id="r11LightSetupRow" hidden><label for="r11LightSteps">全灯→最低までの「暗い」の回数</label><input type="number" id="r11LightSteps" min="1" max="20" inputmode="numeric" placeholder="回"><button type="button" id="r11LightSave">保存</button></div>
 </section><div class="grid grid-3">${makeButtons("light", LIGHT_BUTTONS)}</div></section>
<section class="card remote-panel" data-panel="ac"><div class="head"><div class="title" onclick="openRemote('ac')">エアコン</div><div class="ac-meta"><span id="acTemp" class="ac-temp">--°</span><span class="brand">SHARP</span></div></div><section class="r11-state" id="r11AC">
 <div class="r11-row"><span>運転状態</span><button type="button" id="r11ACRead">更新</button></div>
 <strong id="r11ACPower" role="status">未確認</strong>
 <div class="r11-data"><div><small>設定温度</small><b id="r11ACTemp">—</b></div><div><small>風量</small><b id="r11ACFan">—</b></div></div>
 <div class="r11-note" id="r11ACNote">ハブ記録を確認します</div>
 </section><div class="grid grid-4">${makeButtons("ac", AC_BUTTONS)}</div></section>
<section class="card floor-card remote-panel" data-panel="floor">
<div class="head"><div class="title">フロアランプ</div><div class="tools"><span class="brand">Tapo / Matter</span><button class="tool" onclick="nativeAction('floor','configure','設定')">接続設定</button></div></div>
<div id="floorStatus" class="floor-state">接続を確認してください</div>
<div class="floor-power"><button onclick="sendFloor('on')">⏻　点灯</button><button onclick="sendFloor('off')">○　消灯</button></div>
<div class="floor-heading">カラープリセット</div>
<div class="floor-presets">
<button class="floor-swatch" aria-label="電球色" style="background:#ffd4a4" onclick="sendFloor('temp',2700)"></button>
<button class="floor-swatch" aria-label="青" style="background:#243bff" onclick="sendFloor('color',240)"></button>
<button class="floor-swatch" aria-label="赤" style="background:#ff2525" onclick="sendFloor('color',0)"></button>
<button class="floor-swatch" aria-label="緑" style="background:#00dd38" onclick="sendFloor('color',125)"></button>
<button class="floor-swatch" aria-label="紫" style="background:#ab30ff" onclick="sendFloor('color',275)"></button>
<button class="floor-swatch" aria-label="黄" style="background:#fff04c" onclick="sendFloor('color',53)"></button>
</div>
<div class="floor-heading">明るさ <span id="floorBrightnessLabel">--%</span></div>
<input id="floorBrightness" class="floor-slider" type="range" min="1" max="100" value="50" aria-label="明るさ" oninput="document.getElementById('floorBrightnessLabel').textContent=this.value+'%'" onchange="sendFloor('brightness',this.value)">
<div class="floor-heading">白色・色温度</div>
<div class="floor-temp"><button onclick="sendFloor('temp',2500)">暖色</button><button onclick="sendFloor('temp',3500)">自然色</button><button onclick="sendFloor('temp',5000)">昼白色</button><button onclick="sendFloor('temp',6500)">昼光色</button></div>
<div class="floor-heading">カラー <span id="floorHueLabel"></span></div>
<input id="floorHue" class="floor-rainbow" type="range" min="0" max="359" value="0" aria-label="色相" onchange="sendFloor('color',this.value)">
<p class="floor-footnote">色・調光は自宅Wi-Fiで直接操作。エフェクト・自動バイオリズムはTapoアプリで設定してください。Matter対応だけではScriptableへの直接接続はできません。</p>
</section>
</div>
<div id="configLayer" class="config-layer"><div class="config-card"><div class="config-head"><div class="config-title">BRAVIA 配置</div><div class="config-actions"><button class="tool" onclick="resetLayout(event)">初期化</button><button class="tool" onclick="closeLayoutEditor(event)">完了</button></div></div><p class="config-help">12枠内は「移動元 → 移動先」で入れ替え。再生位置が自動カーソルの中心。中央キーはタップ最優先で決定、24px以上動かした時だけスワイプとして上下左右へ移動します。切替中の長押しは元機能です。</p><div id="remoteAppearance"><label>操作ボタンの大きさ<select id="remoteSize" onchange="changeRemoteAppearance()"><option value="standard">標準</option><option value="compact">コンパクト</option><option value="large">大きめ</option></select></label><label>画質プリセットの位置<select id="presetPosition" onchange="changeRemoteAppearance()"><option value="below">12キーの下</option><option value="above">12キーの上</option></select></label></div><div class="section-label">表示中の12枠</div><div id="configGrid" class="config-grid"></div><div class="section-label">使えるBRAVIAボタン</div><div id="palette" class="palette"></div></div></div>
<div id="quickLayer" class="config-layer" role="dialog" aria-modal="true" aria-label="BRAVIAワンタップ操作"><div class="config-card">
  <div class="config-head"><div class="config-title">BRAVIA クイック操作</div><button class="tool" onclick="closeQuickEditor(event)">閉じる</button></div>
  <p class="quick-info">テレビから取得できた設定のみ直接変更。各操作は本人が押したときだけ送信します。</p>
  <div class="quick-section"><h3>画質モード・明るさ</h3>
    <div id="quickPictureModesPanel" class="quick-modes">画質モードを確認中</div>
    <div class="quick-buttons"><button class="quick-action" onclick="openBrightnessBar(event)">☀ 明るさバー</button><button class="quick-action" onclick="openPictureEditor(event)">⚙ 画質詳細</button></div>
  </div>
  <div class="quick-section"><h3>音質モード</h3><div id="quickSoundModes" class="quick-buttons">テレビの対応状況を確認中</div></div>
  <div class="quick-section"><h3>音声出力</h3><div id="quickAudioOutputs" class="quick-buttons">テレビの対応状況を確認中</div></div>
  <div class="quick-section"><h3>アプリ・放送・HDMI</h3><div id="quickApps" class="quick-buttons">アプリ一覧を取得中</div>
    <div class="quick-buttons">
      <button class="quick-action" onclick="nativeAction('quick','tv','テレビ放送')">テレビ放送</button>
      <button class="quick-action" onclick="nativeAction('quick','hdmi3','Fire TV HDMI3')">Fire TV（HDMI3）</button>
    </div>
    <p class="quick-info">DMM.comはHDMI3に切り替えてFire TV側で起動。Proton VPNもテレビ内のアプリを開きます。VPN接続・解除の直接操作はまだ非対応です。</p>
  </div>
  <p class="pic-status" id="quickStatus">接続と対応状況を確認中…</p>
  <button class="tool" onclick="probeQuickEditor(event)">テレビから再取得</button>
</div></div>
<div id="pictureLayer" class="config-layer" role="dialog" aria-modal="true" aria-label="BRAVIA画質設定"><div class="config-card">
  <div class="config-head"><div class="config-title">BRAVIA 画質設定</div><button class="tool" onclick="closePictureEditor(event)">閉じる</button></div>
  <p class="config-help">画質項目を一覧化。実際に変更できるものはテレビから取得した値と範囲を使用します。非対応項目はテレビ本体で設定してください。</p>
  <button type="button" class="guide-entry" onclick="openTVExamples(event)">画質の見本 ›</button>
  <div id="pictureGroups"></div>
  <p id="pictureStatus" class="pic-status" aria-live="polite">未接続。画質の確認中です。</p>
  <button class="tool" onclick="probePictureScene(event)">現在の設定を再取得</button><button class="tool" id="discoverPictureButton" onclick="startPictureDiscovery(event)">追加画質項目を調査</button><p id="discoverPictureStatus" class="pic-status" role="status" aria-live="polite" hidden></p>
  <button class="tool" onclick="sendTVShortcut(event,'quick','クイック設定')">テレビのクイック設定</button>
</div></div>
<div id="tvExampleLayer" class="config-layer" role="dialog" aria-modal="true" aria-labelledby="tvExampleTitle">
  <div class="config-card">
  <div class="config-head"><div class="config-title" id="tvExampleTitle">画質の見本</div><button type="button" class="tool" id="tvExampleClose">閉じる</button></div>
  <p class="config-help">XRJ-75X90L ／ 閲覧専用。テレビには適用しません。</p>
  <label for="tvExampleMode">モード・映像</label>
  <select id="tvExampleMode"></select>
  <ol class="guide-jumps" aria-label="よく見る見本"><li><button type="button" data-guide="hd720">720p HD</button></li><li><button type="button" data-guide="sdr">SDR万能</button></li><li><button type="button" data-guide="hdr10">HDR10</button></li></ol>
  <dl id="tvExampleRows"></dl>
  <p id="tvExampleHint" class="config-help"></p>
  </div>
</div>
<div id="tvAudioLayer" class="config-layer" role="dialog" aria-modal="true" aria-labelledby="tvAudioTitle"><div class="config-card">
  <div class="config-head"><div class="config-title" id="tvAudioTitle">音声出力</div><button type="button" class="tool" id="tvAudioClose">閉じる</button></div>
  <p id="tvAudioStatus" class="config-help" role="status" aria-live="polite">出力先を確認中…</p>
  <div class="audio-choices" id="tvAudioChoices"><button type="button" data-audio="speaker" disabled>テレビスピーカー</button><button type="button" data-audio="audioSystem" disabled>オーディオシステム</button></div>
  <button type="button" class="tool audio-quick" id="tvAudioQuick">Bluetooth機器・AirPodsを選ぶ（テレビ画面）</button>
  <p class="config-help">テレビから取得できる出力先のみ直接切替。Bluetooth機器名を取得できない場合はテレビのクイック設定・リモコンとアクセサリから選択。</p>
</div></div>
<div id="brightLayer" class="config-layer" role="dialog" aria-modal="true" aria-label="BRAVIA明るさバー"><div class="config-card">
  <div class="config-head"><div class="config-title">明るさ</div><button class="tool" onclick="closeBrightnessBar(event)">閉じる</button></div>
  <p class="config-help">1本のバーを左右に動かして調整。指を離したときだけBRAVIAに送信します。</p>
  <input class="pic-big-bar" id="brightnessRange" type="range" disabled min="0" max="100" step="1" value="0" oninput="previewBrightness(event)" onchange="commitBrightness(event)">
  <p id="brightnessValue" class="pic-status" aria-live="polite">接続確認中</p>
  <button class="tool" onclick="probePictureScene(event)">現在の明るさを再取得</button>
</div></div>
<div id="shortcutsLayer" class="config-layer" role="dialog" aria-modal="true" aria-label="BRAVIA画質ショートカット"><div class="config-card">
  <div class="config-head"><div class="config-title">画質ショートカット</div><button class="tool" onclick="closeShortcuts(event)">閉じる</button></div>
  <p class="config-help">昼・夜・映画は自由登録です。「編集」で名前、モード、適用項目を指定。「現在を保存」で今の画質を登録。保存だけではテレビを変更しません。</p>
  <div id="picturePresets"></div><div id="presetEditor" hidden></div>
  <p id="shortcutsStatus" class="pic-status" aria-live="polite">設定を確認中</p>
  <button class="tool" onclick="probePictureScene(event)">登録状況を再取得</button>
</div></div>
<script>
const REMOTES=${JSON.stringify(REMOTES)},ACTIONS=${JSON.stringify(TV_ACTIONS)},DEFAULT=${JSON.stringify(TV_DEFAULT)},CROSS_NAV=${JSON.stringify(CROSS_NAV)},SWIPE_THRESHOLD=${SWIPE_THRESHOLD},TV_SEEK_ACTIONS=new Set(["rewind","fastForward"])
const LAYOUT_KEY="yos.remote.tv.buttons.v52"
let mode="navigation",nonce=0,pollTimer=null,acTimer=null,selectedSlot=null,gestureSuppressUntil=0
const PANEL_KEY="yos.remote.selected-panel.v1"
let activePanel="tv"
function setPanel(name){if(!["tv","light","ac","floor"].includes(name))return;stopActiveHolds();activePanel=name;document.querySelectorAll(".remote-panel").forEach(el=>el.classList.toggle("active",el.dataset.panel===name));document.querySelectorAll(".device-tab").forEach(el=>{const active=el.dataset.tab===name;el.classList.toggle("active",active);el.setAttribute("aria-selected",active?"true":"false")});try{localStorage.setItem(PANEL_KEY,name)}catch(_){}scheduleHomeRemoteRead(name)}
function sendFloor(action,value=""){nativeAction("floor",action,String(value))}
let cancelTVGesture=()=>{};
const cancelTVKeys=new Set();
function cancelTVInput(){cancelTVGesture();for(const cancel of cancelTVKeys)cancel()}
function stopActiveHolds(){cancelTVInput();nativeAction("homeStopHolds","","")}

function meta(action){return ACTIONS.find(item=>item.action===action)}
function validAction(action){return ACTIONS.some(item=>item.action===action)}
function loadLayout(){let saved=[];try{saved=JSON.parse(localStorage.getItem(LAYOUT_KEY))}catch(_){}const clean=Array.isArray(saved)?saved.filter(validAction).slice(0,12):[];for(const action of DEFAULT){if(clean.length>=12)break;if(!clean.includes(action))clean.push(action)}for(const item of ACTIONS){if(clean.length>=12)break;if(!clean.includes(item.action))clean.push(item.action)}return clean.slice(0,12)}
let layout=loadLayout()
function saveLayout(){try{localStorage.setItem(LAYOUT_KEY,JSON.stringify(layout))}catch(_){}}
function crossRole(index){
  const center=layout.indexOf("play")
  if(center<0)return null
  const cr=Math.floor(center/3),cc=center%3,r=Math.floor(index/3),c=index%3
  if(index===center)return "center"
  if(r===cr-1&&c===cc)return "up"
  if(r===cr+1&&c===cc)return "down"
  if(r===cr&&c===cc-1)return "left"
  if(r===cr&&c===cc+1)return "right"
  return null
}
function displayAction(index,baseAction){
  const role=crossRole(index)
  if(!role)return baseAction
  if(mode==="navigation")return CROSS_NAV[role]
  if(mode==="hybrid"&&(role==="up"||role==="down"))return CROSS_NAV[role]
  return baseAction
}
let homeLayoutEditing=false,homeLauncherShow=null;let tvTextPhase="send",tvTextPending=null,tvTextOpen=false;
function nativeAction(device,action,label,slot=""){if(!(device==="tvApps"&&["textOpen","text","textSearch"].includes(action))&&!["system","homeRead","tvHoldStop","homeStopHolds"].includes(device)&&!(device==="home"&&["powerRead","layoutLoad","load"].includes(action))){tvTextOpen=false;if(tvTextPending){clearTimeout(tvTextPending.timer);tvTextPending=null;showTVTextReply()}if(tvTextPhase==="search"){tvTextPhase="send"}drawTVTextButton()}if(homeLayoutEditing&&!(device==="home"&&action==="layoutSave")&&!["homeStopHolds","tvHoldStop","lightHoldStop"].includes(device))return;if(action==="play"&&["tv","tvOriginal","tvAdaptive"].includes(device))cancelTVInput();if((["tv","tvOriginal","tvAdaptive","tvCursor"].includes(device)&&["home","menu","input","back","stop","power"].includes(action))||device==="tvApps"||device==="quick"&&action==="hdmi"){setFlickMode("navigation")}nonce++;window.location.href="/__action?device="+encodeURIComponent(device)+"&action="+encodeURIComponent(action||"")+"&label="+encodeURIComponent(label||"")+"&slot="+encodeURIComponent(slot||"")+"&n="+nonce+"&issued="+Date.now()}
function swipeAction(dx,dy){
  if(Math.max(Math.abs(dx),Math.abs(dy))<SWIPE_THRESHOLD)return null
  return Math.abs(dx)>Math.abs(dy)?(dx>0?"right":"left"):(dy>0?"down":"up")
}
function fireTVKey(baseAction,role,label){
  if(role)nativeAction("tvAdaptive",baseAction,label,role)
  else nativeAction("tv",baseAction,label)
}
function installCenterGesture(button,baseAction,role,label,baseLabel,overridden){
  if(!button||role!=="center"||mode==="media")return
  button.classList.add("gesture-center")
  let active=false,longPressed=false,startX=0,startY=0,holdTimer=null
  const cancelHold=()=>{if(holdTimer){clearTimeout(holdTimer);holdTimer=null}}
  button.addEventListener("touchstart",e=>{
    const t=e.touches&&e.touches[0];if(!t)return
    active=true;longPressed=false;startX=t.clientX;startY=t.clientY
    cancelHold()
    if(overridden){
      holdTimer=setTimeout(()=>{
        holdTimer=null;longPressed=true;gestureSuppressUntil=Date.now()+900
        nativeAction("tvOriginal",baseAction,baseLabel)
      },550)
    }
  },{passive:true})
  button.addEventListener("touchmove",e=>{
    if(!active)return
    const t=e.touches&&e.touches[0];if(!t)return
    const dx=t.clientX-startX,dy=t.clientY-startY
    if(Math.max(Math.abs(dx),Math.abs(dy))>=SWIPE_THRESHOLD){cancelHold();e.preventDefault()}
  },{passive:false})
  button.addEventListener("touchend",e=>{
    if(!active)return
    active=false;cancelHold();e.preventDefault();e.stopPropagation()
    const t=e.changedTouches&&e.changedTouches[0]
    if(!t||longPressed)return
    const swipe=swipeAction(t.clientX-startX,t.clientY-startY)
    gestureSuppressUntil=Date.now()+500
    if(swipe){
      const badge=document.getElementById("modeBadge"),spec=meta(swipe)
      if(badge)badge.textContent=(spec?spec.icon:"")+" スワイプ"
      nativeAction("tvCursor",swipe,spec?spec.label:swipe)
      return
    }
    const badge=document.getElementById("modeBadge")
    if(badge)badge.textContent=mode==="navigation"?"○ 決定":"▷ 再生"
    fireTVKey(baseAction,role,label)
  },{passive:false})
  button.addEventListener("touchcancel",()=>{active=false;longPressed=false;cancelHold()},{passive:true})
}
function bindTVSeekHold(button,baseAction,role,label,options={}){
  let press=null;
  function end(tap=false){
    if(!press)return;
    const q=press;press=null;
    cancelTVKeys.delete(end);
    clearTimeout(q.timer);clearInterval(q.heartbeat);button.classList.remove("holding");delete button.dataset.seeking;
    if(q.held)nativeAction("tvHoldStop",baseAction,"",q.session);
    try{button.releasePointerCapture(q.id)}catch(_){}
    if(!q.held&&tap&&Date.now()>=gestureSuppressUntil){if(options.tap)options.tap();else fireTVKey(baseAction,role,label)}
  }
  const events=new AbortController(),listen=(name,fn)=>button.addEventListener(name,fn,{signal:events.signal});
  button.dataset.seekButton=baseAction;
  const allowed=()=>!homeBusy&&!homeLayoutEditing&&!document.hidden&&(!options.allowed||options.allowed());
  listen("pointerdown",e=>{
    if(press||!e.isPrimary||e.button!==0||!allowed())return;
    e.preventDefault();
    cancelTVInput();
    const q={id:e.pointerId,x:e.clientX,y:e.clientY,held:false};
    press=q;cancelTVKeys.add(end);button.classList.add("holding");
    try{button.setPointerCapture(q.id)}catch(_){}
    q.timer=setTimeout(()=>{
      if(press!==q||!button.isConnected||!allowed())return end();
      q.held=true;button.dataset.seeking="true";q.session=String(nonce+1);nativeAction("tvHoldStart",baseAction,label,q.session);
      q.heartbeat=setInterval(()=>{if(press===q&&allowed()&&q.session)nativeAction("tvHoldHeartbeat",baseAction,"",q.session);else end()},170);
    },420);
  });
  listen("pointermove",e=>{if(press?.id===e.pointerId&&!press.held&&Math.hypot(e.clientX-press.x,e.clientY-press.y)>18)end()});
  for(const name of ["pointerup","pointercancel","lostpointercapture"])listen(name,e=>{if(press?.id===e.pointerId)end(name==="pointerup")});
  for(const name of ["pointerup","pointercancel"])window.addEventListener(name,e=>{if(press?.id===e.pointerId)end(name==="pointerup")},{signal:events.signal,capture:true});
  window.addEventListener("touchend",e=>{if(press?.held&&e.touches.length===0)end()},{signal:events.signal,capture:true,passive:true});
  window.addEventListener("touchcancel",e=>{if(press?.held&&e.touches.length===0)end()},{signal:events.signal,capture:true,passive:true});
  listen("click",e=>{e.preventDefault();if(e.detail===0&&allowed()){if(options.tap)options.tap();else fireTVKey(baseAction,role,label)}});
  listen("contextmenu",e=>e.preventDefault());
  return ()=>{end();events.abort();delete button.dataset.seekButton};
}
function makeTVKey(baseAction,index){
  const role=crossRole(index),action=displayAction(index,baseAction),item=meta(action),base=meta(baseAction),b=document.createElement("button"),overridden=action!==baseAction
  b.className="key"+(role?" adaptive":"")+(action==="confirm"?" ok":"")
  b.innerHTML='<span class="icon">'+item.icon+'</span><span class="label">'+item.label+'</span>'+(overridden?'<span class="alt-label">長押し '+base.label+'</span>':'')
  if(TV_SEEK_ACTIONS.has(baseAction)){b.disposeSeek=bindTVSeekHold(b,baseAction,role,item.label);return b}
  let holdTimer=null,suppressUntil=0,startX=0,startY=0,tracking=false
  const cancelHold=()=>{if(holdTimer){clearTimeout(holdTimer);holdTimer=null}}
  if(overridden&&role!=="center"){
    b.addEventListener("touchstart",e=>{
      const t=e.touches&&e.touches[0];if(!t)return
      startX=t.clientX;startY=t.clientY;tracking=true
      cancelHold();holdTimer=setTimeout(()=>{holdTimer=null;suppressUntil=Date.now()+900;nativeAction("tvOriginal",baseAction,base.label)},550)
    },{passive:true})
    b.addEventListener("touchmove",e=>{
      if(!tracking)return
      const t=e.touches&&e.touches[0];if(!t)return
      if(Math.max(Math.abs(t.clientX-startX),Math.abs(t.clientY-startY))>10)cancelHold()
    },{passive:true})
    b.addEventListener("touchend",()=>{tracking=false;cancelHold()},{passive:true})
    b.addEventListener("touchcancel",()=>{tracking=false;cancelHold()},{passive:true})
    b.oncontextmenu=e=>{e.preventDefault();return false}
  }
  b.onclick=e=>{e.preventDefault();e.stopPropagation();if(Date.now()<gestureSuppressUntil||Date.now()<suppressUntil)return;fireTVKey(baseAction,role,item.label)}
  installCenterGesture(b,baseAction,role,item.label,base.label,overridden)
  return b
}
function modeLabel(){return mode==="media"?"動画":mode==="hybrid"?"動画＋操作":"カーソル"}
function renderTV(){const root=document.getElementById("tvGrid");for(const old of root.children)old.disposeSeek?.();root.innerHTML="";layout.forEach((action,index)=>root.appendChild(makeTVKey(action,index)));document.getElementById("modeBadge").textContent=modeLabel()}
function setMode(value){if(!["navigation","hybrid","media"].includes(value))return;if(mode!==value){if(cancelTVKeys.size)return;mode=value;renderTV()}else document.getElementById("modeBadge").textContent=modeLabel()}
function renderConfig(){
  const grid=document.getElementById("configGrid"),palette=document.getElementById("palette")
  if(!grid||!palette)return
  grid.innerHTML=""
  layout.forEach((action,index)=>{
    const item=meta(action),b=document.createElement("button")
    b.className="config-slot"+(index===selectedSlot?" selected":"")
    b.innerHTML='<span class="picon">'+item.icon+'</span><span class="plabel">'+item.label+'</span>'
    b.onclick=e=>{
      e.preventDefault()
      if(selectedSlot===null){selectedSlot=index;renderConfig();return}
      if(selectedSlot===index){selectedSlot=null;renderConfig();return}
      const temporary=layout[selectedSlot]
      layout[selectedSlot]=layout[index]
      layout[index]=temporary
      selectedSlot=null
      saveLayout();renderTV();renderConfig()
    }
    grid.appendChild(b)
  })
  palette.innerHTML=""
  ACTIONS.forEach(item=>{
    const b=document.createElement("button")
    b.className="palette-key"+(layout.includes(item.action)?" used":"")
    b.disabled=selectedSlot===null
    b.innerHTML='<span class="picon">'+item.icon+'</span><span class="plabel">'+item.label+"</span>"
    b.onclick=e=>{
      e.preventDefault();if(selectedSlot===null)return
      const current=layout[selectedSlot],other=layout.indexOf(item.action)
      if(other>=0&&other!==selectedSlot)layout[other]=current
      layout[selectedSlot]=item.action
      selectedSlot=null
      saveLayout();renderTV();renderConfig()
    }
    palette.appendChild(b)
  })
}
const REMOTE_APPEARANCE_KEY="yos.remote.tv.appearance.v1"
function applyRemoteAppearance(){
 let pref={};try{pref=JSON.parse(localStorage.getItem(REMOTE_APPEARANCE_KEY))||{}}catch(_){}
 const size=["standard","compact","large"].includes(pref.size)?pref.size:"standard",position=pref.position==="above"?"above":"below";
 const grid=document.getElementById("tvGrid"),home=document.getElementById("presetHome"),sizeInput=document.getElementById("remoteSize"),posInput=document.getElementById("presetPosition");
 if(sizeInput)sizeInput.value=size;if(posInput)posInput.value=position;
 if(!grid||!home||!home.parentNode||!grid.parentNode)return;
 grid.dataset.size=size;
 const first=document.querySelector(".home-fixed-keys"),anchor=document.getElementById("homePresetAnchor");
 if(position==="above"&&first)first.before(home);else if(anchor)anchor.after(home);
}
function changeRemoteAppearance(){const size=document.getElementById("remoteSize").value,position=document.getElementById("presetPosition").value;try{localStorage.setItem(REMOTE_APPEARANCE_KEY,JSON.stringify({size,position}))}catch(_){}applyRemoteAppearance()}
function openLayoutEditor(e){if(e){e.preventDefault();e.stopPropagation()}stopActiveHolds();selectedSlot=null;document.getElementById("configLayer").classList.add("open");applyRemoteAppearance();renderConfig()}
function closeLayoutEditor(e){if(e){e.preventDefault();e.stopPropagation()}selectedSlot=null;document.getElementById("configLayer").classList.remove("open");renderTV()}
function resetLayout(e){if(e){e.preventDefault();e.stopPropagation()}layout=DEFAULT.slice();selectedSlot=null;saveLayout();renderTV();renderConfig()}
const PICTURE_MENU=[
 ["基本設定",[["画質モード","pictureMode"],["オート画質モード","autoPictureMode"],["明るさセンサー","lightSensor"],["画質設定リセット",null],["アプリ専用画質モード",null]]],
 ["明るさ",[["明るさ","brightness"],["コントラスト","contrast"],["ガンマ補正",null],["黒レベル",null],["黒伸長",null],["自動コントラスト補正",null],["ローカルディミング","autoLocalDimming"],["ピーク輝度","xtendedDynamicRange"]]],
 ["色",[["色の濃さ","color"],["色あい",null],["色温度","colorTemperature"],["ライブカラー",null],["色空間","colorSpace"]]],
 ["くっきりすっきり",[["シャープネス","sharpness"],["リアリティクリエーション",null],["ランダムノイズリダクション",null],["デジタルノイズリダクション",null],["スムースグラデーション",null]]],
 ["動き",[["モーションフロー",null],["なめらかさ",null],["くっきりさ",null],["シネマドライブ",null],["残像低減",null]]],
 ["映像信号",[["HDRモード","hdrMode"],["HDMIビデオレンジ",null]]],
 ["色詳細設定",[["色温度詳細設定：ベーシック",null],["色温度詳細設定：マルチポイント",null],["各色詳細設定",null]]]
]
const PIC_PRESET_IDS=["day","night","movie","extra1","extra2","extra3","extra4","extra5"],PIC_PRESET_NAMES={day:"昼",night:"夜",movie:"映画",extra1:"追加1",extra2:"追加2",extra3:"追加3",extra4:"追加4",extra5:"追加5"}
let pictureMap={},savedPresets={day:false,night:false,movie:false},pictureConnected=false,presetDetails={},editingPreset=null
function pictureEscape(t){return String(t==null?"":t).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}

const QUICK_APPS=[["youtube","YouTube"],["netflix","Netflix"],["prime","Amazonプライム"],["unext","U-NEXT"],["proton","Proton VPNを開く"]]
let quickAppsAvailable={},quickSound={}
function quickModeButtons(targetId){
 const box=document.getElementById(targetId);if(!box)return
 const info=pictureEntry("pictureMode")
 const opts=info&&info.available&&Array.isArray(info.options)?info.options:[]
 box.innerHTML=""
 if(!opts.length){box.textContent="画質モードの直接切替は未対応";return}
 for(const value of opts){
  const button=document.createElement("button")
  button.className=String(value)===String(info.value)?"selected":""
  button.textContent=pictureOptionLabel("pictureMode",value)
  button.addEventListener("click",e=>selectQuickPicture(e,value))
  box.appendChild(button)
 }
}
function selectQuickPicture(e,value){
 if(e){e.preventDefault();e.stopPropagation()}
 const info=pictureEntry("pictureMode")
 if(!info||!info.available||!Array.isArray(info.options)||!info.options.includes(value))return
 nativeAction("picture","set","画質モード",JSON.stringify({target:"pictureMode",value}))
}
function quickSoundButtons(id,target){
 const box=document.getElementById(id);if(!box)return
 const data=quickSound[target],opts=data&&data.available&&Array.isArray(data.options)?data.options:[]
 box.innerHTML=""
 if(!opts.length){box.textContent="テレビから操作可能な音声項目を取得できません";return}
 for(const value of opts){
  const button=document.createElement("button")
  button.className="quick-action"+(String(value)===String(data.value)?" selected":"")
  button.textContent=target==="outputTerminal"?quickAudioLabel(value):value
  button.addEventListener("click",e=>selectQuickSound(e,target,value))
  box.appendChild(button)
 }
}
function quickAudioLabel(v){const x={speaker:"テレビスピーカー",speaker_hdmi:"スピーカー＋HDMI",hdmi:"HDMI",audioSystem:"オーディオシステム"};return x[v]||v}
function selectQuickSound(e,target,value){
 if(e){e.preventDefault();e.stopPropagation()}
 const item=quickSound[target]
 if(!item||!item.available||!item.options.includes(value))return
 nativeAction("quick","soundSet","音声設定",JSON.stringify({target,value}))
}
function quickAppButtons(){
 const box=document.getElementById("quickApps");if(!box)return
 box.innerHTML=""
 for(const [id,label] of QUICK_APPS){
  const button=document.createElement("button")
  button.className="quick-action"
  button.disabled=!quickAppsAvailable[id]
  button.textContent=label
  button.addEventListener("click",()=>nativeAction("quick","app",label,id))
  box.appendChild(button)
 }
}
function openQuickEditor(e){if(e){e.preventDefault();e.stopPropagation()}document.getElementById("quickLayer").classList.add("open");quickModeButtons("quickPictureModesPanel");probeQuickEditor()}
function closeQuickEditor(e){if(e){e.preventDefault();e.stopPropagation()}document.getElementById("quickLayer").classList.remove("open")}
function probeQuickEditor(e){if(e){e.preventDefault();e.stopPropagation()}const el=document.getElementById("quickStatus");if(el)el.textContent="テレビの対応項目を取得しています…";nativeAction("quick","probe","クイック操作")}
function showQuickStatus(result){
 const status=document.getElementById("quickStatus")
 if(result&&result.picture){quickModeButtons("quickPictureModes");quickModeButtons("quickPictureModesPanel")}
 if(result&&result.quick){
   if(result.quick.picture)showPictureStatus({picture:result.quick.picture})
   if(Object.prototype.hasOwnProperty.call(result.quick,"sound"))quickSound=result.quick.sound||{}
   if(Object.prototype.hasOwnProperty.call(result.quick,"apps"))quickAppsAvailable=result.quick.apps||{}
   quickSoundButtons("quickSoundModes","soundMode")
   quickSoundButtons("quickAudioOutputs","outputTerminal")
   quickAppButtons()
   if(status)status.textContent=result.quick.message||"対応項目を取得しました"
 }else if(result&&result.ok===false&&document.getElementById("quickLayer").classList.contains("open")){
   if(status)status.textContent="操作できませんでした："+String(result.message||"テレビとの接続を確認してください")
 }
}
function openPictureEditor(e){if(e){e.preventDefault();e.stopPropagation()}stopActiveHolds();document.getElementById("pictureLayer").classList.add("open");renderPictureMenu();probePictureScene()}
function closePictureEditor(e){if(e){e.preventDefault();e.stopPropagation()}document.getElementById("pictureLayer").classList.remove("open")}
function openBrightnessBar(e){if(e){e.preventDefault();e.stopPropagation()}document.getElementById("brightLayer").classList.add("open");probePictureScene()}
function closeBrightnessBar(e){if(e){e.preventDefault();e.stopPropagation()}document.getElementById("brightLayer").classList.remove("open")}
function openShortcuts(e){if(e){e.preventDefault();e.stopPropagation()}document.getElementById("shortcutsLayer").classList.add("open");renderPicturePresets();probePictureScene()}
function closeShortcuts(e){if(e){e.preventDefault();e.stopPropagation()}document.getElementById("shortcutsLayer").classList.remove("open")}
function probePictureScene(e){if(e){e.preventDefault();e.stopPropagation()}for(const id of ["pictureStatus","shortcutsStatus"]){const el=document.getElementById(id);if(el)el.textContent="テレビから設定を読み取り中…"}nativeAction("picture","probe","画質対応確認")}
let discoveryPending=false,discoveryTimer=null;
function finishPictureDiscovery(message){
 discoveryPending=false;if(discoveryTimer!==null)clearTimeout(discoveryTimer);discoveryTimer=null;
 const button=document.getElementById("discoverPictureButton"),status=document.getElementById("discoverPictureStatus");
 if(button){button.disabled=false;button.textContent="追加画質項目を調査"}
 if(status){status.hidden=false;status.textContent=message}
}
function startPictureDiscovery(e){
 if(e){e.preventDefault();e.stopPropagation()}if(discoveryPending)return;
 discoveryPending=true;
 const button=document.getElementById("discoverPictureButton"),status=document.getElementById("discoverPictureStatus");
 if(button){button.disabled=true;button.textContent="調査中…"}
 if(status){status.hidden=false;status.textContent="テレビへ問い合わせ中。設定は変更しません。"}
 discoveryTimer=setTimeout(()=>finishPictureDiscovery("応答未確認。テレビとの通信状況を確認してください。"),25000);
 nativeAction("picture","discover","追加項目の調査");
}
function pictureEntry(target){return pictureMap[target]||null}
function pictureModeLabel(target,value){
 if(target!=="pictureMode")return String(value)
 const labels={vivid:"ダイナミック",standard:"スタンダード",cinema:"シネマ",imax:"IMAX",custom:"カスタム"}
 const raw=String(value),key=raw.trim().toLowerCase()
 return Object.prototype.hasOwnProperty.call(labels,key)?labels[key]:raw
}
function pictureOptionLabel(target,value){
 const raw=String(value),key=raw.trim().toLowerCase()
 if(target==="pictureMode")return pictureModeLabel(target,value)
 const maps={
  lightSensor:{on:"入",off:"切"},
  autoPictureMode:{auto:"自動",auto24p:"自動（24p）",off:"切"},
  autoLocalDimming:{high:"強",medium:"中",low:"弱",off:"切"},
  xtendedDynamicRange:{high:"強",medium:"中",low:"弱",off:"切"},
  hdrMode:{auto:"自動",hdr10:"HDR10",hlg:"HLG",off:"切"},
  colorSpace:{auto:"自動",dci:"DCI",adobergb:"Adobe RGB",bt2020:"BT.2020","srgb/bt709":"sRGB／BT.709"},
  colorTemperature:{cool:"クール",neutral:"ニュートラル",warm:"ウォーム",expert1:"エキスパート1",expert2:"エキスパート2"}
 }
 const names=maps[target]
 return names&&Object.prototype.hasOwnProperty.call(names,key)?names[key]:raw
}
const picEffects={"画質モード": "映像全体の色・明暗・輪郭の方向性を切り替える。シネマは映画向け、ダイナミックは派手、カスタムは細かい調整向け。", "オート画質モード": "映像に応じて画質モードを自動変更する。固定したいなら切。", "明るさセンサー": "部屋が暗いと画面を暗くする。明るさを固定したいなら切。", "画質設定リセット": "画質を初期値に戻す。調整済みの値が失われる場合がある。", "アプリ専用画質モード": "アプリに応じた画質を使う。対応状況はテレビで確認。", "明るさ": "上げると画面全体が明るく、下げると暗い部屋でまぶしさを抑えられる。", "コントラスト": "上げると白や光が強調される。上げすぎると雲や白い服の模様が消えることがある。", "ガンマ補正": "中間の明るさを調整する。上げると中間調が明るく、下げると落ち着く傾向。", "黒レベル": "上げると暗部が見えやすいが黒が灰色に近づく。下げすぎると暗部の模様が消える。", "黒伸長": "黒を深く見せる。強すぎると暗い服や髪の細部がつぶれる。", "自動コントラスト補正": "場面に応じて明暗差を強調する。強いと迫力が出るが自然な階調が変わる。", "ローカルディミング": "暗い部分のバックライトを抑え、黒を深くする。強いと字幕周辺の明るさが変化する場合がある。", "ピーク輝度": "光や反射など明るい部分の迫力を増す。暗い部屋ではまぶしく感じることも。", "色の濃さ": "上げると色鮮やか、下げると落ち着く。上げすぎると肌が不自然になる。", "色あい": "赤・緑方向の色味を調整する。通常は中央が無難。", "色温度": "クールは青白く、ウォームは暖かく、エキスパートは基準色に近い方向。", "ライブカラー": "花や芝生などの色を鮮やかにする。強すぎると不自然。", "色空間": "映像の色域を選ぶ。通常は自動で素材に合わせる。", "シャープネス": "上げると輪郭が強調される。上げすぎると白い縁やざらつきが出る。", "リアリティクリエーション": "低解像度映像の細部を推定して強調する。強すぎると偽の模様が出る。", "ランダムノイズリダクション": "細かいざらつきを抑える。強すぎると肌や髪の質感も消える。", "デジタルノイズリダクション": "圧縮によるブロックや輪郭のノイズを抑える。強すぎるとぼやける。", "スムースグラデーション": "空や夕焼けの色の段差を滑らかにする。強すぎると細部が減る。", "モーションフロー": "動きを補間・調整する。強すぎると映画がビデオ風に見える。", "なめらかさ": "上げると動きが滑らかになるが補間の乱れが出る場合がある。", "くっきりさ": "動く物のぼやけを抑える。上げると暗くなったりちらつく場合がある。", "シネマドライブ": "映画素材のフレーム周期に合わせて動きを整える。", "残像低減": "動きの残像を抑えるための設定。効果や明るさへの影響は方式による。", "HDRモード": "HDR信号の扱いを指定する。通常は自動。SDRをHDRに変える設定ではない。", "HDMIビデオレンジ": "HDMI機器の信号範囲に合わせる。不一致だと黒つぶれや白浮きが起きる。", "色温度詳細設定：ベーシック": "白や灰色の色かぶりを大まかに補正する。測定なしの大幅変更は避ける。", "色温度詳細設定：マルチポイント": "明るさ段階ごとに白の色味を調整する。測定器向け。", "各色詳細設定": "個別の色相・彩度などを補正する。測定なしでは色が不自然になる場合がある。"};
function renderPictureMenu(){
 const root=document.getElementById("pictureGroups");if(!root)return
 let html=""
 for(const group of PICTURE_MENU){
   html+='<section class="pic-section"><h3>'+pictureEscape(group[0])+'</h3>'
   for(const [name,target] of group[1]){
     const info=target?pictureEntry(target):null
     html+='<div class="pic-item"><span class="pic-name">'+pictureEscape(name)+'</span>'
     if(info&&info.available&&Number.isFinite(Number(info.min))&&Number.isFinite(Number(info.max))&&Number(info.max)>Number(info.min)&&Number(info.step)>0){
       html+='<div class="pic-slider-wrap"><input type="range" min="'+info.min+'" max="'+info.max+'" step="'+info.step+'" value="'+info.value+'" oninput="previewPicValue(event)" onchange="commitPictureSlider(event,&quot;'+target+'&quot;)"><output>'+pictureEscape(info.value)+'</output></div>'
     }else if(info&&info.available&&info.options&&info.options.length){
       html+='<select class="pic-enum" aria-label="'+pictureEscape(name)+'" onchange="commitPictureSelect(event,&quot;'+target+'&quot;)">'
       for(const option of info.options)html+='<option value="'+pictureEscape(option)+'"'+(String(option)===String(info.value)?' selected':'')+'>'+pictureEscape(pictureOptionLabel(target,option))+'</option>'
       html+='</select>'
     }else html+='<span class="pic-manual">テレビで設定</span>'
     html+='<p class="pic-effect">'+pictureEscape(picEffects[name]||'効果は未確認')+'</p></div>'
   }
   html+='</section>'
 }
 root.innerHTML=html
}
function previewPicValue(e){const output=e.target.parentNode.querySelector("output");if(output)output.textContent=e.target.value}
function commitPictureSlider(e,target){sendPictureValue(target,e.target.value)}
function commitPictureSelect(e,target){sendPictureValue(target,e.target.value)}
function sendPictureValue(target,value){
 if(!pictureConnected||!pictureEntry(target)||!pictureEntry(target).available)return
 const status=document.getElementById("pictureStatus");if(status)status.textContent="設定を送信して、テレビ側の値を確認中…"
 nativeAction("picture","set","画質変更",JSON.stringify({target,value}))
}
function previewBrightness(e){const v=document.getElementById("brightnessValue");if(v)v.textContent="明るさ "+e.target.value+"（指を離すと反映）"}
function commitBrightness(e){
 const v=pictureEntry("brightness");if(!v||!v.available)return
 const txt=document.getElementById("brightnessValue");if(txt)txt.textContent="送信・反映確認中…"
 nativeAction("picture","set","明るさ",JSON.stringify({target:"brightness",value:e.target.value}))
}
function renderBrightness(){
 const input=document.getElementById("brightnessRange"),v=document.getElementById("brightnessValue"),data=pictureEntry("brightness")
 if(!input||!v)return
 const okay=data&&data.available&&Number.isFinite(Number(data.min))&&Number.isFinite(Number(data.max))&&Number(data.max)>Number(data.min)&&Number(data.step)>0
 input.disabled=!okay
 if(okay){input.min=data.min;input.max=data.max;input.step=data.step;input.value=data.value;v.textContent="現在の明るさ "+data.value}
 else v.textContent="明るさの直接操作は未対応。テレビのクイック設定で調整してください。"
}
function presetName(key){return presetDetails[key]?.name||PIC_PRESET_NAMES[key]}
function renderPresetEditor(key){
 editingPreset=key;
 const editor=document.getElementById("presetEditor");if(!editor)return;
 editor.hidden=false;
 const prior=presetDetails[key],values=Object.fromEntries((prior?.settings||[]).map(x=>[x.target,x.value]));
 let markup='<h3>画質ショートカット編集</h3><label>名前<input type="text" maxlength="24" id="presetName" value="'+pictureEscape(presetName(key))+'"></label><p class="pic-manual">適用したい項目だけにチェック。画質モードだけでも登録できます。</p>';
 const labels=Object.fromEntries(PICTURE_MENU.flatMap(g=>g[1].filter(x=>x[1]).map(x=>[x[1],x[0]])));
 for(const [target,info] of Object.entries(pictureMap)){
  if(!info.available)continue;
  const chosen=Object.prototype.hasOwnProperty.call(values,target),value=chosen?values[target]:info.value,enabled=prior?chosen:target==="pictureMode";
  markup+='<div class="preset-edit-row"><label><input type="checkbox" data-preset-check="'+target+'" '+(enabled?'checked':'')+'>'+pictureEscape(labels[target]||target)+'</label>';
  if(info.min!==null&&info.max!==null&&info.step>0)markup+='<input type="number" data-preset-value="'+target+'" min="'+info.min+'" max="'+info.max+'" step="'+info.step+'" value="'+pictureEscape(value)+'">';
  else {markup+='<select data-preset-value="'+target+'">';for(const option of info.options||[])markup+='<option value="'+pictureEscape(option)+'"'+(String(option)===String(value)?' selected':'')+'>'+pictureEscape(pictureOptionLabel(target,option))+'</option>';markup+='</select>'}
  markup+='<p class="pic-effect">'+pictureEscape(picEffects[labels[target]]||'効果は未確認')+'</p></div>';
 }
 if(prior&&prior.settings.some(x=>!pictureMap[x.target]?.available))markup+='<p class="pic-manual">未取得の既存設定を保護します。再取得してください。</p>';
 markup+='<div class="quick-buttons"><button class="tool" onclick="commitPresetEditor(event)">'+(prior?'上書き保存':'登録')+'</button><button class="tool" onclick="cancelPresetEditor()">閉じる</button></div>';
 editor.innerHTML=markup;
}
function cancelPresetEditor(){editingPreset=null;const editor=document.getElementById("presetEditor");if(editor){editor.hidden=true;editor.innerHTML=""}}
function commitPresetEditor(e){
 e.preventDefault();if(!editingPreset||!pictureConnected)return;
 const key=editingPreset,prior=presetDetails[key],status=document.getElementById("shortcutsStatus");
 if(prior&&prior.settings.some(x=>!pictureMap[x.target]?.available)){status.textContent="既存設定を保護しました。未取得項目があります。";return}
 const name=document.getElementById("presetName").value.trim(),settings=[];
 document.querySelectorAll("[data-preset-check]").forEach(el=>{if(el.checked){const target=el.dataset.presetCheck,input=document.querySelector('[data-preset-value="'+target+'"]');if(input)settings.push({target,value:String(input.value)})}});
 if(!name||!settings.length){status.textContent="名前と適用項目を指定してください";return}
 status.textContent="登録内容を検証中…";
 nativeAction("picture","edit","画質プリセット登録",JSON.stringify({key,name,settings}));
}
function renderPicturePresets(){
 const root=document.getElementById("picturePresets");if(!root)return;
 root.innerHTML=PIC_PRESET_IDS.map(key=>{
  const isSaved=Boolean(savedPresets[key]),prior=presetDetails[key],mode=prior?.settings?.find(x=>x.target==="pictureMode")?.value;
  const detail=isSaved?(mode?pictureOptionLabel("pictureMode",mode)+" / ":"")+(prior?prior.settings.length+"項目":"登録済み"):"未登録";
  return '<div class="pic-preset"><div><strong>'+pictureEscape(presetName(key))+'</strong><div class="pic-manual">'+pictureEscape(detail)+'</div><div class="pic-effect">'+pictureEscape(prior?prior.settings.map(x=>pictureOptionLabel(x.target,x.value)+"："+(picEffects[PICTURE_MENU.flatMap(g=>g[1]).find(y=>y[1]===x.target)?.[0]]||"効果未確認")).join(" ／ "):"保存後に設定内容を表示")+'</div></div><button '+(!pictureConnected?'disabled':'')+' onclick="renderPresetEditor(&quot;'+key+'&quot;)">編集</button><button '+(!pictureConnected?'disabled':'')+' onclick="savePicturePreset(event,&quot;'+key+'&quot;)">現在を保存</button><button '+(!pictureConnected||!isSaved?'disabled':'')+' onclick="loadPicturePreset(event,&quot;'+key+'&quot;)">呼出</button></div>'
 }).join("")
}
function savePicturePreset(e,key){
 if(e){e.preventDefault();e.stopPropagation()}
 if(!pictureConnected||!PIC_PRESET_IDS.includes(key))return
 if(savedPresets[key]&&!window.confirm("既存の「"+PIC_PRESET_NAMES[key]+"」設定を上書き保存しますか？"))return
 const status=document.getElementById("shortcutsStatus");if(status)status.textContent="現在の画質を保存中…"
 nativeAction("picture","save","保存",key)
}
function loadPicturePreset(e,key){
 if(e){e.preventDefault();e.stopPropagation()}
 if(!pictureConnected||!savedPresets[key]||!PIC_PRESET_IDS.includes(key))return
 const status=document.getElementById("shortcutsStatus");if(status)status.textContent="テレビへ反映し、値を確認中…"
 nativeAction("picture","load","呼出",key)
}
function showPictureStatus(result){
 if(result?.pictureWrite){if(compactPicturePending){compactPictureFailed=result.ok?null:compactPicturePending;compactPicturePending=null;refreshCompactPicture()}}
 else if(result?.picture&&compactPictureFailed)compactPictureFailed=null;
 if(result?.picture?.discovery===true){finishPictureDiscovery(result.picture.message);return}
 if(result?.discoveryError){finishPictureDiscovery("調査失敗："+result.message);return}
 const status=document.getElementById("pictureStatus"),shortStatus=document.getElementById("shortcutsStatus")
 if(result&&result.picture){
  pictureConnected=true
  const picture=result.picture
  pictureMap={};for(const item of picture.entries||[])pictureMap[item.target]=item
  savedPresets=picture.saved||savedPresets;presetDetails=picture.presets||presetDetails;if(picture.edited===editingPreset)cancelPresetEditor()
  if(status)status.textContent=picture.message||"現在値を取得しました"
  if(shortStatus)shortStatus.textContent=picture.message||"ショートカットを確認しました"
  renderPictureMenu();renderBrightness();renderPicturePresets();quickModeButtons('quickPictureModes');quickModeButtons('quickPictureModesPanel');renderTVStudio()
 }else if(result&&result.ok===false){
  const msg="実行できませんでした："+String(result.message||"通信に失敗しました")
  if(status)status.textContent=msg
  if(shortStatus)shortStatus.textContent=msg
  const txt=document.getElementById("brightnessValue");if(txt)txt.textContent=msg
  if(!pictureConnected){renderPictureMenu();renderBrightness();renderPicturePresets();renderTVStudio()}
 }
}

const compactPictureTargets={brightness:"明るさ",sharpness:"シャープネス",contrast:"コントラスト"};
let compactPictureTarget="brightness",compactPicturePending=null,compactPictureFailed=null;
function refreshCompactPicture(){
 const range=document.getElementById("tvPictureRange"),value=document.getElementById("tvPictureValue"),entry=pictureEntry(compactPictureTarget);
 const ok=!!(pictureConnected&&entry&&entry.available&&entry.min!=null&&entry.max!=null&&entry.step!=null&&Number.isFinite(+entry.min)&&Number.isFinite(+entry.max)&&+entry.max>+entry.min&&+entry.step>0&&Number.isFinite(+entry.value));
 document.querySelectorAll("[data-picture-target]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.pictureTarget===compactPictureTarget)));
 range.setAttribute("aria-label",compactPictureTargets[compactPictureTarget]);
 const effect=document.getElementById("compactPicEffect");if(effect)effect.textContent=picEffects[compactPictureTargets[compactPictureTarget]]||"";
 range.disabled=!ok||homeLayoutEditing||!!compactPicturePending||compactPictureFailed===compactPictureTarget;
 if(ok){range.min=entry.min;range.max=entry.max;range.step=entry.step;range.value=entry.value;value.textContent=entry.value}
 else value.textContent=pictureConnected?"調整不可":"未取得";
 if(compactPicturePending===compactPictureTarget)value.textContent="反映中";
 if(compactPictureFailed===compactPictureTarget)value.textContent="未確認";
}
document.querySelectorAll("[data-picture-target]").forEach(b=>b.onclick=()=>{if(!homeLayoutEditing){compactPictureTarget=b.dataset.pictureTarget;refreshCompactPicture()}});
const tvGuideData={"hd720": {"label": "720p HD｜鮮明", "values": {"画質モード": "シネマ", "明るさ": 30, "コントラスト": 90, "ガンマ": 0, "黒レベル": 50, "黒補正": "切", "アドバンストコントラストエンハンサー": "弱", "ローカルディミング": "強", "ピーク輝度": "中", "色の濃さ": 58, "色合い": 0, "色温度": "中間色", "ライブカラー": "弱", "シャープネス": 60, "リアリティークリエーション": "マニュアル 55", "ランダムNR": "切", "デジタルNR": "弱", "スムースグラデーション": "弱", "モーションフロー": "カスタム 1／1", "シネマドライブ": "強"}, "hint": "同じ場面の髪と字幕を比べる。白いフチが出たら精細度を45〜50へ。"}, "sdr": {"label": "SDR万能", "values": {"画質モード": "カスタム", "明るさ": 25, "コントラスト": 90, "ガンマ": 0, "黒レベル": 50, "黒補正": "切", "アドバンストコントラストエンハンサー": "弱", "ローカルディミング": "強", "ピーク輝度": "中", "色の濃さ": 58, "色合い": 0, "色温度": "中間色", "ライブカラー": "弱", "シャープネス": 60, "リアリティークリエーション": "オート", "ランダムNR": "切", "デジタルNR": "オート", "スムースグラデーション": "弱", "モーションフロー": "カスタム 1／1", "シネマドライブ": "強"}, "hint": "暗めの室内向け。"}, "low": {"label": "低画質｜スタンダード", "values": {"画質モード": "スタンダード", "明るさ": 25, "コントラスト": 90, "ガンマ": 0, "黒レベル": 50, "黒補正": "切", "アドバンストコントラストエンハンサー": "弱", "ローカルディミング": "強", "ピーク輝度": "中", "色の濃さ": 55, "色合い": 0, "色温度": "中間色", "ライブカラー": "弱", "シャープネス": 60, "リアリティークリエーション": "マニュアル 45", "ランダムNR": "弱", "デジタルNR": "中", "スムースグラデーション": "弱", "モーションフロー": "カスタム 1／1", "シネマドライブ": "強"}, "hint": "圧縮ノイズを拾いすぎない低画質用。"}, "sdr4k": {"label": "4K SDR", "values": {"画質モード": "カスタム", "明るさ": 30, "コントラスト": 90, "ガンマ": 0, "黒レベル": 50, "黒補正": "切", "アドバンストコントラストエンハンサー": "弱", "ローカルディミング": "強", "ピーク輝度": "中", "色の濃さ": 55, "色合い": 0, "色温度": "エキスパート1", "ライブカラー": "弱", "シャープネス": 50, "リアリティークリエーション": "マニュアル 20", "ランダムNR": "切", "デジタルNR": "切", "スムースグラデーション": "切", "モーションフロー": "カスタム 1／1", "シネマドライブ": "強"}, "hint": ""}, "hdr10": {"label": "HDR10", "values": {"画質モード": "カスタム", "HDRモード": "オート", "明るさ": "最大", "コントラスト": 90, "黒レベル": 50, "黒補正": "切", "アドバンストコントラストエンハンサー": "切", "ローカルディミング": "強", "ピーク輝度": "強", "色の濃さ": 55, "シャープネス": 50, "リアリティークリエーション": "マニュアル 20", "デジタルNR": "切", "HDRトーンマッピング": "階調優先"}, "hint": "HDR10映像の再生中に確認。載っていない項目は既存値のまま。"}, "dv": {"label": "Dolby Vision", "values": {"画質モード": "Dolby Vision ブライト", "HDRモード": "オート", "明るさ": "最大", "コントラスト": 90, "黒レベル": 50, "黒補正": "切", "アドバンストコントラストエンハンサー": "切", "ローカルディミング": "強", "ピーク輝度": "強", "色の濃さ": 55, "シャープネス": 50, "リアリティークリエーション": "マニュアル 20", "デジタルNR": "切"}, "hint": "Dolby Vision再生中のみ。グレー表示の項目は変更しない。"}, "hlg": {"label": "HLG", "values": {"HDRモード": "オート", "シャープネス": 55, "リアリティークリエーション": "マニュアル 25", "デジタルNR": "弱"}, "hint": "正本に記載された項目のみ。ほかは変更しない。"}, "person": {"label": "人物｜質感", "values": {"画質モード": "カスタム", "明るさ": 25, "コントラスト": 90, "ガンマ": 0, "黒レベル": 50, "黒補正": "切", "アドバンストコントラストエンハンサー": "弱", "ローカルディミング": "強", "ピーク輝度": "中", "色の濃さ": 55, "色合い": 0, "色温度": "エキスパート1", "ライブカラー": "弱", "シャープネス": 55, "リアリティークリエーション": "マニュアル 35（HD以上）", "ランダムNR": "切", "デジタルNR": "オート", "スムースグラデーション": "弱", "モーションフロー": "カスタム 1／1", "シネマドライブ": "強"}, "hint": ""}, "sport": {"label": "スポーツ｜動き", "values": {"画質モード": "カスタム", "明るさ": 35, "コントラスト": 90, "ガンマ": 0, "黒レベル": 50, "黒補正": "切", "アドバンストコントラストエンハンサー": "弱", "ローカルディミング": "強", "ピーク輝度": "中", "色の濃さ": 58, "色合い": 0, "色温度": "中間色", "ライブカラー": "弱", "シャープネス": 60, "リアリティークリエーション": "オート", "ランダムNR": "切", "デジタルNR": "オート", "スムースグラデーション": "弱", "モーションフロー": "カスタム 2／1", "シネマドライブ": "素材に応じる"}, "hint": ""}, "res240": {"label": "240p｜解像度別", "values": {"シャープネス": 50, "リアリティークリエーション": "マニュアル 25", "デジタルNR": "強"}, "hint": "解像度別の差分のみ。ほかは今の設定を維持。"}, "res360": {"label": "360p｜解像度別", "values": {"シャープネス": 55, "リアリティークリエーション": "マニュアル 40", "デジタルNR": "中"}, "hint": "解像度別の差分のみ。ほかは今の設定を維持。"}, "res480": {"label": "480p｜解像度別", "values": {"シャープネス": 60, "リアリティークリエーション": "マニュアル 50", "デジタルNR": "中"}, "hint": "解像度別の差分のみ。ほかは今の設定を維持。"}, "res1080": {"label": "1080p｜解像度別", "values": {"シャープネス": 60, "リアリティークリエーション": "マニュアル 45", "デジタルNR": "切"}, "hint": "解像度別の差分のみ。ほかは今の設定を維持。"}, "res1440": {"label": "1440p｜解像度別", "values": {"シャープネス": 55, "リアリティークリエーション": "マニュアル 30", "デジタルNR": "切"}, "hint": "解像度別の差分のみ。ほかは今の設定を維持。"}};
const tvGuide=document.getElementById("tvExampleLayer"),tvGuideSelect=document.getElementById("tvExampleMode"),tvAudio=document.getElementById("tvAudioLayer");
let tvGuideReturn=null,tvAudioReturn=null,tvAudioBusy=false,tvAudioModel=null;
const tvSavedGuideLabels={pictureMode:"画質モード",autoPictureMode:"オート画質モード",lightSensor:"明るさセンサー",brightness:"明るさ",contrast:"コントラスト",autoLocalDimming:"ローカルディミング",xtendedDynamicRange:"ピーク輝度",color:"色の濃さ",colorTemperature:"色温度",colorSpace:"色空間",sharpness:"シャープネス",hdrMode:"HDRモード"};
const tvSavedValues={custom:"カスタム",cinema:"シネマ",standard:"スタンダード",vivid:"ダイナミック",neutral:"中間色",expert1:"エキスパート1",expert2:"エキスパート2",warm:"暖色",cool:"寒色",high:"強",medium:"中",low:"弱",on:"入",off:"切",auto:"オート",max:"最大"};
function fillTVExamples(){
 const previous=tvGuideSelect.value||"hd720";
 tvGuideSelect.replaceChildren();
 for(const [group,items] of [["Notionの見本",Object.entries(tvGuideData).map(([id,p])=>[id,p.label])],["自分の保存値",PIC_PRESET_IDS.filter((key,i)=>i<3||presetDetails[key]).map(key=>["saved:"+key,presetName(key)])]]){
  const o=document.createElement("optgroup");o.label=group;
  for(const [id,label] of items){const x=document.createElement("option");x.value=id;x.textContent=label;o.append(x)}
  tvGuideSelect.append(o);
 }
 tvGuideSelect.value=Array.from(tvGuideSelect.options).some(o=>o.value===previous)?previous:"hd720";
 renderTVExample();
}
function renderTVExample(){
 const id=tvGuideSelect.value,root=document.getElementById("tvExampleRows"),hint=document.getElementById("tvExampleHint");
 const ref=tvGuideData[id],saved=id.startsWith("saved:")?presetDetails[id.slice(6)]:null;
 const rows=ref?Object.entries(ref.values):Array.isArray(saved?.settings)?saved.settings.map(x=>[tvSavedGuideLabels[x.target]||x.target,tvSavedValues[x.value]||x.value]):[];
 root.replaceChildren();
 for(const [key,value] of rows){const d=document.createElement("div"),k=document.createElement("dt"),v=document.createElement("dd");k.textContent=key;v.textContent=String(value);d.append(k,v);root.append(d);const effect=picEffects[key];if(effect){const p=document.createElement("p");p.className="pic-effect";p.textContent=effect;root.append(p)}}
 hint.textContent=ref?(ref.hint||"Notionの調整候補。実機の現在値ではありません。"):saved?"保存済みの項目だけを表示。現在のテレビ設定とは別です。":pictureConnected?"このモードにはまだ保存値がありません。":"保存値は未取得です。「画質」で読み込んでから確認してください。";
 document.querySelectorAll("[data-guide]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.guide===id)));
}
function openTVExamples(e){cancelTVInput();tvGuideReturn=e?.currentTarget||null;fillTVExamples();tvGuide.classList.add("open");tvGuide.scrollTop=0;tvGuideSelect.focus()}
function closeTVExamples(){tvGuide.classList.remove("open");tvGuideReturn?.focus()}
document.getElementById("tvExampleClose").onclick=closeTVExamples;
tvGuideSelect.onchange=()=>{renderTVExample();tvGuide.scrollTop=0};
document.querySelectorAll("[data-guide]").forEach(b=>b.onclick=()=>{tvGuideSelect.value=b.dataset.guide;renderTVExample();tvGuide.scrollTop=0});
const audioNames={speaker:"テレビスピーカー",audioSystem:"オーディオシステム",speaker_hdmi:"スピーカー＋HDMI",hdmi:"HDMI",bluetooth:"Bluetooth",headphone:"ヘッドホン"};
function renderTVAudio(){
 const box=document.getElementById("tvAudioChoices"),choices=tvAudioModel?.choices||["speaker","audioSystem"];
 box.replaceChildren();
 for(const k of choices){const b=document.createElement("button");b.type="button";b.dataset.audio=k;b.textContent=tvAudioModel?.labels?.[k]||audioNames[k]||k;b.disabled=tvAudioBusy||!tvAudioModel?.choices?.includes(k);b.setAttribute("aria-pressed",String(tvAudioModel?.current===k));b.onclick=()=>{if(tvAudioBusy||homeBusy||homeLayoutEditing||!tvAudioModel?.choices?.includes(k)||tvAudioModel.current===k)return;tvAudioBusy=true;renderTVAudio();nativeAction("tvAudio","set","",k)};box.append(b)}
 document.getElementById("tvAudioStatus").textContent=tvAudioBusy?"テレビに確認中…":!tvAudioModel?"直接切替は未確認です。テレビ画面から操作できます。":tvAudioModel.failed?"切替を確認できませんでした。テレビ画面を確認してください。":"現在："+(tvAudioModel.labels?.[tvAudioModel.current]||audioNames[tvAudioModel.current]||tvAudioModel.current||"未確認");
}
function openTVAudio(e){if(homeBusy||homeLayoutEditing)return;cancelTVInput();tvAudioReturn=e?.currentTarget||null;tvAudio.classList.add("open");document.getElementById("tvAudioClose").focus();if(!tvAudioBusy){tvAudioBusy=true;tvAudioModel=null;renderTVAudio();nativeAction("tvAudio","read","")}}
function closeTVAudio(){tvAudio.classList.remove("open");tvAudioReturn?.focus()}
document.getElementById("tvAudioClose").onclick=closeTVAudio;
document.getElementById("tvAudioQuick").onclick=e=>{closeTVAudio();sendTVShortcut(e,"quick","クイック設定")};

document.addEventListener("keydown",e=>{if(e.key!=="Escape")return;if(tvGuide.classList.contains("open")){e.stopPropagation();closeTVExamples()}else if(tvAudio.classList.contains("open")){e.stopPropagation();closeTVAudio()}});

function renderTVStudio(){
 if(tvGuide.classList.contains("open"))fillTVExamples();
 refreshCompactPicture();
 const home=document.getElementById("presetHome");
 if(home)home.innerHTML=PIC_PRESET_IDS.filter((key,i)=>i<3||savedPresets[key]).map(key=>'<button '+(!pictureConnected||!savedPresets[key]?'disabled':'')+' onclick="loadPicturePreset(event,&quot;'+key+'&quot;)">'+pictureEscape(presetName(key))+'</button>').join("");
}
function previewTVCompact(e){document.getElementById("tvPictureValue").textContent=e.target.value}
function commitTVCompact(e){
 const target=compactPictureTarget,entry=pictureEntry(target);
 if(homeLayoutEditing||e.target.disabled||!entry?.available)return;
 const value=String(e.target.value);compactPicturePending=target;compactPictureFailed=null;refreshCompactPicture();
 nativeAction("picture","set",target,JSON.stringify({target,value}));
}
function showTVExtra(message){
 const status=document.getElementById('tvExtraStatus');
 if(status)status.textContent=String(message||'').slice(0,100);
}
function displayTVApps(apps){
 const root=document.getElementById('tvAppScroll');if(!root)return;
 root.replaceChildren();
 if(!Array.isArray(apps)||apps.length===0){
  const b=document.createElement('button');b.disabled=true;b.textContent='対応アプリ未取得';root.append(b);return;
 }
 const ranking=['youtube','netflix','prime video','amazon','disney','spotify'];
 const order=[...apps].sort((a,b)=>{
  const score=x=>{const n=String(x.title||'').toLowerCase();const i=ranking.findIndex(k=>n.includes(k));return i<0?100:i};
  return score(a)-score(b)||String(a.title||'').localeCompare(String(b.title||''),'ja');
 });
 for(const app of order.slice(0,80)){
  const b=document.createElement('button');b.textContent=app.title;b.title=app.title;
  b.addEventListener('click',()=>{showTVExtra('「'+app.title+'」の起動要求を送信中…');nativeAction('tvApps','launch','アプリ起動',String(app.index))});
  root.append(b);
 }
}

function showTVTextReply(message=""){const out=document.getElementById("tvTextReply");out.textContent=message;out.hidden=!message}
function drawTVTextButton(){const b=document.getElementById("tvTextSend");b.textContent=tvTextPhase==="search"?"検索":"送信";b.disabled=Boolean(tvTextPending);b.setAttribute("aria-busy",String(Boolean(tvTextPending)))}
document.getElementById("tvTextInput").addEventListener("input",()=>{tvTextPhase="send";showTVTextReply();drawTVTextButton()});
function requestTVSearchOpen(){
 if(homeLayoutEditing||homeBusy||tvTextPending||homeView!=="remote"||activePanel!=="tv"||tvTextPhase==="search"||tvTextOpen)return;
 const el=document.getElementById("tvTextInput");
 const p={n:nonce+1,action:"textOpen",value:el.value};tvTextPending=p;showTVTextReply();
 p.timer=setTimeout(()=>{if(tvTextPending===p){tvTextPending=null;drawTVTextButton();showTVTextReply("検索欄の起動を確認できません")}},12000);
 drawTVTextButton();nativeAction("tvApps","textOpen","検索欄を開く");
}
document.getElementById("tvTextInput").addEventListener("focus",requestTVSearchOpen);document.getElementById("tvTextInput").addEventListener("click",requestTVSearchOpen);
function receiveTVText(result){
 const p=tvTextPending;if(!p||result?.tvTextNonce!==p.n)return;
 clearTimeout(p.timer);tvTextPending=null;if(p.action==="textOpen")tvTextOpen=!!result.ok;if(p.action==="textSearch"||!result.ok)tvTextOpen=false;showTVTextReply(result.ok?"":String(result.message||"操作失敗"));
 const el=document.getElementById("tvTextInput");
 if(el.value===p.value){
  if(result.ok&&p.action==="text")tvTextPhase="search";
  else if(result.ok&&p.action==="textSearch"){tvTextPhase="send";el.value=""}
 }
 drawTVTextButton();
}
function sendTVText(e){
 if(e){e.preventDefault();e.stopPropagation()}
 if(homeLayoutEditing||homeBusy||tvTextPending)return;
 const el=document.getElementById('tvTextInput'),value=String(el?.value||'');
 if(!value.trim()||value.length>140||/[\\u0000-\\u001f\\u007f]/.test(value)){showTVTextReply('空欄・制御文字は送れません');return}
 const action=tvTextPhase==="search"?"textSearch":"text";
 const p={n:nonce+1,action,value};tvTextPending=p;showTVTextReply();
 p.timer=setTimeout(()=>{if(tvTextPending===p){tvTextPending=null;drawTVTextButton();showTVTextReply("応答未確認・テレビ画面を確認してください")}},30000);
 drawTVTextButton();showTVExtra(action==="text"?"テレビの入力欄へ送信中…":"検索の決定を送信中…");
 nativeAction("tvApps",action,action==="text"?"キーボード入力":"検索",action==="text"?value:"");
}
function openTVVPN(e){if(e){e.preventDefault();e.stopPropagation()}showTVExtra('VPNアプリの起動を確認中…');nativeAction('tvApps','vpnOpen','VPNアプリ起動')}

function setACState(s){
 const put=(id,value)=>{const el=document.getElementById(id);if(el)el.textContent=value};
 const temp=Number.isFinite(s?.temp)&&!s.dry?Math.round(s.temp)+"°C":"—",fan=s?.fan||"—";
 put("r11ACPower",s?.power===true?(s.dry?"除湿 · 運転中":"運転中"):s?.power===false?"停止":"未確認");
 put("r11ACTemp",temp);put("r11ACFan",fan);put("acTemp",temp==="—"?"--°":temp.replace("C",""));put("acFanLabel","風量 "+fan);
 const time=Number.isFinite(s?.at)?new Intl.DateTimeFormat("ja-JP",{hour:"2-digit",minute:"2-digit",hour12:false}).format(s.at):"";
 put("r11ACNote",s?"ハブ記録"+(time?" · "+time+"取得":"")+" ／ 本体の実測ではありません":"ハブと通信できません。更新してください");
}
document.getElementById("r11ACRead").onclick=()=>{document.getElementById("r11ACNote").textContent="ハブを確認中…";requestAC()};
const r11LightRange=document.getElementById("r11LightRange"),r11LightValue=document.getElementById("r11LightValue"),r11LightNote=document.getElementById("r11LightNote");
const r11LightForm=document.getElementById("r11LightSetupRow"),r11LightSteps=document.getElementById("r11LightSteps"),r11LightSetup=document.getElementById("r11LightSetup");
let r11LightCal=0,r11LightPct=null,r11LightBusy=false,r11LightStatus="",r11LightPower=null;
function drawR11Light(){
 const relative=!r11LightCal;
 r11LightRange.min=relative?"-1":"1";r11LightRange.max=relative?"1":"100";r11LightRange.value=relative?"0":String(r11LightPct??100);
 r11LightRange.disabled=r11LightBusy;
 document.querySelectorAll("[data-light-hold]").forEach(b=>{const limit=r11LightPct!==null&&(b.dataset.lightHold==="bright"?r11LightPct>=100:r11LightPct<=1);b.disabled=limit;b.style.opacity=limit?"0.35":"";b.style.filter=limit?"grayscale(1)":"";});
 document.getElementById("r11LightPower").textContent=r11LightPower?"明るさ · "+r11LightPower:"明るさ";
 r11LightValue.textContent=Number.isInteger(r11LightPct)?r11LightPct+"%":"未確認";
 r11LightNote.textContent=r11LightBusy?"操作中…":r11LightStatus||(relative?"左で暗く、右で明るく（1段ずつ）。％指定は調光段数の登録後。":"％は調光段数からの目安。設定時に全灯を基準にします。");
}
function r11LightSet(s){r11LightBusy=false;r11LightCal=Number.isInteger(s?.steps)?s.steps:0;r11LightPct=Number.isInteger(s?.pct)?s.pct:null;
 r11LightPower=s?.powerLabel||null;
 r11LightStatus=s?.error||((s?.pct!=null)?"リモコン送信の目安 · 実測ではありません":"");drawR11Light();}
r11LightSetup.onclick=()=>{r11LightForm.hidden=!r11LightForm.hidden;r11LightSetup.setAttribute("aria-expanded",String(!r11LightForm.hidden));if(!r11LightForm.hidden){r11LightSteps.value=r11LightCal||"";r11LightSteps.focus()}};
document.getElementById("r11LightSave").onclick=()=>{
 const n=Number(r11LightSteps.value);if(!Number.isInteger(n)||n<1||n>20){r11LightStatus="1〜20回で入力してください";drawR11Light();return}
 r11LightBusy=true;drawR11Light();nativeAction("lightLevel","configure","",String(n));r11LightForm.hidden=true;r11LightSetup.setAttribute("aria-expanded","false");
};
r11LightRange.addEventListener("input",()=>{const n=Number(r11LightRange.value);
 r11LightValue.textContent=r11LightCal?n+"%":n<0?"−1段":n>0?"＋1段":"未確認";
});
r11LightRange.addEventListener("change",()=>{
 if(r11LightBusy||activePanel!=="light"||homeBusy)return drawR11Light();
 const n=Number(r11LightRange.value);if(!r11LightCal&&!n)return drawR11Light();
 r11LightBusy=true;r11LightNote.textContent="操作中…";r11LightRange.disabled=true;
 nativeAction("lightLevel",r11LightCal?"apply":"relative","",String(n));
});
for(const e of ["pointercancel"])r11LightRange.addEventListener(e,()=>{if(!r11LightBusy)drawR11Light()});

function setFloorState(s){
  const status=document.getElementById("floorStatus"),brightness=document.getElementById("floorBrightness"),label=document.getElementById("floorBrightnessLabel"),hue=document.getElementById("floorHue")
  if(!status)return
  if(!s||!s.ready){status.textContent="接続未設定：接続設定で電球のIPアドレスを登録";return}
  status.textContent=(s.on?"点灯中":"消灯中")+(s.model?" · "+s.model:"")+(s.colorTemp?" · "+s.colorTemp+"K":"")
  if(Number.isFinite(Number(s.brightness))){brightness.value=s.brightness;label.textContent=s.brightness+"%"}
  if(Number.isFinite(Number(s.hue)))hue.value=s.hue
}
function nativeResult(result){
 receiveTVText(result);
 if(Object.prototype.hasOwnProperty.call(result||{},"lightLevel"))r11LightSet(result.lightLevel);
 if(result?.tvAudioReply){tvAudioBusy=false;tvAudioModel=result.audio||null;renderTVAudio();return}
  const seekFeedback=document.getElementById("homeSeekFeedback");
  if(seekFeedback&&result?.seekResumeFailed){seekFeedback.hidden=false;seekFeedback.textContent=String(result.message||"送り／戻しの終了を確認できません")}
  if(seekFeedback&&result?.ok&&(result.seekConfirmed||["play","rewind","fastForward"].includes(result.action))){
   seekFeedback.hidden=true;seekFeedback.textContent="";
  }
  if(result&&result.home){if(result.kind==="powerRead"){if(result.homeNonce!==homeReadNonce||!homeReadNonce)return;clearTimeout(homeReadTimer);homeReadTimer=null;homeReadNonce=0;homeReadReply(result);return}if(result.homeNonce!==homePendingNonce||!homePendingNonce)return;homeResult(result);return}
  showPictureStatus(result)
  showQuickStatus(result)
  if(result&&Array.isArray(result.apps))displayTVApps(result.apps)
  if(result&&result.tvExtra)showTVExtra(result.tvExtra)
  if(result&&result.ok===false)showTVExtra('操作失敗：'+String(result.message||'未対応'))
  const badge=document.getElementById("modeBadge")
  if(result&&result.ok===false){if(badge)badge.textContent="エラー";if(activePanel==="floor")document.getElementById("floorStatus").textContent="操作失敗："+(result.message||"接続を確認してください");return}
  if(result?.flickMode)setFlickMode(result.flickMode)
  if(result&&result.mode)setMode(result.mode)
  if(result&&Object.prototype.hasOwnProperty.call(result,"ac"))setACState(result.ac)
  if(result&&Object.prototype.hasOwnProperty.call(result,"floor"))setFloorState(result.floor)
}
function requestMode(){if(!tvTextPending&&!discoveryPending&&!homeLayoutEditing&&!document.hidden&&!cancelTVKeys.size&&!activeFlickHold())nativeAction("system","refreshMode","")}function requestAC(){if(!discoveryPending&&!homeLayoutEditing&&!document.hidden&&!cancelTVKeys.size&&!activeFlickHold())nativeAction("system","refreshAC","")}
function sendMenu(e){e.preventDefault();e.stopPropagation();nativeAction("tv","menu","MENU")}
function sendTVShortcut(e,action,label){e.preventDefault();e.stopPropagation();nativeAction("tv",action,label)}
function sendOther(e,device,action,label){e.preventDefault();e.stopPropagation();nativeAction(device,action,label)}
function bindLightHoldButtons(){
  document.querySelectorAll("[data-light-hold]").forEach(b=>{
    const action=b.dataset.lightHold,label=b.dataset.lightLabel||action
    let active=false,holdStarted=false,holdTimer=null,heartbeat=null,pointerId=null
    const clearHoldTimer=()=>{if(holdTimer){clearTimeout(holdTimer);holdTimer=null}}
    const releasePointer=()=>{if(pointerId!==null){try{b.releasePointerCapture(pointerId)}catch(_){}pointerId=null}}
    const stop=e=>{
      if(e){e.preventDefault();e.stopPropagation()}
      if(!active)return
      active=false;clearHoldTimer();b.classList.remove("holding")
      if(heartbeat){clearInterval(heartbeat);heartbeat=null}
      releasePointer()
      if(holdStarted){holdStarted=false;nativeAction("lightHoldStop",action,label)}
      else if(!b.disabled&&!r11LightBusy)nativeAction("light",action,label)
    }
    const start=e=>{
      e.preventDefault();e.stopPropagation();if(active||b.disabled||r11LightBusy)return
      active=true;holdStarted=false;pointerId=e.pointerId;b.classList.add("holding")
      try{b.setPointerCapture(pointerId)}catch(_){}
      holdTimer=setTimeout(()=>{
        holdTimer=null;if(!active)return
        holdStarted=true;nativeAction("lightHoldStart",action,label)
        heartbeat=setInterval(()=>{if(active&&holdStarted)nativeAction("lightHoldHeartbeat",action,label)},150)
      },180)
    }
    b.addEventListener("pointerdown",start)
    b.addEventListener("pointerup",stop)
    b.addEventListener("pointercancel",stop)
    b.addEventListener("lostpointercapture",stop)
    b.addEventListener("click",e=>{e.preventDefault();e.stopPropagation()})
    b.addEventListener("contextmenu",e=>e.preventDefault())
    window.addEventListener("blur",stop)
    document.addEventListener("visibilitychange",()=>{if(document.hidden)stop()})
  })
}
function openRemote(device){stopActiveHolds();window.location.href=REMOTES[device]}
const yosHomeRoute=function(kind,id,busy=false){if(kind==="scene"&&["departure","arrival","sleep","wake","night","movie","relax","clean","focus"].includes(id)){if(busy)return null;return {type:"scene",mode:id}}if(kind==="device"&&["tv","light","ac","floor"].includes(id))return{type:"panel",device:id};if(kind==="nav"&&["home","remote","settings"].includes(id))return{type:"view",view:id};return null};
// 実際のnative通信はOne Enterの既存キューに接続。自動実行しない。
let homeReadNonce=0,homeReadTimer=null,homeReadReply=()=>{},homePendingDevice=null;
let homeBusy=false,homeTimer=null,homePendingNonce=0,homeView="home",homePrefs=null,homeBase=null,homeDirty=false,homeEditMode="departure",homeRemoteReadTimer=null;
const homeLabels={departure:"外出",arrival:"帰宅",sleep:"就寝",wake:"起床",night:"夜",movie:"映画",relax:"リラックス",clean:"掃除",focus:"集中"};
const homeDevices={tv:"テレビ",light:"天井照明",ac:"エアコン",floor:"フロアランプ"};
function homeStatus(message){document.getElementById(homeView==="settings"?"homeSettingStatus":"homeFeedback").textContent=message}
function homeButtons(){
 // Local navigation must remain usable while device state is being read.
 document.querySelectorAll("#yosHome button:not([data-home-kind='nav']):not([data-home-kind='device']),#homeSettings button").forEach(b=>b.disabled=homeBusy);
 document.querySelectorAll("#yosHome [data-home-kind='nav'],#yosHome [data-home-kind='device'],#homeDetailNav button").forEach(b=>b.disabled=false);
 document.getElementById("homeSave").disabled=homeBusy||!homeDirty||!homePrefs;
}
function homeSend(action,slot=""){
 if(homeBusy||homeLayoutEditing&&action!=="layoutSave")return false;
 if(action==="powerRead"){
  if(homeReadNonce)return false;
  homeReadNonce=nonce+1;const pending=homeReadNonce;
  homeReadTimer=setTimeout(()=>{if(homeReadNonce===pending){homeReadNonce=0;homeReadTimer=null;homeReadReply({ok:false,kind:"powerRead"})}},8000);
  nativeAction("home",action,"",slot);return true;
 }
 if(homeReadNonce){clearTimeout(homeReadTimer);homeReadTimer=null;homeReadNonce=0}
 homeBusy=true;homePendingNonce=nonce+1;homePendingDevice=null;
 if(action==="powerSet"){try{homePendingDevice=JSON.parse(slot).id}catch(_){}}
 homeButtons();homeStatus("");
 const pending=homePendingNonce;
 homeTimer=setTimeout(()=>{if(homePendingNonce===pending)homeStatus("応答未確認。自動再送しません。画面を閉じて確認してください。")},30000);
 nativeAction("home",action,"",slot);return true;
}
let homeLayoutReply=()=>{};
function homeResumeSettings(r){
 if(homeView==="settings"&&!homePrefs&&r.kind!=="load")setTimeout(()=>{if(homeView==="settings"&&!homeBusy&&!homePrefs)homeSend("load")},0);
}
function homeResult(r){
 if(homeTimer!==null)clearTimeout(homeTimer);homeTimer=null;homePendingNonce=0;homeBusy=false;homePendingDevice=null;
 if(r.kind==="layoutLoad"||r.kind==="layoutSave"||r.kind==="layoutRun"){homeLayoutReply(r);homeButtons();homeResumeSettings(r);return}
 if(r.ok&&r.prefs){homePrefs=JSON.parse(JSON.stringify(r.prefs));homeBase=JSON.parse(JSON.stringify(r.prefs));homeDirty=false;drawHomeSettings()}
 homeStatus(r.kind==="powerSet"&&r.ok?"":r.message||(r.ok?"":"結果未確認"));homeButtons();homeResumeSettings(r);if(homeView==="remote"){if(activePanel==="tv")setTimeout(()=>document.dispatchEvent(new Event("home-layout-read")),0);scheduleHomeRemoteRead(activePanel)}
}
function drawHomeSettings(){
 const tabs=document.getElementById("homeModeTabs"),rows=document.getElementById("homeSettingRows");
 tabs.replaceChildren();rows.replaceChildren();if(!homePrefs)return;
 for(const [id,label] of Object.entries(homeLabels)){
  const b=document.createElement("button");b.textContent=label;b.setAttribute("aria-pressed",String(id===homeEditMode));b.onclick=()=>{if(!homeBusy){homeEditMode=id;drawHomeSettings();homeButtons()}};tabs.appendChild(b);
 }
 for(const [id,label] of Object.entries(homeDevices)){
  const row=document.createElement("div"),name=document.createElement("span");name.textContent=label;row.appendChild(name);
  for(const [value,label] of [["on","ON"],["off","OFF"],["keep","維持"]]){
   const b=document.createElement("button");b.textContent=label;b.setAttribute("aria-pressed",String(homePrefs[homeEditMode][id]===value));b.onclick=()=>{if(!homeBusy){homePrefs[homeEditMode][id]=value;homeDirty=true;drawHomeSettings();homeButtons()}};row.appendChild(b);
  }rows.appendChild(row);
 }
 homeButtons();
}
function homeShow(view,device){
 if(homeLayoutEditing||!["home","remote","settings"].includes(view))return;
 if(homeRemoteReadTimer!==null)clearTimeout(homeRemoteReadTimer);
 if(homeView==="remote"&&view!=="remote")stopActiveHolds();
 homeView=view;
 document.getElementById("yosHome").hidden=view!=="home";document.querySelector(".page").hidden=view!=="remote";
 document.getElementById("homeSettings").hidden=view!=="settings";document.getElementById("homeDetailNav").hidden=view==="home";
 document.querySelectorAll("#homeDetailNav button").forEach(b=>b.setAttribute("aria-current",b.dataset.detail===view?"page":"false"));
 if(view==="remote"){setPanel(device||activePanel);if(activePanel==="tv")document.dispatchEvent(new Event("home-layout-read"))}
 else if(view==="settings"&&!homePrefs){
  if(homeBusy)homeStatus("家電の応答待ち。設定は続けて読み込みます。");
  else homeSend("load");
 }
}
function scheduleHomeRemoteRead(device){
 if(homeRemoteReadTimer!==null)clearTimeout(homeRemoteReadTimer);
 homeRemoteReadTimer=setTimeout(()=>{if(homeView==="remote"&&activePanel===device&&!homeBusy&&!homeLayoutEditing)nativeAction("homeRead",device,"")},250);
}
document.querySelectorAll("#yosHome [data-home-kind]").forEach(b=>b.addEventListener("click",()=>{
 if(homeBusy&&!["nav","device"].includes(b.dataset.homeKind))return;const r=yosHomeRoute(b.dataset.homeKind,b.dataset.homeId,homeBusy);if(!r)return;
 if(r.type==="scene"){if(homeDirty){homeStatus("未保存の設定があります。保存してから実行してください");return}homeSend("run",r.mode)}
 else if(r.type==="shortcut")homeSend("sleep",r.name);else if(r.type==="panel")homeShow("remote",r.device);else if(r.type==="view")homeShow(r.view);
}));
document.querySelectorAll("#homeDetailNav button").forEach(b=>b.onclick=()=>homeShow(b.dataset.detail));
document.getElementById("homeSave").onclick=()=>{if(homeDirty&&homePrefs)homeSend("save",JSON.stringify({base:homeBase,next:homePrefs}))};
document.getElementById("homeReload").onclick=()=>homeSend("load");
const yosRemoteGesture = function(s){
 if(!s||!["tv","light","ac","floor"].includes(s.panel)||s.cancelled||s.multitouch||s.busy||s.dialog||s.stale||![s.dx,s.dy,s.ms].every(Number.isFinite)||s.ms<0)return null;
 const x=Math.abs(s.dx),y=Math.abs(s.dy),h=x>=1.35*y&&x>0,v=y>=1.35*x&&y>0,dir=h?(s.dx>0?"right":"left"):v?(s.dy>0?"down":"up"):null;
 if(s.region==="pad"){
  if(s.panel!=="tv")return null;
  if(Math.max(x,y)<=8&&s.ms<=500)return {kind:"tvRole",role:"center"};
  if(Math.max(x,y)>=24&&dir)return {kind:"tvRole",role:dir};
  return null;
 }
 if(s.region==="surface"&&h&&x>=64&&s.ms<=900){
  const pages=["tv","light","ac","floor"],n=pages.indexOf(s.panel)+(s.dx<0?1:-1);
  return pages[n]?{kind:"panel",panel:pages[n]}:null;
 }
 if(s.region==="launcherHandle"&&s.panel==="tv"&&v&&y>=64&&s.ms<=900){
  if(s.dy<0&&!s.expanded)return {kind:"launcher",expanded:true};
  if(s.dy>0&&s.expanded)return {kind:"launcher",expanded:false};
 }
 return null;
};
let flickMode="navigation",detectedFlickMode="navigation",activeFlickHold=()=>false;
function updateFlickMode(){const next=detectedFlickMode;if(next!==flickMode){flickMode=next}drawFlickMode()}
function drawFlickMode(){
 // Direction keys are fixed across video/navigation modes.
}
function setFlickMode(next){if(!["video","navigation"].includes(next))return;detectedFlickMode=next;if(!activeFlickHold())updateFlickMode()}

let homeCustomFlick=(role,m)=>nativeAction("homeFlick",role,"",m);
function installHomeFlick(){
 const pad=document.getElementById("homeFlickPad"),surface=document.getElementById("homePageSwitch");let p=null;
 const feedback=document.createElement("p");feedback.id="homeSeekFeedback";feedback.className="pic-status";feedback.hidden=true;
 feedback.setAttribute("role","status");pad.after(feedback);
 const pages=["tv","light","ac","floor"];
 function sync(){const brand=document.getElementById("homeTVBrand"),head=document.getElementById("homeTVHead");surface.classList.toggle("glass-tv-page",activePanel==="tv");if(brand&&head&&brand.parentNode){if(activePanel==="tv"&&brand.parentNode!==surface)surface.append(brand);else if(activePanel!=="tv"&&brand.parentNode!==head)head.insertBefore(brand,head.firstChild)}surface.querySelector("output").textContent=homeDevices[activePanel]+" "+(pages.indexOf(activePanel)+1)+"/4";surface.querySelector("[data-prev]").disabled=activePanel==="tv";surface.querySelector("[data-next]").disabled=activePanel==="floor"}
 function change(panel){if(pages.includes(panel)&&homeView==="remote"&&!homeLayoutEditing)setPanel(panel)}
 function bind(el,region){
 el.addEventListener("pointerdown",e=>{if(p){p.multitouch=true;return}if(!e.isPrimary||homeBusy||homeView!=="remote"||e.target.closest("button,input,select,textarea,a"))return;p={id:e.pointerId,x:e.clientX,y:e.clientY,t:Date.now(),panel:activePanel,mode,region};try{el.setPointerCapture(e.pointerId)}catch(_){}});
 el.addEventListener("pointercancel",()=>{p=null});el.addEventListener("lostpointercapture",()=>{p=null});
 el.addEventListener("pointerup",e=>{if(!p||p.id!==e.pointerId)return;const q=p;p=null;const r=yosRemoteGesture({region:q.region,panel:q.panel,dx:e.clientX-q.x,dy:e.clientY-q.y,ms:Date.now()-q.t,multitouch:q.multitouch,busy:homeBusy,stale:homeView!=="remote"||activePanel!==q.panel||mode!==q.mode});if(!r)return;if(r.kind==="panel")change(r.panel);if(r.kind==="tvRole")homeCustomFlick(r.role==="center"?"tap":r.role,q.mode)});
 }
 bind(surface,"surface");drawFlickMode();
 surface.querySelector("[data-prev]").onclick=()=>change(pages[pages.indexOf(activePanel)-1]);
 surface.querySelector("[data-next]").onclick=()=>change(pages[pages.indexOf(activePanel)+1]);

 const original=setPanel;setPanel=function(name){original(name);sync()};sync();
}
installHomeFlick();

function installHomeLauncher(){
 const handle=document.getElementById("homeLauncherHandle"),apps=document.getElementById("tvAppScroll");let expanded=false,p=null,suppress=0;
 function show(value){value=true;expanded=value;if(!value)apps.scrollTop=0;apps.classList.toggle("home-expanded",value);handle.setAttribute("aria-expanded",String(value));handle.textContent=value?"⌄　アプリ・追加操作":"⌃　アプリ・追加操作"}
 function allowed(){return homeView==="remote"&&activePanel==="tv"&&!homeBusy&&!homeLayoutEditing}
 handle.addEventListener("pointerdown",e=>{if(p){p.multitouch=true;return}if(!allowed()||!e.isPrimary)return;p={id:e.pointerId,x:e.clientX,y:e.clientY,t:Date.now()};try{handle.setPointerCapture(e.pointerId)}catch(_){}});
 handle.addEventListener("pointercancel",()=>{p=null;suppress=Date.now()+700});
 handle.addEventListener("lostpointercapture",()=>{if(p){p=null;suppress=Date.now()+700}});
 handle.addEventListener("pointerup",e=>{if(!p||p.id!==e.pointerId)return;const q=p;p=null;const dx=e.clientX-q.x,dy=e.clientY-q.y;if(q.multitouch||Math.max(Math.abs(dx),Math.abs(dy))>8)suppress=Date.now()+700;const r=yosRemoteGesture({panel:"tv",region:"launcherHandle",expanded,dx,dy,ms:Date.now()-q.t,multitouch:q.multitouch,stale:!allowed()});if(r&&r.kind==="launcher")show(r.expanded)});
 handle.addEventListener("click",()=>{if(allowed()&&Date.now()>=suppress)show(!expanded)});
 const original=setPanel;setPanel=function(name){if(name!=="tv")show(false);original(name)};
 homeLauncherShow=show;show(false);
}
installHomeLauncher();

function unifiedSlots(allow,presets){
 function cleanHomeURL(raw){
 if(typeof raw!=="string")return "";const s=raw.trim();
 if(!s||s.length>2048||/[\\s\\\\\\x00-\\x1f\\x7f]/.test(s))return "";
 const m=/^https?:\\/\\/([A-Za-z0-9.-]+)(?::([0-9]{1,5}))?(?=[/?#]|$)/i.exec(s);
 if(!m||m[1].length>253||m[2]&&(Number(m[2])<1||Number(m[2])>65535))return "";
 const host=m[1].replace(/\\.$/,"");
 if(!host||!host.split(".").every(p=>/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(p)))return "";
 return s;
}
 const defaults=["back","home","quick","input","volumeDown","mute","volumeUp","stop"];
 const newKeys=[...["day","night","movie"].map(id=>({kind:"preset",id})),{kind:"local",id:"audio"}];
 const scenes=["departure","arrival","sleep","wake","night","movie","relax","clean","focus"];
 const icons=["default","power","home","tv","sun","moon","lamp","snow","play","stop","volume","star","film","bolt","shortcut"];
 const safeText=(v,n)=>typeof v==="string"&&v.length>0&&v.length<=n&&v.trim()===v&&!/[\\x00-\\x1f\\x7f]/.test(v);
 const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
 function clean(x){
  if(x===null)return null;if(!x||typeof x!=="object"||Array.isArray(x))throw Error("invalid slot");
  const o={kind:x.kind};
  if(x.kind==="remote"){if(!own(allow,x.device)||!allow[x.device].includes(x.action))throw Error("invalid command");o.device=x.device;o.action=x.action}
  else if(x.kind==="app"){if(!safeText(x.title,60))throw Error("invalid app");o.title=x.title}
  else if(x.kind==="shortcut"){if(!safeText(x.name,100))throw Error("invalid shortcut");o.name=x.name}
  else if(x.kind==="url"){const url=cleanHomeURL(x.url);if(!url||!safeText(x.title,64))throw Error("invalid link");o.title=x.title;o.url=url}
  else if(x.kind==="scene"){if(!scenes.includes(x.mode))throw Error("invalid scene");o.mode=x.mode}
  else if(x.kind==="preset"){if(!presets.includes(x.id))throw Error("invalid preset");o.id=x.id}
  else if(x.kind==="feature"){if(!["hdmi1","hdmi2","hdmi3","hdmi4","broadcast"].includes(x.id))throw Error("invalid feature");o.id=x.id}
  else if(x.kind==="local"){if(!["audio","presets","guide","saved","editor","homeControl","mediaBookmarks","mediaVideos"].includes(x.id))throw Error("invalid local screen");o.id=x.id}
  else throw Error("invalid kind");
  if(x.color!==undefined){if(!["sand","sky","mint","lilac","rose","cyan","orange","coral","indigo","slate"].includes(x.color))throw Error("invalid color");o.color=x.color}
  if(x.label!==undefined){if(!safeText(x.label,24))throw Error("invalid label");o.label=x.label}
  if(x.icon!==undefined){if(!icons.includes(x.icon))throw Error("invalid icon");o.icon=x.icon}
  return o;
 }
 function validate(x){
  if(!x||x.schema!==1||!Array.isArray(x.upper)||![8,12,20,25,30].includes(x.upper.length)||!Array.isArray(x.lower)||x.lower.length<8||x.lower.length>60||typeof x.seeded!=="boolean")throw Error("invalid layout");
  const old=x.upper.length<20,upper=x.upper.map(clean),lower=x.lower.map(clean);
  if(upper.length===8)upper.push(...["rewind","play","pause","fastForward"].map(action=>({kind:"remote",device:"tv",action})));
  if(old){
   for(const id of ["presets","guide"]){const free=lower.indexOf(null);if(lower.some(x=>x?.kind==="local"&&x.id===id))continue;if(free>=0)lower[free]={kind:"local",id};else if(lower.length<48)lower.push({kind:"local",id})}
   upper.push(...newKeys.map(k=>[...upper,...lower].some(q=>q?.kind===k.kind&&q?.id===k.id)?null:k),null,null,null,null);
  }
  if(upper.length===20){
   const extras=[{kind:"remote",device:"tv",action:"power"},{kind:"remote",device:"tv",action:"menu"},{kind:"local",id:"editor"},{kind:"local",id:"guide"}];
   for(const entry of extras){const same=x=>x?.kind===entry.kind&&(x?.id||x?.action)===(entry.id||entry.action);
    const existing=upper.find(x=>same(x)||false);
    const j=lower.findIndex(same);
    if(!existing&&j>=0&&entry.id==="guide"){upper.push(lower[j]);lower[j]=null}
    else upper.push(existing||j>=0?null:entry);
   }
   upper.push(null);
  }
  while(upper.length<30)upper.push(null);
  if(x.flexRows!==true){
   const n=x.cols===5?5:4,input=lower.splice(0);
   for(let i=0;i<input.length;i+=n){const row=input.slice(i,i+n);while(row.length<5)row.push(null);lower.push(...row)}
  }
  if(lower.length<10||lower.length%5!==0||lower.length>60)throw Error("invalid lower rows");
  if(x.inputShortcuts!==true&&![...upper,...lower].some(v=>v?.kind==="feature"&&v.id==="hdmi3")){
   const i=lower.findIndex((v,index)=>v===null&&index%5!==4);
   if(i>=0)lower[i]={kind:"feature",id:"hdmi3"};else if(lower.length<60)lower.push({kind:"feature",id:"hdmi3"},null,null,null,null);
  }
  return {schema:1,upper,lower,seeded:x.seeded,flexRows:true,inputShortcuts:true};
 }
 function initial(old){return validate({schema:1,upper:defaults.map((a,i)=>({kind:"remote",device:"tv",action:allow.tv.includes(old?.slots?.[i])?old.slots[i]:a})),lower:Array(8).fill(null),seeded:false})}
 function load(raw,old){return raw===null?initial(old):validate(JSON.parse(raw))}
 function seed(state,apps){let o=validate(state);if(o.seeded)return o;let names=apps.filter(a=>safeText(a?.title,60)).map(a=>a.title);let uniq=names.filter((n,i)=>names.indexOf(n)===i&&names.lastIndexOf(n)===i);if(!uniq.length)return o;for(const title of uniq){if(o.lower.some(x=>x?.title===title))continue;const free=o.lower.findIndex((x,i)=>x===null&&i%5!==4);const item={kind:"app",title};if(free>=0)o.lower[free]=item;else if(o.lower.length<60)o.lower.push(item,null,null,null,null);else break;}o.seeded=true;return validate(o)}
 function at(o,r){if(!r||!["upper","lower"].includes(r.area)||!Number.isInteger(r.index)||r.index<0||r.index>=o[r.area].length)throw Error("invalid position");return o[r.area]}
 function replace(state,r,x){let o=validate(state);at(o,r)[r.index]=clean(x);o.seeded=true;return o}
 function swap(state,a,b){let o=validate(state),aa=at(o,a),bb=at(o,b);[aa[a.index],bb[b.index]]=[bb[b.index],aa[a.index]];o.seeded=true;return o}
 function append(state){let o=validate(state);if(o.lower.length>=60)throw Error("full");o.lower.push(null,null,null,null,null);o.seeded=true;return o}
 function dispatch(x,ctx){if(ctx.editing||ctx.busy||ctx.closed||!ctx.explicit)return null;let o=clean(x);if(o===null)return null;
  if(o.kind==="remote")return {device:o.device,action:o.action};
  if(o.kind==="feature")return {device:"tvFeature",action:o.id};
  if(o.kind==="app"){let found=ctx.apps.filter(a=>a.title===o.title);if(found.length!==1||!Number.isSafeInteger(found[0].index)||found[0].index<0)return null;return {device:"tvApps",action:"launchByTitle",title:o.title}}
  if(o.kind==="shortcut")return {device:"home",action:"launchShortcut",name:o.name};
  if(o.kind==="scene")return {device:"home",action:"run",slot:o.mode};
  if(o.kind==="preset")return ctx.savedPresets.includes(o.id)?{device:"picture",action:"load",slot:o.id}:null;
  return null;
 }
 return {clean,validate,initial,load,seed,replace,swap,append,dispatch,icons};
}
const yosSlotAllow={"tv":["power","input","home","quick","menu","back","up","down","left","right","confirm","volumeDown","mute","volumeUp","channelDown","channelUp","rewind","play","fastForward","pause","stop","prev","next","pictureOff","on","off","brightnessDown","brightnessUp","sharpnessDown","sharpnessUp","contrastDown","contrastUp"],"light":["on","off","all","bright","dark","night"],"ac":["cool","dry","heat","stop","tempDown","tempUp","fan","wind"],"floor":["on","off"]};
const yosSlotPresets=["day","night","movie","extra1","extra2","extra3","extra4","extra5"];
function unifiedHomeUI(){
 const root=document.querySelector('[data-panel="tv"]'),pad=document.getElementById("homeFlickPad"),rows=Array.from(root.querySelectorAll(".home-fixed-keys")),upper=rows.flatMap(r=>Array.from(r.querySelectorAll("button"))),lower=document.getElementById("tvAppScroll");
 const goHome=document.createElement("button");goHome.type="button";goHome.className="tool";goHome.id="yosHomeControl";goHome.textContent="⌂";goHome.setAttribute("aria-label","ホームコントロール");goHome.style.color="#FFB879";goHome.onclick=()=>homeShow("home");document.getElementById("homePageSwitch").append(goHome);
 const quick=document.createElement("div");quick.id="r13Quick";quick.className="home-fixed-keys";quick.setAttribute("aria-label","画質と音声");document.getElementById("homePresetAnchor").after(quick);
 const top=document.createElement("div");top.id="homeTVTopSlots";top.setAttribute("role","group");top.setAttribute("aria-label","よく使う操作");rows[0].before(top);
 for(let i=0;i<4;i++){const b=document.createElement("button");b.type="button";top.append(b);upper.push(b)}
 for(let i=0;i<4;i++){const b=document.createElement("button");b.type="button";quick.append(b);upper.push(b)}
 const toolbar=document.createElement("div");toolbar.id="r15Controls";toolbar.className="home-fixed-keys";toolbar.setAttribute("aria-label","テレビの基本操作");top.before(toolbar);
 const slotGroups=[rows[0],rows[1],top,quick,toolbar],fifths=[16,17,18,19,24];
 for(const row of slotGroups.slice(0,4)){const b=document.createElement("button");b.type="button";b.dataset.r13Fifth="";row.append(b);upper.push(b)}
 for(let i=0;i<5;i++){const b=document.createElement("button");b.type="button";if(i===4)b.dataset.r13Fifth="";toolbar.append(b);upper.push(b)}
 for(const row of slotGroups){const b=document.createElement("button");b.type="button";row.append(b);upper.push(b)}
 const groupSlots=[[0,1,2,3,16,25],[4,5,6,7,17,26],[8,9,10,11,18,27],[12,13,14,15,19,28],[20,21,22,23,24,29]];
 function visibleCount(slots){let last=-1;slots.forEach((v,i)=>{if(v)last=i});return Math.ceil((last+1)/3)*3}
 function showSlot(index,slots,editing){return editing||index<visibleCount(slots)}
 const core=unifiedSlots(yosSlotAllow,yosSlotPresets),roles=["tap","up","down","left","right"],defaults=["back","home","quick","input","volumeDown","mute","volumeUp","stop"];
 const old={slots:defaults,flick:Object.fromEntries(roles.map(r=>[r,"auto"])),pad:"middle"};
 try{const x=JSON.parse(localStorage.getItem("yos.remote.home.custom.v1"));if(x){old.slots=defaults.map((a,i)=>yosSlotAllow.tv.includes(x.slots?.[i])?x.slots[i]:a);old.pad=["top","middle","bottom"].includes(x.pad)?x.pad:"middle";old.flick=Object.fromEntries(roles.map(r=>[r,yosSlotAllow.tv.includes(x.flick?.[r])&&!["on","off","brightnessDown","brightnessUp","sharpnessDown","sharpnessUp","contrastDown","contrastUp"].includes(x.flick?.[r])?x.flick[r]:"auto"]))}}catch(_){}
 let saved={schema:2,layout:core.initial(old),flick:{pad:old.pad,flick:old.flick}},draft=null,base=null,loaded=false,pending=false,apps=[],selected=null,swapSaving=false;
 const node=(tag,text,parent)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(parent)parent.append(e);return e};
 const bar=node("div",undefined);bar.className="home-layout-bar";document.getElementById("homeTVExtras").append(bar);
 const edit=node("button","配置編集",bar),status=node("output","設定未読込");status.className="glass-layout-status";status.dataset.glassShow="true";status.setAttribute("role","status");rows[0].before(status);
 let m2StatusTimer=null;function setLayoutStatus(value,force=false){status.textContent=value;clearTimeout(m2StatusTimer);const error=force||/失敗|エラー|不正|不一致|再読込してください|確認してください|上限|できません|変更されています/.test(value);status.dataset.glassShow=String(error);if(error)m2StatusTimer=setTimeout(()=>status.dataset.glassShow="false",4500)}
 const panel=node("section",undefined);panel.id="homeUnifiedEditor";panel.hidden=true;rows[1].after(panel);
 const title=node("h3","配置オプション",panel);
 const unifiedChoice=node("select",undefined,panel);unifiedChoice.setAttribute("aria-label","全機能一覧");const slotType=node("select",undefined,panel),choice=node("select",undefined,panel),name=node("input",undefined,panel),label=node("input",undefined,panel),ico=node("select",undefined,panel);slotType.hidden=true;
 name.placeholder="ショートカットの正確な名前";name.maxLength=100;label.placeholder="表示名（任意）";label.maxLength=24;
 function options(el,arr){el.replaceChildren();for(const [v,l] of arr){const o=node("option",l,el);o.value=v}}
 options(slotType,[["remote","リモコン操作"],["app","テレビアプリ"],["shortcut","iPhoneショートカット"],["scene","生活モード"],["preset","保存画質"],["local","画質・音声"],["feature","入力の切替"],["empty","空き枠"]]);
 const glyph={default:"",power:"⏻",home:"⌂",tv:"▣",sun:"☀",moon:"☾",lamp:"◉",snow:"❄",play:"▷",stop:"□",volume:"♪",star:"☆",film:"▤",bolt:"ϟ",shortcut:"↗"};
 options(ico,core.icons.map(x=>[x,(glyph[x]||"自動")+" "+x]));
 const labels={light:{on:"点灯",off:"消灯",all:"全灯",bright:"明るい",dark:"暗い",night:"常夜灯"},ac:{cool:"冷房",dry:"除湿",heat:"暖房",stop:"停止",tempDown:"温度−",tempUp:"温度＋",fan:"風量",wind:"風向"},floor:{on:"点灯",off:"消灯"}};
 const opLabel=(d,a)=>d==="tv"?(meta(a)?.label||({"pictureOff":"消画",on:"電源 入",off:"電源 切",brightnessDown:"明るさ−",brightnessUp:"明るさ＋",sharpnessDown:"シャープ−",sharpnessUp:"シャープ＋",contrastDown:"コントラスト−",contrastUp:"コントラスト＋"}[a])||a):(labels[d]?.[a]||a);
 const featureLabel={hdmi1:"HDMI 1",hdmi2:"HDMI 2",hdmi3:"HDMI 3",hdmi4:"HDMI 4",broadcast:"テレビ放送"};
 const presetLabel={day:"昼",night:"夜",movie:"映画",extra1:"追加1",extra2:"追加2",extra3:"追加3",extra4:"追加4",extra5:"追加5"};
 function caption(x){if(x&&x.kind==="remote"&&x.device==="tv"&&!x.label&&(!x.icon||x.icon==="default"))return opLabel("tv",x.action);if(!x)return "＋ 空き";return (glyph[x.icon]||"")+" "+(x.label||(x.kind==="remote"?homeDevices[x.device]+" "+opLabel(x.device,x.action):["app","url"].includes(x.kind)?x.title:x.kind==="shortcut"?x.name:x.kind==="scene"?homeLabels[x.mode]:x.kind==="local"?localLabel[x.id]:x.kind==="feature"?featureLabel[x.id]:presetLabel[x.id]))}
 function refreshChoices(){let entries=[];switch(slotType.value){case"remote":entries=Object.entries(yosSlotAllow).flatMap(([d,as])=>as.map(a=>[d+":"+a,homeDevices[d]+" "+opLabel(d,a)]));break;case"app":entries=apps.filter((a,i)=>apps.findIndex(x=>x.title===a.title)===i&&apps.filter(x=>x.title===a.title).length===1).map(a=>[a.title,a.title]);break;case"scene":entries=Object.entries(homeLabels);break;case"preset":entries=yosSlotPresets.map(id=>[id,presetLabel[id]]);break;case"local":entries=Object.entries(localLabel);break;case"feature":entries=Object.entries(featureLabel);break}
 options(choice,entries);choice.hidden=["empty","shortcut"].includes(slotType.value);name.hidden=slotType.value!=="shortcut";label.hidden=ico.hidden=slotType.value==="empty";
 }
 function unifiedEntries(){const out=[["empty","","空き枠"]];for(const [d,as] of Object.entries(yosSlotAllow))for(const a of as)out.push(["remote",d+":"+a,homeDevices[d]+" "+opLabel(d,a)]);for(const a of apps)if(apps.filter(x=>x.title===a.title).length===1)out.push(["app",a.title,"アプリ："+a.title]);for(const [id,l] of Object.entries(homeLabels))out.push(["scene",id,"生活："+l]);for(const id of yosSlotPresets)out.push(["preset",id,presetLabel[id]]);for(const [id,l] of Object.entries(localLabel))out.push(["local",id,l]);for(const [id,l] of Object.entries(featureLabel))out.push(["feature",id,l]);out.push(["shortcut","","ショートカット（名前入力）"],["url","","URLリンク（直接開く）"]);return out}
 function refreshUnified(){const k=slotType.value,v=["empty","shortcut"].includes(k)?"":choice.value;const key=JSON.stringify([k,v]);const items=unifiedEntries().map(([kind,val,caption])=>[JSON.stringify([kind,val]),caption]);if(!items.some(([id])=>id===key))items.push([key,"現在の登録（一覧未取得）"]);options(unifiedChoice,items);unifiedChoice.value=key;choice.hidden=true}
 unifiedChoice.onchange=()=>{if(!draft||!selected||pending)return;const [k,v]=JSON.parse(unifiedChoice.value);slotType.value=k;refreshChoices();if(k!=="empty"&&k!=="shortcut"){if(!Array.from(choice.options).some(o=>o.value===v))options(choice,[[v,v]]);choice.value=v}if(k!=="shortcut")name.value="";refreshUnified()};
 slotType.onchange=refreshChoices;
 const assign=node("button","選択枠へ登録",panel),add=node("button","下段に空き枠追加",panel);
 const fcontrols=roles.map(r=>{const l=node("label","フリック "+({tap:"中央",up:"上",down:"下",left:"左",right:"右"}[r]),panel),e=node("select",undefined,l);options(e,[["auto","自動"],...yosSlotAllow.tv.filter(a=>!["on","off","brightnessDown","brightnessUp","sharpnessDown","sharpnessUp","contrastDown","contrastUp"].includes(a)).map(a=>[a,opLabel("tv",a)])]);return e});
 const pl=node("label","パッド位置",panel),position=node("select",undefined,pl);const padLegacy=[["top","上"],["middle","中央"],["bottom","下"],["controls","基本操作の上"],["media","よく使う操作の上"],["keys","操作キーの上"],["volume","音量キーの上"],["quick","画質と音声の上"],["end","下段アイコンの上"]];options(position,padLegacy);const bl=node("label","画質バーの位置",panel),barPosition=node("select",undefined,bl);options(barPosition,[["default","プリセットの下（標準）"],["top","上段アイコンの上"],["middle","音量ボタンの上"],["bottom","音量ボタンの下"],...["controls","media","keys","volume","quick","end"].map(x=>[x,x])]);const pictureBar=document.getElementById("tvPictureBar"),barAnchor=document.createComment("picture bar home");pictureBar.before(barAnchor);
 const textEntry=document.getElementById("tvTextEntry"),textAnchor=document.createComment("text entry home");textEntry.before(textAnchor);const tl=node("label","テレビ検索の位置",panel),textPosition=node("select",undefined,tl);
 const textLegacy=[["default","詳細操作内（標準）"],["top","上段アイコンの上"],["middle","音量ボタンの上"],["bottom","音量ボタンの下"],["controls","基本操作の上"],["media","よく使う操作の上"],["keys","操作キーの上"],["volume","音量キーの上"],["quick","画質と音声の上"],["end","下段アイコンの上"],["after-last","下段アイコンの下"]];
 options(textPosition,textLegacy);
 const save=node("button","変更を保存",panel),cancel=node("button","取消",panel),reset=node("button","初期配置に戻す",panel),reload=node("button","保存済み配置を再読込",bar);
 const chooser=node("section");chooser.id="homeFunctionSheet";chooser.hidden=true;chooser.setAttribute("role","dialog");chooser.setAttribute("aria-modal","true");chooser.setAttribute("aria-label","機能を選ぶ");
 const chooserHead=node("div",undefined,chooser);chooserHead.className="r10-sheet-head";
 node("b","機能を選ぶ",chooserHead);const chooserClose=node("button","閉じる",chooserHead);
 const chooserList=node("div",undefined,chooser);chooserList.className="r10-function-list";
 root.after(chooser);
 const ribbon=node("div");ribbon.id="homeEditRibbon";ribbon.hidden=true;rows[0].before(ribbon);
 node("span","＋で追加 · ドラッグで移動・入替",ribbon);
 const optionsButton=node("button","配置オプション",ribbon),cancelRibbon=node("button","取消",ribbon),doneRibbon=node("button","完了",ribbon);doneRibbon.className="r10-done";
 const hideChooser=()=>{chooser.hidden=true;chooserList.replaceChildren()};
 const hideOptions=()=>{panel.hidden=true};
 chooserClose.onclick=()=>{hideChooser();setSelected(null)};
 const optsHead=node("div",undefined,panel);optsHead.className="r10-sheet-head";optsHead.append(title);panel.prepend(optsHead);
 const optsClose=node("button","閉じる",optsHead);optsClose.onclick=hideOptions;
 optionsButton.onclick=()=>{hideChooser();panel.hidden=false;optsClose.focus()};
 cancelRibbon.onclick=()=>{if(draft)cancel.click()};doneRibbon.onclick=()=>{if(draft)saveDraft(draft.layout)};
 for(const button of [optionsButton,cancelRibbon,doneRibbon]){
  let start=null;button.addEventListener("pointerdown",e=>{start=e.pointerType==="touch"?[e.pointerId,e.clientX,e.clientY]:null});
  button.addEventListener("pointercancel",()=>start=null);
  button.addEventListener("pointerup",e=>{if(start&&start[0]===e.pointerId&&Math.hypot(e.clientX-start[1],e.clientY-start[2])<=9&&!button.disabled){start=null;e.preventDefault();button.click()}});
 }
 for(const el of [unifiedChoice,slotType,choice,name,label,ico,assign,save,cancel,reset,...fcontrols.map(e=>e.parentElement)]){el.hidden=true;el.dataset.r10Internal="1"}
 const cats=[["media","▣","メディア"],["input","⇥","入力"],["picture","◐","画質"],["audio","◖))","音声"],["tv","▣","テレビ"],["home","⌂","家電"],["app","▦","アプリ"],["scene","☾","シーン"],["shortcut","↗","ショートカット"],["empty","＋","空き"]];
 const palette=[["default","自動","#9999A3"],["sand","金","#FFD05C"],["sky","青","#709BFF"],["mint","緑","#5EE2A0"],["lilac","紫","#AC8CFF"],["rose","桃","#F58BCD"],["cyan","水色","#54D9F8"],["orange","橙","#FFA16B"],["coral","珊瑚赤","#FF7777"],["indigo","藍","#9CA6FF"],["slate","灰青","#AAB8D4"]];
 const localLabel={mediaBookmarks:"ブックマーク",mediaVideos:"保存動画",homeControl:"ホームコントロール",audio:"音声出力",presets:"画質プリセット",guide:"画質の見本",saved:"保存画質",editor:"画質調整"};
 const localGlyph={mediaBookmarks:"▤",mediaVideos:"▶",homeControl:"⌂",audio:"◖))",presets:"◐",guide:"▤",saved:"☆",day:"☀",night:"☾",movie:"▣"};
 const category=(k,v)=>k==="url"||(k==="local"&&["mediaBookmarks","mediaVideos"].includes(v))?"media":k==="feature"?"input":k==="local"?(v==="homeControl"?"home":v==="audio"?"audio":"picture"):k==="preset"?"picture":k==="remote"?(v.startsWith("tv:")?"tv":"home"):k;
 function specOf(x){return !x?["empty",""]:x.kind==="remote"?["remote",x.device+":"+x.action]:x.kind==="app"?["app",x.title]:x.kind==="scene"?["scene",x.mode]:[x.kind,x.id||""]}
 function symbol(k,v){return (k==="local"||k==="preset")&&localGlyph[v]||cats.find(c=>c[0]===category(k,v))?.[1]||"◦"}
 const tilePaths={url:"M11 8l1-1a4 4 0 0 1 6 6l-3 3a4 4 0 0 1-6 0m4-8a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1",mediaBookmarks:"M6 3h12v18l-6-4-6 4z",mediaVideos:"M4 5h16v14H4zM10 9l5 3-5 3z",
  musicApp:"M9 19V5l11-2v14M9 19a3 3 0 1 1-3-3h3m11 1a3 3 0 1 1-3-3h3",
  videoApp:"M3 5h18v14H3zM10 8l6 4-6 4z",
  settingsApp:"M4 6h16M4 12h16M4 18h16M8 3v6m8 0v6m-6 0v6",
  webApp:"M3 5h18v14H3zM3 9h18M7 7h.1m3 0h.1",

  homeControl:"M3 10l9-7 9 7v10h-6v-7H9v7H3z",
  day:"M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M19 5l-2 2M7 17l-2 2",
  night:"M20 15A9 9 0 0 1 9 4a8.5 8.5 0 1 0 11 11z",
  movie:"M4 8h16v12H4zM4 8l-1-4 15-2 2 4M10 8l-2-4m8 3-2-4",
  audio:"M4 9h4l5-4v14l-5-4H4zM17 9a5 5 0 0 1 0 6m3-9a9 9 0 0 1 0 12",
  presets:"M4 7h16M4 12h16M4 17h16M9 5v4m6 1v4m-5 1v4",
  guide:"M5 4h11a3 3 0 0 1 3 3v13H7a2 2 0 0 1-2-2zm0 13h14M9 8h6m-6 4h6",
  back:"M9 10H4l5-5M4 10h11a5 5 0 0 1 0 10h-3",home:"M3 10l9-7 9 7v10h-6v-7H9v7H3z",quick:"M13 2 4 14h7l-1 8 10-13h-7z",input:"M13 4h7v16h-7M3 12h12m-5-5 5 5-5 5",pictureOff:"M3 5h18v14H3zM3 3l18 18",stop:"M5 5h14v14H5z",volumeDown:"M4 9h4l5-4v14l-5-4H4zM17 12h5",volumeUp:"M3 9h4l5-4v14l-5-4H3zM16 8a6 6 0 0 1 0 8M19 5a10 10 0 0 1 0 14",mute:"M4 9h4l5-4v14l-5-4H4zM17 9l5 6m0-6-5 6",saved:"M5 4h14v16l-7-4-7 4z",editor:"M4 7h16M4 12h16M4 17h16M9 5v4m6 1v4m-5 1v4",power:"M12 3v9M7 5.5a7.5 7.5 0 1 0 10 0",menu:"M5 6h14M5 12h14M5 18h14",hdmiWire:"M3 9h12v6H3zM6 11v2m3-2v2m3-2v2m3-1h5m0-3v6",tvCast:"M3 6h18v12H3zM9 21h6m-6-18 3 3 3-3"};
 function tileIcon(id){
  const ns="http://www.w3.org/2000/svg",svg=document.createElementNS(ns,"svg"),path=document.createElementNS(ns,"path");svg.setAttribute("viewBox","0 0 24 24");svg.setAttribute("aria-hidden","true");svg.setAttribute("class","r13-tile-glyph");path.setAttribute("d",tilePaths[id]||tilePaths.presets);svg.append(path);return svg;
 }
 const mediaSlots=["mediaBookmarks","mediaVideos"];
 const mediaFallback=node("div",undefined);mediaFallback.id="homeMediaFallback";mediaFallback.setAttribute("aria-label","iPhone メディア");mediaFallback.hidden=true;root.append(mediaFallback);
 const mediaButtons=Object.fromEntries(mediaSlots.map(id=>{
  const b=node("button",localLabel[id],mediaFallback);b.type="button";b.dataset.homeLocalMedia=id;
  b.replaceChildren(tileIcon(id),node("span",localLabel[id]));b.setAttribute("aria-label",localLabel[id]);
  b.onclick=()=>openPhoneMedia(id);return [id,b];
 }));
 function openPhoneMedia(id){
  if(!loaded||pending||homeBusy||draft||homeView!=="remote"||activePanel!=="tv"||!mediaSlots.includes(id))return;
  nativeAction("localMedia",id,"");
 }
 let mediaDisplay=new Map();
 function displayWithPhoneMedia(layout){
  mediaDisplay=new Map();
  const copy={...layout,upper:layout.upper.slice(),lower:layout.lower.slice()};
  const visibleEmpty=[];
  if(!draft&&loaded){
   for(const group of groupSlots){
    const count=visibleCount(group.map(i=>layout.upper[i]));
    group.slice(0,count).forEach(i=>{if(layout.upper[i]===null)visibleEmpty.push({area:"upper",i})});
   }
   for(let i=0;i<Math.min(layout.lower.length,visibleCount(layout.lower));i++)if(layout.lower[i]===null)visibleEmpty.push({area:"lower",i});
  }
  for(const id of mediaSlots){
   const present=[...layout.upper,...layout.lower].some(s=>s?.kind==="local"&&s.id===id);
   const free=!present&&!draft&&loaded?visibleEmpty.shift():null;
   if(free){const item={kind:"local",id};copy[free.area][free.i]=item;mediaDisplay.set(free.area+":"+free.i,item);}
   mediaButtons[id].hidden=present||!!free||!!draft||!loaded;
   mediaButtons[id].disabled=pending||homeBusy;
  }
  mediaFallback.hidden=Object.values(mediaButtons).every(b=>b.hidden);
  return copy;
 }
 const yosIconAccent = ${yosIconAccent.toString()};
 const yosManualAccent = ${yosManualAccent.toString()};
 function drawDecor(b,slot){
  b.style.removeProperty("--yos-icon-ink");
  if(!slot)return;
  b.style.setProperty("--yos-icon-ink",yosManualAccent(slot.color)||yosIconAccent(slot.kind,slot.device,slot.action||slot.id||slot.mode||slot.title||slot.name));
  if(slot.color)b.dataset.r13Color=slot.color;else delete b.dataset.r13Color;
  if(slot.kind==="url"){b.dataset.r13Kind="local";b.replaceChildren(tileIcon("url"),node("span",caption(slot).trim()));return;}
  if(slot.kind==="app"&&!slot.label&&(!slot.icon||slot.icon==="default")){
   const a=yosIconAccent(slot.kind,slot.device,slot.title),g=tileIcon(a==="#5EE2A0"?"musicApp":a==="#F58BCD"?"videoApp":a==="#AC8CFF"?"tvCast":a==="#AAB8D4"?"settingsApp":"webApp");b.dataset.r13Kind="app";b.replaceChildren(g,node("span",caption(slot).trim()));return;
  }
  const main=slot.kind==="remote"&&slot.device==="tv"&&["power","menu","back","home","quick","input","pictureOff","stop","volumeDown","volumeUp","mute"].includes(slot.action);
  if((!["preset","local","feature"].includes(slot.kind)&&!main)||slot.label||(slot.icon&&slot.icon!=="default"))return;
  if(main)b.dataset.r13Kind="remote";
  if(slot.kind==="feature")b.dataset.r13Kind="feature";
  const g=tileIcon(slot.kind==="feature"?(slot.id==="broadcast"?"tvCast":"hdmiWire"):slot.id||slot.action);
  b.replaceChildren(g,node("span",caption(slot).trim()));
 }
 function openChooser(pos,b){
  if(!draft||pending)return;ensureSlot(pos);hideOptions();setSelected(pos);
  const current=draft.layout[pos.area][pos.index],old=specOf(current);let cat=current?category(...old):"tv",picked=old,color=current?.color||"default";
  if(!cats.some(c=>c[0]===cat))cat="picture";
  chooserList.replaceChildren();const tabs=node("div",undefined,chooserList);tabs.className="r13-categories";tabs.setAttribute("aria-label","機能別");
  const frame=node("div",undefined,chooserList);frame.className="r13-wheel-frame";
  const wheel=node("div",undefined,frame);wheel.className="r13-wheel";wheel.setAttribute("role","listbox");wheel.setAttribute("aria-label","機能のリボルバー");wheel.tabIndex=0;
  const hint=node("p","上下にスワイプ、またはタップ",chooserList);hint.className="r13-hint";
  const input=node("input",undefined,chooserList);input.hidden=true;input.maxLength=100;input.value=current?.name||"";input.placeholder="ショートカットの名前";input.setAttribute("aria-label",input.placeholder);
  const titleField=node("input",undefined,chooserList);titleField.hidden=true;titleField.maxLength=64;titleField.value=current?.kind==="url"?current.title:"";titleField.placeholder="リンクの表示名";titleField.setAttribute("aria-label",titleField.placeholder);
  const urlField=node("input",undefined,chooserList);urlField.type="url";urlField.inputMode="url";urlField.autocapitalize="none";urlField.autocomplete="off";urlField.spellcheck=false;urlField.hidden=true;urlField.maxLength=2048;urlField.value=current?.kind==="url"?current.url:"";urlField.placeholder="https://...";urlField.setAttribute("aria-label","リンク先URL");
  const colors=node("div",undefined,chooserList);colors.className="r13-colors";colors.setAttribute("aria-label","アイコンの色");
  const apply=node("button","この機能にする",chooserList);apply.className="r13-apply";let list=[],currentIndex=0,scrollTimer=null;
  function highlight(index){if(!list[index])return;currentIndex=index;picked=list[index].slice(0,2);Array.from(wheel.children).forEach((x,i)=>x.setAttribute("aria-selected",String(i===index)));input.hidden=picked[0]!=="shortcut";titleField.hidden=urlField.hidden=picked[0]!=="url";apply.disabled=false}
  const scrollTo=(i)=>{highlight(i);wheel.scrollTop=i*42};
  const selectCat=(id,preferred=[])=>{
   clearTimeout(scrollTimer);cat=id;list=unifiedEntries().filter(([k,v])=>category(k,v)===id);
   tabs.querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",String(x.dataset.cat===id)));
   wheel.replaceChildren();
   for(const [i,[k,v,caption]] of list.entries()){
    const item=node("button",undefined,wheel);item.setAttribute("role","option");
    const icon=node("span",symbol(k,v),item);icon.setAttribute("aria-hidden","true");node("span",caption,item);
    item.onclick=()=>scrollTo(i);
   }
   if(!list.length){apply.disabled=true;hint.textContent="候補のアプリを取得していません";return}
   hint.textContent="上下にスワイプ、またはタップ";
   scrollTo(Math.max(0,list.findIndex(x=>x[0]===preferred[0]&&x[1]===preferred[1])));
  };
  for(const [id,g,caption] of cats){
   const t=node("button",undefined,tabs);t.dataset.cat=id;const ico=node("span",g,t);ico.setAttribute("aria-hidden","true");node("small",caption,t);
   t.onclick=()=>selectCat(id,id===category(...old)?old:[]);
  }
  for(const [key,caption,value] of palette){
   const sw=node("button",undefined,colors);sw.style.setProperty("--swatch",value);sw.setAttribute("aria-label",caption);sw.setAttribute("aria-pressed",String(color===key));
   sw.onclick=()=>{color=key;colors.querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",String(x===sw)))};
  }
  wheel.onscroll=()=>{clearTimeout(scrollTimer);scrollTimer=setTimeout(()=>{if(!chooser.hidden&&wheel.isConnected)highlight(Math.min(list.length-1,Math.max(0,Math.round(wheel.scrollTop/42))))},85)};
  wheel.onkeydown=e=>{if(!["ArrowUp","ArrowDown"].includes(e.key)||!list.length)return;e.preventDefault();scrollTo(Math.max(0,Math.min(list.length-1,currentIndex+(e.key==="ArrowDown"?1:-1))))};
  apply.onclick=()=>{
   if(!draft||pending||!selected||!list.length)return;
   const i=Math.min(list.length-1,Math.max(0,Math.round(wheel.scrollTop/42)));highlight(i);
   const [k,v]=picked;
   if(k==="shortcut"&&!input.value.trim()){input.focus();return}
   const same=k!=="url"&&k===old[0]&&v===old[1]&&(k!=="shortcut"||input.value.trim()===current?.name);
   let x=same&&current?{...current}:k==="empty"?null:k==="remote"?{kind:k,device:v.split(":")[0],action:v.split(":")[1]}:k==="app"?{kind:k,title:v}:k==="scene"?{kind:k,mode:v}:k==="shortcut"?{kind:k,name:input.value.trim()}:k==="url"?{kind:k,title:titleField.value.trim(),url:urlField.value.trim()}:{kind:k,id:v};
   if(x){if(color==="default")delete x.color;else x.color=color}
   try{
    const sameSpec=(slot)=>{const [a,b]=specOf(slot);return k!=="url"&&a===k&&b===v&&(k!=="shortcut"||slot?.name===x?.name)};
    const found=[];if(x)for(const area of ["upper","lower"])draft.layout[area].forEach((slot,index)=>{if((area!==pos.area||index!==pos.index)&&sameSpec(slot))found.push({area,index})});
    if(!same&&found.length===1)draft.layout=core.swap(draft.layout,pos,found[0]);
    draft.layout=core.replace(draft.layout,pos,x);
    hideChooser();setSelected(null);setLayoutStatus("未保存");
   }catch(_){hint.textContent=k==="url"?"表示名と正しい http:// または https:// のURLを入力してください":"登録内容を確認してください"}
  };
  chooser.hidden=false;selectCat(cat,old);chooserClose.focus({preventScroll:true});
 }
 function assignFromList(kind,val,shortcutName=""){
  if(!selected||!draft||pending)return;
  slotType.value=kind;refreshChoices();
  if(kind!=="empty"&&kind!=="shortcut")choice.value=val;
  name.value=shortcutName;label.value="";ico.value="default";assign.click();
  hideChooser();setSelected(null);
 }

 function setSelected(pos){if(pending)return;selected=pos;if(!pos){title.textContent="上下の配置";render();return}const x=draft?.layout[pos.area][pos.index];title.textContent=(pos.area==="upper"?(pos.index>=8?"上段アイコン":"操作ボタン"):"下段")+" "+(pos.index>=8&&pos.area==="upper"?pos.index-7:pos.index+1)+" の設定";slotType.value=x?.kind||"empty";refreshChoices();if(x){choice.value=x.kind==="remote"?x.device+":"+x.action:x.kind==="app"?x.title:x.kind==="scene"?x.mode:x.id||"";name.value=x.name||"";label.value=x.label||"";ico.value=x.icon||"default"}else{name.value=label.value="";ico.value="default"}if(x&&x.kind==="app"&&!Array.from(choice.options).some(o=>o.value===x.title)){options(choice,[[x.title,x.title]]);choice.value=x.title}refreshUnified();render()}
 function start(pos){if(!loaded||homeBusy||pending)return;if(!draft){stopActiveHolds();draft=JSON.parse(JSON.stringify(saved));homeLayoutEditing=true;ribbon.hidden=false;fcontrols.forEach((e,i)=>e.value=draft.flick.flick[roles[i]]);position.value=draft.flick.padBetween||draft.flick.pad;barPosition.value=draft.flick.bars||"default";textPosition.value=draft.flick.textEntry||"default";if(homeLauncherShow)homeLauncherShow(true);setLayoutStatus("編集中・家電操作停止")}setSelected(null)}
 function finish(){hideChooser();hideOptions();ribbon.hidden=true;draft=null;selected=null;homeLayoutEditing=false;if(homeLauncherShow)homeLauncherShow(true);render()}
 function updateFlick(){const pos=position.value,split=textSplit(pos);draft.flick={pad:split?split.group.key:pos==="after-last"?"end":pos==="after-search"?"middle":pos,padRows:draft.flick.padRows||2,flick:Object.fromEntries(roles.map((r,i)=>[r,fcontrols[i].value]))};if(split||pos==="after-last"||pos==="after-search")draft.flick.padBetween=pos;if(barPosition.value!=="default")draft.flick.bars=barPosition.value;if(textPosition.value!=="default")draft.flick.textEntry=textPosition.value}
 const padSize=document.createElement("div");padSize.className="r16-pad-size";padSize.setAttribute("role","group");padSize.setAttribute("aria-label","方向キーの高さ");
 const sizes=[2,3].map(n=>{const b=node("button",n+"段",padSize);b.type="button";b.dataset.r16PadRows=String(n);
 const change=e=>{e.preventDefault();e.stopPropagation();if(draft&&!pending){draft.flick.padRows=n;place();setLayoutStatus("未保存")}};
 b.addEventListener("click",change);
 let down=null;b.addEventListener("pointerdown",e=>{down=e.pointerType==="touch"?[e.pointerId,e.clientX,e.clientY]:null});
 b.addEventListener("pointercancel",()=>down=null);
 b.addEventListener("pointerup",e=>{if(down&&down[0]===e.pointerId&&Math.hypot(e.clientX-down[1],e.clientY-down[2])<=9){down=null;change(e)}});
 return b});
 pad.append(padSize);
 const targets=[["controls",toolbar],["media",top],["keys",rows[0]],["volume",rows[1]],["quick",quick],["end",lower]];
 const positionAnchors=Object.fromEntries(targets.map(([k,el])=>{const a=document.createComment("remote:"+k);el.before(a);return [k,a]}));
 const low=document.createComment("remote:bottom");rows[1].after(low);
 const afterLast=document.createComment("remote:after-last");lower.after(afterLast);
 const textGroups=targets.map(([key,el])=>({key,el}));
 const textSlots=g=>g.key==="end"?Array.from(g.el.children).filter(b=>b.hasAttribute("data-home-slot")):groupSlots[slotGroups.indexOf(g.el)].map(i=>upper[i]);
 function textSplit(pos){
  const m=/^between-(controls|media|keys|volume|quick|end)-([1-9]|1[0-9])$/.exec(pos);
  if(!m)return null;
  const group=textGroups.find(g=>g.key===m[1]),after=Number(m[2]);
  return group&&(group.key==="end"||after===1)?{group,after}:null;
 }
 function rowOptions(select,legacy,pos){
  const next=legacy.slice(),names={controls:"基本操作",media:"よく使う操作",keys:"操作キー",volume:"音量キー",quick:"画質と音声",end:"下段アイコン"};
  for(const g of textGroups){
   const count=Math.ceil(textSlots(g).filter(b=>!b.hidden).length/3);
   for(let i=1;i<count&&i<20;i++)next.push(["between-"+g.key+"-"+i,names[g.key]+"： "+i+"行目と"+(i+1)+"行目の間"]);
  }
  if(!next.some(([k])=>k===pos))next.push([pos,"保存済みの位置（表示中の行が不足）"]);
  const stamp=JSON.stringify(next);
  if(stamp!==select.dataset.options){select.replaceChildren();options(select,next);select.dataset.options=stamp;}
  select.value=pos;
 }
 function placeRowBlocks(searchPos,padPos,padAnchor){
  const follows=padPos==="after-search";
  const blocks=follows?[{el:textEntry,pos:searchPos,anchor:textAnchor},{el:pad,pos:searchPos,anchor:padAnchor}]:[{el:pad,pos:padPos,anchor:padAnchor},{el:textEntry,pos:searchPos,anchor:textAnchor}];
  const inserts=new Map();
  for(const b of blocks){
   const split=textSplit(b.pos);
   if(split&&textSlots(split.group).filter(el=>!el.hidden).length>split.after*3){
    const list=inserts.get(split.group)||[];list.push({...b,after:split.after});inserts.set(split.group,list);
    if(follows&&b.el===pad){if(textEntry.nextElementSibling!==pad)textEntry.after(pad);}
    else if(b.el.parentElement!==split.group.el)split.group.el.prepend(b.el);
   }else{
    const legacy=b.el===pad?padAnchor:({default:textAnchor,top:positionAnchors.media,middle:positionAnchors.volume,bottom:low}[b.pos]||positionAnchors[b.pos]||textAnchor);
    const t=follows&&b.el===pad?textEntry:b.pos==="after-last"?afterLast:split?positionAnchors[split.group.key]:legacy;
    if(t.nextSibling!==b.el)t.after(b.el);
    b.el.style.removeProperty("grid-row");
   }
  }
  for(const group of textGroups){
   const extra=(inserts.get(group)||[]).sort((a,b)=>a.after-b.after);
   textSlots(group).forEach((el,i)=>{
    const r=Math.floor(i/3)+1;el.style.gridRow=String(r+extra.filter(b=>b.after<r).length);
   });
   extra.forEach((b,i)=>{b.el.style.gridRow=String(b.after+1+i);});
  }
 }
 function textDragTargets(){
  const result=[];
  for(const group of textGroups){
   const grid=textSlots(group);
   for(let i=3;i<grid.length&&i<60;i+=3){
    const prev=grid[i-3].getBoundingClientRect(),next=grid[i].getBoundingClientRect();
    if(prev.width>0&&prev.height>0&&next.width>0&&next.height>0)
     result.push({k:"between-"+group.key+"-"+(i/3),e:grid[i],group:group.el,y:(prev.bottom+next.top)/2,inside:true});
   }
  }
  const last=textSlots(textGroups[textGroups.length-1]).filter(b=>!b.hidden).slice(-1)[0];
  if(last){const box=last.getBoundingClientRect();if(box.width>0&&box.height>0)result.push({k:"after-last",e:last,group:lower,y:box.bottom,inside:true});}
  return result;
 }
 function place(){
  const f=(draft||saved).flick;
  const n=f.padRows===3?3:2;pad.dataset.r16PadHeight=String(n);padSize.hidden=!draft;for(const b of sizes){b.disabled=pending;b.setAttribute("aria-pressed",String(+b.dataset.r16PadRows===n))}
  const bar=f.bars||"default",b={default:barAnchor,top:positionAnchors.media,middle:positionAnchors.volume,bottom:low}[bar]||positionAnchors[bar]||barAnchor;
  const q={top:positionAnchors.keys,middle:positionAnchors.volume,bottom:low}[f.pad]||positionAnchors[f.pad]||positionAnchors.volume;
  b.after(pictureBar);const pos=f.textEntry||"default",padPos=f.padBetween||f.pad;rowOptions(textPosition,textLegacy,pos);rowOptions(position,padLegacy.concat([["after-last","下段アイコンの下"],["after-search","テレビ検索のすぐ下"]]),padPos);placeRowBlocks(pos,padPos,q);refreshCompactPicture();
 }
 function bindStructure(el,selector){
  let active=null;
  function searchEdge(){
   const box=textEntry.getBoundingClientRect();
   return box.width>0&&box.height>0?[{k:"after-search",e:textEntry,group:textEntry,y:box.bottom,inside:true,preferred:true}]:[];
  }
  const hit=y=>targets.map(([k,e])=>{const own=e.getBoundingClientRect(),b=own.width>0?own:e.querySelector("button:not([hidden])")?.getBoundingClientRect();return {k,e:b&&b.width>0?e:null,group:e,y:b?.top};})
   .concat(el===textEntry||el===pad?textDragTargets():[]).concat(el===pad?searchEdge():[]).filter(x=>x.e)
   .reduce((best,x)=>{const cost=Math.abs(x.y-y);return cost<best.cost||(x.preferred&&cost===best.cost)?{...x,cost}:best;},{cost:Infinity});
  const unmark=g=>{g.hover?.classList.remove("r15-target","r24-search-target");g.line?.remove();g.line=null};
  const reset=()=>{if(!active)return;clearTimeout(active.t);unmark(active);active.ghost?.remove();active=null};
  const startPointer=e=>{
   if(e.target.closest?.("[data-r16-pad-rows]")||!loaded||homeBusy||pending||!e.isPrimary||e.button!==0)return;
   reset();active={id:e.pointerId,x:e.clientX,y:e.clientY,editing:Boolean(draft),ghost:null,hover:null};
   if(!draft){if(el!==pad&&el!==textEntry)active.t=setTimeout(()=>{if(active)start()},510)}
   else{e.preventDefault();e.stopImmediatePropagation();try{el.setPointerCapture(e.pointerId)}catch(_){}}
  };
  const movePointer=e=>{
   const g=active;if(!g||g.id!==e.pointerId||Math.hypot(e.clientX-g.x,e.clientY-g.y)<10&&!g.ghost)return;
   clearTimeout(g.t);if(!draft||!g.editing)return;
   e.preventDefault();e.stopImmediatePropagation();
   if(!g.ghost){g.ghost=node("div",el===pad?"カーソルパッド":el===textEntry?"文字入力":"画質バー",document.body);g.ghost.className="r15-ghost";}
   g.ghost.style.left=e.clientX+"px";g.ghost.style.top=e.clientY+"px";
   const target=hit(e.clientY);if(g.hover!==target.e||g.key!==target.k){unmark(g);g.hover=target.e;if(el===pad&&target.group){const box=target.group.getBoundingClientRect();g.line=node("div",undefined,document.body);g.line.className="r25-pad-drop-line";g.line.style.left=box.left+"px";g.line.style.top=target.y+"px";g.line.style.width=box.width+"px";}else g.hover?.classList.add(target.inside?"r24-search-target":"r15-target");g.key=target.k}
  };
  const end=e=>{
   const g=active;if(!g||g.id!==e.pointerId)return;
   if(g.ghost&&g.key&&draft){e.preventDefault();e.stopImmediatePropagation();selector.value=g.key;updateFlick();render();setLayoutStatus("未保存")}
   reset();
  };
  el.addEventListener("pointerdown",startPointer,true);
  el.addEventListener("pointermove",movePointer,true);
  el.addEventListener("pointerup",end,true);
  el.addEventListener("pointercancel",reset,true);
  window.addEventListener("blur",reset);
 }
 function act(pos,b){if(!loaded||pending||homeBusy||draft||homeView!=="remote"||activePanel!=="tv")return;const x=saved.layout[pos.area][pos.index]||mediaDisplay.get(pos.area+":"+pos.index);if(!x){start();if(draft)openChooser(pos,b);return}
  if(x.kind==="url"){nativeAction("localMedia","openLink","",pos.area+":"+pos.index);return;}
  if(x.kind==="local"){if(mediaSlots.includes(x.id))openPhoneMedia(x.id);else if(x.id==="homeControl")homeShow("home");else if(x.id==="audio")openTVAudio({currentTarget:b,preventDefault(){},stopPropagation(){}});else if(x.id==="guide")openTVExamples();else if(x.id==="saved")openShortcuts();else if(x.id==="editor")openPictureEditor();else{const q=document.getElementById("r2PictureProfiles");q.open=true;q.classList.add("r13-presets-open");q.addEventListener("toggle",()=>{if(!q.open)q.classList.remove("r13-presets-open")});q.scrollIntoView({block:"nearest"});q.querySelector("summary")?.focus({preventScroll:true})}return}
  if(x.kind==="preset"&&!savedPresets[x.id]){openShortcuts();return}
  homeSend("layoutRun",JSON.stringify({pos,slot:x,base}));setLayoutStatus("処理中…")}
 const seekBindings=new Map();
 let layoutDrag=null,clickAfterDrag=0;
 const posOf=b=>{const [area,n]=b.dataset.homeSlot.split(":");return {area,index:Number(n)}};
 const slotAt=(x,y)=>{const b=document.elementFromPoint(x,y)?.closest("[data-home-slot]");return b&&root.contains(b)?b:null};
 function findFifthEdge(x,y){
  const draftLayout=draft?.layout;if(!draftLayout)return null;
  const zone=(r)=>y>=r.top&&y<=r.bottom&&x>=r.right&&x<=r.right+17;
  for(const [i,row] of slotGroups.entries()){
   if(draftLayout.upper[fifths[i]])continue;
   if(zone(row.getBoundingClientRect()))return {area:"upper",index:fifths[i],edge:row};
  }
  const r=lower.getBoundingClientRect();
  for(let i=0;i<draftLayout.lower.length;i+=5){
   if(draftLayout.lower[i+4])continue;
   const row=lower.querySelector('[data-home-slot="lower:'+i+'"]');if(!row)continue;
   const b=row.getBoundingClientRect();
   if(b.height>0&&zone({top:b.top,bottom:b.bottom,right:r.right}))return {area:"lower",index:i+4,edge:row};
  }
  return null;
 }
 function updateLayoutDrag(q){
  const hovered=slotAt(q.x,q.y),edge=hovered?null:findFifthEdge(q.x,q.y);
  if(q.edge!==edge?.edge){q.edge?.classList.remove("r14-expand");q.edge=edge?.edge;q.edge?.classList.add("r14-expand");}
  q.ghost.classList.toggle("r14-edge",!!edge);
  if(q.target!==hovered){q.target?.classList.remove("r10-drop");q.target=hovered;if(hovered!==q.b)hovered?.classList.add("r10-drop")}
  q.ghost.style.left=q.x+"px";q.ghost.style.top=q.y+"px";
 }
 function scrollDrag(q){
  if(layoutDrag!==q||!q.ghost)return;
  const r=root.getBoundingClientRect(),bottom=Math.min(r.bottom,innerHeight),edge=48;
  if(q.y>=r.top&&q.y<r.top+edge)root.scrollTop-=9;
  else if(q.y<=bottom&&q.y>bottom-edge)root.scrollTop+=9;
  updateLayoutDrag(q);q.raf=requestAnimationFrame(()=>scrollDrag(q));
 }
 function clearLayoutDrag(){
  const q=layoutDrag;if(!q)return;layoutDrag=null;
  cancelAnimationFrame(q.raf);q.ghost?.remove();q.b.classList.remove("r10-drag-source");q.target?.classList.remove("r10-drop");q.edge?.classList.remove("r14-expand");
  try{q.b.releasePointerCapture(q.id)}catch(_){}
 }
 function ensureSlot(pos){if(draft&&pos.area==="lower")while(pos.index>=draft.layout.lower.length&&draft.layout.lower.length<60)draft.layout=core.append(draft.layout)}
 function swapOnly(from,to){
  if(!draft||pending||!from||!to||(from.area===to.area&&from.index===to.index))return;
  if(!draft.layout[from.area][from.index])return;
  ensureSlot(to);draft.layout=core.swap(draft.layout,from,to);setSelected(null);
 }
 function bindEditing(b,pos){
  b.onpointerdown=e=>{if(layoutDrag||!e.isPrimary||e.button!==0||pending||homeBusy)return;
   layoutDrag={id:e.pointerId,b,x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,target:null,ghost:null};
   try{b.setPointerCapture(e.pointerId)}catch(_){}
  };
  b.onpointermove=e=>{
   const q=layoutDrag;if(!q||q.id!==e.pointerId||q.b!==b)return;
   q.x=e.clientX;q.y=e.clientY;
   if(!q.ghost&&Math.hypot(q.x-q.x0,q.y-q.y0)>=10){
    const rect=b.getBoundingClientRect(),g=b.cloneNode(true);g.removeAttribute("data-home-slot");g.removeAttribute("id");g.className="r10-ghost";g.setAttribute("aria-hidden","true");g.tabIndex=-1;
    g.style.width=rect.width+"px";g.style.height=rect.height+"px";document.body.append(g);q.ghost=g;b.classList.add("r10-drag-source");scrollDrag(q);
   }
   if(q.ghost){e.preventDefault();updateLayoutDrag(q)}
  };
  b.onpointerup=e=>{
   const q=layoutDrag;if(!q||q.id!==e.pointerId||q.b!==b)return;
   const dragged=!!q.ghost,target=dragged?slotAt(e.clientX,e.clientY):null;
   clearLayoutDrag();
   if(dragged){
    e.preventDefault();clickAfterDrag=Date.now()+350;
    if(target&&target!==b)swapOnly(pos,posOf(target));
    else if(!target)swapOnly(pos,findFifthEdge(e.clientX,e.clientY));
   }else{e.preventDefault();clickAfterDrag=Date.now()+350;if(draft&&!pending&&!homeBusy)openChooser(pos,b)}
  };
  b.onlostpointercapture=b.onpointercancel=e=>{if(layoutDrag?.id===e.pointerId){if(layoutDrag.ghost)clickAfterDrag=Date.now()+400;clearLayoutDrag()}};
  b.onclick=()=>{if(draft&&!pending&&!homeBusy&&Date.now()>=clickAfterDrag)openChooser(pos,b)};
  b.onkeydown=e=>{
   if(!e.altKey||!["ArrowLeft","ArrowRight","ArrowUp","ArrowDown"].includes(e.key))return;
   const all=Array.from(root.querySelectorAll("[data-home-slot]")),current=all.indexOf(b),dest=all[current+((e.key==="ArrowLeft"||e.key==="ArrowUp")?-1:1)];
   if(dest&&draft&&!pending){e.preventDefault();const next=dest.dataset.homeSlot;swapOnly(pos,posOf(dest));root.querySelector('[data-home-slot="'+next+'"]')?.focus()}
  };
 }
 window.addEventListener("blur",clearLayoutDrag);window.addEventListener("pagehide",clearLayoutDrag);
 document.addEventListener("visibilitychange",()=>{if(document.hidden)clearLayoutDrag()});

 bindStructure(pad,position);bindStructure(pictureBar,barPosition);bindStructure(textEntry,textPosition);
 function bind(b,pos){b.dataset.homeSlot=pos.area+":"+pos.index;if(draft)b.setAttribute("aria-pressed",String(selected?.area===pos.area&&selected.index===pos.index));else b.removeAttribute("aria-pressed");b.removeAttribute("onclick");b.onclick=null;
 const slot=saved.layout[pos.area][pos.index],direction=!draft&&slot?.kind==="remote"&&slot.device==="tv"&&TV_SEEK_ACTIONS.has(slot.action)?slot.action:null;
 const previous=seekBindings.get(b);
 if(previous&&previous.direction!==direction){previous.dispose();seekBindings.delete(b)}
 if(draft){bindEditing(b,pos);return}
 b.onkeydown=null;
 if(direction){
  b.onpointerdown=b.onpointermove=b.onpointercancel=b.onlostpointercapture=b.onpointerup=null;
  if(!seekBindings.has(b))seekBindings.set(b,{direction,dispose:bindTVSeekHold(b,direction,null,opLabel("tv",direction),{allowed:()=>loaded&&!pending&&homeView==="remote"&&activePanel==="tv",tap:()=>act(pos)})});
  return;
 }
 let p=null,t=null,suppress=0;
 const clear=()=>{if(t!==null)clearTimeout(t);t=null};
 b.onpointerdown=e=>{if(!e.isPrimary||p||pending||homeBusy)return;p={id:e.pointerId,x:e.clientX,y:e.clientY};try{b.setPointerCapture(e.pointerId)}catch(_){}if(!draft)t=setTimeout(()=>{t=null;suppress=Date.now()+900;clickAfterDrag=Infinity;const release=()=>{clickAfterDrag=Date.now()+180;window.removeEventListener("pointerup",release,true);window.removeEventListener("pointercancel",release,true);window.removeEventListener("blur",release,true)};window.addEventListener("pointerup",release,true);window.addEventListener("pointercancel",release,true);window.addEventListener("blur",release,true);start()},500)};
 b.onpointermove=e=>{if(p&&Math.hypot(e.clientX-p.x,e.clientY-p.y)>10)clear()};
 b.onpointercancel=b.onlostpointercapture=()=>{clear();p=null};
 b.onpointerup=e=>{if(!p||p.id!==e.pointerId)return;const q=p;p=null;clear();if(Math.hypot(e.clientX-q.x,e.clientY-q.y)>10)suppress=Date.now()+900};
 b.onclick=()=>{
  if(Date.now()<suppress||pending||homeBusy)return;
  if(!draft)act(pos,b);
 };
 }
 function render(){clearLayoutDrag();root.classList.toggle("r10-editing",Boolean(draft));doneRibbon.disabled=pending;optionsButton.disabled=pending;cancelRibbon.disabled=pending;const x=displayWithPhoneMedia((draft||saved).layout);slotGroups.forEach((row,i)=>{row.style.setProperty("--r13-cols",3);row.dataset.yosSlotRow="true";});upper.forEach((b,i)=>{const p={area:"upper",index:i},slot=x.upper[i],label=caption(slot);b.textContent=label;const group=groupSlots.find(ids=>ids.includes(i)),cell=group.indexOf(i);b.hidden=!showSlot(cell,group.map(j=>x.upper[j]),!!draft);b.dataset.glassEmpty=String(!slot);b.style.gridColumn=String(cell%3+1);b.style.gridRow=String(Math.floor(cell/3)+1);delete b.dataset.r13Color;delete b.dataset.r13Kind;const d=(i>=8||["rewind","play","pause","fastForward","prev","next"].includes(slot?.action))&&slot?.kind==="remote"&&slot.device==="tv"&&!slot.label&&!slot.icon?({rewind:"M11 6 3 12l8 6zM21 6l-8 6 8 6z",fastForward:"M3 6l8 6-8 6zM13 6l8 6-8 6z",prev:"M4 6v12m15-12-9 6 9 6z",play:"M8 6l11 6-11 6z",pause:"M9 6v12m6-12v12",next:"M20 6v12M5 6l9 6-9 6z"}[slot.action]):null;if(d){const ns="http://www.w3.org/2000/svg",svg=document.createElementNS(ns,"svg"),path=document.createElementNS(ns,"path");svg.setAttribute("viewBox","0 0 24 24");svg.setAttribute("aria-hidden","true");path.setAttribute("d",d);svg.append(path);b.replaceChildren(svg)}if(slot&&["preset","local"].includes(slot.kind))b.dataset.r13Kind=slot.kind;drawDecor(b,slot);b.setAttribute("aria-label",label);b.dataset.glassIcon=!b.querySelector("svg")&&x.upper[i]?.kind==="remote"&&x.upper[i]?.device==="tv"&&(!x.upper[i].icon||x.upper[i].icon==="default")?(["back","home","quick","input","volumeDown","mute","volumeUp","stop"].includes(x.upper[i].action)?x.upper[i].action:""):"";b.disabled=!loaded||pending;b.classList.toggle("home-selected",selected?.area==="upper"&&selected.index===i);bind(b,p)});for(const [b,seek] of seekBindings){if(lower.contains(b)||!b.isConnected){seek.dispose();seekBindings.delete(b)}}lower.replaceChildren();Array.from({length:draft?Math.min(60,Math.ceil(x.lower.length/3)*3):visibleCount(x.lower)},(_,i)=>x.lower[i]||null).forEach((slot,i)=>{const b=node("button",caption(slot),lower);b.hidden=false;
 b.style.gridRow=String(Math.floor(i/3)+1);b.style.gridColumn=String(i%3+1);
 b.dataset.glassEmpty=String(!slot);if(slot&&["preset","local"].includes(slot.kind))b.dataset.r13Kind=slot.kind;drawDecor(b,slot);b.setAttribute("aria-label",caption(slot));b.disabled=!loaded||pending;b.classList.toggle("home-selected",selected?.area==="lower"&&selected.index===i);bind(b,{area:"lower",index:i})});edit.disabled=!loaded||pending;document.getElementById("homeLayoutOpen").disabled=!loaded||pending||!!draft;reload.disabled=pending||!!draft;cancel.disabled=pending;save.disabled=pending||!loaded;assign.disabled=pending||!loaded||!selected;add.disabled=pending||!loaded;reset.disabled=pending||!loaded;place()}
 function load(){if(homeBusy||pending||draft)return;pending=true;setLayoutStatus("読込中…");render();homeSend("layoutLoad")}
 edit.onclick=()=>start();document.getElementById("homeLayoutOpen").onclick=()=>start();reload.onclick=load;cancel.onclick=()=>{if(pending||homeBusy)return;finish();setLayoutStatus(loaded?"変更取消":"再読込してください")};
 assign.onclick=()=>{if(!draft||!selected||pending)return;try{let x=null,k=slotType.value;if(k!=="empty"){x={kind:k};if(k==="remote"){[x.device,x.action]=choice.value.split(":")}else if(k==="app")x.title=choice.value;else if(k==="shortcut")x.name=name.value.trim();else if(k==="scene")x.mode=choice.value;else x.id=choice.value;if(label.value.trim())x.label=label.value.trim();if(ico.value!=="default")x.icon=ico.value}const identity=v=>!v?null:JSON.stringify([v.kind,v.device||"",v.action||"",v.title||"",v.name||"",v.mode||"",v.id||""]);const matches=[];if(x)for(const area of ["upper","lower"])draft.layout[area].forEach((v,index)=>{if(identity(v)===identity(x)&&!(selected.area===area&&selected.index===index))matches.push({area,index})});if(matches.length>1)throw Error("重複配置");draft.layout=matches.length?core.swap(draft.layout,selected,matches[0]):core.replace(draft.layout,selected,x);render();setLayoutStatus("未保存")}catch(_){setLayoutStatus("登録内容を確認してください")}};
 add.onclick=()=>{if(!draft||pending)return;try{draft.layout=core.append(draft.layout);setSelected({area:"lower",index:draft.layout.lower.length-5})}catch(_){setLayoutStatus("追加上限です")}};
 reset.onclick=()=>{if(!draft||pending)return;draft={schema:2,layout:core.seed(core.initial(null),apps),flick:{pad:"middle",flick:Object.fromEntries(roles.map(r=>[r,"auto"]))}};fcontrols.forEach((e,i)=>e.value=draft.flick.flick[roles[i]]);position.value="middle";barPosition.value="default";textPosition.value="default";setSelected({area:"upper",index:0});setLayoutStatus("初期配置・未保存")};
 position.onchange=barPosition.onchange=textPosition.onchange=()=>{if(draft&&!pending){updateFlick();place()}};
 function saveDraft(layout,swap=false){
  if(!draft||pending||homeBusy||!loaded)return;
  updateFlick();
  const next={...draft,layout},packet=JSON.stringify({base,next});
  if(encodeURIComponent(packet).length>65000){setLayoutStatus("設定が大きすぎます");return}
  draft=next;if(swap)setSelected(null);
  swapSaving=swap;pending=true;setLayoutStatus("保存中…",swap);render();homeSend("layoutSave",packet);
 }
 save.onclick=()=>{if(draft)saveDraft(draft.layout)};
 const allApps=document.createElement("details");allApps.id="homeAllApps";const allSummary=document.createElement("summary");allSummary.textContent="全アプリ一覧";const allList=document.createElement("div");allApps.append(allSummary,allList);document.getElementById("homeTVExtras").append(allApps);displayTVApps=function(data){const rank=["youtube","netflix","prime video","amazon","disney","spotify"];const score=x=>{const i=rank.findIndex(k=>String(x.title).toLowerCase().includes(k));return i<0?100:i};apps=Array.isArray(data)?[...data].sort((a,b)=>score(a)-score(b)||String(a.title).localeCompare(String(b.title),"ja")):[];if(loaded&&!draft&&!saved.layout.seeded)saved.layout=core.seed(saved.layout,apps);allList.replaceChildren();for(const app of apps.slice(0,80)){const b=node("button",app.title,allList);b.onclick=()=>{if(!draft&&loaded&&!pending&&!homeBusy)nativeAction("tvApps","launchByTitle","アプリ起動",app.title)}}if(draft){const v=choice.value;refreshChoices();if(slotType.value==="app"&&v&&!Array.from(choice.options).some(o=>o.value===v))options(choice,[[v,v]]);choice.value=v;refreshUnified()}render()};
 homeLayoutReply=r=>{pending=false;const keepEditing=swapSaving;swapSaving=false;
  if(r.kind==="layoutRun"){setLayoutStatus(r.message||r.tvExtra||(r.ok?"指示送信・物理状態未確認":"操作失敗"),!r.ok);if(r.ok)nativeResult({...r,home:false});render();return}
  if(!r.ok){loaded=false;setLayoutStatus((r.message||"保存失敗")+(draft?"・取消後に再読込してください":""));render();return}
  const rec=r.record;try{if(!rec||!(rec.raw===null||typeof rec.raw==="string"))throw Error();base=rec.raw;if(rec.value){saved={schema:2,layout:core.seed(core.validate(rec.value.layout),apps),flick:rec.value.flick}}else{saved={schema:2,layout:core.seed(core.initial(old),apps),flick:{pad:old.pad,flick:old.flick}}}loaded=true;if(draft){if(keepEditing)draft=JSON.parse(JSON.stringify(saved));else finish()}render();setLayoutStatus(r.kind==="layoutSave"?"保存済み":"読込済み",keepEditing);if(!draft&&homeView==="remote"&&activePanel==="tv"){
   if(window.yosWidgetEdit){window.yosWidgetEdit=false;start()}
   else if(window.yosWidgetLocal){const local=window.yosWidgetLocal;window.yosWidgetLocal=null;if(local==="audio")openTVAudio();else if(local==="guide")openTVExamples();else if(local==="saved")openShortcuts();else if(local==="editor")openPictureEditor();else if(mediaSlots.includes(local))openPhoneMedia(local);else if(local==="presets"){const q=document.getElementById("r2PictureProfiles");q.open=true;q.classList.add("r13-presets-open");q.scrollIntoView({block:"nearest"})}}
   else scheduleHomeRemoteRead("tv")
  }}catch(_){loaded=false;setLayoutStatus("配置応答不正");render()}
 };
 homeCustomFlick=(role,m)=>{if(!loaded||draft||pending||homeBusy)return;const a=m==="video"&&["up","down"].includes(role)?saved.flick.flick[role]:null;if(a&&a!=="auto")nativeAction("tv",a,opLabel("tv",a));else nativeAction("homeFlick",role,"",m)};
 const originalPanel=setPanel;setPanel=function(p){if(draft)return;originalPanel(p);if(p==="tv"&&homeView==="remote"&&!loaded&&!pending)load()};
 document.addEventListener("home-layout-read",()=>{if(!loaded&&!pending)load()});
 document.addEventListener("click",e=>{if(draft&&!e.target.closest("#homeUnifiedEditor,#homeFunctionSheet,#homeEditRibbon,.home-layout-bar,[data-home-slot],[data-r16-pad-rows]")){e.preventDefault();e.stopImmediatePropagation()}},true);
 render();
}
unifiedHomeUI();



bindLightHoldButtons();renderTV();renderTVStudio();try{applyRemoteAppearance()}catch(_){}
pollTimer=setInterval(()=>{if(homeView==="remote"&&activePanel==="tv"&&!homeBusy)requestMode()},1600);
acTimer=setInterval(()=>{if(homeView==="remote"&&activePanel==="ac"&&!homeBusy)requestAC()},30000);
window.addEventListener("beforeunload",()=>{if(pollTimer)clearInterval(pollTimer);if(acTimer)clearInterval(acTimer)});


function installGlassM2(){
 const tv=document.querySelector('[data-panel="tv"]'),pad=document.getElementById("homeFlickPad"),head=document.getElementById("homeTVHead"),rows=tv&&tv.querySelectorAll(".home-fixed-keys:not(#r13Quick):not(#r15Controls)"),tools=head&&head.querySelector(".tools"),handle=document.getElementById("homeLauncherHandle"),apps=document.getElementById("tvAppScroll"),editor=document.getElementById("homeUnifiedEditor"),open=document.getElementById("homeLayoutOpen");
 if(!tv||!pad||!head||!rows||rows.length!==2||!tools||!handle||!apps||!editor||!open)throw Error("Glass M2 UI anchor");
 tools.id="homeTVToolbar";document.getElementById("homeTVTopSlots").before(tools);
 open.textContent="配置設定";open.setAttribute("aria-label","配置・アイコン編集");
 const oldOpen=open.onclick;open.onclick=function(e){if(typeof oldOpen==="function")oldOpen.call(this,e)};
 rows[1].after(document.getElementById("tvAudioOpen"));
 const audioButton=document.getElementById("tvAudioOpen");
 audioButton.setAttribute("aria-label","音声出力の切替");
 audioButton.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9v6h4l5 4V5L7 9H3zM16 9a4 4 0 0 1 0 6M19 6a8 8 0 0 1 0 12"/></svg><span>音声出力</span>';
 document.getElementById("r15Controls").before(audioButton);
 const title=document.createElement("h3");title.id="homeAppsTitle";title.textContent="追加アイコン";handle.before(title);handle.hidden=true;handle.tabIndex=-1;handle.setAttribute("aria-hidden","true");
 if(typeof homeLauncherShow==="function")homeLauncherShow(true);
 const selectors=editor.querySelectorAll("select");
 
 let press=null,generation=0;
 const surfaceActive=()=>homeView==="remote"&&activePanel==="tv"&&!homeLayoutEditing&&!document.hidden;
 const allowed=()=>surfaceActive()&&!homeBusy;
 const knob=pad.querySelector('[data-dir="confirm"]');
 activeFlickHold=()=>Boolean(press);
 function endDirection(q){
  const dir=q.dir,session=q.session;q.dir=null;q.session=null;
  if(!session)return;
  const release=()=>nativeAction("tvHoldStop",dir,"",session);
  release();
  for(const delay of [60,140,260])setTimeout(()=>{if(generation===q.generation&&(!press||press===q&&!q.session)&&!document.hidden)release()},delay);
 }
 function stop(cancel=true){
  const q=press;if(!q)return;press=null;clearInterval(q.heartbeat);
  endDirection(q);knob.style.transform="";delete knob.dataset.pressed;knob.dataset.pointerAt=String(Date.now());
  if(!cancel&&!q.moved&&allowed())nativeAction("tvCursor","confirm","confirm");
  try{knob.releasePointerCapture(q.id)}catch(_){}
 }
 cancelTVGesture=()=>stop();
 function aim(q,dx,dy){
  const distance=Math.hypot(dx,dy),limit=Math.max(20,Math.min(42,(pad.clientHeight-knob.offsetHeight)/2-4));
  const scale=Math.min(1,limit/Math.max(1,distance));knob.style.transform="translate("+(dx*scale)+"px,"+(dy*scale)+"px)";
  if(distance>=10)q.moved=true;
  const dir=distance<10?null:["right","downRight","down","downLeft","left","upLeft","up","upRight"][Math.round(Math.atan2(dy,dx)*4/Math.PI+8)%8];
  const rate=distance>=42?"fast":distance>=25?"normal":"slow";
  if(dir===q.dir){q.rate=rate;return}
  if(!dir){endDirection(q);return}
  q.dir=dir;q.rate=rate;q.session=String(nonce+1);nativeAction("tvHoldStart",dir,"cursor:"+rate,q.session);
 }
 knob.addEventListener("contextmenu",e=>e.preventDefault());
 knob.addEventListener("pointerdown",e=>{
  if(!e.isPrimary||e.button!==0||!allowed()||press)return;
  e.preventDefault();cancelTVInput();const q={id:e.pointerId,x:e.clientX,y:e.clientY,dir:null,session:null,moved:false,generation:++generation};press=q;knob.dataset.pressed="true";
  try{knob.setPointerCapture(e.pointerId)}catch(_){}
  q.heartbeat=setInterval(()=>{if(press!==q||!surfaceActive()){stop();return}if(q.session)nativeAction("tvHoldHeartbeat",q.dir,"cursor:"+q.rate,q.session)},100);
 });
 knob.addEventListener("pointermove",e=>{if(press?.id===e.pointerId){e.preventDefault();aim(press,e.clientX-press.x,e.clientY-press.y)}});
 for(const type of ["pointercancel","lostpointercapture"])knob.addEventListener(type,e=>{if(press?.id===e.pointerId)stop()});
 knob.addEventListener("click",e=>{if(e.detail===0&&Date.now()-(Number(knob.dataset.pointerAt)||0)>500&&allowed()&&!press)nativeAction("tvCursor","confirm","confirm")});
 window.addEventListener("pointerup",e=>{if(press?.id===e.pointerId){if(Math.hypot(e.clientX-press.x,e.clientY-press.y)>=10)press.moved=true;stop(false)}},true);
 window.addEventListener("pointercancel",e=>{if(press?.id===e.pointerId)stop()},true);
 window.addEventListener("touchend",e=>{if(press&&e.touches.length===0)stop(false)},{capture:true,passive:true});
 window.addEventListener("touchcancel",()=>stop(),{capture:true,passive:true});
 document.addEventListener("pointerdown",e=>{if(!e.isPrimary)cancelTVInput()},true);
 document.addEventListener("visibilitychange",()=>{if(document.hidden)stopActiveHolds();else if(homeView==="remote"&&activePanel==="tv")requestMode();else if(homeView==="remote"&&activePanel==="ac")requestAC()});
 window.addEventListener("blur",stopActiveHolds);window.addEventListener("pagehide",stopActiveHolds);

}
installGlassM2();


function installGlassM3(){
 const root=document.getElementById("yosHome"),group=root&&root.querySelector(".homeDevices");if(!group)throw Error("home card anchor");
 const cards=new Map();const current=new Map();let tick=null,feedbackTimer=null,expiryTimer=null,lastRead=0;
 const existing=[...group.querySelectorAll(".homeDevice")];if(existing.length!==4)throw Error("home device count");
 const node=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e};
 const heading=group.previousElementSibling,bar=node("div","m3Head");if(!heading||heading.tagName!=="H2")throw Error("home heading anchor");heading.before(bar);bar.append(heading);
 const refresh=node("button","","↻ 更新"),bulk=node("button","","一括操作");refresh.type=bulk.type="button";bar.append(refresh,bulk);
 const legend=node("div","m3Legend","● オン　● オフ　● 未確認　ACはハブ記録");group.after(legend);
 for(const b of existing){const id=b.dataset.homeId;if(!["tv","light","ac","floor"].includes(id)||cards.has(id))throw Error("home device identity");const card=node("div","m3DeviceCard"),state=node("span","m3State","未確認"),power=node("button","m3Power","⏻");power.type="button";card.dataset.state="unknown";b.before(card);card.append(b,state,power);cards.set(id,{card,state,power,label:b.getAttribute("aria-label")||id});power.onclick=()=>press(id)}
 function draw(){for(const [id,c] of cards){const s=current.get(id),fresh=s&&Date.now()-s.at<25000;const value=fresh?s.state:"unknown";c.card.dataset.state=value;c.card.dataset.yosNoResponse=String(value==="unknown"&&s?.source==="応答なし");c.state.textContent=value==="unknown"?(id==="light"?"状態未確認":s?.source==="応答なし"?"応答なし":"未確認"):(value==="on"?"オン":"オフ")+(id==="ac"?"（ハブ"+(value==="on"&&s.temperature!==null?" "+s.temperature+"℃":"")+"）":"");c.power.setAttribute("aria-label",c.label+" "+(id==="light"?"点灯・消灯":value==="on"?"オフにする":value==="off"?"オンにする":"状態を更新"));if(homePendingDevice===id||homePendingDevice==="all"&&id!=="light")c.state.textContent="送信中";c.power.disabled=homeBusy;c.power.setAttribute("aria-pressed",value==="unknown"?"mixed":String(value==="on"))}}
 function read(force=false){if(homeView==="home"&&!homeBusy&&!homeLayoutEditing&&(force||Date.now()-lastRead>=25000)&&homeSend("powerRead")){lastRead=Date.now();draw()}}
 function send(id,want,seen){if(homeBusy||homeView!=="home")return;homeSend("powerSet",JSON.stringify({id,want,seen}));draw()}
 function choices(id){const old=root.querySelector(".m3Choice");if(old)old.remove();const sheet=node("div","m3Choice");sheet.style.cssText="position:fixed;z-index:60;bottom:80px;left:14px;right:14px;padding:14px;border-radius:18px;background:#29354b;display:grid;gap:8px;box-shadow:0 0 24px #0008";sheet.append(node("p","",id==="all"?"状態を取得できる家電のみ一括操作。照明は対象外。":id==="light"?"照明の実状態は取得できません。":"状態未確認。操作前に実状態を確認します。"));for(const [want,label] of [["on",id==="all"?"対応家電をオン":id==="light"?"点灯":"オン"],["off",id==="all"?"対応家電をオフ":id==="light"?"消灯":"オフ"]]){const b=node("button","",label);b.style.cssText="min-height:44px;background:#414e67;border-radius:12px";b.onclick=()=>{sheet.remove();send(id,want,null)};sheet.append(b)}const cancel=node("button","","取消");cancel.style.minHeight="44px";cancel.onclick=()=>sheet.remove();sheet.append(cancel);root.append(sheet)}
 function press(id){if(homeBusy)return;if(id==="light"){choices(id);return}const s=current.get(id);if(!s||Date.now()-s.at>=25000||!["on","off"].includes(s.state)){choices(id);return}send(id,"toggle",s.state)}
 refresh.onclick=()=>read(true);bulk.onclick=()=>{if(!homeBusy)choices("all")};
 function mergeStates(r){if(!Array.isArray(r.powerStates))return;for(const s of r.powerStates){if(cards.has(s.id)&&["on","off","unknown"].includes(s.state)&&Number.isFinite(s.at)&&(!current.has(s.id)||current.get(s.id).at<=s.at))current.set(s.id,s)}}
 homeReadReply=function(r){mergeStates(r);draw()};
 const result=homeResult;homeResult=function(r){result(r);mergeStates(r);if(r.kind==="powerSet"){clearTimeout(feedbackTimer);if(!r.ok&&r.message)feedbackTimer=setTimeout(()=>{if(homeView==="home"&&!homeBusy)homeStatus("")},4500)}else if(r.ok&&["run","sleep","layoutRun"].includes(r.kind)){current.clear();lastRead=0;clearTimeout(tick);if(homeView==="home")tick=setTimeout(read,450)}draw()};
 const show=homeShow;homeShow=function(view,device){const prior=homeView;show(view,device);if(homeView==="home"&&prior!=="home"){draw();clearTimeout(tick);tick=setTimeout(read,350)}};
 document.addEventListener("visibilitychange",()=>{if(document.hidden){clearTimeout(tick)}else if(homeView==="home"){clearTimeout(tick);tick=setTimeout(read,350)}});
 window.addEventListener("pagehide",()=>{clearTimeout(tick);clearInterval(expiryTimer)});expiryTimer=setInterval(()=>{if(homeView==="home"&&!document.hidden)draw()},1000);draw();tick=setTimeout(read,400);
}
installGlassM3();
(function installYOSHomeSection(){
 const root=document.getElementById('yosHome'),scenes=root&&root.querySelector('.homeScenes'),devices=root&&root.querySelector('.homeDevices'),heading=scenes&&scenes.previousElementSibling,header=root&&root.querySelector('header');
 if(!root||!scenes||!devices||!heading||heading.tagName!=='H2'||!header||root.querySelector('.yosHomeSectionTabs')||!root.querySelector('.m3Head')||!root.querySelector('.m3Legend'))return;
 heading.classList.add('yosHomeSceneHeading');
 const tabs=document.createElement('div');tabs.className='yosHomeSectionTabs';tabs.setAttribute('role','group');tabs.setAttribute('aria-label','ホーム表示切替');
 const buttons=[];
 function show(mode){if(mode!=='devices'&&mode!=='scenes')return;root.setAttribute('data-yos-home-section',mode);for(const [id,b] of buttons)b.setAttribute('aria-pressed',String(id===mode));}
 for(const [id,label] of [['devices','家電'],['scenes','生活モード']]){const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=()=>show(id);buttons.push([id,b]);tabs.appendChild(b);}
 /* YOS HOME UNIFIED R1 */
 root.removeAttribute('data-yos-home-section');
 root.classList.add('yosUnifiedHome');
 const head=root.querySelector('.m3Head');
 const legend=root.querySelector('.m3Legend');
 header.after(head,devices,legend,heading,scenes);
 const style=document.createElement('style');
 style.textContent=" #yosHome.yosUnifiedHome:not([hidden]){ display:flex; flex-direction:column; gap:6px; overflow-y:auto; } #yosHome.yosUnifiedHome header{ flex-shrink:0; } #yosHome.yosUnifiedHome .m3Head{ min-height:44px; flex-shrink:0; } #yosHome.yosUnifiedHome .homeDevices{ flex:1.2; min-height:184px; grid-template-rows:repeat(2,minmax(88px,1fr)); gap:7px; } #yosHome.yosUnifiedHome .m3DeviceCard{ border-radius:16px; grid-template-rows:minmax(44px,1fr) 44px; padding:0 7px; } #yosHome.yosUnifiedHome .m3Legend{ flex-shrink:0; font-size:10px; } #yosHome.yosUnifiedHome .yosHomeSceneHeading{ align-self:stretch; margin-top:4px; } #yosHome.yosUnifiedHome .homeScenes{ flex:1; min-height:174px; grid-template-rows:repeat(3,minmax(54px,1fr)); gap:6px; } #yosHome.yosUnifiedHome .homeTile{ border-radius:14px; gap:3px; padding:4px; font-size:13px; } #yosHome.yosUnifiedHome .homeTile svg{ width:23px; height:23px; } #yosHome.yosUnifiedHome nav{ flex-shrink:0; min-height:52px; margin-top:auto; } ";
 /* YOS HOME UNIFORM R2 */style.textContent+="#yosHome.yosUnifiedHome .homeDevices,#yosHome.yosUnifiedHome .homeScenes{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important;grid-template-rows:none!important;grid-auto-rows:var(--yos-card-height)!important;gap:6px!important;flex:none!important;min-height:0!important;}#yosHome.yosUnifiedHome{--yos-card-height:clamp(88px,12vh,108px);}#yosHome.yosUnifiedHome .m3DeviceCard,#yosHome.yosUnifiedHome .homeTile{height:var(--yos-card-height)!important;min-height:0!important;width:100%!important;box-sizing:border-box!important;border-radius:15px!important;padding:4px!important;font-size:12px!important;overflow:hidden;}#yosHome.yosUnifiedHome .m3DeviceCard{grid-template-rows:minmax(44px,1fr) 44px!important;}#yosHome.yosUnifiedHome .homeTile{gap:4px!important;}#yosHome.yosUnifiedHome .homeTile svg{width:23px!important;height:23px!important;}";/* YOS HOME FIT R3 */style.textContent+="#yosHome.yosUnifiedHome{overflow:hidden!important;gap:4px!important;--yos-card-height:calc((100dvh - 260px)/5);}#yosHome.yosUnifiedHome .homeDevices,#yosHome.yosUnifiedHome .homeScenes{gap:4px!important;grid-auto-rows:var(--yos-card-height)!important;}#yosHome.yosUnifiedHome .m3DeviceCard,#yosHome.yosUnifiedHome .homeTile{height:var(--yos-card-height)!important;min-height:0!important;padding:3px!important;}#yosHome.yosUnifiedHome .m3DeviceCard{grid-template-rows:minmax(0,1fr) 44px!important;}#yosHome.yosUnifiedHome .m3Head{min-height:32px!important;}#yosHome.yosUnifiedHome .m3Legend{display:none!important;}";document.head.appendChild(style);
})();



/* YOS_HOME_ONE_PAGE_1214 */
(function(){
 const root=document.getElementById("yosHome");
 const scenes=root?.querySelector(".homeScenes");
 const devices=root?.querySelector(".homeDevices");
 const header=root?.querySelector("header");
 const head=root?.querySelector(".m3Head");
 const legend=root?.querySelector(".m3Legend");
 const heading=root?.querySelector(".yosHomeSceneHeading")||scenes?.previousElementSibling;
 if(!root||!scenes||!devices||!header||!head||!heading||heading.tagName!=="H2")return;
 root.querySelectorAll(".yosHomeSectionTabs").forEach(e=>e.remove());
 root.removeAttribute("data-yos-home-section");
 root.classList.add("yosUnifiedHome","yosHomeOnePage");
 heading.classList.add("yosHomeSceneHeading");
 if(legend)header.after(head,devices,legend,heading,scenes);
 else header.after(head,devices,heading,scenes);
 const style=document.createElement("style");
 style.textContent="#yosHome.yosHomeOnePage:not([hidden]){display:flex!important;flex-direction:column!important;overflow-y:auto!important;gap:6px!important;--yos-card-height:clamp(88px,calc((100dvh - 260px)/5),108px)!important;}#yosHome.yosHomeOnePage>.homeDevices,#yosHome.yosHomeOnePage>.homeScenes{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important;grid-template-rows:none!important;grid-auto-rows:var(--yos-card-height)!important;flex:none!important;min-height:0!important;gap:6px!important;}#yosHome.yosHomeOnePage .m3DeviceCard,#yosHome.yosHomeOnePage .homeTile{height:var(--yos-card-height)!important;min-height:0!important;box-sizing:border-box!important;}#yosHome.yosHomeOnePage .m3DeviceCard{grid-template-rows:minmax(44px,1fr) 44px!important;}#yosHome.yosHomeOnePage>header,#yosHome.yosHomeOnePage>.m3Head,#yosHome.yosHomeOnePage>.yosHomeSceneHeading,#yosHome.yosHomeOnePage>nav{flex-shrink:0!important;}#yosHome.yosHomeOnePage>nav{margin-top:auto!important;min-height:52px!important;}#yosHome.yosHomeOnePage>.m3Legend{flex-shrink:0!important;}#yosHome.yosHomeOnePage>.yosHomeSectionTabs{display:none!important;}";
 document.head.appendChild(style);
})();
</script></body></html>`

function secure(key){return Keychain.contains(key)?Keychain.get(key):""}
function sonyHost(){const value=secure(STORAGE.host).trim().replace(/^https?:\/\//i,"").replace(/:\d+$/,"");if(!value)throw new Error("BRAVIA IP設定なし");return value}
function sonyPSK(){const value=secure(STORAGE.psk);if(!value)throw new Error("BRAVIA PSK設定なし");return value}
function loadMode(){try{if(Keychain.contains(STORAGE.mode)){const value=JSON.parse(Keychain.get(STORAGE.mode));if(value&&["navigation","hybrid","media"].includes(value.mode))return value}}catch(_){}return{mode:"navigation",navigationUntil:0,updatedAt:0,lastAction:""}}
let modeState=loadMode(),commandIndex=null
function rememberMode(mode,action){const now=Date.now();modeState={mode,navigationUntil:mode==="navigation"?now+NAVIGATION_GRACE_MS:0,lastAction:action||"",updatedAt:now};Keychain.set(STORAGE.mode,JSON.stringify(modeState));return mode}
function noteAction(action){if(action==="pause"){rememberMode("hybrid",action);return}if(action==="play"){rememberMode("media",action);return}if(action==="stop"){rememberMode("navigation",action);return}if(modeState.mode==="hybrid"&&HYBRID_KEEP_ACTIONS.has(action)){rememberMode("hybrid",action);return}if(NAV_ACTIONS.has(action))rememberMode("navigation",action);else if(MEDIA_ACTIONS.has(action))rememberMode("media",action)}
async function sonyJSON(service,method,timeout=8){const r=new Request("http://"+sonyHost()+"/sony/"+service);r.method="POST";r.headers={"Content-Type":"application/json","X-Auth-PSK":sonyPSK()};r.timeoutInterval=timeout;r.body=JSON.stringify({method,params:[],id:1,version:"1.0"});return JSON.parse(await r.loadString())}
const PICTURE_TARGETS=["pictureMode","autoPictureMode","lightSensor","brightness","contrast","autoLocalDimming","xtendedDynamicRange","color","colorTemperature","colorSpace","sharpness","hdrMode"]
const PICTURE_PRESET_KEYS=["day","night","movie","extra1","extra2","extra3","extra4","extra5"]
const PICTURE_PRESET_PREFIX="yos.bravia.scriptable.picture-user-preset.v2."
async function sonyVideoJSON(method,params,version="1.0",timeout=8){
 const r=new Request("http://"+sonyHost()+"/sony/video");r.method="POST";r.timeoutInterval=timeout
 r.headers={"Content-Type":"application/json","X-Auth-PSK":sonyPSK()}
 r.body=JSON.stringify({method,params,id:1,version})
 const data=JSON.parse(await r.loadString())
 if(data&&data.error)throw Error("BRAVIA画質API拒否："+String(data.error[0]||"不明"))
 if(!data||!Array.isArray(data.result))throw Error("BRAVIA画質応答が不明です")
 return data
}
function flattenPicture(v,out=[]){if(Array.isArray(v)){for(const x of v)flattenPicture(x,out)}else if(v&&typeof v==="object"&&typeof v.target==="string"){out.push(v)}return out}

async function sonyAudioJSON(method,version,params){
 const r=new Request("http://"+m3Host(sonyHost())+"/sony/audio");
 r.method="POST";r.timeoutInterval=3;r.headers={"Content-Type":"application/json","X-Auth-PSK":sonyPSK()};
 r.body=JSON.stringify({method,id:51,version,params});
 const body=JSON.parse(await r.loadString());
 if(r.response?.statusCode!==200||body.error||!Array.isArray(body.result))throw Error("音声出力を確認できません");
 return body.result;
}
async function readTVAudioOutput(){
 for(const version of ["1.1","1.0"]){
  try{
   const values=flattenPicture(await sonyAudioJSON("getSoundSettings",version,[{target:"outputTerminal"}]));
   const exact=values.filter(v=>v.target==="outputTerminal");
   if(exact.length!==1||exact[0].isAvailable===false)continue;
   const item=exact[0],choices=[...new Set(pictureOptions(item).filter(k=>k.length<=160))];
   if(!choices.includes(item.currentValue)||!choices.length)continue;
   const labels=Object.create(null);
   for(const c of item.candidate){if(!choices.includes(c.value))continue;const name=c.title??c.name??c.label;if(typeof name==="string"&&name.trim()&&name.length<=160)labels[c.value]=name}
   return {current:item.currentValue,choices,labels};
  }catch(_){}
 }
 return null;
}
async function tvAudioAction(action,slot){
 if(action==="read")return await readTVAudioOutput();
 if(action!=="set"||typeof slot!=="string"||!slot||slot.length>160||homeClosed)return null;
 const before=await readTVAudioOutput();
 if(!before||!before.choices.includes(slot)||homeClosed)return null;
 if(before.current===slot)return before;
 try{
  await sonyAudioJSON("setSoundSettings","1.1",[{settings:[{target:"outputTerminal",value:slot}]}]);
  for(let i=0;i<2&&!homeClosed;i++){
   const after=await readTVAudioOutput();if(after?.current===slot)return after;
   if(i===0)await sleep(350);
  }
 }catch(_){}
 return {current:null,choices:[],failed:true};
}

async function pictureAll(){
 const all=new Map(),seen=new Set()
 let aggregateError=null
 try{
  const data=await sonyVideoJSON("getPictureQualitySettings",[{target:""}])
  for(const entry of flattenPicture(data.result)){
   if(!PICTURE_TARGETS.includes(entry.target))continue
   seen.add(entry.target)
   if(entry.isAvailable!==false&&!all.has(entry.target))all.set(entry.target,entry)
  }
 }catch(error){aggregateError=error}
 // Consumer BRAVIA firmware can provide a specific target even if the aggregate query fails.
 // The mode was verified on this user's real television; brightness must remain read-only until valid.
 for(const target of ["pictureMode","brightness","contrast","sharpness"]){
  if(seen.has(target))continue
  try{
   const data=await sonyVideoJSON("getPictureQualitySettings",[{target}])
   for(const entry of flattenPicture(data.result)){
    if(entry.target!==target)continue
    seen.add(target)
    if(entry.isAvailable!==false)all.set(target,entry)
    break
   }
  }catch(_){}
 }
 if(!all.size&&aggregateError)throw aggregateError
 return all
}
function pictureOptions(entry){return entry&&Array.isArray(entry.candidate)?entry.candidate.filter(x=>x&&typeof x.value==="string"&&x.value!=="").map(x=>x.value):[]}
function pictureRange(entry){
 if(!entry||!Array.isArray(entry.candidate))return null
 const c=entry.candidate.find(x=>x&&Number.isFinite(Number(x.min))&&Number.isFinite(Number(x.max))&&Number.isFinite(Number(x.step))&&Number(x.step)>0&&Number(x.max)>Number(x.min))
 if(!c)return null
 const min=Number(c.min),max=Number(c.max),step=Number(c.step)
 return{min,max,step}
}
function validPictureValue(entry,value){
 if(!entry||entry.isAvailable===false||!PICTURE_TARGETS.includes(String(entry.target||"")))return false
 const str=String(value),range=pictureRange(entry)
 if(range){
  const n=Number(str),precision=(n-range.min)/range.step
  return str.trim()!==""&&Number.isFinite(n)&&n>=range.min-1e-7&&n<=range.max+1e-7&&Math.abs(precision-Math.round(precision))<1e-5
 }
 return pictureOptions(entry).includes(str)
}
function picturePublic(entry){
 const range=pictureRange(entry),opts=pictureOptions(entry)
 const valid=validPictureValue(entry,entry.currentValue)
 return{target:entry.target,value:String(entry.currentValue??""),available:valid,
  min:range?range.min:null,max:range?range.max:null,step:range?range.step:null,options:range?[]:opts}
}
function readPicturePreset(key){
 if(!PICTURE_PRESET_KEYS.includes(key)||!Keychain.contains(PICTURE_PRESET_PREFIX+key))return null;
 try{const p=JSON.parse(Keychain.get(PICTURE_PRESET_PREFIX+key));if(p?.schema!==2||!Array.isArray(p.settings)||!p.settings.length||p.settings.length>PICTURE_TARGETS.length||p.settings.some(x=>!x||!PICTURE_TARGETS.includes(x.target)||typeof x.value!=="string")||new Set(p.settings.map(x=>x.target)).size!==p.settings.length)return null;return {name:typeof p.name==="string"?p.name.slice(0,24):"",settings:p.settings}}catch(_){return null}
}
function picturePresetDetails(){return Object.fromEntries(PICTURE_PRESET_KEYS.map(k=>[k,readPicturePreset(k)]))}
function pictureSavedFlags(){return Object.fromEntries(PICTURE_PRESET_KEYS.map(k=>[k,Keychain.contains(PICTURE_PRESET_PREFIX+k)]))}
async function pictureProbe(message,existing){
 const map=existing||await pictureAll()
 const entries=PICTURE_TARGETS.filter(t=>map.has(t)).map(t=>picturePublic(map.get(t)))
 return{entries,saved:pictureSavedFlags(),presets:picturePresetDetails(),message:message||("BRAVIAから"+entries.length+"項目を取得。調整できない項目はテレビのクイック設定を使用してください。")}
}
async function writePicture(target,value){
 if(!PICTURE_TARGETS.includes(target))throw Error("この画質項目は安全な直接操作に非対応です")
 const settings=await pictureAll(),entry=settings.get(target)
 if(!validPictureValue(entry,value))throw Error("テレビが許可していない設定値です："+target)
 if(String(entry.currentValue)===String(value))return false
 await sonyVideoJSON("setPictureQualitySettings",[{settings:[{target,value:String(value)}]}])
 const checked=(await pictureAll()).get(target)
 if(!checked||(String(checked.currentValue)!==String(value)&&!(Number.isFinite(Number(value))&&Number(checked.currentValue)===Number(value))))throw Error("テレビ側で反映確認できませんでした："+target)
 return true
}
async function editPicturePreset(payload){
 if(!payload||!PICTURE_PRESET_KEYS.includes(payload.key)||typeof payload.name!=="string"||!payload.name.trim()||payload.name.trim().length>24||!Array.isArray(payload.settings)||!payload.settings.length||payload.settings.length>PICTURE_TARGETS.length)throw Error("登録内容が不正です");
 const prior=readPicturePreset(payload.key),supported=await pictureAll(),seen=new Set(),settings=[];
 if(Keychain.contains(PICTURE_PRESET_PREFIX+payload.key)&&!prior)throw Error("既存設定の形式が不明なため保護しました");
 if(prior&&prior.settings.some(x=>!validPictureValue(supported.get(x.target),x.value)))throw Error("既存の保存項目が現在利用できないため保護しました");
 for(const item of payload.settings){
  if(!item||typeof item.value!=="string"||seen.has(item.target)||!validPictureValue(supported.get(item.target),item.value))throw Error("テレビが許可していない登録値です");
  seen.add(item.target);settings.push({target:item.target,value:item.value});
 }
 const record=JSON.stringify({schema:2,name:payload.name.trim(),created:new Date().toISOString(),settings});
 const storage=PICTURE_PRESET_PREFIX+payload.key;
 if(Keychain.contains(storage))Keychain.set(storage+".previous",Keychain.get(storage));
 Keychain.set(storage,record);
 if(Keychain.get(storage)!==record)throw Error("登録の読戻しに失敗しました");
 return {...await pictureProbe("画質ショートカットを登録しました。テレビは変更していません。",supported),edited:payload.key};
}
async function pictureSave(key){
 if(!PICTURE_PRESET_KEYS.includes(key))throw Error("保存先が不明です")
 const settings=await pictureAll(),saved=[]
 for(const target of PICTURE_TARGETS){
  const e=settings.get(target)
  if(e&&validPictureValue(e,e.currentValue))saved.push({target,value:String(e.currentValue)})
 }
 if(!saved.length)throw Error("保存可能な画質項目を取得できません。保存を行いません")
 const storage=PICTURE_PRESET_PREFIX+key,prior=readPicturePreset(key);if(Keychain.contains(storage)){if(!prior)throw Error("既存設定を保護しました");if(prior.settings.some(x=>!saved.some(y=>x.target===y.target)))throw Error("既存設定の一部が未取得のため上書きしません");Keychain.set(storage+".previous",Keychain.get(storage))}
 Keychain.set(storage,JSON.stringify({schema:2,name:prior?.name||"",created:new Date().toISOString(),settings:saved}))
 return pictureProbe("現在の画質"+saved.length+"項目を「"+(readPicturePreset(key)?.name||({day:"昼",night:"夜",movie:"映画"}[key])||key)+"」に保存しました。設定変更はしていません。")
}
async function pictureLoad(key){
 if(!PICTURE_PRESET_KEYS.includes(key)||!Keychain.contains(PICTURE_PRESET_PREFIX+key))throw Error("保存済み設定がありません")
 let saved
 try{saved=JSON.parse(Keychain.get(PICTURE_PRESET_PREFIX+key))}catch(_){throw Error("画質保存データが破損しています")}
 if(!saved||saved.schema!==2||!Array.isArray(saved.settings)||saved.settings.length<1||saved.settings.length>PICTURE_TARGETS.length)throw Error("画質保存データが不正です")
 const targets=new Set(),list=[]
 const supported=await pictureAll()
 for(const item of saved.settings){
  if(!item||!PICTURE_TARGETS.includes(item.target)||targets.has(item.target)||typeof item.value!=="string")throw Error("不明な保存データのため変更しません")
  targets.add(item.target)
  if(!validPictureValue(supported.get(item.target),item.value))throw Error("テレビ側で現在使えない項目を含むため変更しません："+item.target)
  list.push({target:item.target,value:item.value})
 }
 list.sort((a,b)=>Number(b.target==="pictureMode")-Number(a.target==="pictureMode"))
 let changed=0
 try{for(const item of list){if(await writePicture(item.target,item.value))changed++}}
 catch(e){throw Error("画質の一部だけ変更された可能性があります（"+changed+"件確認済み）。"+String(e.message||e))}
 return pictureProbe("保存済み「"+(readPicturePreset(key)?.name||({day:"昼",night:"夜",movie:"映画"}[key])||key)+"」を呼び出しました。"+changed+"項目を変更・読戻し確認しました。")
}
// Explicit user-initiated discovery only: never send settings or change startup.
async function discoverExtraPictureTargets(){
 const output=[];
 for(const version of ["1.0","1.1"]){
  try{
   const data=await sonyVideoJSON("getPictureQualitySettings",version==="1.1"?[{}]:[{target:""}],version,5);
   const raw=flattenPicture(data.result),known=new Set(raw.filter(e=>PICTURE_TARGETS.includes(e.target)).map(e=>e.target));
   const extras=[...new Set(raw.filter(e=>e.isAvailable!==false&&typeof e.target==="string"&&!PICTURE_TARGETS.includes(e.target)).map(e=>e.target))].slice(0,30);
   output.push("v"+version+"：応答あり・既存"+known.size+"項目 / "+(extras.length?"追加候補 "+extras.join("、"):"追加対象なし"));
  }catch(error){const code=String(error?.message||"").match(/API拒否：(\d+)/);output.push("v"+version+"："+(code?"API拒否（"+code[1]+"）":"通信失敗または応答形式不明"))}
 }
 return{discovery:true,message:"読み取り専用調査｜"+output.join(" / ")+"。追加対象の変更可否は未検証。"};
}
const RESEARCH_PROFILES={"p240":{"label":"240p","hdr":false,"settings":{"pictureMode":"standard","brightness":"25","contrast":"90","color":"55","sharpness":"50","colorTemperature":"neutral","autoLocalDimming":"high","xtendedDynamicRange":"medium"}},"p360":{"label":"360p","hdr":false,"settings":{"pictureMode":"standard","brightness":"25","contrast":"90","color":"55","sharpness":"55","colorTemperature":"neutral","autoLocalDimming":"high","xtendedDynamicRange":"medium"}},"p480":{"label":"480p","hdr":false,"settings":{"pictureMode":"standard","brightness":"25","contrast":"90","color":"55","sharpness":"60","colorTemperature":"neutral","autoLocalDimming":"high","xtendedDynamicRange":"medium"}},"p720":{"label":"720p","hdr":false,"settings":{"pictureMode":"cinema","brightness":"30","contrast":"90","color":"58","sharpness":"60","colorTemperature":"neutral","autoLocalDimming":"high","xtendedDynamicRange":"medium"}},"p1080":{"label":"1080p","hdr":false,"settings":{"pictureMode":"cinema","brightness":"30","contrast":"90","color":"58","sharpness":"60","colorTemperature":"neutral","autoLocalDimming":"high","xtendedDynamicRange":"medium"}},"p1440":{"label":"1440p","hdr":false,"settings":{"pictureMode":"cinema","brightness":"30","contrast":"90","color":"58","sharpness":"55","colorTemperature":"neutral","autoLocalDimming":"high","xtendedDynamicRange":"medium"}},"sdr4k":{"label":"4K SDR","hdr":false,"settings":{"pictureMode":"custom","brightness":"30","contrast":"90","color":"55","sharpness":"50","colorTemperature":"expert1","autoLocalDimming":"high","xtendedDynamicRange":"medium"}},"hdr10":{"label":"HDR10","hdr":true,"settings":{"pictureMode":"custom","brightness":"","contrast":"90","color":"55","sharpness":"50","colorTemperature":"neutral","autoLocalDimming":"high","xtendedDynamicRange":"high"}},"dv":{"label":"Dolby Vision","hdr":true,"settings":{"pictureMode":"","brightness":"","contrast":"90","color":"55","sharpness":"50","colorTemperature":"neutral","autoLocalDimming":"high","xtendedDynamicRange":"high"}},"hlg":{"label":"HLG","hdr":true,"settings":{"pictureMode":"custom","brightness":"","contrast":"90","color":"55","sharpness":"55","colorTemperature":"neutral","autoLocalDimming":"high","xtendedDynamicRange":"high"}},"movie":{"label":"映画（SDR）","hdr":false,"settings":{"pictureMode":"cinema","brightness":"25","contrast":"90","color":"58","sharpness":"60","colorTemperature":"neutral","autoLocalDimming":"high","xtendedDynamicRange":"medium"}},"sport":{"label":"スポーツ（SDR）","hdr":false,"settings":{"pictureMode":"custom","brightness":"35","contrast":"90","color":"58","sharpness":"60","colorTemperature":"neutral","autoLocalDimming":"high","xtendedDynamicRange":"medium"}},"auto":{"label":"おまかせ（SDR）","hdr":false,"settings":{"pictureMode":"custom","brightness":"25","contrast":"90","color":"58","sharpness":"60","colorTemperature":"neutral","autoLocalDimming":"high","xtendedDynamicRange":"medium"}},"portrait":{"label":"人物（HD以上・SDR）","hdr":false,"settings":{"pictureMode":"custom","brightness":"25","contrast":"90","color":"55","sharpness":"55","colorTemperature":"expert1","autoLocalDimming":"high","xtendedDynamicRange":"medium"}}}
const RESEARCH_LABELS={"pictureMode":"画質モード","brightness":"明るさ","contrast":"コントラスト","color":"色の濃さ","sharpness":"シャープネス","colorTemperature":"色温度","autoLocalDimming":"ローカルディミング","xtendedDynamicRange":"ピーク輝度"}
async function applyResearchProfile(id){
 if(!Object.prototype.hasOwnProperty.call(RESEARCH_PROFILES,id))throw Error("画質プリセット対象外");
 const p=RESEARCH_PROFILES[id];
 if(p.hdr)return pictureProbe(p.label+"：HDR信号と対応モード未確認のため設定変更なし。詳細のテレビ側設定を参照してください。");
 const list=Object.entries(p.settings),report=new Map(),attempted=new Set();
 let map=await pictureAll(),stopped=false;
 const usable=(e,v)=>!!e&&validPictureValue(e,e.currentValue)&&validPictureValue(e,v);
 const mode=p.settings.pictureMode;
 if(!usable(map.get("pictureMode"),mode))return pictureProbe(p.label+"：対応画質モード未確認。変更なし。テレビ側設定を参照してください。",map);
 for(const [target,value] of list){
  if(stopped){report.set(target,"未実行");continue}
  if(target!=="pictureMode"&&String(map.get("pictureMode")?.currentValue)!==mode){report.set(target,"画質モード変化・停止");stopped=true;continue}
  if(!usable(map.get(target),value)){report.set(target,"未対応／テレビ側");continue}
  attempted.add(target);
  try{await writePicture(target,value);map=await pictureAll();const check=map.get(target);if(!check||String(check.currentValue)!==value)throw Error("読戻し不一致");report.set(target,"確認済み")}catch(_){report.set(target,"失敗／変更有無未確認");stopped=true}
 }
 try{map=await pictureAll();for(const [target,value] of list)if(attempted.has(target)&&report.get(target)==="確認済み"&&String(map.get(target)?.currentValue)!==value)report.set(target,"最終読戻し不一致");if(String(map.get("pictureMode")?.currentValue)!==mode)for(const target of attempted)if(report.get(target)==="確認済み")report.set(target,"モード変化・未確認")}catch(_){for(const target of attempted)if(report.get(target)==="確認済み")report.set(target,"最終読戻し未確認")}
 const message=p.label+"｜"+list.map(([t])=>RESEARCH_LABELS[t]+"："+report.get(t)).join("／")+"。その他の推奨値はテレビ側。";
 return pictureProbe(message,map);
}
async function pictureAction(action,slot){
 if(action==="researchProfile")return applyResearchProfile(String(slot))
 if(action==="probe")return pictureProbe()
 if(action==="discover")return discoverExtraPictureTargets()
 if(action==="r2mode"){const n=String(slot);const modes=["standard","vivid","cinema","custom","custom"];if(!/^[0-4]$/.test(n))throw Error("R2対象外");if(n==="3")return pictureProbe("HDR信号を実機確認できないため設定変更なし。テレビ側でHDRを確認してください。");const value=modes[Number(n)],map=await pictureAll(),entry=map.get("pictureMode");if(!validPictureValue(entry,value))throw Error("対応モードを確認できません");await writePicture("pictureMode",value);return pictureProbe("画質モードのみ読戻し確認。詳細はR2推奨値を参照してください。") }
 if(action==="set"){
  let payload
  try{payload=JSON.parse(String(slot||""))}catch(_){throw Error("設定内容が不正です")}
  if(!payload||typeof payload.target!=="string"||typeof payload.value!=="string")throw Error("設定内容が不正です")
  await writePicture(payload.target,payload.value)
  return pictureProbe("「"+payload.target+"」を変更し、テレビの値を確認しました")
 }
 if(action==="edit"){let payload;try{payload=JSON.parse(String(slot))}catch(_){throw Error("登録内容が不正です")}return editPicturePreset(payload)}
 if(action==="save")return pictureSave(slot)
 if(action==="load")return pictureLoad(slot)
 throw Error("不明な画質操作です")
}

const QUICK_APP_MATCHERS=Object.freeze({
 youtube:[/^youtube$/i,/^youtube\s*for\s*android\s*tv$/i],
 netflix:[/^netflix$/i],
 prime:[/^prime\s*video$/i,/^amazon\s*prime\s*video$/i],
 unext:[/^u[-\s]?next$/i],
 proton:[/^proton\s*vpn(?:\b|\s*[:：])/i]
})
function quickFlatten(value,output=[]){
 if(Array.isArray(value)){for(const x of value)quickFlatten(x,output)}
 else if(value&&typeof value==="object"){if(typeof value.uri==="string"&&typeof(value.title||value.name)==="string")output.push(value);else for(const x of Object.values(value))if(x&&typeof x==="object")quickFlatten(x,output)}
 return output
}
function quickFlattenUri(value,out=[]){
 if(Array.isArray(value)){for(const x of value)quickFlattenUri(x,out)}
 else if(value&&typeof value==="object"){
   if(typeof value.uri==="string")out.push(value.uri)
   for(const x of Object.values(value))if(x&&typeof x==="object")quickFlattenUri(x,out)
 }
 return out
}
function quickSoundFlatten(value,out=[]){
 if(Array.isArray(value)){for(const item of value)quickSoundFlatten(item,out)}
 else if(value&&typeof value==="object"){
   if(typeof value.target==="string"&&["soundMode","outputTerminal"].includes(value.target))out.push(value)
   else for(const item of Object.values(value))if(item&&typeof item==="object")quickSoundFlatten(item,out)
 }
 return out
}
async function sonyQuickJSON(service,method,params=[],version="1.0"){
 const r=new Request("http://"+sonyHost()+"/sony/"+service);r.method="POST";r.timeoutInterval=8
 r.headers={"Content-Type":"application/json","X-Auth-PSK":sonyPSK()}
 r.body=JSON.stringify({method,params,id:1,version})
 const data=JSON.parse(await r.loadString())
 if(data&&Array.isArray(data.error))throw Error("テレビがこの操作に非対応（"+String(data.error[0])+"）")
 if(!data||!Array.isArray(data.result))throw Error("BRAVIAの応答形式が不正です")
 return data
}
function quickAppPick(entries,id){
 const patterns=QUICK_APP_MATCHERS[id]
 if(!patterns)return null
 return entries.find(x=>typeof x.uri==="string"&&x.uri.length>3&&x.uri.length<700&&patterns.some(rx=>rx.test(String(x.title||x.name||"").trim())))||null
}
async function quickInstalledApps(){
 const list=quickFlatten((await sonyQuickJSON("appControl","getApplicationList",[],"1.0")).result)
 return Object.fromEntries(Object.keys(QUICK_APP_MATCHERS).map(id=>[id,Boolean(quickAppPick(list,id))]))
}
async function quickLaunchApp(id){
 if(!Object.prototype.hasOwnProperty.call(QUICK_APP_MATCHERS,id))throw Error("未登録のアプリです")
 const list=quickFlatten((await sonyQuickJSON("appControl","getApplicationList",[],"1.0")).result)
 const selected=quickAppPick(list,id)
 if(!selected)throw Error("テレビのインストール済みアプリ一覧にありません")
 await sonyQuickJSON("appControl","setActiveApp",[{uri:selected.uri}],"1.0")
 return {message:"テレビへアプリ起動要求を送りました（表示は実機で確認）。",apps:Object.fromEntries(Object.keys(QUICK_APP_MATCHERS).map(k=>[k,Boolean(quickAppPick(list,k))]))}
}
async function quickAudioRead(){
 const sound={},found=new Set()
 const ingest=data=>{
   for(const r of quickSoundFlatten(data.result)){
     if(!["soundMode","outputTerminal"].includes(r.target))continue
     const options=Array.isArray(r.candidate)?r.candidate.filter(c=>c&&typeof c.value==="string").map(c=>c.value):[]
     const current=String(r.currentValue??r.value??"")
     if(!options.includes(current))continue
     sound[r.target]={target:r.target,value:current,options,available:true}
     found.add(r.target)
   }
 }
 try{ingest(await sonyQuickJSON("audio","getSoundSettings",[{target:""}],"1.1"))}catch(_){}
 // Some BRAVIA firmware rejects aggregate target="", but supports individual targets.
 const targets=["soundMode","outputTerminal"].filter(target=>!found.has(target))
 if(targets.length){
   const replies=await Promise.allSettled(targets.map(target=>sonyQuickJSON("audio","getSoundSettings",[{target}],"1.1")))
   for(const response of replies)if(response.status==="fulfilled")ingest(response.value)
 }
 return sound
}
async function quickAudioWrite(payload){
 if(!payload||!["soundMode","outputTerminal"].includes(payload.target)||typeof payload.value!=="string")throw Error("未対応の音声変更")
 const before=(await quickAudioRead())[payload.target]
 if(!before||!before.available||!before.options.includes(payload.value))throw Error("テレビが音声の候補値を提供していません")
 if(before.value!==payload.value){
   await sonyQuickJSON("audio","setSoundSettings",[{settings:[{target:payload.target,value:payload.value}]}],"1.1")
   const after=(await quickAudioRead())[payload.target]
   if(!after||after.value!==payload.value)throw Error("音声設定のテレビ側反映を確認できません")
 }
 return {message:"音声設定をテレビへ反映し、値を確認しました",sound:await quickAudioRead()}
}
async function quickHDMI(port,canSend=()=>true){
 if(![1,2,3,4].includes(port)||!canSend())throw Error("入力切替の対象外です");
 const uri="extInput:hdmi?port="+port;
 const active=async()=>quickFlattenUri((await sonyQuickJSON("avContent","getPlayingContentInfo",[],"1.0")).result).includes(uri);
 const message="HDMI "+port+" への切替をテレビ側で確認しました";
 // A current exact read means no change is needed.
 try{if(await active())return {message}}catch(_){}
 let advertised;
 try{advertised=(await sonyQuickJSON("avContent","getCurrentExternalInputsStatus",[],"1.0")).result}
 catch(_){throw Error("テレビからHDMI端子の一覧を取得できません。入力メニューをご利用ください")}
 if(!quickFlattenUri(advertised).includes(uri))throw Error("HDMI "+port+" がテレビの入力一覧にありません");
 if(!canSend())throw Error("画面終了・操作していません");
 await sonyQuickJSON("avContent","setPlayContent",[{uri}],"1.0");
 for(let attempt=0;attempt<3&&canSend();attempt++){
  if(attempt)await new Promise(resolve=>Timer.schedule(450,false,resolve));
  if(!canSend())break;
  try{if(await active())return {message}}catch(_){}
 }
 throw Error("HDMI "+port+" の切替結果は未確認です。テレビ画面で入力を確認してください");
}
async function quickHDMI3(){return quickHDMI(3)}
async function quickTVTuner(){
 await discoverSony()
 const entry=["dtv","digital","tv","tvinput"].find(x=>commandIndex.has(x))
 if(!entry)throw Error("テレビ放送への専用切替コマンドは未対応です。入力メニューから選んでください")
 await sonyAction("broadcast",false)
 return {message:"テレビ放送の切替コマンドを送信しました"}
}
async function quickProbe(){
 const values=await Promise.allSettled([pictureProbe(),quickAudioRead(),quickInstalledApps()])
 return {picture:values[0].status==="fulfilled"?values[0].value:null,sound:values[1].status==="fulfilled"?values[1].value:{},apps:values[2].status==="fulfilled"?values[2].value:{},
   message:"利用できる項目だけ表示します。音質・アプリが取得できなければテレビ側で変更してください。"}
}
async function quickAction(action,slot){
 if(action==="probe")return quickProbe()
 if(action==="app")return quickLaunchApp(String(slot||""))
 if(action==="hdmi3")return quickHDMI3()
 if(action==="tv")return quickTVTuner()
 if(action==="soundSet"){
   let payload
   try{payload=JSON.parse(String(slot||""))}catch(_){throw Error("音声設定形式が不正")}
   return quickAudioWrite(payload)
 }
 throw Error("不明なクイック操作")
}

const yosTVApps=[];
async function yosTVAppJSON(method,params=[]){
 const r=new Request('http://'+sonyHost()+'/sony/appControl');r.method='POST';r.timeoutInterval=8;
 r.headers={'Content-Type':'application/json','X-Auth-PSK':sonyPSK()};
 r.body=JSON.stringify({method,params,id:1,version:'1.0'});
 const data=JSON.parse(await r.loadString());
 if(r.response?.statusCode!==200||data?.error||!Array.isArray(data?.result))throw Error('BRAVIAアプリ/入力APIが応答しません');
 return data.result;
}
async function yosTVGetApps(){
 const result=await yosTVAppJSON('getApplicationList');
 const entries=Array.isArray(result[0])?result[0]:[];
 if(entries.length>250)throw Error('BRAVIAアプリ件数が多いため取得できません');
 yosTVApps.length=0;
 for(const e of entries){
  const name=String(e?.title||'').trim().slice(0,60),uri=String(e?.uri||'');
  if(name&&uri&&uri.length<=380&&/^[a-z0-9.+:/?=_&%-]+$/i.test(uri))yosTVApps.push({title:name,uri});
 }
 return yosTVApps.map((v,index)=>({index,title:v.title}));
}
async function yosTVMediaAction(action,slot){
 if(action==='list')return {ok:true,apps:await yosTVGetApps(),tvExtra:'テレビからアプリ一覧を取得しました'};
 if(action==='launchByTitle'){
  if(typeof slot!=='string'||slot.length>60||!slot)throw Error('アプリ名が不正です');
  const fresh=await yosTVGetApps(),match=fresh.filter(x=>x.title===slot);if(match.length!==1||homeClosed)throw Error('アプリを一意に特定できません');
  return yosTVMediaAction('launch',String(match[0].index));
 }
 if(action==='launch'){
  const index=Number(slot);
  if(!Number.isSafeInteger(index)||index<0||index>=yosTVApps.length)throw Error('アプリ選択が不正です');
  await yosTVAppJSON('setActiveApp',[{uri:yosTVApps[index].uri}]);
  return {ok:true,tvExtra:'「'+yosTVApps[index].title+'」の起動要求を送信しました（起動結果は未確認）'};
 }
 if(action==='vpnOpen'){
  if(!yosTVApps.length)await yosTVGetApps();
  const matches=yosTVApps.filter(x=>/\b(vpn|nord|surfshark|proton|expressvpn|mullvad|windscribe|cyberghost|pia|private internet access)\b/i.test(x.title));
  if(matches.length===0)throw Error('VPNアプリが見つかりません。テレビで使用中のVPN名を確認してください');
  if(matches.length>1)throw Error('VPNアプリが複数あります。アプリ一覧から選択してください');
  await yosTVAppJSON('setActiveApp',[{uri:matches[0].uri}]);
  return {ok:true,tvExtra:'VPNアプリを開く要求を送信しました。接続/切断はアプリ内で行ってください'};
 }
 if(action==='textOpen'){
  const isActive=async()=>{const statuses=await yosTVAppJSON('getApplicationStatusList');return Array.isArray(statuses[0])&&statuses[0].some(x=>x?.name==='textInput'&&x?.status==='on')};
  if(await isActive())return {ok:true,tvExtra:'テレビの入力欄を確認しました'};
  await discoverSony();
  if(!commandIndex.has('search'))throw Error('このテレビ／アプリでは検索欄の自動起動を確認できません。テレビで検索欄を開いてください');
  await sonyAction('searchOpen',false);
  for(let i=0;i<4&&!homeClosed;i++){await sleep(350);if(await isActive())return {ok:true,tvExtra:'テレビの入力欄を確認しました'}}
  throw Error('検索欄の起動未確認。テレビ画面を確認してください');
 }
 if(action==='textSearch'){
  const statuses=await yosTVAppJSON('getApplicationStatusList');
  if(!Array.isArray(statuses[0])||!statuses[0].some(x=>x?.name==='textInput'&&x?.status==='on'))throw Error('テレビの検索入力欄を確認できません。再入力してください');
  await sonyAction('confirm',false);
  return {ok:true,tvExtra:'検索の決定キーを送信しました（検索結果は未確認）'};
 }
 if(action==='text'){
  const text=String(slot||'');
  if(!text.trim()||text.length>140||/[\u0000-\u001f\u007f]/.test(text))throw Error('入力文字を確認してください');
  const statuses=await yosTVAppJSON('getApplicationStatusList');
  const entries=Array.isArray(statuses[0])?statuses[0]:[];
  const active=entries.some(x=>x?.name==='textInput'&&x?.status==='on');
  if(!active)throw Error('テレビで検索欄を開いてから文字を入力してください');
  // v1.0 transmits over private LAN HTTP, never type secrets or passwords.
  await yosTVAppJSON('setTextForm',[text]);
  return {ok:true,tvExtra:'文字入力要求を送信しました（テレビの入力結果は未確認）'};
 }
 throw Error('未対応のTV補助操作です');
}

const sonyCommandCacheKey="yos.bravia.ircc.cache.v1";
function widgetFastIRCC(){return Boolean(widgetNativeRequested||typeof args!=="undefined"&&(args.queryParameters?.widgetSlot||args.queryParameters?.widgetAction||String(args.shortcutParameter||"").startsWith("YOS_HOME_WIDGET:")))}
function validSonyCommands(entries){return Array.isArray(entries)&&entries.length>0&&entries.length<=450&&entries.every(e=>Array.isArray(e)&&e.length===2&&typeof e[0]==="string"&&e[0].length<=100&&typeof e[1]==="string"&&/^[A-Za-z0-9+/=]{4,256}$/.test(e[1]))}
async function discoverSony(){
 if(commandIndex)return;
 const host=sonyHost();
 if(widgetFastIRCC())try{const c=JSON.parse(Keychain.get(sonyCommandCacheKey));if(c.host===host&&Number.isFinite(c.at)&&Date.now()>=c.at&&Date.now()-c.at<86400000&&validSonyCommands(c.entries)){commandIndex=new Map(c.entries);return}}catch(_){}
 const data=await sonyJSON("system","getRemoteControllerInfo"),commands=data&&data.result&&data.result[1];if(!Array.isArray(commands))throw new Error("BRAVIAコマンド取得失敗");
 commandIndex=new Map();commands.forEach(item=>{if(item&&item.name&&item.value)commandIndex.set(String(item.name).toLowerCase(),String(item.value))});
 const entries=[...commandIndex];if(validSonyCommands(entries))try{Keychain.set(sonyCommandCacheKey,JSON.stringify({host,at:Date.now(),entries}))}catch(_){}
}
function xmlEscape(v){return String(v).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&apos;")}
function irccFailure(message,retryable=false){
 const error=new Error(message);error.retryable=retryable;return error;
}
async function confirmSonyIRCC(request){
 let body;
 try{body=await request.loadString()}
 catch(_){
  const status=request.response?.statusCode;
  if(Number.isInteger(status)&&status>=400&&status<500&&status!==408&&status!==429)throw irccFailure("テレビがIRCC操作を受け付けませんでした（HTTP "+status+"）");
  throw irccFailure("テレビのIRCC応答なし",true)
 }
 const status=request.response?.statusCode;
 if(!Number.isInteger(status)||status<200||status>=300){
  throw irccFailure(Number.isInteger(status)?"テレビがIRCC操作に応答しませんでした（HTTP "+status+"）":"テレビのIRCC応答を確認できません",!Number.isInteger(status)||status===408||status===429||status>=500)
 }
 if(/<(?:[a-z_][\w.-]*:)?Fault(?=[\s/>])/i.test(String(body||"")))throw irccFailure("テレビがIRCC操作を受け付けませんでした");
}
async function resumeFromSeek(){
 // Discrete Play is idempotent; never retry a seek or a Play/Pause toggle.
 for(let attempt=0;attempt<2;attempt++){
  try{await sonyAction("play",false);return}
  catch(error){
   if(attempt===0&&error?.retryable===true){await sleep(150);continue}
   throw Object.assign(irccFailure("送り／戻しの終了を確認できません。テレビ画面を確認し、必要なら再生を押してください"),{seekResumeFailed:true});
  }
 }
}
async function sendTVAction(action,trackMode=true){
 if(!TV_SEEK_ACTIONS.has(action))return sonyAction(action,trackMode);
 let sent=false;
 try{await sonyAction(action,trackMode,()=>{sent=true;return true})}
 finally{if(sent)await resumeFromSeek()}
}
async function sonyAction(action,trackMode=true,canSend=()=>true){await discoverSony();let code=null;if(action==="quick"&&Keychain.contains(STORAGE.quick)){const saved=String(Keychain.get(STORAGE.quick)).toLowerCase();if(commandIndex.has(saved))code=commandIndex.get(saved)}for(const alias of ALIASES[action]||[]){if(!code&&commandIndex.has(alias.toLowerCase()))code=commandIndex.get(alias.toLowerCase())}if(!code)throw new Error("BRAVIA未対応："+action);if(!canSend())return false;const r=new Request("http://"+sonyHost()+"/sony/ircc");r.timeoutInterval=3;r.method="POST";r.headers={"Content-Type":"text/xml; charset=UTF-8","X-Auth-PSK":sonyPSK(),SOAPACTION:'"urn:schemas-sony-com:service:IRCC:1#X_SendIRCC"'};r.body='<?xml version="1.0"?><s:Envelope xmlns:s="http://schemas.xmlsoap.org/soap/envelope/"><s:Body><u:X_SendIRCC xmlns:u="urn:schemas-sony-com:service:IRCC:1"><IRCCCode>'+xmlEscape(code)+'</IRCCCode></u:X_SendIRCC></s:Body></s:Envelope>';try{await confirmSonyIRCC(r)}catch(e){if(widgetFastIRCC()){commandIndex=null;try{Keychain.remove(sonyCommandCacheKey)}catch(_){}}throw e}if(trackMode)noteAction(action);
 if(["home","menu","input","back","stop","power"].includes(action)){videoState=null;videoNavigationUntil=Date.now()+900;videoStateRevision++}
 if(videoState&&["play","pause","playPause"].includes(action)){
  videoState={...videoState,paused:action==="playPause"?!videoState.paused:action==="pause"};
  videoStateRevision++;
 }
 return true;
}
function hasNavigationStatus(data){const list=data&&data.result&&data.result[0];return Array.isArray(list)&&list.some(item=>item&&["cursorDisplay","textInput","webBrowse"].includes(String(item.name||""))&&String(item.status||"").toLowerCase()==="on")}
function hasPlaybackInfo(data){const info=data&&data.result&&data.result[0];return Boolean(info&&typeof info==="object"&&(info.uri||info.source||info.title||info.programTitle))}
function legacyMode(app,content){
 const now=Date.now();
 if(modeState.mode==="navigation"&&now<Number(modeState.navigationUntil||0))return "navigation";
 const playback=hasPlaybackInfo(content);
 const recentMedia=["media","hybrid"].includes(modeState.mode)&&now-Number(modeState.updatedAt||0)<RECENT_MEDIA_MS;
 if(hasNavigationStatus(app))return rememberMode(playback||recentMedia?"hybrid":"navigation","status");
 if(playback)return rememberMode("media","status");
 return modeState.mode;
}
async function inferMode(){
 if(modeState.mode==="navigation"&&Date.now()<Number(modeState.navigationUntil||0))return "navigation";
 const [app,content]=await Promise.all([
  sonyJSON("appControl","getApplicationStatusList").catch(()=>null),
  sonyJSON("avContent","getPlayingContentInfo").catch(()=>null)
 ]);
 return legacyMode(app,content);
}

function walk(value,out=[]){if(Array.isArray(value))for(const v of value)walk(v,out);else if(value&&typeof value==="object"){out.push(value);for(const v of Object.values(value))walk(v,out)}return out}
const AC_FAN_LABELS=Object.freeze({0:"自動",1:"弱",3:"強"})
function acFanName(value){const n=Number(value);return Object.prototype.hasOwnProperty.call(AC_FAN_LABELS,n)?AC_FAN_LABELS[n]:(Number.isFinite(n)?String(n):"--")}
async function readACSummary(){
 try{
  const x=await m3ReadBounded("ac"),v=x.values||{};
  return {power:x.state==="on",dry:v.M===4,temp:Number.isInteger(v.T)&&v.T>=16&&v.T<=32?v.T:null,fan:Object.prototype.hasOwnProperty.call(AC_FAN_LABELS,v.S)?AC_FAN_LABELS[v.S]:"",at:Date.now()};
 }catch(_){return null}
}

function normalizeName(value){return String(value).replace(/\.js$/i,"").replace(/\s+/g," ").trim().toLowerCase()}
async function readScript(scriptName){for(const manager of [FileManager.iCloud(),FileManager.local()]){const directory=manager.documentsDirectory();let files=[];try{files=manager.listContents(directory)}catch(_){}for(const file of files){if(normalizeName(file)!==normalizeName(scriptName)&&normalizeName(file)!==normalizeName(scriptName+".js"))continue;const path=manager.joinPath(directory,file);try{if(manager.isFileStoredIniCloud(path))await manager.downloadFileFromiCloud(path)}catch(_){}return manager.readString(path)}}throw new Error(scriptName+" が見つかりません")}


async function yosLightDirect(action){
  const tapo=importModule('リモコン/内部/Tapo共通');

  const remote=tapo.findRemote(r=>
    /ライト|light/i.test(String(r.nickname||'')) ||
    String(r.model||'').toLowerCase()==='light'
  );

  if(!remote)
    throw Error('照明リモコン未検出');

  const keys={
    on:['POWER ON','点灯'],
    off:['POWER OFF','消灯'],
    all:['全灯','All Lights'],
    bright:['BRIGHTNESS+','明るくする','明るい'],
    dark:['BRIGHTNESS-','暗くする','暗い'],
    night:['常夜灯','Night Light']
  };

  if(!keys[action])
    throw Error('未対応の照明操作: '+action);

  const key=tapo.findKey(remote,keys[action]);

  if(!key)
    throw Error('照明IRキー未検出: '+action);

  const client=await tapo.client();
  if(await client.fireBurst(remote.device_id,key.name,1)===false)throw Error("IR送信失敗");
}
async function runExisting(scriptName,action){if(scriptName===CONFIG.light.actionScript)return await yosLightDirect(action);const source=await readScript(scriptName);const fakeArgs={queryParameters:{action},shortcutParameter:null,widgetParameter:null,plainTexts:[],urls:[],fileURLs:[],images:[],notification:null};const fakeScript={name:()=>scriptName,complete:()=>{},setShortcutOutput:()=>{},setWidget:()=>{}};const fakeConfig={runsInApp:true,runsInWidget:false,runsWithSiri:false,runsInNotification:false};const AsyncFunction=Object.getPrototypeOf(async function(){}).constructor;await new AsyncFunction("args","Script","config",source)(fakeArgs,fakeScript,fakeConfig)}
function parseQuery(url){const output={},position=String(url).indexOf("?");if(position<0)return output;String(url).slice(position+1).split("&").forEach(pair=>{const sep=pair.indexOf("="),key=sep>=0?pair.slice(0,sep):pair,value=sep>=0?pair.slice(sep+1):"";output[decodeURIComponent(key)]=decodeURIComponent(value)});return output}

const TV_CURSOR_HOLD_ACTIONS=new Set(["left","right","up","down"]);
const TV_PAD_DIAGONALS={upLeft:["up","left"],upRight:["up","right"],downLeft:["down","left"],downRight:["down","right"]};
function validPadDirection(action){return TV_CURSOR_HOLD_ACTIONS.has(action)||Object.prototype.hasOwnProperty.call(TV_PAD_DIAGONALS,action)}
const TV_PAD_RATES={slow:245,normal:145,fast:80};
function cursorPadRate(label){return typeof label==="string"&&/^cursor:(slow|normal|fast)$/.test(label)?TV_PAD_RATES[label.slice(7)]:null}
function allowTVHoldStart(action,label,currentVideo){
 return cursorPadRate(label)!==null?validPadDirection(action):label==="cursor"?TV_CURSOR_HOLD_ACTIONS.has(action):label==="flick"?(TV_SEEK_ACTIONS.has(action)||!currentVideo&&["up","down"].includes(action)):TV_SEEK_ACTIONS.has(action);
}
const TV_HOLD_LEASE_MS=720,TV_CURSOR_REPEAT_MS=95,TV_HOLD_MIN_REST_MS=20
const FLICK_SEEK_REST_MS=150
// R23.14: experimental faster cadence only for positively identified YouTube playback.
function youtubeSeekProfile(state){return /(?:youtube\.com|youtu\.be|com\.google\.android\.youtube\.tv)/i.test(String(state?.uri||'')+' '+String(state?.source||''))}
function tvSeekInterval(elapsed,youtube=false){return youtube?(elapsed<500?140:elapsed<1500?95:65):(elapsed<1000?350:elapsed<2500?220:elapsed<4000?140:95)}
let tvHold=null,tvHoldPromise=Promise.resolve(),tvHoldBarrier=0,pendingCursorHold=null,cursorIntent=null;
function stopTVHold(session){
 if(tvHold&&(!session||tvHold.id===session)){const stopped=tvHold;tvHold=null;stopped.release()}
}
function renewTVHold(action,id,issued,label=""){
 const now=Date.now();
 const hold=tvHold;
 if(hold?.id!==id||hold.action!==action||now>=hold.expires||!Number.isSafeInteger(issued)||issued>now)return;
 if(issued+TV_HOLD_LEASE_MS>now){hold.expires=Math.max(hold.expires,issued+TV_HOLD_LEASE_MS);const rate=cursorPadRate(label);if(hold.padRate&&rate&&issued>=hold.rateIssued){hold.padRate=rate;hold.rateIssued=issued}}
}
function startTVHold(action,id,flick=false,issued=Date.now(),padRate=null){
 const isSeek=TV_SEEK_ACTIONS.has(action),iconSeek=isSeek&&!flick;
 if(!isSeek&&!(padRate?validPadDirection(action):TV_CURSOR_HOLD_ACTIONS.has(action)))return;
 const now=Date.now(),flickSeek=flick&&isSeek;
 if(flickSeek&&(issued>now||now-issued>=TV_HOLD_LEASE_MS))return;
 stopTVHold();
 const prior=tvHoldPromise;let release;const ended=new Promise(r=>{release=r});
 const hold={action,id,release,flick,flickSeek,padRate,rateIssued:issued,expires:(flickSeek||padRate?issued:now)+TV_HOLD_LEASE_MS};
 tvHold=hold;
 const active=()=>!homeClosed&&tvHold===hold&&Date.now()<hold.expires;
 tvHoldPromise=(async()=>{
  let seekSent=false,seekError=null,latency=0,failures=0,axis=0;
  const diagonal=padRate&&Object.prototype.hasOwnProperty.call(TV_PAD_DIAGONALS,action)?TV_PAD_DIAGONALS[action]:null;
  try{
   await prior;
   while(active()){
    // Check the active hold again immediately before each send.
    let sentAt=Date.now();
    try{await sonyAction(diagonal?diagonal[axis]:action,false,()=>{
     if(!active())return false;
     sentAt=Date.now();
     if(isSeek)seekSent=true;
     return true;
    });
    if(diagonal)axis=1-axis;
    latency=latency?latency*.75+(Date.now()-sentAt)*.25:Date.now()-sentAt;failures=0;
    }catch(error){
     if(isSeek||!hold.padRate||error?.retryable!==true||++failures>=3){if(cursorIntent?.id===id)cursorIntent=null;throw error}
     if(active())await Promise.race([sleep(150*failures),ended]);continue
    }
    // The working remote waits 150 ms AFTER each response and sends
    // no additional IRCC key when the finger is released.
    if(flickSeek&&active())await Promise.race([sleep(FLICK_SEEK_REST_MS),ended]);
    if(iconSeek&&active())await Promise.race([sleep(150),ended]);
    if(active()&&!isSeek){
     const rest=Math.max(TV_HOLD_MIN_REST_MS,Math.max(hold.padRate||TV_CURSOR_REPEAT_MS,hold.padRate?latency+TV_HOLD_MIN_REST_MS:0)-Math.max(0,Date.now()-sentAt));
     await Promise.race([sleep(rest),ended]);
    }
   }
  }catch(error){seekError=error}
  finally{
   if(tvHold===hold)tvHold=null;
   if(seekSent&&!flickSeek&&!iconSeek)try{await resumeFromSeek();if(!seekError&&!homeClosed)try{await web.evaluateJavaScript('nativeResult({"ok":true,"seekConfirmed":true})')}catch(_){}}catch(error){seekError=error}
  }
  if(seekError)await reportSeekError(seekError);
 })();
}
async function reportSeekError(error){
 if(!homeClosed)try{await web.evaluateJavaScript("nativeResult("+JSON.stringify({ok:false,message:String(error.message||error),seekResumeFailed:error.seekResumeFailed===true})+")")}catch(_){}
}
const LIGHT_HOLD_LEASE_MS=600
const LIGHT_HOLD_BURST=2
const LIGHT_HOLD_KEYS={bright:["BRIGHTNESS+","明るくする","明るい"],dark:["BRIGHTNESS-","暗くする","暗い"]}
let lightHoldAction=null,lightHoldToken=0,lightHoldLeaseUntil=0,lightHoldPromise=Promise.resolve(),lightHoldTransport=null
async function getLightHoldTransport(){
      if(lightHoldTransport)return lightHoldTransport;
      const tapo=importModule('リモコン/内部/Tapo共通');
      const remote=tapo.findRemote(r=>
        /ライト|light/i.test(String(r.nickname||'')) ||
        String(r.model||'').toLowerCase()==='light'
      );
      if(!remote)throw Error("照明未検出");
      const keys={
        bright:tapo.findKey(remote,[
          'BRIGHTNESS+','明るくする','明るい'
        ]),
        dark:tapo.findKey(remote,[
          'BRIGHTNESS-','暗くする','暗い'
        ])
      };
      if(!keys.bright||!keys.dark)
        throw Error("調光キー未検出");
      const client=await tapo.client();
      lightHoldTransport={remote,keys,client};
      return lightHoldTransport;
    }
function stopLightHold(){lightHoldAction=null;lightHoldLeaseUntil=0;lightHoldToken+=1}
function renewLightHold(action){if(lightHoldAction===action)lightHoldLeaseUntil=Date.now()+LIGHT_HOLD_LEASE_MS}
function startLightHold(action){
  if(!LIGHT_HOLD_KEYS[action])return
  stopLightHold();lightHoldAction=action;lightHoldLeaseUntil=Date.now()+LIGHT_HOLD_LEASE_MS;const token=lightHoldToken
  lightHoldPromise=(async()=>{try{while(lightHoldAction===action&&token===lightHoldToken&&Date.now()<lightHoldLeaseUntil){if(!await r11Dim(action))break;await web.evaluateJavaScript("nativeResult("+JSON.stringify({ok:true,lightLevel:r11Level()})+")");if(!r11Steps()||r11NativePct===null)break;await sleep(150)}}catch(error){r11NativePct=null;try{await web.evaluateJavaScript("nativeResult("+JSON.stringify({ok:false,lightLevel:r11Level(String(error))})+")")}catch(_){}}finally{if(token===lightHoldToken)stopLightHold()}})()
}

const r11LightKey="yos.remote.light.level.steps.v1";
let r11NativePct=null,r11NativePower=null;
function r11Steps(){try{const n=Keychain.contains(r11LightKey)?Number(Keychain.get(r11LightKey)):0;return Number.isInteger(n)&&n>=1&&n<=20?n:0}catch(_){return 0}}
function r11Level(error=""){return {steps:r11Steps(),pct:r11NativePct,powerLabel:r11NativePower,error}}
async function r11Dim(action){
 const steps=r11Steps(),known=steps&&r11NativePct!==null;
 const index=known?Math.round((100-r11NativePct)*steps/99):null;
 const next=known?Math.max(0,Math.min(steps,index+(action==="dark"?1:-1))):null;
 if(known&&next===index)return false;
 await yosLightDirect(action);
 if(known)r11NativePct=Math.max(1,Math.round(100-99*next/steps));
 return true;
}
async function r11LightAction(action,slot){
 if(action==="state")return r11Level();
 if(homeClosed)return r11Level();
 const n=Number(slot);
 if(action==="configure"&&/^(?:[1-9]|1[0-9]|20)$/.test(slot)){
  try{Keychain.set(r11LightKey,String(n));if(r11Steps()!==n)throw Error("readback");r11NativePct=null;return r11Level()}catch(_){return r11Level("段数を保存できませんでした")}
 }
 if(action==="relative"&&["-1","1"].includes(slot)){
  try{await r11Dim(n<0?"dark":"bright");return r11Level()}catch(_){return r11Level("調光を送信できませんでした")}
 }
 const steps=r11Steps();
 if(action!=="apply"||!steps||!/^(?:[1-9][0-9]?|100)$/.test(slot))return r11Level("調光段数を確認してください");
 try{
  await lightHoldPromise;
  const target=Math.round((100-n)*steps/99);
  if(r11NativePct===null){await yosLightDirect("all");r11NativePct=100;r11NativePower="全灯指示済み";await sleep(400)}
  let current=Math.round((100-r11NativePct)*steps/99);
  while(current!==target&&!homeClosed){await r11Dim(current<target?"dark":"bright");current=Math.round((100-r11NativePct)*steps/99);if(current!==target)await sleep(150)}
  return r11Level();
 }catch(_){r11NativePct=null;return r11Level("調光の送信に失敗しました")}

}

const FLOOR_HOST_KEY=CONFIG.floor.key
let floorClient=null,floorConnectedHost="",floorEpoch=0
function floorHost(){return Keychain.contains(FLOOR_HOST_KEY)?Keychain.get(FLOOR_HOST_KEY).trim():""}
function validateFloorHost(host){
  if(!/^\d{1,3}(?:\.\d{1,3}){3}$/.test(host))throw new Error("電球のIPv4アドレスを入力してください")
  const n=host.split(".").map(Number)
  if(n.some(x=>x>255)||!(n[0]===10||(n[0]===172&&n[1]>=16&&n[1]<=31)||(n[0]===192&&n[1]===168)))throw new Error("自宅LANのIPアドレスのみ使えます")
  return host
}
async function floorTransport(){
  const host=validateFloorHost(floorHost()),epoch=floorEpoch
  if(floorClient&&floorConnectedHost===host)return floorClient
  let tapo=null;
  for(const name of ["YOS Tapo H110 Core","リモコン/内部/Tapo共通"]){try{const m=importModule(name);if(typeof m?.clientForHost==="function"){tapo=m;break}}catch(_){}}
  if(!tapo)throw Error("ランプ接続モジュール未確認");
  const client=await tapo.clientForHost(host);
  if(!client||typeof client.query!=="function")throw Error("ランプ接続未確認");
  if(epoch!==floorEpoch||floorHost()!==host)throw Error("ランプ接続が変化しました");
  floorClient=client;floorConnectedHost=host
  return client
}
function floorData(raw){
  const r=raw&&raw.result||raw
  if(!r||typeof r!=="object"||typeof r.device_on!=="boolean")throw new Error("電球の状態を取得できません。接続方式やIPを確認してください")
  return {ready:true,on:!!r.device_on,brightness:Number(r.brightness)||1,brightnessKnown:typeof r.brightness==='number'&&Number.isInteger(r.brightness)&&r.brightness>=1&&r.brightness<=100,hue:Number(r.hue)||0,colorTemp:Number(r.color_temp)||0,model:String(r.model||"")}
}
async function floorDeadline(p,label,ms=6000){let timer;try{return await Promise.race([p,new Promise((_,reject)=>{timer=Timer.schedule(ms,false,()=>{floorEpoch++;floorClient=null;floorConnectedHost="";reject(Error(typeof label==="function"?label():label))})})])}finally{if(timer)timer.invalidate()}}
async function floorReadConnection(){
 const host=validateFloorHost(floorHost()),epoch=floorEpoch;const reused=!!floorClient&&floorConnectedHost===host;
 const read=async()=>{const client=await floorTransport();const data=floorData(await client.query({method:"get_device_info",params:null}));if(epoch!==floorEpoch||floorHost()!==host)throw Error("ランプ接続が変化しました");return {client,data}};
 try{return await read()}catch(e){if(epoch!==floorEpoch||floorHost()!==host)throw e;floorClient=null;floorConnectedHost="";if(!reused)throw e;return await read()}
}
async function readFloor(){
 if(!floorHost())return{ready:false};
 return (await floorDeadline(floorReadConnection(),"ランプ状態取得の時間切れ")).data
}
async function configureFloor(){
  const alert=new Alert();alert.title="フロアランプ接続";alert.message="Tapoアプリのフロアランプ → 設定 → デバイス情報で確認できる自宅LANのIPアドレスを入力。既存のTapo認証情報を使います。";alert.addTextField("例: 192.168.1.20",floorHost());alert.addAction("接続テストして保存");alert.addCancelAction("キャンセル")
  if(await alert.presentAlert()<0)return{ok:true,floor:floorHost()?await readFloor():{ready:false}}
  const newHost=validateFloorHost(alert.textFieldValue(0).trim())
  const oldHost=floorHost(),epoch=++floorEpoch;floorClient=null;floorConnectedHost=""
  let stage="module",status=null
  const phases={module:"通信モジュール読込",credentials:"認証情報確認",crypto:"暗号初期化",handshake1:"KLAP接続開始",verify:"KLAP認証照合",cookie:"セッション確認",handshake2:"KLAP認証確立",derive:"暗号鍵準備",encrypt:"要求暗号化",request:"状態取得要求",decrypt:"応答復号",state:"電球状態確認",legacy:"旧モジュール・通信段階不明"}
  const phase=(name,http)=>{if(epoch===floorEpoch&&Object.prototype.hasOwnProperty.call(phases,name)){stage=name;status=Number.isInteger(http)&&http>=100&&http<=599?http:null}}
  const message=()=> "接続失敗："+phases[stage]+(status!==null?"（HTTP "+status+"）":"")+"。既存設定は保持しました。"
  try{
    const probe=async()=>{
      let tapo=null
      for(const name of ["YOS Tapo H110 Core","リモコン/内部/Tapo共通"]){try{const m=importModule(name);if(typeof m?.clientForHost==="function"){tapo=m;break}}catch(_){}}
      if(!tapo)throw Error("module")
      phase("legacy",null)
      const client=await tapo.clientForHost(newHost,phase)
      if(!client||typeof client.query!=="function")throw Error("client")
      // A setup probe is read-only, with no retry or command replay.
      const raw=await client.query({method:"get_device_info",params:null},false)
      phase("state",null)
      return {client,data:floorData(raw)}
    }
    const {client,data}=await floorDeadline(probe(),message,35000)
    if(epoch!==floorEpoch||floorHost()!==oldHost||homeClosed)throw Error("changed")
    Keychain.set(FLOOR_HOST_KEY,newHost);floorClient=client;floorConnectedHost=newHost
    return {ok:true,floor:data}
  }catch(_){
    if(epoch===floorEpoch){floorEpoch++;floorClient=null;floorConnectedHost=""}
    const safe=message()
    if(!homeClosed){try{const notice=new Alert();notice.title="フロアランプ接続失敗";notice.message=safe;notice.addAction("閉じる");await notice.presentAlert()}catch(_){}}
    throw Error(safe)
  }
}
async function controlFloor(action,value){
  if(action==="configure")return configureFloor()
  if(action==="refresh")return{ok:true,floor:await readFloor()}
  const {client,data}=await floorDeadline(floorReadConnection(),"ランプ状態取得の時間切れ");
  if((action==="on"&&data.on)||(action==="off"&&!data.on))return {ok:true,floor:data};
  if(homeClosed)throw Error("画面終了");
  const numeric=Number(value)
  let params
  if(action==="on")params={device_on:true}
  else if(action==="off")params={device_on:false}
  else if(action==="brightness")params={device_on:true,brightness:Math.max(1,Math.min(100,Math.round(numeric)||1))}
  else if(action==="temp")params={device_on:true,color_temp:Math.max(2500,Math.min(6500,Math.round(numeric)||2700))}
  else if(action==="color")params={device_on:true,hue:Math.max(0,Math.min(359,Math.round(numeric)||0)),saturation:100,color_temp:0}
  else throw new Error("未対応のランプ操作："+action)
  await floorDeadline(client.query({method:"set_device_info",params},false),"ランプ送信結果未確認・自動再送なし");
  const after=await readFloor();
  if((action==="on"||action==="off")&&after.on!==(action==="on"))throw Error("ランプ状態未確認・自動再送なし");
  return{ok:true,floor:after}
}

const homeScenes=(()=>{const PREF_KEY='yos.home-scenes.presets.v1';
const MODES=['departure','arrival','sleep','wake','night','movie','relax','clean','focus'];
const LEGACY_MODES=['departure','arrival'];
const DEVICES=['tv','light','ac','floor'];
const CHOICES=['on','off','keep'];

function blank(){
  const row=()=>({tv:'keep',light:'keep',ac:'keep',floor:'keep'});
  return {schema:1,departure:row(),arrival:row(),sleep:row(),wake:row(),night:row(),movie:row(),relax:row(),clean:row(),focus:row()};
}
function validated(value){
  if(!value||value.schema!==1||typeof value!=='object')throw Error('保存形式が不正です');
  const next=blank();
  for(const mode of MODES){
    // Existing v1 settings contain only departure/arrival. Missing *new* scenes stay all-keep.
    // Do not rewrite Keychain until the user explicitly chooses Save.
    if(value[mode]===undefined&&!LEGACY_MODES.includes(mode))continue;
    if(!value[mode]||typeof value[mode]!=='object')throw Error('設定が不足しています');
    for(const device of DEVICES){
      if(!CHOICES.includes(value[mode][device]))throw Error('ON・OFF・維持以外の値は使えません');
      next[mode][device]=value[mode][device];
    }
  }
  return next;
}
function readPrefs(){
  if(!Keychain.contains(PREF_KEY))return blank();
  return validated(JSON.parse(Keychain.get(PREF_KEY)));
}
function savePrefs(value){
  const next=JSON.stringify(validated(value));
  const old=Keychain.contains(PREF_KEY)?Keychain.get(PREF_KEY):null;
  try{
    Keychain.set(PREF_KEY,next);
    if(Keychain.get(PREF_KEY)!==next)throw Error('設定の保存確認に失敗しました');
  }catch(e){
    if(old!==null){try{Keychain.set(PREF_KEY,old)}catch(_){}}
    throw e;
  }
}
function modeFromInput(){
  const raw=String(args.shortcutParameter||((args.queryParameters||{}).mode)||'').trim().toLowerCase();
  if(raw==='外出'||raw==='departure')return 'departure';
  if(raw==='帰宅'||raw==='arrival'||raw==='return')return 'arrival';
  if(raw==='就寝'||raw==='sleep'||raw==='bedtime')return 'sleep';
  if(raw==='起床'||raw==='wake'||raw==='morning')return 'wake';
  if(raw==='夜'||raw==='night')return 'night';
  if(raw==='映画'||raw==='movie')return 'movie';
  if(raw==='リラックス'||raw==='relax')return 'relax';
  if(raw==='掃除'||raw==='clean'||raw==='cleaning')return 'clean';
  if(raw==='集中'||raw==='focus')return 'focus';
  if(raw===''||raw==='remote'||raw==='リモコン')return 'remote';
  if(raw==='edit'||raw==='設定'||raw==='settings')return null;
  throw Error('指定できないモードです（外出・帰宅・就寝・起床・夜・映画・リラックス・掃除・集中・リモコン・設定）');
}
function tapoCore(){
  let last=null;
  for(const name of ['YOS Tapo H110 Core','リモコン/内部/Tapo共通']){
    try{return importModule(name)}catch(e){last=e}
  }
  throw Error('既存Tapo共通モジュールを読み込めません: '+String(last&&last.message||last));
}
async function tvPower(wanted){
  const hostKey='yos.bravia.scriptable.host',pskKey='yos.bravia.scriptable.psk';
  if(!Keychain.contains(hostKey)||!Keychain.contains(pskKey))throw Error('BRAVIA接続設定がありません');
  const host=String(Keychain.get(hostKey)).trim().replace(/^https?:\/\//,'').replace(/\/$/,'');
  const psk=Keychain.get(pskKey);
  if(!/^[a-zA-Z0-9.-]+(?::\d{1,5})?$/.test(host))throw Error('BRAVIA接続先の形式が不正です');
  async function rpc(method,params){
    const req=new Request('http://'+host+'/sony/system');
    req.method='POST';req.timeoutInterval=8;
    req.headers={'Content-Type':'application/json','X-Auth-PSK':psk};
    req.body=JSON.stringify({method,params,id:1,version:'1.0'});
    const data=JSON.parse(await req.loadString());
    if(data.error)throw Error('BRAVIA応答エラー: '+JSON.stringify(data.error));
    return data.result;
  }
  const status=(await rpc('getPowerStatus',[]))?.[0]?.status;
  if(status!=='active'&&status!=='standby')throw Error('BRAVIAの電源状態が不明なため送信しません');
  if((status==='active')===wanted)return '既に指定状態';
  await rpc('setPowerStatus',[{status:wanted}]);
  return '操作を送信';
}

async function lightPower(core,wanted){
  await yosLightDirect(wanted?"on":"off");
  return "操作を送信（赤外線）";
}
function findBooleanPower(v){
  if(!v||typeof v!=='object')return null;
  if(typeof v.device_on==='boolean')return v.device_on;
  for(const child of Object.values(v)){const result=findBooleanPower(child);if(result!==null)return result}
  return null;
}
async function floorPower(core,wanted){
  const key='yos.tapo.floor.local-host';
  if(!Keychain.contains(key))throw Error('フロアランプの接続先がありません');
  const host=String(Keychain.get(key)).trim();
  if(!/^(?:\d{1,3}\.){3}\d{1,3}$/.test(host))throw Error('フロアランプのIP形式が不正です');
  const client=await core.clientForHost(host);
  const state=findBooleanPower(await client.query({method:'get_device_info',params:null}));
  if(state===null)throw Error('ランプの電源状態が不明なため送信しません');
  if(state===wanted)return '既に指定状態';
  await client.query({method:'set_device_info',params:{device_on:wanted}});
  return '操作を送信';
}
function objects(value,out){
  if(Array.isArray(value))for(const v of value)objects(v,out);
  else if(value&&typeof value==='object'){out.push(value);for(const v of Object.values(value))objects(v,out)}
  return out;
}
function sleep(ms){
  return new Promise((resolve,reject)=>{
    if(typeof Timer!=='undefined'&&typeof Timer.schedule==='function'){Timer.schedule(ms/1000,false,resolve);return}
    if(typeof setTimeout==='function'){setTimeout(resolve,ms);return}
    reject(Error('エアコン停止の再送タイマーを使えません'));
  });
}
async function acPower(core,wanted){
  const remote=core.findRemote(r=>String(r.model||'').toUpperCase()==='AC'||/エアコン|air.?con/i.test(String(r.nickname||'')));
  if(!remote)throw Error('既存エアコンリモコンが見つかりません');
  const client=await core.client();
  const raw=await client.query({method:'control_child',params:{device_id:remote.device_id,requestData:{method:'get_device_info',params:null}}});
  const info=objects(raw,[]).find(x=>typeof x.ac_status==='string'||typeof x.on==='boolean')||null;
  if(!info)throw Error('エアコンの運転状態が不明なため送信しません');
  const s={};
  if(typeof info.ac_status==='string')for(const item of info.ac_status.split('_')){
    const m=String(item).match(/^([PMTSD])(-?\d+)$/);
    if(m)s[m[1]]=Number(m[2]);
  }
  for(const [key,field] of [['P','on'],['M','ac_mode'],['T','current_temp'],['S','wind_speed'],['D','wind_direct']]){
    if(!Number.isFinite(s[key])&&info[field]!=null)s[key]=Number(info[field]);
  }
  if(!Number.isFinite(s.P)||!Number.isFinite(s.M))throw Error('エアコンの電源・運転モードが不明なため送信しません');
  // Tapo's cached IR status is not a physical power sensor: always send the requested AC state.
  function clamp(n,min,max,fallback){return Number.isFinite(n)?Math.max(min,Math.min(max,n)):fallback}
  const payload={power:wanted,on:wanted,mode:s.M,temp:clamp(s.T,18,30,26),wind_speed:clamp(s.S,0,4,0),wind_direct:clamp(s.D,0,6,6)};
  await client.controlAc(remote.device_id,payload);
  if(!wanted){
    // This home's SHARP AC previously needed two OFF commands 1.2s apart.
    await sleep(1200);
    await client.controlAc(remote.device_id,payload);
  }
  return wanted?'運転モードを維持してON送信':'停止コマンドを2回送信';
}
async function execute(mode,prefs,canContinue=()=>true){
  const coreNeeded=DEVICES.some(device=>device!=='tv'&&prefs[mode][device]!=='keep');
  let core=null,coreError=null;
  if(coreNeeded){try{core=tapoCore()}catch(e){coreError=e}}
  const results=[];
  for(const device of DEVICES){
    if(!canContinue()){results.push({device,choice:prefs[mode][device],status:'中止'});continue;}
    const choice=prefs[mode][device];
    if(choice==='keep'){results.push({device,choice,status:'維持'});continue}
    if(device!=='tv'&&coreError){results.push({device,choice,status:'エラー',detail:String(coreError.message||coreError)});continue}
    try{
      const wanted=choice==='on';
      let detail='';
      if(device==='tv')detail=await tvPower(wanted);
      else if(device==='light')detail=await lightPower(core,wanted);
      else if(device==='ac')detail=await acPower(core,wanted);
      else detail=await floorPower(core,wanted);
      results.push({device,choice,status:'送信',detail});
    }catch(e){
      results.push({device,choice,status:'エラー',detail:String(e.message||e)});
    }
  }
  return results;
}

return {MODES,readPrefs,savePrefs,validated,execute};})();
let homeQueued=false,homeReadQueued=false,homeClosed=false,homeSeen=0;
function unifiedSlots(allow,presets){
 function cleanHomeURL(raw){
 if(typeof raw!=="string")return "";const s=raw.trim();
 if(!s||s.length>2048||/[\s\\\x00-\x1f\x7f]/.test(s))return "";
 const m=/^https?:\/\/([A-Za-z0-9.-]+)(?::([0-9]{1,5}))?(?=[/?#]|$)/i.exec(s);
 if(!m||m[1].length>253||m[2]&&(Number(m[2])<1||Number(m[2])>65535))return "";
 const host=m[1].replace(/\.$/,"");
 if(!host||!host.split(".").every(p=>/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(p)))return "";
 return s;
}
 const defaults=["back","home","quick","input","volumeDown","mute","volumeUp","stop"];
 const newKeys=[...["day","night","movie"].map(id=>({kind:"preset",id})),{kind:"local",id:"audio"}];
 const scenes=["departure","arrival","sleep","wake","night","movie","relax","clean","focus"];
 const icons=["default","power","home","tv","sun","moon","lamp","snow","play","stop","volume","star","film","bolt","shortcut"];
 const safeText=(v,n)=>typeof v==="string"&&v.length>0&&v.length<=n&&v.trim()===v&&!/[\x00-\x1f\x7f]/.test(v);
 const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
 function clean(x){
  if(x===null)return null;if(!x||typeof x!=="object"||Array.isArray(x))throw Error("invalid slot");
  const o={kind:x.kind};
  if(x.kind==="remote"){if(!own(allow,x.device)||!allow[x.device].includes(x.action))throw Error("invalid command");o.device=x.device;o.action=x.action}
  else if(x.kind==="app"){if(!safeText(x.title,60))throw Error("invalid app");o.title=x.title}
  else if(x.kind==="shortcut"){if(!safeText(x.name,100))throw Error("invalid shortcut");o.name=x.name}
  else if(x.kind==="url"){const url=cleanHomeURL(x.url);if(!url||!safeText(x.title,64))throw Error("invalid link");o.title=x.title;o.url=url}
  else if(x.kind==="scene"){if(!scenes.includes(x.mode))throw Error("invalid scene");o.mode=x.mode}
  else if(x.kind==="preset"){if(!presets.includes(x.id))throw Error("invalid preset");o.id=x.id}
  else if(x.kind==="feature"){if(!["hdmi1","hdmi2","hdmi3","hdmi4","broadcast"].includes(x.id))throw Error("invalid feature");o.id=x.id}
  else if(x.kind==="local"){if(!["audio","presets","guide","saved","editor","homeControl","mediaBookmarks","mediaVideos"].includes(x.id))throw Error("invalid local screen");o.id=x.id}
  else throw Error("invalid kind");
  if(x.color!==undefined){if(!["sand","sky","mint","lilac","rose","cyan","orange","coral","indigo","slate"].includes(x.color))throw Error("invalid color");o.color=x.color}
  if(x.label!==undefined){if(!safeText(x.label,24))throw Error("invalid label");o.label=x.label}
  if(x.icon!==undefined){if(!icons.includes(x.icon))throw Error("invalid icon");o.icon=x.icon}
  return o;
 }
 function validate(x){
  if(!x||x.schema!==1||!Array.isArray(x.upper)||![8,12,20,25,30].includes(x.upper.length)||!Array.isArray(x.lower)||x.lower.length<8||x.lower.length>60||typeof x.seeded!=="boolean")throw Error("invalid layout");
  const old=x.upper.length<20,upper=x.upper.map(clean),lower=x.lower.map(clean);
  if(upper.length===8)upper.push(...["rewind","play","pause","fastForward"].map(action=>({kind:"remote",device:"tv",action})));
  if(old){
   for(const id of ["presets","guide"]){const free=lower.indexOf(null);if(lower.some(x=>x?.kind==="local"&&x.id===id))continue;if(free>=0)lower[free]={kind:"local",id};else if(lower.length<48)lower.push({kind:"local",id})}
   upper.push(...newKeys.map(k=>[...upper,...lower].some(q=>q?.kind===k.kind&&q?.id===k.id)?null:k),null,null,null,null);
  }
  if(upper.length===20){
   const extras=[{kind:"remote",device:"tv",action:"power"},{kind:"remote",device:"tv",action:"menu"},{kind:"local",id:"editor"},{kind:"local",id:"guide"}];
   for(const entry of extras){const same=x=>x?.kind===entry.kind&&(x?.id||x?.action)===(entry.id||entry.action);
    const existing=upper.find(x=>same(x)||false);
    const j=lower.findIndex(same);
    if(!existing&&j>=0&&entry.id==="guide"){upper.push(lower[j]);lower[j]=null}
    else upper.push(existing||j>=0?null:entry);
   }
   upper.push(null);
  }
  while(upper.length<30)upper.push(null);
  if(x.flexRows!==true){
   const n=x.cols===5?5:4,input=lower.splice(0);
   for(let i=0;i<input.length;i+=n){const row=input.slice(i,i+n);while(row.length<5)row.push(null);lower.push(...row)}
  }
  if(lower.length<10||lower.length%5!==0||lower.length>60)throw Error("invalid lower rows");
  if(x.inputShortcuts!==true&&![...upper,...lower].some(v=>v?.kind==="feature"&&v.id==="hdmi3")){
   const i=lower.findIndex((v,index)=>v===null&&index%5!==4);
   if(i>=0)lower[i]={kind:"feature",id:"hdmi3"};else if(lower.length<60)lower.push({kind:"feature",id:"hdmi3"},null,null,null,null);
  }
  return {schema:1,upper,lower,seeded:x.seeded,flexRows:true,inputShortcuts:true};
 }
 function initial(old){return validate({schema:1,upper:defaults.map((a,i)=>({kind:"remote",device:"tv",action:allow.tv.includes(old?.slots?.[i])?old.slots[i]:a})),lower:Array(8).fill(null),seeded:false})}
 function load(raw,old){return raw===null?initial(old):validate(JSON.parse(raw))}
 function seed(state,apps){let o=validate(state);if(o.seeded)return o;let names=apps.filter(a=>safeText(a?.title,60)).map(a=>a.title);let uniq=names.filter((n,i)=>names.indexOf(n)===i&&names.lastIndexOf(n)===i);if(!uniq.length)return o;for(const title of uniq){if(o.lower.some(x=>x?.title===title))continue;const free=o.lower.findIndex((x,i)=>x===null&&i%5!==4);const item={kind:"app",title};if(free>=0)o.lower[free]=item;else if(o.lower.length<60)o.lower.push(item,null,null,null,null);else break;}o.seeded=true;return validate(o)}
 function at(o,r){if(!r||!["upper","lower"].includes(r.area)||!Number.isInteger(r.index)||r.index<0||r.index>=o[r.area].length)throw Error("invalid position");return o[r.area]}
 function replace(state,r,x){let o=validate(state);at(o,r)[r.index]=clean(x);o.seeded=true;return o}
 function swap(state,a,b){let o=validate(state),aa=at(o,a),bb=at(o,b);[aa[a.index],bb[b.index]]=[bb[b.index],aa[a.index]];o.seeded=true;return o}
 function append(state){let o=validate(state);if(o.lower.length>=60)throw Error("full");o.lower.push(null,null,null,null,null);o.seeded=true;return o}
 function dispatch(x,ctx){if(ctx.editing||ctx.busy||ctx.closed||!ctx.explicit)return null;let o=clean(x);if(o===null)return null;
  if(o.kind==="remote")return {device:o.device,action:o.action};
  if(o.kind==="feature")return {device:"tvFeature",action:o.id};
  if(o.kind==="app"){let found=ctx.apps.filter(a=>a.title===o.title);if(found.length!==1||!Number.isSafeInteger(found[0].index)||found[0].index<0)return null;return {device:"tvApps",action:"launchByTitle",title:o.title}}
  if(o.kind==="shortcut")return {device:"home",action:"launchShortcut",name:o.name};
  if(o.kind==="scene")return {device:"home",action:"run",slot:o.mode};
  if(o.kind==="preset")return ctx.savedPresets.includes(o.id)?{device:"picture",action:"load",slot:o.id}:null;
  return null;
 }
 return {clean,validate,initial,load,seed,replace,swap,append,dispatch,icons};
}
function homeLayoutStore(core,kc){
 const key="yos.remote.home.layout.v8", legacyV7="yos.remote.home.layout.v7", legacyV6="yos.remote.home.layout.v6", legacyV5="yos.remote.home.layout.v5", legacyV4="yos.remote.home.layout.v4", legacyV3="yos.remote.home.layout.v3", legacy="yos.remote.home.layout.v2", roles=["tap","up","down","left","right"];
 function flick(x){if(!x||!["top","middle","bottom","controls","media","keys","volume","quick","end"].includes(x.pad)||!x.flick||!roles.every(r=>x.flick[r]==="auto"||(yosSlotAllow.tv.includes(x.flick[r])&&!["on","off","brightnessDown","brightnessUp","sharpnessDown","sharpnessUp","contrastDown","contrastUp"].includes(x.flick[r]))))throw Error("不正なフリック設定");const result={pad:x.pad,flick:Object.fromEntries(roles.map(r=>[r,x.flick[r]]))};if(x.bars!==undefined){if(!["default","top","middle","bottom","controls","media","keys","volume","quick","end"].includes(x.bars))throw Error("画質バー位置不正");if(x.bars!=="default")result.bars=x.bars}if(x.textEntry!==undefined){if(typeof x.textEntry!=="string"||(!["default","top","middle","bottom","controls","media","keys","volume","quick","end","after-last"].includes(x.textEntry)&&!/^between-(?:(?:controls|media|keys|volume|quick)-1|end-(?:[1-9]|1[0-9]))$/.test(x.textEntry)))throw Error("文字入力位置不正");if(x.textEntry!=="default")result.textEntry=x.textEntry}if(x.padBetween!==undefined){if(typeof x.padBetween!=="string"||! /^(?:after-last|after-search|between-(?:(?:controls|media|keys|volume|quick)-1|end-(?:[1-9]|1[0-9])))$/.test(x.padBetween))throw Error("パッド行間の位置不正");result.padBetween=x.padBetween}if(x.padRows!==undefined){if(![2,3].includes(x.padRows))throw Error("フリック高さ不正");result.padRows=x.padRows}return result}
 function validate(x){if(x?.schema!==2)throw Error("不正な設定形式");return {schema:2,layout:core.validate(x.layout),flick:flick(x.flick)}}
 function read(){const from=kc.contains(key)?key:kc.contains(legacyV7)?legacyV7:kc.contains(legacyV6)?legacyV6:kc.contains(legacyV5)?legacyV5:kc.contains(legacyV4)?legacyV4:kc.contains(legacyV3)?legacyV3:kc.contains(legacy)?legacy:null;if(!from)return {raw:null,value:null};const raw=kc.get(from);if(typeof raw!=="string"||raw.length>32000)throw Error("設定破損・変更しません");const candidate=JSON.parse(raw);
  const slots=candidate?.layout?.upper;
  if(from===legacyV3&&Array.isArray(slots)&&slots.length===12&&["prev","play","pause","next"].every((a,i)=>{const slot=slots[8+i];return slot?.kind==="remote"&&slot.device==="tv"&&slot.action===a&&!slot.label&&!slot.icon})){
   slots[8].action="rewind";slots[11].action="fastForward";
  }
  return {raw,value:validate(candidate)}}
 function save(base,next){const old=read(),previous=kc.contains(key)?old.raw:null;if(old.raw!==base)throw Error("設定が変更されています。読み直してください");const value=validate(next),persisted=value.layout.upper.slice(25).every(x=>x===null)?{...value,layout:{...value.layout,upper:value.layout.upper.slice(0,25)}}:value,raw=JSON.stringify(persisted);if(raw.length>32000)throw Error("設定が大きすぎます");
  try{kc.set(key,raw);if(kc.get(key)!==raw)throw Error("保存読戻し失敗")}catch(e){try{if(previous===null){if(kc.contains(key))kc.remove(key);if(kc.contains(key))throw Error("restore")}else{kc.set(key,previous);if(kc.get(key)!==previous)throw Error("restore")}}catch(_){throw Error("保存失敗・復旧未確認。再読込してください")}throw Error("保存失敗・旧設定を保持")}
  return {raw,value}
 }
 return {read,save,validate};
}
const homeLayoutNative=homeLayoutStore(unifiedSlots(yosSlotAllow,yosSlotPresets),Keychain);
async function executeHomeSlot(request,record,core,deps){
 const pos=request?.pos;if(!pos||!["upper","lower"].includes(pos.area)||!Number.isInteger(pos.index)||pos.index<0||pos.index>=(pos.area==="upper"?30:60))throw Error("不正な位置");
 const slot=core.clean(request.slot);if(slot===null||deps.closed())throw Error("未登録または画面終了");
 if(record.raw!==request.base)throw Error("配置変更・再読込してください");
 const saved=record.value?.layout;
 if(saved){const initialApp=!saved.seeded&&pos.area==="lower"&&slot.kind==="app"&&saved.lower[pos.index]==null;if(!initialApp&&JSON.stringify(saved[pos.area][pos.index])!==JSON.stringify(slot))throw Error("登録内容が一致しません")}
 else if(!((pos.area==="upper"&&slot.kind==="remote"&&slot.device==="tv"&&!["pictureOff","on","off","brightnessDown","brightnessUp","sharpnessDown","sharpnessUp","contrastDown","contrastUp"].includes(slot.action))||(pos.area==="upper"&&pos.index>=12&&JSON.stringify(core.initial(null).upper[pos.index])===JSON.stringify(slot)&&slot.kind==="preset")||(pos.area==="lower"&&slot.kind==="app")||(pos.area==="lower"&&slot.kind==="feature"&&JSON.stringify(core.initial(null).lower[pos.index])===JSON.stringify(slot))))throw Error("先に配置を保存してください");
 let apps=[];if(slot.kind==="app")apps=await deps.apps();
 if(deps.closed())throw Error("画面終了");
 const r=core.dispatch(slot,{explicit:true,editing:false,busy:false,closed:false,apps,savedPresets:deps.presets()});
 if(!r)throw Error("現在使用できない操作です");
 return await deps.execute(r);
}

function m3KC(k){return Keychain.contains(k)?String(Keychain.get(k)||"").trim():""}
function m3Module(){for(const n of ["リモコン/内部/Tapo共通","YOS Tapo H110 Core"]){try{const m=importModule(n);if(m&&typeof m.client==="function")return m}catch(_){}}throw Error("Tapo接続未確認")}
function m3Host(h){if(!/^\d{1,3}(?:\.\d{1,3}){3}$/.test(h))throw Error("接続先未確認");const p=h.split(".").map(Number);if(p.some(x=>x>255)||!(p[0]===10||p[0]===172&&p[1]>=16&&p[1]<=31||p[0]===192&&p[1]===168))throw Error("LAN接続先未確認");return h}
async function m3TV(method,params=[]){const host=m3Host(m3KC("yos.bravia.scriptable.host").replace(/^https?:\/\//i,"").replace(/\/$/,""));const psk=m3KC("yos.bravia.scriptable.psk");if(!psk)throw Error("テレビ設定未確認");const q=new Request("http://"+host+"/sony/system");q.method="POST";q.timeoutInterval=5;q.headers={"Content-Type":"application/json","X-Auth-PSK":psk};q.body=JSON.stringify({method,params,id:1,version:"1.0"});const data=JSON.parse(await q.loadString());if(q.response?.statusCode!==200||data.error||!Array.isArray(data.result))throw Error("テレビ応答未確認");return data.result}
function m3Walk(v,a=[]){if(Array.isArray(v))for(const x of v)m3Walk(x,a);else if(v&&typeof v==="object"){a.push(v);for(const x of Object.values(v))m3Walk(x,a)}return a}
async function m3Read(id){
 if(id==="light")return {state:"unknown",source:"赤外線・実状態未計測"};
 if(id==="tv"){const v=(await m3TV("getPowerStatus"))[0]?.status;if(v!=="active"&&v!=="standby"&&v!=="off")throw Error("テレビ状態不明");return {state:v==="active"?"on":"off",source:"実測"}}
 if(id==="floor"){const {client,data}=await floorDeadline(floorReadConnection(),"ランプ状態取得の時間切れ");return {state:data.on?"on":"off",source:"実測",client}}
 const m=m3Module();
 if(id!=="ac")throw Error("対象外");
 const map=m.getMap();if(!Array.isArray(map))throw Error("機器設定未確認");const matches=map.filter(r=>String(r.model||"").toUpperCase()==="AC"||/エアコン|air.?con/i.test(String(r.nickname||"")));if(matches.length!==1||!matches[0].device_id)throw Error("エアコンを一意に特定できません");
 const device=matches[0].device_id,client=await m.client();const raw=await client.query({method:"control_child",params:{device_id:device,requestData:{method:"get_device_info",params:null}}});const candidates=m3Walk(raw).filter(x=>typeof x.ac_status==="string");if(candidates.length!==1)throw Error("ハブ状態不明");
 const values={};for(const part of candidates[0].ac_status.split("_")){const match=part.match(/^([PMTSD])(-?\d+)$/);if(match){if(Object.hasOwn(values,match[1]))throw Error("ハブ状態重複");values[match[1]]=Number(match[2])}}
 if(![0,1].includes(values.P))throw Error("ハブ電源状態不明");
 return {state:values.P?"on":"off",source:"ハブ記録",temperature:Number.isFinite(values.T)?values.T:null,values,device,client}
}
function m3Public(id,value){return {id,state:value.state,source:value.source,temperature:value.temperature??null,at:Date.now()}}
async function m3ReadBounded(id){
 let cancel=()=>{};
 try{return await Promise.race([m3Read(id),new Promise((_,reject)=>{
  const expire=()=>reject(Error("状態取得の時間切れ"));
  if(typeof Timer!=='undefined'&&typeof Timer.schedule==='function'){
   const timer=Timer.schedule(6000,false,expire);cancel=()=>timer.invalidate();
  }else{const timer=setTimeout(expire,6000);cancel=()=>clearTimeout(timer)}
 })])}
 finally{cancel()}
}
async function m3Snapshot(ids=["tv","light","ac","floor"]){return await Promise.all(ids.map(async id=>{try{return m3Public(id,await m3ReadBounded(id))}catch(_){return m3Public(id,{state:"unknown",source:"応答なし"})}}))}
async function m3Change(id,want,seen){
 if(homeClosed)throw Error("画面終了");
 if(id==="light"){if(!["on","off"].includes(want))throw Error("照明は点灯・消灯を明示してください");await runExisting(CONFIG.light.actionScript,want);return "照明に指示送信・実状態未確認"}
 const before=await m3ReadBounded(id);if(!["on","off"].includes(before.state))throw Error("電源状態未確認");
 if(seen&&seen!==before.state)throw Error("状態が変化しました。再確認してください");
 const target=want==="toggle"?(before.state==="on"?"off":"on"):want;
 if(!["on","off"].includes(target))throw Error("不正な操作");
 if(before.state===target)return "既に指定状態・送信なし";
 if(homeClosed)throw Error("画面終了");
 const on=target==="on";
 if(id==="tv")await m3TV("setPowerStatus",[{status:on}]);
 else if(id==="floor"){await floorDeadline(before.client.query({method:"set_device_info",params:{device_on:on}},false),"ランプ送信結果未確認・自動再送なし");const after=await readFloor();if(!after.ready||after.on!==on)throw Error("ランプ状態未確認・自動再送なし")}
 else if(id==="ac"){const v=before.values;if(![v.M,v.T,v.S,v.D].every(Number.isInteger)||v.T<18||v.T>30||v.M<0||v.M>10||v.S<0||v.S>4||v.D<0||v.D>6)throw Error("エアコンの設定を保持できないため停止");await before.client.controlAc(before.device,{power:on,on,mode:v.M,temp:v.T,wind_speed:v.S,wind_direct:v.D})}
 else throw Error("対象外");
 return "指示送信・再取得";
}
async function m3PowerNative(item){
 const kind=item.action;
 if(kind==="powerRead")return {ok:true,home:true,kind,powerStates:await m3Snapshot(),message:""};
 let msg="",ok=true,ids=[];try{
  const x=JSON.parse(item.slot);if(!x||!["tv","light","ac","floor","all"].includes(x.id))throw Error("対象外");
  ids=x.id==="all"?["tv","ac","floor"]:[x.id];
  if(x.id==="all"){if(!["on","off"].includes(x.want))throw Error("一括操作不正");const rows=[];for(const id of ["tv","ac","floor"]){if(homeClosed)break;try{rows.push(await m3Change(id,x.want,null))}catch(_){ok=false;rows.push("未確認・停止")}}msg="一括操作 "+rows.length+"件確認／照明は状態未確認のため対象外"}
  else msg=await m3Change(x.id,x.want,x.seen||null);
 }catch(e){ok=false;msg=String(e.message||e)}
 return {ok,home:true,kind,powerStates:await m3Snapshot(ids),message:msg};
}

async function homeNative(item){
 const kind=item.action;
 if(homeClosed)throw Error("画面終了");
 stopTVHold();stopLightHold();await Promise.allSettled([tvHoldPromise,lightHoldPromise]);
 if(homeClosed)throw Error("画面終了");
 if(kind==="powerRead"||kind==="powerSet")return await m3PowerNative(item);
 if(kind==="layoutRun"){
  if(typeof item.slot!=="string"||item.slot.length>66000)throw Error("不正な配置操作");
  const request=JSON.parse(item.slot),record=homeLayoutNative.read();
  const result=await executeHomeSlot(request,record,unifiedSlots(yosSlotAllow,yosSlotPresets),{
    closed:()=>homeClosed,apps:yosTVGetApps,presets:()=>PICTURE_PRESET_KEYS.filter(k=>Keychain.contains(PICTURE_PRESET_PREFIX+k)),
    execute:async r=>{
     if(homeClosed)throw Error("画面終了");
     if(r.device==="tvFeature"){const result=r.action==="broadcast"?await quickTVTuner():await quickHDMI(Number(r.action.slice(-1)),()=>!homeClosed);return {ok:true,message:result.message,tvExtra:result.message}}
     if(r.device==="tv"){if(["on","off","brightnessDown","brightnessUp","sharpnessDown","sharpnessUp","contrastDown","contrastUp"].includes(r.action)){const message=await widgetCommand("tv",r.action);return {ok:true,message}}await sendTVAction(r.action);return {ok:true,mode:await inferMode(),flickMode:videoState?"video":"navigation"}}
     if(r.device==="light"){r11NativePct=null;await runExisting(CONFIG.light.actionScript,r.action);return {ok:true}}
     if(r.device==="ac"){await runExisting(CONFIG.ac.actionScript,r.action);return {ok:true,ac:await readACSummary()}}
     if(r.device==="floor")return controlFloor(r.action,"");
     if(r.device==="tvApps"){const matches=yosTVApps.map((a,index)=>({...a,index})).filter(a=>a.title===r.title);if(matches.length!==1)throw Error("アプリを一意に特定できません");return yosTVMediaAction("launch",String(matches[0].index))}
     if(r.device==="picture")return {ok:true,picture:await pictureLoad(r.slot)};
     if(r.device==="home"&&r.action==="launchShortcut"){if(typeof Safari==="undefined"||typeof Safari.open!=="function")throw Error("ショートカット起動不可");Safari.open("shortcuts://run-shortcut?name="+encodeURIComponent(r.name));return {ok:true,message:"登録済みショートカットの起動を依頼しました"}}
     if(r.device==="home"&&["run","sleep"].includes(r.action))return homeNative({action:r.action,slot:r.slot});
     throw Error("未対応の操作");
    }
  });
  return {...result,home:true,kind};
 }
 if(kind==="layoutLoad")return {ok:true,home:true,kind,record:homeLayoutNative.read(),message:"配置を読み込みました"};
 if(kind==="layoutSave"){
  if(typeof item.slot!=="string"||item.slot.length>66000)throw Error("設定サイズ不正");
  const x=JSON.parse(item.slot);if(!x||!(x.base===null||typeof x.base==="string"))throw Error("設定不正");
  return {ok:true,home:true,kind,record:homeLayoutNative.save(x.base,x.next),message:"配置を保存しました"};
 }
 if(kind==="load")return {ok:true,home:true,kind,prefs:homeScenes.readPrefs(),message:"設定を読み込みました"};
 if(kind==="save"){
  const x=JSON.parse(item.slot);
  if(!x||typeof x!=="object"||JSON.stringify(homeScenes.readPrefs())!==JSON.stringify(homeScenes.validated(x.base)))throw Error("保存済み設定が変更されています。読み直してください");
  const key="yos.home-scenes.presets.v1",old=Keychain.contains(key)?Keychain.get(key):null;
  try{homeScenes.savePrefs(x.next)}catch(e){if(old===null&&Keychain.contains(key))Keychain.remove(key);throw e}
  return {ok:true,home:true,kind,prefs:homeScenes.readPrefs(),message:"設定を保存しました。家電は操作していません"};
 }
 if(kind==="sleep")return homeNative({action:"run",slot:"sleep"});
 if(kind!=="run"||!homeScenes.MODES.includes(item.slot))throw Error("不正な生活モード");
 const rows=await homeScenes.execute(item.slot,homeScenes.readPrefs(),()=>!homeClosed);
 const sent=rows.filter(x=>x.status==="送信").length,failed=rows.filter(x=>x.status==="エラー").length,stopped=rows.filter(x=>x.status==="中止").length;
 return {ok:!failed&&!stopped,home:true,kind,message:sent+"件 指示送信 / "+failed+"件 エラー / "+stopped+"件 中止"+(!sent&&!failed&&!stopped?"（全て維持）":"。物理状態は未確認")};
}
let videoState=null,videoNavigationUntil=0,videoStateRevision=0,modeRead=null;
const VIDEO_SIGNAL_GRACE_MS=3500;
function videoFromBRAVIA(app,content,previous,now=Date.now()){
 if(hasNavigationStatus(app))return null;
 const info=content?.result?.[0];
 if(!info||typeof info!=="object"){
  // Failed polls are not evidence that the screen has changed.
  return previous&&now-previous.observedAt<=VIDEO_SIGNAL_GRACE_MS?previous:null;
 }
 const uri=String(info.uri||""),source=String(info.source||"");
 const state=String(info.playbackStatus||info.playbackState||info.status||"").toLowerCase();
 const type=String(info.contentType||info.mediaType||"").toLowerCase();
 const hasState=["playing","paused","pause","buffering","seeking","fastforward","rewind"].includes(state);
 const noVideo=["stopped","idle","ended","none"].includes(state)||["audio","music","photo","image"].includes(type);
 if(noVideo||/^(tv|cec):/i.test(uri)||/^(tv|cec):/i.test(source))return null;
 if(/(^|:)extinput(?::|$)/i.test(uri)||/(^|:)extinput(?::|$)/i.test(source)){
  // HDMI input alone does not expose the playback screen of the source device.
  if(!hasState)return null;
 }else if(!hasState&&type!=="video"&&!(Number(info.durationSec??info.duration)>0&&uri))return null;
 const same=previous&&previous.uri===uri&&previous.source===source;
 return {uri,source,observedAt:now,paused:["paused","pause"].includes(state)||(!hasState&&same&&previous.paused)||false};
}
function refreshRemoteMode(){
 if(modeRead)return modeRead;
 const revision=videoStateRevision;
 modeRead=(async()=>{
  const [app,content]=await Promise.all([
   sonyJSON("appControl","getApplicationStatusList",1.5).catch(()=>null),
   sonyJSON("avContent","getPlayingContentInfo",1.5).catch(()=>null)
  ]);
  if(revision===videoStateRevision){
   const wasVideo=Boolean(videoState);
   videoState=Date.now()<videoNavigationUntil?null:videoFromBRAVIA(app,content,videoState);
   if(wasVideo!==Boolean(videoState)&&tvHold&&!TV_SEEK_ACTIONS.has(tvHold.action)&&!tvHold.flick&&!tvHold.padRate)stopTVHold();
  }
  const mode=legacyMode(app,content);
  return {ok:true,mode,flickMode:videoState?"video":"navigation"};
 })().finally(()=>{modeRead=null});
 return modeRead;
}
function homeFlickAction(mode,dir){
 if(!["up","down","left","right","tap"].includes(dir))return null;
 if(mode!=="video")return dir==="tap"?"confirm":dir;
 return {left:"rewind",right:"fastForward",tap:"playPause"}[dir]||(modeState.mode==="hybrid"?dir:null);
}
async function homeFlickNative(item,resumeFromHold){
 const observed=videoState?"video":"navigation";
 if(homeClosed||observed!==item.slot)return {ok:false,message:"モードが変化しました。もう一度操作してください"};
 let action=homeFlickAction(observed,item.action);
 if(!action)return {ok:true};
 if(action==="playPause"){
  if(resumeFromHold)return {ok:true,flickMode:observed};
  await discoverSony();
  if(!ALIASES.playPause.some(alias=>commandIndex.has(alias)))action=videoState?.paused?"play":"pause";
 }
 await sendTVAction(action,false);
 return {ok:true,flickMode:videoState?"video":"navigation",seekConfirmed:action==="play"||TV_SEEK_ACTIONS.has(action)};
}
async function homeRemoteRead(device){
 if(device==="ac")return {ok:true,ac:await readACSummary()};
 if(device==="light")return {ok:true,lightLevel:r11Level()};
 if(device==="floor")return {ok:true,floor:await readFloor()};
 if(device!=="tv")return {ok:true};
 const result={ok:true};
 try{Object.assign(result,await refreshRemoteMode())}catch(_){}
 if(!homeClosed)try{result.apps=await yosTVGetApps()}catch(_){}
 if(!homeClosed)try{result.picture=await pictureProbe()}catch(_){}
 return result;
}

const queue=[];let running=false,web=null
async function processQueue(){if(running)return;running=true;while(queue.length){const item=queue.shift();let result;try{if(homeClosed)break;await tvHoldPromise;if(homeClosed)break;if(item.device==="home"){result=await homeNative(item)}else if(item.device==="homeFlick"){result=await homeFlickNative(item,item.resumeFromHold)}else if(item.device==="homeRead"){result=await homeRemoteRead(item.action)}else if(item.device==="system"&&item.action==="refreshAC")result={ok:true,ac:await readACSummary()};else if(item.device==="tvAudio"){result={ok:true,tvAudioReply:true,audio:await tvAudioAction(item.action,item.slot)}}else if(item.device==="picture"){result={ok:true,picture:await pictureAction(item.action,item.slot)}}else if(item.device==="quick"){result={ok:true,quick:await quickAction(item.action,item.slot)}}else if(item.device==="tvApps"){result=await yosTVMediaAction(item.action,item.slot)}else if(item.device==="tvCursor"){await sendTVAction(item.action,false);result={ok:true,label:item.label,action:item.action,mode:await inferMode()}}else if(item.device==="tvAdaptive"){const currentMode=await inferMode();let action=item.action;if(currentMode==="navigation"&&CROSS_NAV[item.slot])action=CROSS_NAV[item.slot];else if(currentMode==="hybrid"&&HYBRID_CURSOR_ROLES.has(item.slot))action=CROSS_NAV[item.slot];await sendTVAction(action);result={ok:true,label:item.label,action,mode:await inferMode()}}else if(item.device==="tvOriginal"){await sendTVAction(item.action,false);result={ok:true,label:item.label,action:item.action,mode:await inferMode()}}else if(item.device==="tv"){await sendTVAction(item.action);result={ok:true,label:item.label,action:item.action,mode:await inferMode()}}else if(item.device==="lightLevel"){result={ok:true,lightLevel:await r11LightAction(item.action,item.slot)}}else if(item.device==="light"){await lightHoldPromise;if(["bright","dark"].includes(item.action)){await r11Dim(item.action)}else{await runExisting(CONFIG.light.actionScript,item.action);r11NativePct=item.action==="all"?100:null;}r11NativePower=({on:"点灯指示済み",off:"消灯指示済み",all:"全灯指示済み",night:"常夜灯指示済み"}[item.action]||null);result={ok:true,label:item.label,lightLevel:r11Level()}}else if(item.device==="ac"){await runExisting(CONFIG.ac.actionScript,item.action);result={ok:true,label:item.label,ac:await readACSummary()}}else if(item.device==="floor")result=await controlFloor(item.action,item.label);else throw new Error("不明なデバイスです")}catch(error){result={ok:false,message:error&&error.message?error.message:String(error),seekResumeFailed:error?.seekResumeFailed===true,tvAudioReply:item.device==="tvAudio",discoveryError:item.device==="picture"&&item.action==="discover",home:item.device==="home",kind:item.device==="home"?item.action:null};if(item.device==="light")result.lightLevel=r11Level("照明の操作を確認できません");if(item.device==="ac")result.ac=null}if(item.device==="tvApps"&&["textOpen","text","textSearch"].includes(item.action))result.tvTextNonce=item.n;if(item.device==="picture"&&item.action==="set")result.pictureWrite=true;if(item.device==="home"){if(item.action==="powerRead")homeReadQueued=false;else homeQueued=false;result.homeNonce=item.n;}if(result?.action)result.flickMode=videoState?"video":"navigation";try{if(!homeClosed)await web.evaluateJavaScript("nativeResult("+JSON.stringify(result)+")")}catch(_){}}running=false}
async function executeSharedWidgetSlot(ref){
 const match=sharedSlotResolve(ref?.id);if(!match)throw Error("配置が変更されています。更新してください");
 const x=match.slot;
 if(x.kind==="remote"){if(x.device==="tv"){if(["on","off","brightnessDown","brightnessUp","sharpnessDown","sharpnessUp","contrastDown","contrastUp"].includes(x.action))return widgetCommand("tv",x.action);await sendTVAction(x.action);return "テレビに指示送信・実動作未確認"}if(x.device==="floor"){const r=await controlFloor(x.action,"");if(!r?.ok||!r.floor?.ready||r.floor.on!==(x.action==="on"))throw Error("ランプ応答未確認");return "ランプ状態確認済み"}return widgetCommand(x.device,x.action)}
 if(x.kind==="feature")return (x.id==="broadcast"?await quickTVTuner():await quickHDMI(Number(x.id.slice(-1)))).message||"入力切替指示送信";
 if(x.kind==="preset"){const r=await pictureLoad(x.id);return r.message||"画質指示送信"}
 if(x.kind==="app"){const r=await yosTVMediaAction("launchByTitle",x.title);return r.tvExtra||"アプリ起動指示送信"}
 if(x.kind==="scene"){const r=await homeNative({action:"run",slot:x.mode});if(!r.ok)throw Error(r.message||"シーン未確認");return r.message||"シーン指示送信"}
 throw Error("詳細画面で操作してください");
}
if(widgetNativeRequested){
 let status='操作結果未確認';try{const result=widgetNativeRequested.id?await executeSharedWidgetSlot(widgetNativeRequested):await widgetCommand(widgetNativeRequested.page,widgetNativeRequested.action);status=typeof result==='string'&&result?result:'操作結果未確認'}catch(_){status='操作失敗・詳細画面で確認'}
 recordWidgetResult(widgetNativePage,status);
 if(widgetRenderFamily)Script.setWidget(renderHomeWidget(widgetRawPage,widgetRenderFamily,status));Script.complete();return;
}
function shortcutWidgetCommand(value){
 if(typeof value!=='string')return null;
 const m=/^YOS_HOME_WIDGET:v1:(tv|light|ac|floor):([A-Za-z0-9]+)$/.exec(value.trim());
 if(!m)return null;
 const [,page,action]=m;
 return widgetAllowedCommand(page,action)?{page,action}:null;
}
const shortcutValue=typeof args!=='undefined'?args.shortcutParameter:null;
if(typeof shortcutValue==='string'&&shortcutValue.startsWith('YOS_HOME_WIDGET:')){
 const command=shortcutWidgetCommand(shortcutValue);
 let state={ok:false,message:'未対応のリモコン操作'};
 if(command)try{
  const message=await widgetCommand(command.page,command.action);
  recordWidgetResult(command.page,message);
  state={ok:true,message};
 }catch(_){state={ok:false,message:'送信または応答を確認できません。自動再送はしていません。'};}
 Script.setShortcutOutput(state);Script.complete();return;
}
const widgetRequest=typeof args!=='undefined'&&args.queryParameters||{};
const widgetPage=typeof widgetRequest.widgetPage==='string'?widgetRequest.widgetPage:'';
const widgetAction=typeof widgetRequest.widgetAction==='string'?widgetRequest.widgetAction:'';
const widgetSlotRequest=typeof widgetRequest.widgetSlot==="string"?widgetRequest.widgetSlot:"";
let widgetLocalScreen=null;
if(widgetSlotRequest){
 const ref=sharedSlotResolve(widgetSlotRequest);
 if(!ref){const alert=new Alert();alert.title="配置が変更されています";alert.message="ウィジェットを更新してください。家電への指示は送信していません。";alert.addAction("閉じる");await alert.presentAlert();Script.complete();return}
 if(ref.slot.kind==="local"){widgetLocalScreen=ref.slot.id}
 else if(ref.slot.kind==="url"){const url=cleanHomeURL(ref.slot.url);if(url)Safari.open(url);Script.complete();return}
 else if(ref.slot.kind==="shortcut"){Safari.open("shortcuts://run-shortcut?name="+encodeURIComponent(ref.slot.name));Script.complete();return}
 else{try{recordWidgetResult("tv",await executeSharedWidgetSlot(ref))}catch(_){const alert=new Alert();alert.title="操作結果未確認";alert.message="自動再送はしていません。";alert.addAction("閉じる");await alert.presentAlert()}Script.complete();return}
}
if(widgetAction){
 
 try{
  const message=await widgetCommand(widgetPage,widgetAction);
  recordWidgetResult(widgetPage,message);
 }catch(_){
  const alert=new Alert();alert.title='リモコン操作を確認できません';
  alert.message='自宅Wi-Fiと家電の接続を確認してください。自動再送はしていません。';
  alert.addAction('閉じる');await alert.presentAlert();
 }
 Script.complete();return;
}
// Private on-device media: reuse standalone bookmarks, no appliance or transport adapters.
function cleanHomeURL(raw){
 if(typeof raw!=="string")return "";const s=raw.trim();
 if(!s||s.length>2048||/[\s\\\x00-\x1f\x7f]/.test(s))return "";
 const m=/^https?:\/\/([A-Za-z0-9.-]+)(?::([0-9]{1,5}))?(?=[/?#]|$)/i.exec(s);
 if(!m||m[1].length>253||m[2]&&(Number(m[2])<1||Number(m[2])>65535))return "";
 const host=m[1].replace(/\.$/,"");
 if(!host||!host.split(".").every(p=>/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(p)))return "";
 return s;
}
const homePhoneMedia=(()=>{
const KEY = "yos.media.local.bookmarks.v1";
const LIMIT = 24;
const MOVIES = ["public.movie", "public.mpeg-4", "com.apple.quicktime-movie"];
function validLink(raw) {
  const s = String(raw ?? "").trim();
  if (s.length > 2048 || /[\s\\\x00-\x1f\x7f]/.test(s)) return "";
  const m = /^https?:\/\/([^/?#]+)(?:[/?#]|$)/i.exec(s);
  if (!m || m[1].includes("@") || m[1].includes("%")) return "";
  return s;
}
function readLinks() {
  if (!Keychain.contains(KEY)) return [];
  const rows = JSON.parse(Keychain.get(KEY));
  if (!Array.isArray(rows) || rows.length > LIMIT ||
      rows.some(x => !x || typeof x.title !== "string" || x.title.length > 64 || validLink(x.url) !== x.url))
    throw Error("保存済みリストを読めません。元の設定は変更していません。");
  return rows;
}
async function note(title, message) {
  const a = new Alert(); a.title = title; a.message = message; a.addAction("閉じる"); await a.presentAlert();
}
async function add(rows) {
  const before=Keychain.contains(KEY)?Keychain.get(KEY):null;
  const a = new Alert(); a.title = "ブックマークを追加";
  a.addTextField("表示名（省略できます）", "");
  a.addTextField("SafariなどからコピーしたURL", "");
  a.addAction("保存"); a.addCancelAction("戻る");
  if (await a.presentAlert() !== 0) return false;
  const url = cleanHomeURL(a.textFieldValue(1));
  if (!url) { await note("保存できません", "http:// または https:// から始まるURLを貼ってください。"); return false; }
  if (rows.some(x => x.url === url)) { await note("登録済み", "同じURLは追加していません。"); return false; }
  if (rows.length >= LIMIT) { await note("登録上限", "24件登録済みです。"); return false; }
  const title = a.textFieldValue(0).trim().slice(0, 64) || url.split("/")[2].slice(0, 64);
  const updated = JSON.stringify([{ title, url }, ...rows]);
  const latest=Keychain.contains(KEY)?Keychain.get(KEY):null;
  if(latest!==before){await note("一覧が更新されました","もう一度開いて追加してください。");return false;}
  Keychain.set(KEY, updated);
  if (Keychain.get(KEY) !== updated) throw Error("保存結果を確認できません。");
  return true;
}
async function bookmarks() {
  for (;;) {
    const rows = readLinks();
    const menu = new Alert(); menu.title = "ブックマーク";
    menu.message = rows.length ? "開きたいページを選ぶ" : "一度追加するとここから開けます。Safariの一覧は自動取得しません。";
    menu.addAction("＋ URLを追加");
    rows.forEach(x => menu.addAction(x.title));
    menu.addCancelAction("閉じる");
    const n = await menu.presentSheet();
    if (n < 0) return;
    if (n === 0) { await add(rows); continue; }
    const selected = rows[n - 1];
    if (selected) Safari.open(selected.url);
    return;
  }
}
async function videos() {
  const selected = await DocumentPicker.open(MOVIES);
  const paths=Array.isArray(selected)?selected.filter(p=>typeof p==="string"&&(/^(?:\/|file:\/\/\/)/.test(p))):[];
  if(!paths.length)return;
  if (paths.length === 1) { await QuickLook.present(paths[0], true); return; }
  const menu = new Alert(); menu.title = "再生する動画";
  paths.forEach(p => menu.addAction(p.split("/").pop() || "動画"));
  menu.addCancelAction("閉じる");
  const choice = await menu.presentSheet();
  if (choice >= 0 && paths[choice]) await QuickLook.present(paths[choice], true);
}

 return async function(mode){
  try {
   if(mode==="mediaBookmarks")await bookmarks();
   else if(mode==="mediaVideos")await videos();
  }catch(_){await note("開けませんでした","URLやファイルを確認して、もう一度選んでください。");}
 };
})();
let homePhoneMediaBusy=false,homePhoneMediaSeen=0;
function homePhoneMediaRequest(n,action,slot,label){
 if(!["mediaBookmarks","mediaVideos","openLink"].includes(action)||label!==""||n<=homePhoneMediaSeen||homePhoneMediaBusy||homeClosed)return false;
 const at=action==="openLink"?/^(upper|lower):([0-9]|[1-5][0-9])$/.exec(slot):null;
 if(action==="openLink"?!at:slot!=="")return false;
 if(tvHold||pendingCursorHold||homeQueued||running)return false;
 homePhoneMediaSeen=n;homePhoneMediaBusy=true;
 Promise.resolve().then(()=>{
  if(homeClosed)return;
  if(!at)return homePhoneMedia(action);
  const saved=homeLayoutNative.read().value?.layout?.[at[1]]?.[Number(at[2])];
  const url=saved?.kind==="url"?cleanHomeURL(saved.url):"";
  if(url)Safari.open(url);
 }).catch(()=>{}).finally(()=>{homePhoneMediaBusy=false;});
 return true;
}
let homeXLSeen=0;
web=new WebView();
let deliveringMode=false;
web.shouldAllowRequest=request=>{
 const url=String(request.url||"");
 if(!url.startsWith("https://yos-remote.local/__action?"))return true;
 let query;try{query=parseQuery(url)}catch(_){return false}
 if(homeClosed)return false;
 const n=Number(query.n);
 if(!Number.isSafeInteger(n)||n<1)return false;
 if(widgetPage==="devices"){if(!homeXLPanelRequestAllowed(query)||n<=homeXLSeen)return false;homeXLSeen=n}
 const {device,action,label,slot}=query;
 if(device==="localMedia"){homePhoneMediaRequest(n,action,slot,label);return false;}
 if(device==="homeStopHolds"||device==="tvHoldStop"){
  tvHoldBarrier=Math.max(tvHoldBarrier,device==="tvHoldStop"&&Number.isSafeInteger(Number(slot))?Number(slot):n);
  if(device==="homeStopHolds"||pendingCursorHold?.id===slot)pendingCursorHold=null;
  if(device==="homeStopHolds"||cursorIntent?.id===slot)cursorIntent=null;
  stopTVHold(device==="tvHoldStop"?slot:null);
  if(device==="homeStopHolds")stopLightHold();
  return false;
 }
 if(device==="lightHoldStop"){stopLightHold();try{web.evaluateJavaScript("nativeResult("+JSON.stringify({ok:true,lightLevel:r11Level()})+")")}catch(_){}return false}
 // A background status check must not hold the command queue or stop a remote hold.
 if(device==="home"&&action==="powerRead"&&!homeQueued&&!homeReadQueued){
  if(n<=homeSeen)return false;homeSeen=n;homeReadQueued=true;
  m3Snapshot().then(powerStates=>({ok:true,powerStates})).catch(()=>({ok:false})).then(result=>{
   if(!homeClosed)return web.evaluateJavaScript("nativeResult("+JSON.stringify({...result,home:true,kind:action,homeNonce:n})+")")
  }).catch(()=>{}).finally(()=>{homeReadQueued=false});
  return false;
 }
 if(device==="home"&&!homeQueued&&["layoutLoad","load"].includes(action)){
  if(n<=homeSeen)return false;homeSeen=n;
  let result;try{result=action==="layoutLoad"?{ok:true,record:homeLayoutNative.read()}:{ok:true,prefs:homeScenes.readPrefs()}}catch(e){result={ok:false,message:String(e.message||e)}}
  result={...result,home:true,kind:action,homeNonce:n};
  if(!homeClosed)web.evaluateJavaScript("nativeResult("+JSON.stringify(result)+")").catch(()=>{});
  return false;
 }
 if(homeQueued||device==="home"&&action==="powerRead"&&homeReadQueued){
  const result={ok:false,message:"先の処理が未完了です。操作は送信していません。",home:device==="home",kind:device==="home"?action:null,homeNonce:n,tvTextNonce:device==="tvApps"&&["textOpen","text","textSearch"].includes(action)?n:null};
  if(!homeClosed)try{web.evaluateJavaScript("nativeResult("+JSON.stringify(result)+")").catch(()=>{})}catch(_){}
  return false;
 }
 if(device==="system"&&action==="refreshMode"){
  if(!deliveringMode){
   deliveringMode=true;
   refreshRemoteMode().then(result=>{if(!homeClosed)return web.evaluateJavaScript("nativeResult("+JSON.stringify(result)+")")}).catch(()=>{}).finally(()=>{deliveringMode=false});
  }
  return false;
 }
 // Cursor-only session handling. Fresh heartbeats renew or recover a held gesture;
 // stopped/superseded sessions can never reopen. Keep seek and light contracts unchanged.
 if((device==="tvHoldStart"||device==="tvHoldHeartbeat")&&cursorPadRate(label)!==null){
  const issued=Number(query.issued),sid=Number(slot),rate=cursorPadRate(label);
  const fresh=Number.isSafeInteger(issued)&&issued<=Date.now()&&Date.now()-issued<TV_HOLD_LEASE_MS;
  if(!fresh||!validPadDirection(action)||!Number.isSafeInteger(sid)||sid<1||String(sid)!==slot||sid>n)return false;
  if(sid>tvHoldBarrier){
   if(device==="tvHoldStart"&&sid!==n)return false;
   tvHoldBarrier=sid;pendingCursorHold=null;stopTVHold();cursorIntent={id:slot,action,last:0};
  }
  if(cursorIntent?.id!==slot||cursorIntent.action!==action||sid!==tvHoldBarrier||n<=cursorIntent.last)return false;
  cursorIntent.last=n;
  if(!running){
   if(!tvHold||tvHold.id!==slot||Date.now()>=tvHold.expires)startTVHold(action,slot,false,issued,rate);
   else renewTVHold(action,slot,issued,label);
  }
  return false;
 }
 if(device==="tvHoldStart"){
  if(Number.isSafeInteger(Number(query.issued))&&Date.now()-Number(query.issued)>=0&&Date.now()-Number(query.issued)<TV_HOLD_LEASE_MS&&n>tvHoldBarrier&&(!running||TV_SEEK_ACTIONS.has(action)||label==="cursor"||cursorPadRate(label)!==null)&&slot===String(n)&&allowTVHoldStart(action,label,Boolean(videoState))){
   tvHoldBarrier=n;pendingCursorHold=null;cursorIntent=null;const rate=cursorPadRate(label);if((label==="cursor"||rate!==null)&&running){stopTVHold();pendingCursorHold={action,id:slot,rate}}else startTVHold(action,slot,label==="flick",Number(query.issued),rate);
  }
  return false;
 }
 if(device==="tvHoldHeartbeat"){const issued=Number(query.issued);if(pendingCursorHold?.id===slot&&pendingCursorHold.action===action&&!running&&Number(slot)===tvHoldBarrier&&Number.isSafeInteger(issued)&&issued<=Date.now()&&Date.now()-issued<TV_HOLD_LEASE_MS){const rate=pendingCursorHold.rate?cursorPadRate(label)||pendingCursorHold.rate:null;pendingCursorHold=null;startTVHold(action,slot,false,issued,rate)}else renewTVHold(action,slot,issued,label);return false}
 if(device==="lightHoldStart"){if(!running){startLightHold(action)}return false}
 if(device==="lightHoldHeartbeat"){renewLightHold(action);return false}
 if(device==="home"){if(["run","sleep"].includes(action)){r11NativePct=null;r11NativePower=null;}if(n<=homeSeen)return false;homeSeen=n;if(action==="powerRead")homeReadQueued=true;else homeQueued=true;stopLightHold()}
 if(device==="lightLevel"||device==="light")stopLightHold();
 const resumeFromHold=Boolean(tvHold);
 tvHoldBarrier=Math.max(tvHoldBarrier,n);pendingCursorHold=null;cursorIntent=null;
 stopTVHold();
 queue.push({device,action,label,slot,resumeFromHold,n});processQueue();return false;
};

await web.loadHTML(widgetLaunchHTML(html,widgetPage,widgetLocalScreen,widgetRequest.widgetRemoteEdit==="1"||widgetRequest.widgetEdit==="1"&&widgetPage==="tv"),"https://yos-remote.local/");await web.present(true);homeClosed=true;queue.length=0;stopTVHold();stopLightHold();await Promise.allSettled([tvHoldPromise,lightHoldPromise]);Script.complete()