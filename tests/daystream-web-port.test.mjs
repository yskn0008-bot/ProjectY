import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const html=fs.readFileSync(new URL('../yos/daystream/index.html',import.meta.url),'utf8');
const native=fs.readFileSync(new URL('../ios-app/scriptable/YOS Timeline Charcoal 確認 20261111.js',import.meta.url),'utf8');
const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
const boot=scripts[0],ui=scripts[1];
test('Web port uses system-aware DAYSTREAM appearance and existing navigation',()=>{
 assert.match(html,/--bg:#eff1f5/);
 assert.match(html,/@media\(prefers-color-scheme:dark\)/);
 assert.match(html,/id="timelinePanel"/);
 assert.match(html,/id="taskPanel"/);
 assert.match(html,/id="yosLearningHints"/);
 assert.match(native,/YOS_LIFE_LEARNING_LIVE_START/);
 assert.match(html,/YOS_LIFE_LEARNING_LIVE_START/);
});
test('Direct drop saves immediately, keeps explicit time edit and undo/redo',()=>{
 assert.match(html,/id="yosUndoBtn"/);
 assert.match(html,/id="yosRedoBtn"/);
 assert.match(html,/function yosHistoryRestore\(direction\)/);
 assert.match(html,/yosHistorySnapshot\(\)/);
 assert.match(html,/<dialog id="moveDialog"/);
 assert.match(html,/if\(mode==='tap'\)\{clearNeighbors\(\);showFocusFor\(item\)/);
 assert.match(html,/function commitDraggedTime\(item,next,previousRect\)/);
 assert.match(html,/commitDraggedTime\(item,next,previousRect\)/);
 assert.doesNotMatch(html,/if\(next!==item.s\)openMoveDialog/);
 assert.match(html,/if\(!saved\)item.s=original/);
 assert.doesNotMatch(html,/const reactToNeighbors=\(\)=>/);
 assert.match(html,/Only the selected card and locally yielded neighbors animate after save/);
 assert.match(html,/const logicalOffset=\(\)=>gesture\.y-gesture\.startY\+window\.scrollY-gesture\.scrollY/);
 assert.match(html,/minuteAtY\(yFor\(item\.s\)\+logicalOffset\(\)\)/);
 assert.match(html,/if\(restored&&item\.source==='YOS Tasks'\)\{item\.s=original;render\(\);updateReview\(\)\}/);
 assert.match(html,/\.card\.drag-neighbor/);
 assert.doesNotMatch(html,/flow-ghost/,'drag must leave no outline at its former position');
 assert.match(html,/item\.d<=15&&\[\.\.\.String\(item\.t\|\|''\)\]\.length<=9\)el\.classList\.add\('short-row'\)/);
 assert.match(html,/\.card\.short-row \.task-copy b/);
 for(const tone of ['blue','mint','violet','peach']){
  assert.match(html,new RegExp(`\\.card\\[data-flow-tone=${tone}\\]\\{--flow-stroke:#[0-9a-f]{6};--flow-type:#[0-9a-f]{6}\\}`));
 }
 assert.match(html,/font-family:ui-rounded,"Hiragino Maru Gothic ProN"/);
 assert.match(html,/border:2px solid var\(--flow-stroke\)/);
 assert.doesNotMatch(html,/addEventListener\('scroll',restoreScroll/);
});

test('Layer preserves real long intervals and reuses lanes for disjoint windows',()=>{
 const code=ui.slice(ui.indexOf('function yosBackdropRows'),ui.indexOf('function yosReadableAxis'));
 const layout=vm.runInNewContext(code+'\nyosBackdropRows',{});
 const rows=[
  {id:1,s:30,d:450,kind:'schedule',f:true},
  {id:2,s:260,d:30,kind:'task'},
  {id:3,s:390,d:120,kind:'task'},
  {id:4,s:480,d:120,kind:'habit'},
  {id:5,s:610,d:120,kind:'task'},
  {id:6,s:740,d:119,kind:'task'}
 ];
 const input=JSON.stringify(rows),lanes=layout(rows);
 assert.deepEqual(rows.map(row=>lanes.has(row)?[lanes.get(row).lane,lanes.get(row).count]:null),
  [[0,2],null,[1,2],[0,2],[0,1],null]);
 assert.equal(JSON.stringify(rows),input);
 assert.match(ui,/backdrop\?Math\.max\(1,span-2\)/);
 assert.match(ui,/tick\.style\.top=\(natural-3\)/);
 assert.match(html,/\.timeline \.yos-foreground\{z-index:3\}/);
 assert.match(html,/background:var\(--zone-surface\);border-color:var\(--zone-edge\);box-shadow:none/);
 assert.match(html,/task-drag-grip\{flex-basis:38px;min-width:38px/);
});
test('Layer uses the strongest state color and reason, with a visible label',()=>{
 const code=ui.slice(ui.indexOf('const yosCompatRank'),ui.indexOf('function yosOverlapWindows'));
 const compat=vm.runInNewContext(code+'\nyosCompatibility',{});
 const row=(id,t,s,d,kind='task')=>({id,t,s,d,kind});
 const results=compat([
  row(1,'外出準備',10,20),row(2,'外出',30,30),row(3,'予定',40,10,'schedule'),
  row(4,'運動',120,35),row(5,'入浴',160,30,'habit'),
  row(6,'読書',250,20),row(7,'掃除',272,20,'habit'),row(8,'自由時間',400,30)
 ]);
 assert.equal(results.get(2).level,'danger');
 assert.match(results.get(2).reasons[0],/時間重複（10分）/);
 assert.equal(results.get(4).level,'positive');
 assert.equal(results.get(6).level,'negative');
 assert.equal(results.get(8).level,'unknown');
 for(const [state,shade] of [['positive','#dff5ec'],['negative','#fff0da'],['danger','#fce5eb']]){
  assert.ok(html.includes('.timeline .card.compat-'+state+'{--layer-surface:'+shade));
 }
 assert.match(ui,/positive:'＋ 相乗候補',negative:'− 注意',danger:'！'/);
 assert.match(html,/\.card\.compat-danger \.layer-status::after\{content:'!'/);
});
test('Meal advice uses the planned sleep time and preserves an unknown meal size',()=>{
 const code=ui.slice(ui.indexOf('const yosCompatRank'),ui.indexOf('function yosDayCompatibility'));
 const compat=vm.runInNewContext(code+'\nyosCompatibility',{});
 const sleep={id:2,t:'就寝',s:0,d:90,kind:'schedule',f:1};
 const food={id:1,t:'夕食（量が多い）',s:1370,d:40,kind:'task'};
 const context={following:[sleep]};
 const candidate=compat([food],context).get(1);
 assert.equal(candidate.level,'negative');
 assert.match(candidate.reasons[0],/30分/);
 assert.equal(compat([{...food,t:'夕食'}],context).get(1).level,'unknown');
 assert.match(compat([{...food,t:'夕食'}],context).get(1).reasons[0],/食事量が不明/);
 assert.equal(compat([{...food,t:'夕食（軽食）'}],context).get(1).reasons.length,0);
 assert.equal(compat([{...food,s:1200}],context).get(1).reasons.length,0);
 const daytime=compat([{...food,s:360},{...sleep,s:420}]);
 assert.equal(daytime.get(2).level,'negative');
});
test('Browser scripts parse without native Scriptable APIs',()=>{
 assert.equal(scripts.length,2);
 for(const code of scripts)new vm.Script(code);
 assert.match(ui,/WEB_PORT_BRIDGE/);
 assert.doesNotMatch(ui,/FileManager\.local\(\)|new WebView\(\)|Keychain\.get/);
});
test('Migration is explicit, bounded and isolated from the native save file',()=>{
 assert.match(boot,/YOS_DAYSTREAM_WEB_PLAN_V1/);
 assert.match(boot,/YOS_DAYSTREAM_WEB_PLAN_BACKUP_V1/);
 assert.match(boot,/confirm\('Web版の現在の時間割を置き換えます/);
 assert.match(boot,/file\.size>1000000/);
 assert.match(boot,/localStorage\.getItem\(KEY\)/);
 assert.match(boot,/localStorage\.getItem\(BACKUP\)/);
 assert.match(html,/元のScriptableファイルは変更されません/);
 assert.doesNotMatch(boot,/YOS_TIMELINE_CHARCOAL_VERIFY_20261111_v1\.json/);
});
test('No false Notion or Apple Calendar automatic-sync claims',()=>{
 assert.match(boot,/existingYosCache\|\|importedTasks/);
 assert.match(boot,/taskSource:effectiveTasks\?/);
 assert.match(boot,/calendarCoverage:importedCalendarCoverage/);
 assert.match(boot,/Notion未接続/);
 assert.match(boot,/Appleカレンダー未接続/);
 assert.match(boot,/自動同期なし/);
 assert.doesNotMatch(boot,/NOTION_INTEGRATION_TOKEN|Bearer \$\{/);
 assert.match(html,/YOS_DAYSTREAM_WEB\.logCompletion/);
});
test('Learning remains suggestion only after three observed completions',()=>{
 assert.match(boot,/filter\(a=>a\.length>=3\)/);
 assert.match(boot,/Math\.floor\(sorted\.length\/2\)/);
 assert.match(boot,/時間割を自動変更しません/);
});

test('DAYSTREAM home-screen install resolves to DAYSTREAM instead of MY WAY',()=>{
 const manifest=JSON.parse(fs.readFileSync(new URL('../yos/daystream/manifest.webmanifest',import.meta.url),'utf8'));
 const original=JSON.parse(fs.readFileSync(new URL('../manifest.webmanifest',import.meta.url),'utf8'));
 assert.match(html,/<link rel="manifest" href="\.\/manifest\.webmanifest">/);
 assert.equal(manifest.short_name,'DAYSTREAM');
 assert.equal(manifest.name,'YOS DAYSTREAM');
 assert.equal(manifest.id,'./');
 assert.equal(manifest.start_url,'./');
 assert.equal(manifest.scope,'./');
 assert.equal(manifest.display,'standalone');
 assert.equal(original.start_url,'./yos/','original MY WAY launch URL is protected');
 assert.notEqual(manifest.start_url,original.start_url);
 const sw=fs.readFileSync(new URL('../service-worker.js',import.meta.url),'utf8');
 assert.match(sw,/'\.\/yos\/daystream\/manifest\.webmanifest'/);
});

test('iPhone home-screen layout paints the safe area light and keeps header crisp',()=>{
 assert.equal((html.match(/<meta name="viewport"/g)||[]).length,1,'exactly one viewport declaration');
 assert.match(html,/<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">/);
 assert.match(html,/<meta name="apple-mobile-web-app-status-bar-style" content="default">/);
 assert.match(html,/<body class="yos-daystream-web">/);
 assert.match(html,/html\{background:#f4f8fd!important/);
 assert.match(html,/body\.yos-daystream-web \.app\{padding-top:18px\}/);
 assert.match(html,/\.yos-web-port\{[^}]*backdrop-filter:none;[^}]*-webkit-backdrop-filter:none;[^}]*opacity:1;/);
 assert.match(html,/\.yos-web-port a,\.yos-web-port button\{[^}]*backdrop-filter:none;[^}]*-webkit-backdrop-filter:none;/);
 const sw=fs.readFileSync(new URL('../service-worker.js',import.meta.url),'utf8');
 assert.match(sw,/const CACHE_NAME=CACHE_PREFIX\+'v[0-9]+-daystream-/);
});


test('unified calendar PWA updates old SW cache and retains offline fallback without exposing private data',()=>{
 const sw=fs.readFileSync(new URL('../service-worker.js',import.meta.url),'utf8');
 assert.match(sw,/v48-daystream-calendar-domain-pages/);
 for(const path of [
   './life/calendar/','./life/calendar/index.html',
   './life/calendar/native-bridge.js','./life/calendar/unified-sources.js'
 ])assert.ok(sw.includes("'"+path+"'"),'calendar asset is precached: '+path);
 assert.match(sw,/endsWith\('\/life\/calendar\/'\)/);
 for(const path of ['/ProjectY/life/calendar/native-bridge.js','/ProjectY/life/calendar/unified-sources.js',
 '/ProjectY/yos/daystream/source-adapters.js','/ProjectY/yos/daystream/yos-tasks-auth.js'])
 assert.ok(sw.includes("'"+path+"'"),'source adapter refresh is network-first: '+path);
 assert.match(sw,/event\.request\.mode==='navigate'/);
});


test('Additive direct task import reuses original local-storage protection and UI',()=>{
 assert.match(boot,/importDirectTasks\(p\)/);
 assert.match(boot,/yos-daystream-direct-task-import-v1/);
 assert.match(boot,/if\(!web\.write\(updated\)\)return false/);
 assert.match(boot,/sourceRef:ref,done:false/);
 assert.match(boot,/const days=\{\.\.\.current\.days\}/);
 assert.match(boot,/if\(!valid\(current\)\)return false/);
 assert.match(boot,/if\(!confirm\('元のDAYSTREAMへ'/);
 assert.doesNotMatch(boot,/YOS_NOTION_INTEGRATION_TOKEN/);
 assert.equal((html.match(/id="timelinePanel"/g)||[]).length,1);
 assert.equal((html.match(/id="yosWebImport"/g)||[]).length,1);
});


test('Standard overview fits sparse days and expands only for dense days without hiding hours',()=>{
 const source=html.slice(html.indexOf('const flowScale=22;'),html.indexOf('function yosOverviewBudget()'));
 const helpers=vm.runInNewContext(source+'\n;({yosOverviewAxis,yosOverviewCard,yosBackdropRows,yosCardGap})',{window:{innerWidth:390}});
 const {yosOverviewAxis:axisFor,yosOverviewCard:cardFor,yosBackdropRows:backdrops,yosCardGap:gap}=helpers;
 for(const width of [320,390,402]){
  const rows=[{s:0,d:390,t:'睡眠',kind:'task'},...Array.from({length:2},(_,i)=>({s:420+i*90,d:5,t:'タスク',kind:'task'}))];
  const sparse=axisFor(rows,550,backdrops(rows),width);
  assert.ok(sparse.coordinate(1440)<=550.001);
  assert.ok(cardFor({t:'起床',d:2},width).height>=60);
  for(const [item,plan] of sparse.parallel)assert.ok(plan.height>=60);
  for(let h=0;h<24;h++)assert.ok(sparse.coordinate((h+1)*60)-sparse.coordinate(h*60)>=15.999);
  for(let minute=0;minute<=1440;minute+=7)assert.ok(Math.abs(sparse.minuteAt(sparse.coordinate(minute))-minute)<1e-7);
  const dense=Array.from({length:45},(_,i)=>({s:360+Math.floor(i/3)*2,d:5,t:i%3===0?'長いタスク名称も表示する':'タスク',kind:'task'}));
  const overflow=axisFor(dense,550,backdrops(dense),width);
  assert.ok(overflow.coordinate(1440)>550);
  const rectangles=dense.map(item=>{const p=overflow.parallel.get(item),top=overflow.coordinate(item.s)+p.offset;return {top,bottom:top+p.height,left:p.col/p.count,right:(p.col+1)/p.count}});
  for(let i=0;i<rectangles.length;i++)for(let j=i+1;j<rectangles.length;j++){const a=rectangles[i],b=rectangles[j];assert.ok(a.bottom<=b.top+1e-7||b.bottom<=a.top+1e-7||a.right<=b.left||b.right<=a.left);}
 }
});

test('DAYSTREAM daily review separates planned time, recorded intervals and unknown durations',()=>{
 const source=html.slice(html.indexOf('// DAYSTREAM_DAY_REVIEW_START'),html.indexOf('// DAYSTREAM_DAY_REVIEW_END'));
 const {review,valid}=vm.runInNewContext(source+'\n;({review:yosDayReview,valid:yosDayTypeMapValid})',{});
 const day='2026-11-30',from=Date.parse('2026-11-30T00:00:00+09:00'),until=from+86400000;
 const r=(id,day,startedAt,at)=>({id,day,startedAt,at});
 const rows=[{s:60,d:60},{s:90,d:60},{s:200,d:15}];
 const records=[r(1,'2026-11-29','2026-11-29T23:45:00+09:00','2026-11-30T01:00:00+09:00'),r(2,day,'2026-11-30T00:30:00+09:00','2026-11-30T01:30:00+09:00'),r(3,day,null,'2026-11-30T12:00:00+09:00'),r(4,day,'2026-11-30T23:30:00+09:00','2026-12-01T00:30:00+09:00')];
 const original=JSON.stringify([rows,records]);
 assert.deepEqual(JSON.parse(JSON.stringify(review(rows,records,day,from,until))),{occupied:105,actual:120,measured:3,unknown:1});
 assert.equal(JSON.stringify([rows,records]),original);
 assert.equal(review(rows,[],day,from,until).actual,null);
 assert.equal(review([...rows,{s:0,d:30,isTest:true}],[],day,from,until).occupied,105);
 assert.equal(review(rows,[r(7,'2026-11-29','2026-11-29T23:45:00+09:00','2026-11-30T00:00:00+09:00')],day,from,until).actual,null);
 assert.equal(review(rows,null,day,from,until).unknown,null);
 assert.equal(review(rows,[r(1,day,'2026-11-30T10:00:00+09:00','2026-11-30T09:00:00+09:00')],day,from,until).unknown,1);
 assert.equal(review(rows,[r(2,day,'2026-11-30T09:00:00+09:00','2026-11-30T09:00:00+09:00')],day,from,until).actual,0);
 assert.equal(valid(undefined),true);
 assert.equal(valid({[day]:'勤務日'}),true);
 assert.equal(valid({[day]:'休日'}),true);
 assert.equal(valid({[day]:'疲労日'}),true);
 assert.equal(valid({[day]:'特別な日'}),true);
 assert.equal(valid({[day]:'推測'}),false);
 assert.equal(valid([]),false);
 assert.match(html,/const next=\{\.\.\.current,version:1,days:/);
 assert.match(html,/const updated=\{\.\.\.current,version:1,days,/);
 assert.match(html,/予定時間の合計/);
});

test('DAYSTREAM day type policy bounds optional batch placement without changing confirmed plans',()=>{
 const slot=html.slice(html.indexOf('function yosFindSlot('),html.indexOf('// YOS_UNIFIED_SLOT_END'));
 const source=html.slice(html.indexOf('// YOS_UNIFIED_BATCH_START'),html.indexOf('// YOS_UNIFIED_BATCH_END'));
 const {plan,policy}=vm.runInNewContext(slot+'\n'+source+'\n;({plan:yosBatchPlan,policy:yosBatchPolicy})',{});
 const day='2026-11-30',rows=[{s:600,d:45}],tasks=Array.from({length:5},(_,i)=>({id:String(i),title:'task'+i,status:'次にやる',priority:'P1',due:day}));
 const original=JSON.stringify([tasks,rows]);
 assert.equal(policy(null,1000).ok,false);
 assert.equal(policy('疲労日',1000).ok,false);
 assert.equal(policy('勤務日',null).ok,false);
 assert.equal(policy('',null).ok,false);
 assert.equal(policy('勤務日',1000).maxItems,3);
 assert.equal(policy('休日',1000).maxItems,1);
 assert.equal(policy('特別な日',1000).maxItems,1);
 assert.equal(plan(tasks,rows,540,day,policy('勤務日',539)).length,0);
 assert.equal(plan(tasks,rows,540,day,policy('勤務日',570)).length,0);
 const work=plan(tasks,rows,540,day,policy('勤務日',1000));
 assert.equal(work.length,3);
 assert.ok(work.every(x=>x.at>=540&&x.at+x.d<=1000));
 assert.ok(work.every(x=>x.at+x.d<=585||x.at>=660));
 assert.equal(plan(tasks,rows,540,day,policy('休日',1000)).length,1);
 assert.equal(plan(tasks,rows,540,day,policy('特別な日',1000)).length,1);
 assert.equal(plan(tasks,rows,540,day,policy('疲労日',1000)).length,0);
 assert.equal(JSON.stringify([tasks,rows]),original);
 assert.match(html,/if\(!saved\)items=priorItems/);
 assert.match(html,/currentPolicy\.end!==policy\.end/);
});
