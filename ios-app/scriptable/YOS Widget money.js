// Variables used by Scriptable.
// icon-color: deep-gray; icon-glyph: chart-bar;
// YOS_WIDGET04_V1: standalone read-only, no network, no installer modification.
const DOMAIN = "money";
const LINK = {taxi:"YOS TAXI",money:null,outing:"YOS Today Note"}[DOMAIN];
const PALETTE={
 taxi:["#15181C","#22242B","#EBD4AE","#F2F0EB"],
 money:["#F7F1FC","#ECE6F8","#6951A6","#392D51"],
 outing:["#F7F2EB","#E7EEF8","#3E7784","#2C4853"]
}[DOMAIN];
function validNumber(x){return typeof x==="number"&&Number.isFinite(x)&&x>=0;}
function formatYen(x){return validNumber(x)?"¥"+Math.round(x).toLocaleString("ja-JP"):"未確認";}
function minutesLabel(x){return validNumber(x)?Math.ceil(x)+"分":"未確認";}
function safeRead(fm,name){
 const p=fm.joinPath(fm.libraryDirectory(),name);
 if(!fm.fileExists(p))return null;
 if(fm.fileExists(p+".pending"))throw Error("保存中のため表示を保留");
 const s=fm.readString(p);if(s.length>2000000)throw Error("データサイズ超過");
 return JSON.parse(s);
}
function taxiData(fm,now){
 // Same 08:00 JST business-day cutover as YOS TAXI #1013.
 const baseDay=new Date(now+3600000).toISOString().slice(0,10);
 const names=fm.listContents(fm.libraryDirectory());
 const candidates=names.filter(n=>/^yos-taxi-field-v2-\d{4}-\d\d-\d\d\.json$/.test(n)).sort().reverse();
 let active=[],current=null;
 for(const name of candidates){
  const s=safeRead(fm,name);
  if(s&&s.dutyV1?.attendance&&!s.dutyV1?.leave)active.push({day:name.slice(18,28),field:s});
  if(name==="yos-taxi-field-v2-"+baseDay+".json")current=s;
 }
 if(active.length>1)throw Error("勤務記録が複数進行中");
 const selected=active[0]||{day:baseDay,field:current};
 const day=selected.day,field=selected.field||{};
 const cache=safeRead(fm,"yos-taxi-readonly-"+day.slice(0,7)+".json");
 const rows=cache?.month===day.slice(0,7)&&Array.isArray(cache.rows)?cache.rows:[];
 const duty=rows.find(x=>x.day===day&&x.kind==="乗務"&&validNumber(x.amount));
 const rides=rows.filter(x=>x.day===day&&x.kind==="乗車");
 const sales=validNumber(field.localSales)?field.localSales:duty?duty.amount:rides.length&&rides.every(x=>validNumber(x.amount))?rides.reduce((n,x)=>n+x.amount,0):null;
 const goal=validNumber(field.goalAtDeparture)&&field.goalAtDeparture>0?field.goalAtDeparture:validNumber(field.goal)&&field.goal>0?field.goal:null;
 const remaining=validNumber(goal)&&validNumber(sales)?Math.max(0,goal-sales):null;
 const start=field.start;
 const left=field.dutyV1?.return?0:validNumber(start)&&start<=now?Math.max(0,720-Math.floor((now-start)/60000)):null;
 const needed=validNumber(remaining)&&left>0?Math.ceil(remaining*60/left):null;
 const monthRows=rows.filter(x=>x.kind==="乗務"&&validNumber(x.amount));
 const month=monthRows.length?monthRows.reduce((n,x)=>n+x.amount,0):null;
 return {day,sales,goal,remaining,left,needed,month,shift:field.mode||"勤務未確認",source:validNumber(field.localSales)?"端末入力":duty||rides.length?"同期記録":"未取得",hasCache:!!cache};
}
async function moneyData(fm){
 // Only read the existing YOS/Money/money.json if present and explicitly validated.
 const paths=[fm.joinPath(fm.libraryDirectory(),"YOS"),fm.libraryDirectory()];
 let obj=null;
 for(const dir of paths){const path=fm.joinPath(dir,"Money/money.json");if(fm.fileExists(path)){obj=JSON.parse(fm.readString(path));break;}}
 const result={available:null,balance:null,daily:null,next:null,source:"未確認"};
 if(obj&&obj.schema==="yos-money-local-v1"){
  // Legacy schema has no verified guarantee of these calculated balances.
  result.source="旧データ確認済み・金額未検証";
 }
 return result;
}
async function outingData(){
 let event=null,status="カレンダー未確認";
 try{
  const xs=await CalendarEvent.today([]);
  event=xs.filter(e=>!e.isAllDay&&e.startDate instanceof Date&&e.startDate.getTime()>Date.now()).sort((a,b)=>a.startDate-b.startDate)[0]||null;
  status=event?"次の予定":"本日の今後の予定なし";
 }catch(e){status="カレンダー権限・取得を確認"}
 return {event,status,departure:null,travel:null};
}
function tint(hex){return new Color(hex)}
function textOn(stack,s,size,heavy=false,accent=false){
 const t=stack.addText(String(s));t.font=heavy?Font.boldSystemFont(size):Font.mediumSystemFont(size);
 t.textColor=tint(accent?PALETTE[2]:PALETTE[3]);t.lineLimit=1;t.minimumScaleFactor=.65;return t;
}
function title(w,caption){
 const r=w.addStack();r.layoutHorizontally();textOn(r,"YOS "+DOMAIN.toUpperCase(),11,true,true);r.addSpacer();
 textOn(r,caption,9,false,false);w.addSpacer(5);
}
function line(w,k,v){const r=w.addStack();r.layoutHorizontally();textOn(r,k,10);r.addSpacer(3);textOn(r,v,11,true,true);w.addSpacer(2)}
function makeWidget(data,family){
 const w=new ListWidget();const g=new LinearGradient();g.colors=[tint(PALETTE[0]),tint(PALETTE[1])];g.locations=[0,1];
 w.backgroundGradient=g;w.setPadding(14,14,13,14);
 const source={taxi:"営業実績",money:"家計",outing:"次の行動"}[DOMAIN];
 title(w,source);
 const isSmall=family==="small",isLarge=family==="large"||family==="extraLarge";
 if(DOMAIN==="taxi"){
  textOn(w,"本日売上",10);w.addSpacer(4);
  textOn(w,formatYen(data.sales),isSmall?25:isLarge?32:26,true,true);w.addSpacer(7);
  line(w,"目標",formatYen(data.goal));
  if(!isSmall){line(w,"残り必要",formatYen(data.remaining));line(w,"残り時間（12h参考）",minutesLabel(data.left));line(w,"必要売上時給",formatYen(data.needed));}
  if(isLarge){w.addSpacer(5);line(w,"月間実績",formatYen(data.month));line(w,"勤務状態",data.shift);line(w,"売上の出典",data.source);textOn(w,"操作・8ボタンは既存YOS TAXIで実行",10);}
 }else if(DOMAIN==="money"){
  textOn(w,"今日使える",10);w.addSpacer(4);textOn(w,formatYen(data.available),isSmall?25:isLarge?32:26,true,true);w.addSpacer(7);
  line(w,"状態",data.source);
  if(!isSmall){line(w,"残高",formatYen(data.balance));line(w,"安全1日予算",formatYen(data.daily));}
  if(isLarge){w.addSpacer(5);line(w,"次回入金まで",data.next||"未確認");textOn(w,"未検証の口座残高は表示しません",10);}
 }else{
  textOn(w,"次の予定",10);w.addSpacer(4);
  const name=data.event?data.event.title:data.status;
  textOn(w,name,isSmall?16:isLarge?23:20,true,true);w.addSpacer(7);
  const time=data.event?new Date(data.event.startDate).toLocaleTimeString("ja-JP",{hour:"2-digit",minute:"2-digit"}):"未確認";
  line(w,"開始",time);
  if(!isSmall){line(w,"出発まで",data.departure===null?"移動時間未確認":minutesLabel(data.departure));line(w,"移動時間",minutesLabel(data.travel));}
  if(isLarge){w.addSpacer(5);textOn(w,"予定の時刻はカレンダーに基づく",10);textOn(w,"出発時刻は本体で確認",10);}
 }
 w.addSpacer();
 const hint=textOn(w,LINK?"タップで "+LINK+" を開く":"Money本体の現行名称を確認",9,false,true);hint.minimumScaleFactor=.55;
 if(LINK)w.url="scriptable:///run?scriptName="+encodeURIComponent(LINK);
 w.refreshAfterDate=new Date(Date.now()+15*60000);
 return w;
}
function renderMoneyWidget04(data,family,now){
  // Integration-only rendering helper. No storage, network, or launch URL.
  // Caller must supply a verified current Money view, not raw ME or notification data.
  const d=data&&typeof data==="object"?data:{};
  const validNow=Number.isFinite(now)&&now>0;
  const size=["small","medium","large","extraLargePortrait"].includes(family)?family:"small";
  const verified=d.verified===true&&d.complete===true;
  const read=k=>{
    const r=d[k];
    if(!verified||!validNow||!r||r.status!=="confirmed"||!Number.isSafeInteger(r.amount)||typeof r.source!=="string"||!r.source.trim()||typeof r.asOf!=="string"||typeof r.validUntil!=="string")return "未確認";
    const a=Date.parse(r.asOf),b=Date.parse(r.validUntil);
    if(!Number.isFinite(a)||!Number.isFinite(b)||a>now||b<now||b<a)return "未確認";
    return "¥"+r.amount.toLocaleString("ja-JP");
  };
  const w=new ListWidget();
  const colors={ink:"#4D3928",muted:"#725B42",accent:"#A57836",white:"#FFF9EC"};
  const g=new LinearGradient();g.colors=[new Color("#FFF6E3"),new Color("#F7E2B6")];g.locations=[0,1];w.backgroundGradient=g;w.setPadding(13,13,13,13);
  const txt=(p,s,n,c,b=false)=>{const t=p.addText(s);t.font=b?Font.semiboldSystemFont(n):Font.systemFont(n);t.textColor=new Color(c);t.lineLimit=1;t.minimumScaleFactor=.55;return t};
  if(size==="extraLargePortrait"){
    // Native card layout, adopted gold dashboard. Only the XL presentation changes.
    w.setPadding(12,12,12,12);
    const symbol=(p,n,pt=13)=>{const sym=SFSymbol.named(n);if(sym){const i=p.addImage(sym.image);i.imageSize=new Size(pt,pt);i.tintColor=new Color(colors.accent);p.addSpacer(4)}};
    const card=(p,pad=9)=>{const c=p.addStack();c.layoutVertically();c.backgroundColor=new Color("#FFF9EC",.80);c.cornerRadius=13;c.setPadding(pad,pad,pad,pad);return c};
    const field=(p,k,label,ico)=>{const c=card(p,7);const h=c.addStack();h.centerAlignContent();if(ico)symbol(h,ico,11);txt(h,label,10,colors.muted);c.addSpacer(3);txt(c,read(k),17,colors.ink,true);return c};
    const pair=(a,b)=>{const row=w.addStack();row.layoutHorizontally();row.spacing=7;field(row,...a);field(row,...b);w.addSpacer(6)};
    const head=w.addStack();head.centerAlignContent();symbol(head,"wallet.pass",18);txt(head,"Money",19,colors.ink,true);head.addSpacer();txt(head,read("available")==="未確認"?"照合待ち":"確認済",10,colors.muted);
    w.addSpacer(7);
    const hero=card(w,11);txt(hero,"今使えるお金",12,colors.muted);hero.addSpacer(3);txt(hero,read("available"),32,colors.ink,true);hero.addSpacer(3);txt(hero,read("available")==="未確認"?"残高・支払予定を照合中":"確認済みの範囲を表示",9,colors.muted);
    w.addSpacer(7);
    pair(["dailySafe","今日の安全予算","shield"],["paypay","PayPay残高","wallet.pass"]);
    pair(["expenses","今月の支出","arrow.up.right"],["debt","債務残高","creditcard"]);
    pair(["upcoming","次の支払い","calendar"],["nextIncome","次の入金","arrow.down.left"]);
    txt(w,"資金繰りの見通し",12,colors.ink,true);w.addSpacer(4);
    const forecast=card(w,7);const fr=forecast.addStack();fr.layoutHorizontally();
    for(const [i,k] of [[7,"forecast7"],[14,"forecast14"],[30,"forecast30"]]){if(i!==7)fr.addSpacer();const col=fr.addStack();col.layoutVertically();txt(col,i+"日後",10,colors.muted);col.addSpacer(2);txt(col,read(k),15,colors.ink,true)}
    w.addSpacer(8);txt(w,"月間収支・予算",12,colors.ink,true);w.addSpacer(4);
    pair(["income","今月の収入"],["netIncome","今月の収支"]);
    pair(["budget","月の予算"],["variableLeft","変動費の残り"]);
    pair(["assets","総資産"],["netAssets","純資産"]);
    w.addSpacer();const foot=w.addStack();foot.centerAlignContent();symbol(foot,"sparkles",11);txt(foot,"Money Management × AION",9,colors.muted);
    return w;
  }
  const head=w.addStack();head.centerAlignContent();
  const icon=SFSymbol.named("wallet.pass");if(icon){const i=head.addImage(icon.image);i.imageSize=new Size(16,16);i.tintColor=new Color(colors.accent);head.addSpacer(5)}
  txt(head,"Money",12,colors.ink,true);head.addSpacer();txt(head,read("available")==="未確認"?"照合待ち":"確認済",9,colors.muted);
  w.addSpacer(9);
  txt(w,"今使えるお金",11,colors.muted);txt(w,read("available"),size==="small"?25:31,colors.ink,true);
  w.addSpacer(8);
  const cell=(p,k,l)=>{const a=p.addStack();a.layoutVertically();txt(a,l,10,colors.muted);txt(a,read(k),size==="small"?15:19,colors.ink,true);return a};
  if(size==="small"){cell(w,"dailySafe","今日の安全予算")}
  else{
    const a=w.addStack();cell(a,"dailySafe","今日の安全予算");a.addSpacer();cell(a,"paypay","PayPay残高");
    if(size==="large"||size==="extraLargePortrait"){
      w.addSpacer(12);const b=w.addStack();cell(b,"expenses","今月の支出");b.addSpacer();cell(b,"debt","債務残高");
      w.addSpacer(12);const c=w.addStack();cell(c,"upcoming","次の支払い");c.addSpacer();cell(c,"nextIncome","次の入金");
      w.addSpacer(12);txt(w,"資金繰りの見通し",12,colors.ink,true);w.addSpacer(5);const e=w.addStack();cell(e,"forecast7","7日後");e.addSpacer();cell(e,"forecast14","14日後");e.addSpacer();cell(e,"forecast30","30日後");
      if(size==="extraLargePortrait"){
        w.addSpacer(13);txt(w,"月間収支・予算",12,colors.ink,true);w.addSpacer(5);
        const f=w.addStack();cell(f,"income","今月の収入");f.addSpacer();cell(f,"netIncome","今月の収支");
        w.addSpacer(9);const h=w.addStack();cell(h,"budget","月の予算");h.addSpacer();cell(h,"variableLeft","変動費の残り");
        w.addSpacer(9);const j=w.addStack();cell(j,"assets","総資産");j.addSpacer();cell(j,"netAssets","純資産");
      }
      w.addSpacer(8);txt(w,read("available")==="未確認"?"残高・支払予定を照合中":"確認済みの範囲を表示",10,colors.muted);
    }
  }
  w.addSpacer();txt(w,"Money Management",9,colors.muted);
  return w;
}

const MONEY_PREVIEW_CSS="/* YOS_MONEY_DESIGN04_20261130 */\nhtml,body,#Y{background:linear-gradient(145deg,#EFE3FA 0%,#DBD0F8 55%,#F6ECFA 100%)!important;color:#33294c!important}\n#Y header{background:rgba(255,255,255,.38)!important;border-bottom:1px solid rgba(255,255,255,.8)!important;font-size:24px!important;letter-spacing:-.45px!important;padding:12px 16px!important;color:#33294c!important}\n#Y header b,#Y header:after{color:#58427E!important}\n#Y main{background:transparent!important}\n#Y main>section{padding:10px 16px 22px!important}\n#Y h2,#Y h3{color:#33294c!important}\n#Y h2{font-size:23px!important;margin:4px 0 10px!important}\n#Y .box,#Y .legacy{background:rgba(255,255,255,.66)!important;border:1px solid rgba(255,255,255,.88)!important;border-radius:22px!important;box-shadow:0 5px 14px rgba(88,66,126,.09)!important;padding:14px!important;margin:10px 0!important}\n#Y .hero{background:linear-gradient(135deg,rgba(255,255,255,.87),rgba(218,199,250,.74))!important;border-color:rgba(255,255,255,.92)!important}\n#Y .sum{font-size:clamp(28px,9vw,50px)!important;line-height:1.13!important;color:#33294c!important;letter-spacing:-.8px!important;font-variant-numeric:tabular-nums!important}\n#Y small,#Y .muted,#Y .statline small{color:#584d6b!important}\n#Y .metrics{gap:10px!important;grid-template-columns:repeat(2,minmax(0,1fr))!important}\n#Y .metrics .box{margin:0!important;padding:12px!important;border-radius:16px!important}\n#Y .metrics b{color:#403054!important;overflow-wrap:anywhere!important}\n#Y .row,#Y .statline,#Y .yos-debt-row{border-color:rgba(88,66,126,.15)!important;gap:10px!important}\n#Y .warn{border-radius:16px!important;background:#fff5ea!important;border-color:#edd9bf!important;color:#694921!important}\n#Y .advice-box{border-radius:16px!important;background:rgba(255,255,255,.68)!important;border-color:#e3d5f2!important;color:#58427E!important}\n#Y .red{color:#a33247!important}#Y .green{color:#176f5e!important}#Y .blue{color:#58427E!important}#Y .amber{color:#79521d!important}\n#Y .save,#Y .legacy button{background:#58427E!important;color:white!important;border-radius:16px!important;min-height:48px!important}\n#Y .edit,#Y .legacy input{background:rgba(255,255,255,.9)!important;color:#33294c!important;border-color:#d4c2ec!important;min-height:44px!important}\n#Y .bar{height:8px!important;border-radius:8px!important;background:#e4d9f2!important}\n#Y .fill{background:linear-gradient(90deg,#8969cc,#b798ef)!important}\n#Y a,#Y .yos-debt-total{color:#58427E!important}\n#Y nav{background:rgba(255,255,255,.62)!important;border-top:1px solid rgba(255,255,255,.95)!important;gap:2px!important;padding:5px 7px calc(6px + env(safe-area-inset-bottom))!important}\n#Y nav button{min-height:56px!important;border-radius:16px!important;color:#584d6b!important}\n#Y nav button.on{background:rgba(255,255,255,.86)!important;color:#58427E!important}\n#Y .calhead button{min-width:44px!important;min-height:44px!important;background:rgba(255,255,255,.8)!important;color:#58427E!important}\n#Y .days button.selected{outline-color:#58427E!important;background:#e9def9!important}\n#Y .legacy .hero,#Y .legacy .line,#Y .legacy .forecast,#Y .legacy .advice{background:rgba(255,255,255,.72)!important;border-color:#e1d5ef!important;border-radius:16px!important;color:#33294c!important}\n#Y button:focus-visible,#Y input:focus-visible,#Y a:focus-visible{outline:2px solid #58427E!important;outline-offset:2px}\n@media(max-width:350px){#Y main>section{padding-left:10px!important;padding-right:10px!important}#Y .metrics b{font-size:18px!important}#Y nav button{font-size:10px!important}}\n";
function moneyDesign04Views(data, adoptedCSS){
  // Read-only presentation. Host must verify identity, provenance and freshness before supplying values.
  if(typeof adoptedCSS!=="string"||!adoptedCSS.includes("YOS_MONEY_DESIGN04_20261130")||adoptedCSS.includes("</style"))throw Error("DESIGN04 stylesheet missing");
  const d=data&&typeof data==="object"&&!Array.isArray(data)?data:{};
  const esc=x=>String(x??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const plain=(x,n=120)=>typeof x==="string"?x.trim().slice(0,n):"";
  const money=x=>Number.isSafeInteger(x)?"¥"+x.toLocaleString("ja-JP"):"未確認";
  const record=x=>x&&typeof x==="object"&&["confirmed","estimated"].includes(x.status)&&Number.isSafeInteger(x.amount)&&plain(x.source)&&plain(x.asOf)?x:null;
  const value=x=>{const v=record(x);return v?(v.status==="estimated"?"約":"")+money(v.amount):"未確認"};
  const meta=x=>{const v=record(x);return v?esc((v.status==="estimated"?"推定｜":"確認済み｜")+v.asOf+"｜"+v.source):"取得・照合待ち"};
  const line=(label,x)=>`<div class="row"><span>${esc(label)}</span><b>${esc(value(x))}</b></div>`;
  const box=(title,x)=>`<article class="box"><small>${esc(title)}</small><b class="amount">${esc(value(x))}</b><small class="provenance">${meta(x)}</small></article>`;
  const hero=(title,x)=>`<article class="box hero"><small>${esc(title)}</small><div class="sum">${esc(value(x))}</div><small class="provenance">${meta(x)}</small></article>`;
  const note=(t)=>`<article class="box advice-box">${esc(t)}</article>`;
  const rows=(arr,empty)=>Array.isArray(arr)&&arr.length?arr.slice(0,40).map(x=>line(plain(x?.label)||"名称未確認",x)).join(""):`<p class="muted">${esc(empty)}</p>`;
  const switcher=(pairs,active)=>`<div class="subnav">${pairs.map(([id,title])=>`<button type="button" data-view="${id}" aria-pressed="${id===active}">${title}</button>`).join("")}</div>`;
  const section=(key,body)=>`<section id="view-${key}" ${key==="overview"?"":"hidden"}>${body}</section>`;
  const budget=record(d.budget),spent=record(d.budgetSpent);
  const pct=budget&&spent&&budget.status==="confirmed"&&spent.status==="confirmed"&&budget.amount>0&&spent.amount>=0&&budget.asOf===spent.asOf?Math.round(spent.amount/budget.amount*100):null;
  const progress=pct===null?'<div class="muted">利用率未確認</div>':`<div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.min(100,pct)}"><div class="fill" style="width:${Math.min(100,pct)}%"></div></div><b>${pct}%</b>`;
  const forecast=[7,14,30].map(n=>box(n+"日後",d.forecast?.[n])).join("");
  const overview=hero("使えるお金（現在）",d.available)+`<div class="metrics">${box("安全予算",d.safeBudget)}${box("次の入金",d.nextIncome)}</div>`+`<article class="box warn"><b>アラート</b><p>${esc(plain(d.alert)||"未確認の残高・支払期限を照合中")}</p></article>`+`<button class="box jump" type="button" data-view="forecast"><span>今月の見通し</span><b>${esc(value(d.forecast?.[30]))} ›</b></button>`+`<div class="metrics">${box("PayPay残高",d.paypay)}${box("債務残高",d.debt)}</div>`;
  const future=`<h2>見通し</h2><p class="muted">これからの残高を予測</p><div class="forecast-grid">${forecast}</div><article class="box"><h3>残高の推移</h3><div class="graph-empty">確認済みの時系列データがありません<br><small>予測値が確定するまでグラフは描画しません</small></div></article>`+note("未反映の支出・入金・債務を照合後に予測を更新します。");
  const tx=`<h2>収支・取引</h2>`+switcher([["transactions","収支・取引"],["purchase","購入支援"]],"transactions")+`<div class="metrics">${box("収入",d.income)}${box("支出",d.expenses)}</div><article class="box">${line("収支",d.netIncome)}${line("今後の支払い",d.upcoming)}</article><article class="box"><h3>カテゴリ別の支出</h3>${rows(d.categories,"確認済みの内訳なし")}</article><article class="box"><h3>利用履歴</h3>${rows(d.transactions,"取得・照合待ち")}</article>`;
  const bud=`<h2>予算プラン</h2><p class="muted">ムリなく、計画的に使う</p>`+hero("月の予算",d.budget)+`<div class="metrics">${box("1日の安全予算",d.dailySafe)}${box("変動費の残り",d.variableLeft)}</div><article class="box"><h3>予算の利用状況</h3>${line("利用額",d.budgetSpent)}${progress}</article><article class="box"><h3>カテゴリ別の予算</h3>${rows(d.categoryBudgets,"予算内訳の取得待ち")}</article>`;
  const asset=`<h2>資産・純資産</h2><p class="muted">資産の全体と増減を確認</p>`+hero("純資産（資産 − 負債）",d.netAssets)+`<div class="metrics">${box("資産",d.assets)}${box("負債",d.debt)}</div><article class="box"><h3>口座・資産</h3>${rows(d.accounts,"口座残高の照合待ち")}</article><article class="box"><h3>債務・支払予定</h3>${rows(d.liabilities,"残債の確認待ち")}</article><article class="box"><h3>資産の推移</h3><div class="graph-empty">時系列データ未取得</div></article>`;
  const purchase=`<h2>購入サポート</h2>`+switcher([["transactions","収支・取引"],["purchase","購入支援"]],"purchase")+`<article class="box"><h3>商品の比較</h3>${rows(d.purchaseOptions,"比較対象がまだありません")}</article><article class="box advice-box"><h3>おすすめの判断</h3><p>${esc(plain(d.purchaseAdvice)||"安全予算と支払予定の確認後に、AIONの判断を表示します。")}</p></article><article class="box">${line("家計への影響",d.purchaseImpact)}</article>`;
  const extraCSS=`*{box-sizing:border-box}html,body{margin:0;min-height:100%;font-family:-apple-system,BlinkMacSystemFont,"Hiragino Sans",sans-serif;font-size:14px}#Y{width:100%;max-width:520px;min-height:100dvh;margin:auto;display:flex;flex-direction:column}#Y header{position:sticky;top:0;z-index:2;backdrop-filter:blur(16px);display:flex;align-items:center;gap:10px}header .mark{font-size:25px;color:#8969cc}header small{display:block;font-size:11px;letter-spacing:0}#Y main{flex:1;min-width:0;padding-bottom:8px}#Y section[hidden]{display:none!important}.box{min-width:0;overflow-wrap:anywhere}#Y .box p{margin:6px 0 0}#Y h3{font-size:14px;margin:0 0 10px}.amount{font-size:clamp(17px,5vw,25px);display:block;margin:9px 0 4px}.provenance{display:block;font-size:10px;line-height:1.5;overflow-wrap:anywhere}.metrics,.forecast-grid{display:grid;gap:9px;grid-template-columns:repeat(2,minmax(0,1fr))}.forecast-grid{grid-template-columns:repeat(3,minmax(0,1fr))}.forecast-grid .amount{font-size:clamp(13px,4vw,20px)}.forecast-grid .box{padding:10px!important}.row{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:10px 0;border-bottom:1px solid}.row:last-child{border-bottom:0}.row b{text-align:right}.graph-empty{min-height:150px;display:grid;place-content:center;text-align:center;background:repeating-linear-gradient(to bottom,transparent 0,transparent 29px,rgba(124,93,183,.11) 30px);color:#584d6b;font-size:12px}.jump{width:100%;display:flex;align-items:center;justify-content:space-between;color:inherit;font:inherit;min-height:60px;text-align:left}.subnav{display:flex;gap:5px;margin:10px 0;background:rgba(255,255,255,.5);border-radius:24px;padding:4px}.subnav button{flex:1;border:0;background:transparent;color:#58427e;border-radius:20px;min-height:44px;font:inherit}.subnav button[aria-pressed=true]{background:#8969cc;color:white}.bar{width:100%;overflow:hidden;margin:10px 0}.fill{height:100%}.muted{font-size:12px}.preview-note{font-size:10px;padding:4px 16px;color:#584d6b}nav{position:sticky;bottom:0;display:grid;grid-template-columns:repeat(5,minmax(0,1fr));backdrop-filter:blur(20px)}nav button{border:0;background:none;min-width:0;display:grid;place-content:center;gap:3px;font-size:11px;font-family:inherit}nav i{font-style:normal;font-size:21px}`;
  const behavior=`(()=>{const names={overview:"概要",forecast:"予定",transactions:"詳細",budget:"予算",assets:"資産",purchase:"詳細"};function show(v){if(!Object.prototype.hasOwnProperty.call(names,v))return;document.querySelectorAll("#Y main>section").forEach(s=>s.hidden=s.id!=="view-"+v);document.querySelectorAll("#Y nav button").forEach(b=>{const active=b.textContent.trim().endsWith(names[v]);b.classList.toggle("on",active);b.setAttribute("aria-current",active?"page":"false")});window.scrollTo(0,0)}document.getElementById("Y").addEventListener("click",e=>{const b=e.target.closest("button[data-view]");if(b)show(b.dataset.view)});show("overview")})();`;
  return `<!doctype html><html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><style>${adoptedCSS}\n${extraCSS}</style></head><body><div id="Y"><header><span class="mark" aria-hidden="true">▱</span><div>Money<small>お金の流れを、やさしく管理</small></div></header><div class="preview-note">表示候補｜既存データの書き込みなし</div><main>${section("overview",overview)}${section("forecast",future)}${section("transactions",tx)}${section("budget",bud)}${section("assets",asset)}${section("purchase",purchase)}</main><nav aria-label="Money画面">${[["overview","⌂","概要"],["forecast","▤","予定"],["budget","◷","予算"],["assets","▱","資産"],["transactions","☷","詳細"]].map(([id,icon,t])=>`<button type="button" data-view="${id}"><i aria-hidden="true">${icon}</i>${t}</button>`).join("")}</nav></div><script>${behavior}</script></body></html>`;
}
async function moneyDevicePreview(){
  const types=["small","medium","large","extraLargePortrait"];
  const methods=["presentSmall","presentMedium","presentLarge","presentExtraLargePortrait"];
  while(true){
    const a=new Alert();a.title="Money｜実機表示テスト";a.message="実データ未接続・保存なし。既存Money本体は変更しません。";
    for(const label of ["本体UI（6画面）","小ウィジェット","中ウィジェット","大ウィジェット","特大ウィジェット"])a.addAction(label);
    a.addCancelAction("終了");
    const n=await a.presentSheet();
    if(n===-1)return;
    if(n===0){const web=new WebView();await web.loadHTML(moneyDesign04Views({},MONEY_PREVIEW_CSS));await web.present();continue;}
    if(!Number.isInteger(n)||n<1||n>4)return;
    const w=renderMoneyWidget04({},types[n-1],Date.now()),method=methods[n-1];
    if(typeof w[method]!=="function"){const msg=new Alert();msg.title="このサイズは未対応";msg.message="Scriptableの対応版と端末の表示設定を確認してください。";msg.addAction("戻る");await msg.presentAlert();continue;}
    try{await w[method]();}catch(e){const msg=new Alert();msg.title="表示テスト失敗";msg.message="このサイズの実機プレビューを開けませんでした。";msg.addAction("戻る");await msg.presentAlert();}
  }
}

async function main(){
 if(config.runsInApp&&!config.runsInWidget){
  if(typeof args!=="undefined"&&args.queryParameters?.preview==="1"){await moneyDevicePreview();return;}
  const web=new WebView();await web.loadHTML(moneyDesign04Views({},MONEY_PREVIEW_CSS));await web.present();return;
 }
 const fm=FileManager.local(),family=config.widgetFamily||"medium";
 const data=DOMAIN==="taxi"?taxiData(fm,Date.now()):DOMAIN==="money"?await moneyData(fm):await outingData();
 const w=DOMAIN==="money"?renderMoneyWidget04(data,family,Date.now()):makeWidget(data,family);
 if(DOMAIN==="money"){if(LINK)w.url="scriptable:///run?scriptName="+encodeURIComponent(LINK);w.refreshAfterDate=new Date(Date.now()+15*60000);}
 Script.setWidget(w);
 if(!config.runsInWidget)await w.presentMedium();
}
(async()=>{
 try{await main();}
 catch(e){const w=new ListWidget();w.backgroundColor=tint(PALETTE[0]);
 textOn(w,"YOS "+DOMAIN.toUpperCase(),13,true,true);w.addSpacer(8);
 textOn(w,"データ保護・本体で確認",12);if(LINK)w.url="scriptable:///run?scriptName="+encodeURIComponent(LINK);
 Script.setWidget(w);if(!config.runsInWidget)await w.presentMedium();}
 Script.complete();
})();
