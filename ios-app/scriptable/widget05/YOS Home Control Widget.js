// Variables used by Scriptable.
// icon-color: brown; icon-glyph: home;
// YOS_SCRIPT_NAME: YOS Home Control Widget
// YOS WIDGET 05: additive small/medium/large widgets; DESIGN 04 warm Home palette.
// All commands use the existing guarded YOS Remote Hub Quick TEST entrypoint.
// Widget rendering never accesses or changes appliances.
// The user-facing script may have been renamed on iPhone; detect only two known names.
function chooseExistingHub(){
  const names=['ホームコントロール','YOS Remote Hub Quick TEST'];
  if(typeof FileManager!=='undefined'){
    const stores=[];
    try{stores.push(FileManager.local())}catch(_){}
    try{stores.push(FileManager.iCloud())}catch(_){}
    for(const name of names){
      for(const fm of stores){
        try{
          if(fm.fileExists(fm.joinPath(fm.documentsDirectory(),name+'.js')))return name;
        }catch(_){}
      }
    }
  }
  return 'YOS Remote Hub Quick TEST';
}
const HUB=chooseExistingHub();
const base='scriptable:///run/'+encodeURIComponent(HUB);
const allowed={
  home:[''],
  tv:['home','back','volumeDown','volumeUp'],
  light:['on','off'],
  ac:['cool','stop'],
  floor:['on','off']
};
function link(page,action){
  if(!Object.prototype.hasOwnProperty.call(allowed,page)||(action && !allowed[page].includes(action)))throw Error('ACTION_REJECTED');
  return base+'?widgetPage='+encodeURIComponent(page)+(action?'&widgetAction='+encodeURIComponent(action):'');
}
function label(stack,value,size=12,bold=false,color='#493D37',lines=1){
  const t=stack.addText(value);t.font=bold?Font.boldSystemFont(size):Font.systemFont(size);
  t.textColor=new Color(color);t.lineLimit=lines;t.minimumScaleFactor=.7;return t;
}
function tile(parent,title,subtitle,page,action,compact){
  const card=parent.addStack();card.layoutVertically();card.backgroundColor=new Color('#FFFCF7');
  card.cornerRadius=13;card.setPadding(compact?6:10,compact?7:12,compact?6:10,compact?7:12);
  card.url=link(page,action);label(card,title,compact?11:13,true);card.addSpacer(2);
  label(card,subtitle,compact?8:10,false,'#8B7970',2);return card;
}
function row(w,items,compact){
  const line=w.addStack();line.layoutHorizontally();
  items.forEach((a,i)=>{if(i)line.addSpacer(6);tile(line,...a,compact)});
}
function draw(family){
  const w=new ListWidget();
  const g=new LinearGradient();g.colors=[new Color('#FAF3E9'),new Color('#EEE7DC'),new Color('#F7F2EB')];
  g.locations=[0,.56,1];w.backgroundGradient=g;w.setPadding(12,12,12,12);w.url=link('home','');
  const head=w.addStack();label(head,'ホームコントロール',family==='small'?12:16,true);head.addSpacer();
  label(head,'状態未確認',8,false,'#8B7970');w.addSpacer(7);
  if(family==='small'){
    row(w,[['テレビ','操作画面','tv',''],['照明','操作画面','light','']],true);
    w.addSpacer(6);row(w,[['エアコン','操作画面','ac',''],['ランプ','操作画面','floor','']],true);
    return w;
  }
  if(family==='medium'){
    row(w,[['TVホーム','BRAVIA','tv','home'],['照明ON','点灯指示','light','on'],['ランプON','点灯指示','floor','on']],true);
    w.addSpacer(6);
    row(w,[['TV戻る','BRAVIA','tv','back'],['照明OFF','消灯指示','light','off'],['ランプOFF','消灯指示','floor','off']],true);
    return w;
  }
  row(w,[['TVホーム','BRAVIA','tv','home'],['TV戻る','BRAVIA','tv','back']],false);
  w.addSpacer(9);row(w,[['照明ON','点灯指示','light','on'],['照明OFF','消灯指示','light','off']],false);
  w.addSpacer(9);row(w,[['冷房','エアコン','ac','cool'],['エアコン停止','停止指示','ac','stop']],false);
  w.addSpacer(9);row(w,[['ランプON','点灯指示','floor','on'],['ランプOFF','消灯指示','floor','off']],false);
  w.addSpacer();label(w,'操作後の実状態は各機器で確認',9,false,'#776C65');
  return w;
}
const family=['small','medium','large'].includes(config.widgetFamily)?config.widgetFamily:'medium';
const widget=draw(family);
if(config.runsInWidget){Script.setWidget(widget);Script.complete()}
else{
  if(family==='small')await widget.presentSmall();
  else if(family==='large')await widget.presentLarge();
  else await widget.presentMedium();
  Script.complete();
}