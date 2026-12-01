import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {chromium,webkit} from 'playwright';
const type=process.env.YOS_BROWSER||'chromium',browser=await (type==='webkit'?webkit:chromium).launch({headless:true});
const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,deviceScaleFactor:2});
const errors=[];
page.on('pageerror',error=>errors.push(String(error)));
try{
 const res=await page.goto('http://127.0.0.1:4173/yos/daystream/',{waitUntil:'domcontentloaded'});
 assert.equal(res.status(),200);
 await page.locator('#daystreamEmpty').waitFor();
 assert.equal(await page.locator('#tl').isVisible(),false);
 assert.equal(await page.locator('#yosCompatPanel').isVisible(),false);
 const dateTop=await page.locator('.flow-date-row').boundingBox();
 const controlsTop=await page.locator('.flow-tools > summary').boundingBox();
 assert.equal(await page.locator('.native-tools summary').isVisible(),false,'connection stays inside extra controls');
 const header=await page.locator('.top').boundingBox();
 assert.ok(header && header.y<=12 && dateTop && dateTop.y<=36,'brand and date start at the top on a normal mobile viewport');
 assert.equal(await page.locator('.top').evaluate(el=>getComputedStyle(el,'::before').display),'none','redundant brand hidden');
 assert.equal(await page.locator('#yosChicOverview').getAttribute('data-empty'),'');
 assert.equal(await page.locator('#yosChicOverview').isVisible(),false);
 assert.equal(await page.locator('#yosCompatPanel').getAttribute('open'),null);
 assert.ok(controlsTop && dateTop.y+dateTop.height<=controlsTop.y,'extra controls are below the date');

 await page.locator('.flow-tools > summary').click();
 await page.locator('.native-tools summary').click();
 await page.locator('#yosWebImport').waitFor();
 assert.equal(await page.locator('#yosWebHistory').isVisible(),true);
 await page.locator('#addBtn').click();
 await page.locator('#wizardNext').click();
 assert.match(await page.locator('#wizardError').textContent(),/名前/);
 await page.locator('#newTitle').fill('WIZARD CREATE');
 await page.locator('#wizardNext').click();
 assert.equal(await page.locator('#newTitle').isVisible(),false);
 await page.locator('#newTime').fill('13:00');await page.locator('#wizardNext').click();
 await page.locator('#newDuration').fill('1440');await page.locator('#wizardNext').click();
 assert.match(await page.locator('#wizardError').textContent(),/24:00/);
 await page.locator('#newDuration').fill('30');await page.locator('#wizardNext').click();
 await page.locator('.wizard-import summary').click();
 await page.locator('#shortcutNamesImport').fill('PayPay\nMorning\nPayPay');await page.locator('#saveShortcutNames').click();
 assert.match(await page.locator('#shortcutNamesStatus').textContent(),/2件/);
 await page.locator('#shortcutSearch').fill('pay');
 assert.equal(await page.locator('#shortcutPicker option[value="Morning"]').evaluate(el=>el.hidden),true);
 await page.locator('#shortcutPicker').selectOption('PayPay');await page.locator('#wizardNext').click();
 assert.match(await page.locator('#wizardSummary').textContent(),/PayPay/);
 await page.locator('#wizardBack').click();assert.equal(await page.locator('#newShortcut').inputValue(),'PayPay');
 await page.locator('#wizardNext').click();await page.locator('#saveBtn').click();
 const created=await page.evaluate(()=>Object.values(JSON.parse(localStorage.getItem('YOS_DAYSTREAM_WEB_PLAN_V1')).days).flat().find(x=>x.t==='WIZARD CREATE'));
 assert.equal(await page.locator('#daystreamEmpty').isVisible(),false);
 assert.equal(await page.locator('#tl').isVisible(),true);
 assert.equal(created.shortcut,'PayPay');assert.equal(created.s,780);assert.equal(created.d,30);
 await page.evaluate(()=>beginLocalEdit(items.find(x=>x.t==='WIZARD CREATE')));
 assert.equal(await page.locator('#newTitle').isVisible(),true);assert.equal(await page.locator('#newTime').isVisible(),true);
 await page.locator('#cancelEditor').click();

 // Action history must preserve existing task cards, with intentional, reversible changes.
 assert.equal(await page.locator('#yosUndoBtn').isEnabled(),true);
 assert.equal(await page.locator('#yosRedoBtn').isEnabled(),false);
 const touchSafety=await page.locator('#tl .card.task').first().evaluate(el=>({
  surface:getComputedStyle(el).touchAction,
  grip:getComputedStyle(el.querySelector('.task-drag-grip')).touchAction
 }));
 assert.equal(touchSafety.surface,'pan-y','swiping over task card should scroll page, not move task');
 assert.equal(touchSafety.grip,'none','only the dedicated handle may initiate vertical dragging');
 await page.locator('#yosUndoBtn').click();
 const undoneTask=await page.evaluate(()=>Object.values(JSON.parse(localStorage.getItem('YOS_DAYSTREAM_WEB_PLAN_V1')).days).flat().some(x=>x.t==='WIZARD CREATE'));
 assert.equal(undoneTask,false,'undo removes newly created local card');
 assert.equal(await page.locator('#yosRedoBtn').isEnabled(),true);
 await page.locator('#yosRedoBtn').click();
 const redoneTask=await page.evaluate(()=>Object.values(JSON.parse(localStorage.getItem('YOS_DAYSTREAM_WEB_PLAN_V1')).days).flat().find(x=>x.t==='WIZARD CREATE'));
 assert.equal(redoneTask.s,780,'redo restores the same local card without changing its time');
 assert.equal(redoneTask.shortcut,'PayPay','redo preserves existing shortcut association');

 const completeResult=await page.evaluate(()=>{
  const task=items.find(x=>x.t==='WIZARD CREATE');toggleTaskDone(task);
  return {done:Boolean(items.find(x=>x.t==='WIZARD CREATE').done),actions:JSON.parse(localStorage.getItem('YOS_DAYSTREAM_WEB_ACTIONS_V1')||'[]').length};
 });
 assert.equal(completeResult.done,true);
 assert.equal(completeResult.actions,1);
 await page.locator('#yosUndoBtn').click();
 const undoneCompletion=await page.evaluate(()=>({
  done:Boolean(items.find(x=>x.t==='WIZARD CREATE').done),
  actions:JSON.parse(localStorage.getItem('YOS_DAYSTREAM_WEB_ACTIONS_V1')||'[]').length
 }));
 assert.equal(undoneCompletion.done,false,'undo restores local task incomplete status');
 assert.equal(undoneCompletion.actions,0,'undo rolls back its local completion log');
 await page.locator('#yosRedoBtn').click();
 const redoneCompletion=await page.evaluate(()=>({
  done:Boolean(items.find(x=>x.t==='WIZARD CREATE').done),
  actions:JSON.parse(localStorage.getItem('YOS_DAYSTREAM_WEB_ACTIONS_V1')||'[]').length
 }));
 assert.equal(redoneCompletion.done,true,'redo restores local completion status');
 assert.equal(redoneCompletion.actions,1,'redo restores original local completion log');


 // Day type is optional, reversible, per date, and must not change existing rows.
 await page.locator('[data-tab="analysis"]').click();
 const originalPlan=await page.evaluate(()=>JSON.parse(localStorage.getItem('YOS_DAYSTREAM_WEB_PLAN_V1')));
 const reviewDay=await page.evaluate(()=>selectedDay);
 assert.equal(await page.locator('#yosDayType').inputValue(),'');
 await page.locator('#yosDayType').selectOption('疲労日');
 const typed=await page.evaluate(()=>JSON.parse(localStorage.getItem('YOS_DAYSTREAM_WEB_PLAN_V1')));
 assert.deepEqual(typed.days,originalPlan.days);
 assert.equal(typed.dayTypes[reviewDay],'疲労日');
 assert.match(await page.locator('#yosActualReview').textContent(),/実測区間：未確認/);
 await page.locator('[data-tab="timeline"]').click();
 await page.locator('#yosUndoBtn').click();
 await page.locator('[data-tab="analysis"]').click();
 assert.equal(await page.locator('#yosDayType').inputValue(),'');
 await page.locator('[data-tab="timeline"]').click();
 await page.locator('#yosRedoBtn').click();
 await page.locator('[data-tab="analysis"]').click();
 assert.equal(await page.locator('#yosDayType').inputValue(),'疲労日');
 await page.reload({waitUntil:'domcontentloaded'});
 await page.locator('[data-tab="analysis"]').click();
 assert.equal(await page.locator('#yosDayType').inputValue(),'疲労日');
 assert.equal(await page.evaluate(()=>{const p=JSON.parse(localStorage.getItem('YOS_DAYSTREAM_WEB_PLAN_V1'));return p.dayTypes[selectedDay]}),'疲労日');
 const reviewResult=await page.evaluate(()=>{
  const web=window.YOS_DAYSTREAM_WEB,from=parseDay(selectedDay);from.setHours(0,0,0,0);const until=new Date(from);until.setDate(until.getDate()+1);
  const day=selectedDay,prev=localStorage.getItem('YOS_DAYSTREAM_WEB_ACTIONS_V1');
  try{
   localStorage.setItem('YOS_DAYSTREAM_WEB_ACTIONS_V1',JSON.stringify([{id:9001,day,startedAt:new Date(+from+60*60000).toISOString(),at:new Date(+from+90*60000).toISOString()},{id:9002,day,startedAt:new Date(+from+75*60000).toISOString(),at:new Date(+from+120*60000).toISOString()}]));
   return web.dayReview([{s:30,d:60},{s:60,d:60}],day,+from,+until);
  }finally{if(prev===null)localStorage.removeItem('YOS_DAYSTREAM_WEB_ACTIONS_V1');else localStorage.setItem('YOS_DAYSTREAM_WEB_ACTIONS_V1',prev)}
 });
 assert.deepEqual(reviewResult,{occupied:90,actual:60,measured:2,unknown:0});
 const failure=await page.evaluate(()=>{
  const key='YOS_DAYSTREAM_WEB_PLAN_V1',old=localStorage.getItem(key),web=window.YOS_DAYSTREAM_WEB;
  const original=Storage.prototype.setItem;
  Storage.prototype.setItem=function(k,v){if(k===key)throw Error('quota');return original.call(this,k,v)};
  try{return {ok:web.setDayType(selectedDay,'休日'),same:localStorage.getItem(key)===old}}finally{Storage.prototype.setItem=original}
 });
 assert.deepEqual(failure,{ok:false,same:true});
 // The existing task screen enforces the selected day type and an explicit end.
 await page.locator('[data-tab="task"]').click();
 await page.locator('#yosPlanAll').click();
 assert.match(await page.locator('#yosPlanBox').textContent(),/疲労日/);
 await page.locator('[data-tab="analysis"]').click();
 await page.locator('#yosDayType').selectOption('休日');
 await page.locator('[data-tab="task"]').click();
 await page.locator('#yosPlanAll').click();
 assert.match(await page.locator('#yosPlanBox').textContent(),/終了上限/);
 await page.evaluate(()=>{
  window.__batchOldTasks=sourceTasks;
  sourceTasks=Array.from({length:3},(_,i)=>({id:'batch-test-'+i,title:'BATCH TEST '+i,status:'次にやる',priority:'P1',due:selectedDay,area:'テスト'}));
 });
 await page.locator('#yosStartFrom').fill('06:00');
 await page.locator('#yosBatchUntil').fill('12:00');
 await page.locator('#yosPlanAll').click();
 assert.match(await page.locator('#yosPlanBox').textContent(),/上位1件/);
 await page.locator('#yosBatchUntil').fill('11:30');
 await page.getByRole('button',{name:'まとめてこの配置を採用'}).click();
 assert.match(await page.locator('#yosPlanBox').textContent(),/再提案/);
 await page.locator('#yosPlanAll').click();
 const blockedBatch=await page.evaluate(()=>{
  const web=window.YOS_DAYSTREAM_WEB,original=web.write,before=JSON.stringify(items),raw=localStorage.getItem('YOS_DAYSTREAM_WEB_PLAN_V1');
  web.write=()=>false;
  try{document.querySelector('#yosPlanBox button').click();return {sameItems:JSON.stringify(items)===before,sameStorage:localStorage.getItem('YOS_DAYSTREAM_WEB_PLAN_V1')===raw};}
  finally{web.write=original;sourceTasks=window.__batchOldTasks;delete window.__batchOldTasks;}
 });
 assert.deepEqual(blockedBatch,{sameItems:true,sameStorage:true});
 await page.locator('[data-tab="timeline"]').click();
 const status=await page.evaluate(()=>{
  const day=new Date(),iso=[day.getFullYear(),String(day.getMonth()+1).padStart(2,'0'),String(day.getDate()).padStart(2,'0')].join('-');
  const p={version:1,days:{[iso]:[{id:19001,t:'WEB PORT STORAGE SMOKE',s:480,d:30,kind:'task'}]},hiddenCalendar:{}};
  return {ok:window.YOS_DAYSTREAM_WEB.write(p),day};
 });
 assert.equal(status.ok,true,'browser save writes verified local plan');
 await page.reload({waitUntil:'domcontentloaded'});
 await page.getByText('WEB PORT STORAGE SMOKE',{exact:false}).first().waitFor();
 const changed=await page.evaluate(()=>{
  const p=JSON.parse(localStorage.getItem('YOS_DAYSTREAM_WEB_PLAN_V1'));
  p.days[Object.keys(p.days)[0]][0].s=540;
  const ok=window.YOS_DAYSTREAM_WEB.write(p);
  return {ok,backup:localStorage.getItem('YOS_DAYSTREAM_WEB_PLAN_BACKUP_V1')};
 });
 assert.equal(changed.ok,true);
 assert.match(changed.backup,/WEB PORT STORAGE SMOKE/);
 const learning=await page.evaluate(()=>{
  const web=window.YOS_DAYSTREAM_WEB,stamp=new Date().toISOString();
  for(let i=0;i<3;i++)web.logCompletion({title:'完了試験',at:stamp,day:'2026-11-13',plannedStart:540});
  return web.suggestions()
 });
 assert.equal(learning.length,1);
 assert.equal(learning[0].count,3);
 const importState=await page.evaluate(()=>{
  const parser=window.YOS_DAYSTREAM_SOURCES;
  const calendar=parser.parseICS('BEGIN:VCALENDAR\nBEGIN:VEVENT\nUID:source1\nSUMMARY:Web read-only fixture\nDTSTART:20261113T090000\nDTEND:20261113T100000\nEND:VEVENT\nEND:VCALENDAR');
  const tasks=parser.normalizeTasks({items:[{id:'12345678-1234-1234-1234-123456789012',title:'Web imported task',status:'次にやる',priority:'P2',due:'2026-11-13'}]});
  localStorage.setItem('YOS_DAYSTREAM_WEB_CAL_SNAPSHOT_V1',JSON.stringify(calendar));
  localStorage.setItem('YOS_DAYSTREAM_WEB_TASK_SNAPSHOT_V1',JSON.stringify(tasks));
  return {calendarCount:calendar.eventCount,taskCount:tasks.items.length}
 });
 assert.equal(importState.calendarCount,1);
 assert.equal(importState.taskCount,1);
 await page.reload({waitUntil:'domcontentloaded'});
 assert.match(await page.locator('#yosWebSourceState').textContent(),/タスク手動取込/);
 assert.match(await page.locator('#yosWebSourceState').textContent(),/Apple予定手動取込/);
 await page.locator('[data-tab="task"]').click();
 assert.match(await page.locator('#yosTaskSourceStatus').innerText(),/手動取込のTasks写し/);
 assert.match(await page.locator('#yosSourceTasks').innerText(),/Web imported task/);
 const started=await page.evaluate(()=>{
  const web=window.YOS_DAYSTREAM_WEB,at=new Date().toISOString();
  for(let i=0;i<3;i++){
   web.markStarted({id:900001+i,day:'2026-11-13'});
   web.logCompletion({id:900001+i,title:'Started action',at:new Date(Date.now()+1000).toISOString(),day:'2026-11-13',plannedStart:600});
  }
  return web.suggestions().find(x=>x.title==='Started action')
 });
 assert.equal(started.kind,'start');
 assert.equal(started.count,3);
 const downloadTask=page.waitForEvent('download');
 await page.locator('.flow-tools').evaluate(el=>{el.open=true});
 await page.locator('.native-tools').evaluate(el=>{el.open=true});
 await page.locator('#yosWebExport').click();
 const download=await downloadTask;
 assert.equal(download.suggestedFilename(),'YOS_DAYSTREAM_WEB_ALL_BACKUP.json');
 const packageText=await fs.readFile(await download.path(),'utf8');
 const pack=JSON.parse(packageText);
 assert.equal(pack.schema,'yos-daystream-web-all-backup-v1');
 assert.ok(pack.plan.days);
 assert.ok(Array.isArray(pack.actions));
 assert.ok(pack.actions.some(a=>a.title==='Started action'&&a.startedAt));
 assert.equal(pack.tasks.items[0].title,'Web imported task');
 assert.equal(pack.calendar.eventCount,1);
 const cancelled=await page.evaluate(()=>{
  const web=window.YOS_DAYSTREAM_WEB,day='2026-11-13';
  const before=JSON.parse(localStorage.getItem('YOS_DAYSTREAM_WEB_ACTIONS_V1')||'[]').length;
  const ok=web.undoCompletion({id:900001,day});
  const after=JSON.parse(localStorage.getItem('YOS_DAYSTREAM_WEB_ACTIONS_V1')||'[]');
  const hints=web.suggestions().find(x=>x.title==='Started action');
  const firstStart=web.markStarted({id:990123,day});
  const actual=JSON.parse(localStorage.getItem('YOS_DAYSTREAM_WEB_STARTS_V1'))[day+'|990123'];
  const secondStart=web.markStarted({id:990123,day});
  const unchanged=JSON.parse(localStorage.getItem('YOS_DAYSTREAM_WEB_STARTS_V1'))[day+'|990123']===actual;
  return {before,after:after.length,ok,remaining:after.filter(x=>x.title==='Started action').length,hints:hints??null,firstStart,secondStart,unchanged};
 });
 assert.equal(cancelled.ok,true);
 assert.equal(cancelled.before-cancelled.after,1,'undo removes one historical completion');
 assert.equal(cancelled.remaining,2);
 assert.equal(cancelled.hints,null,'cancelled completion cannot create a three-occurrence recommendation');
 assert.equal(cancelled.firstStart,true);
 assert.equal(cancelled.secondStart,true);
 assert.equal(cancelled.unchanged,true,'a duplicate start tap does not overwrite confirmed first start');


 assert.equal(await page.locator('#yosWebTaskRefresh').count(),1,'private iPhone Notion entry exists');
 const localSchedule=await page.evaluate(()=>{
  localStorage.removeItem('YOS_DAYSTREAM_WEB_CAL_SNAPSHOT_V1');
  localStorage.setItem('yos-life-v1',JSON.stringify({days:{'2026-11-13':{schedule:[{title:'LIFE BROWSER SMOKE',start:'2026-11-13T18:00:00+09:00',end:'2026-11-13T18:45:00+09:00'}]}}}));
  return true
 });
 assert.equal(localSchedule,true);
 await page.reload({waitUntil:'domcontentloaded'});
 const inherited=await page.evaluate(()=>window.YOS_CHARCOAL_BOOT);
 assert.equal(inherited.calendarSource,'yos-life-local');
 assert.equal(inherited.calendarDays['2026-11-13'][0].title,'LIFE BROWSER SMOKE');
 assert.match(await page.locator('#yosWebSourceState').textContent(),/保存済みMY WAY生活予定/);
 page.on('dialog',async dialog=>dialog.accept());
 const adopted=await page.evaluate(()=>{
  const title='WEB PORT STORAGE SMOKE',web=window.YOS_DAYSTREAM_WEB;
  const before=JSON.parse(localStorage.getItem('YOS_DAYSTREAM_WEB_PLAN_V1'));
  const day=Object.keys(before.days)[0];
  const wrong=window.YOS_DAYSTREAM_APPLY_SUGGESTION({title,kind:'completion',count:3,suggested:'13:00'});
  const result=window.YOS_DAYSTREAM_APPLY_SUGGESTION({title,kind:'start',count:3,suggested:'13:00'});
  const saved=JSON.parse(localStorage.getItem('YOS_DAYSTREAM_WEB_PLAN_V1'));
  return {wrong:wrong.ok,ok:result.ok,start:saved.days[day].find(x=>x.t===title)?.s,old:before.days[day].find(x=>x.t===title)?.s};
 });
 assert.equal(adopted.wrong,false,'completion-only history never moves task start');
 assert.equal(adopted.ok,true,'verified, user-approved start suggestion moves unambiguous task');
 assert.equal(adopted.start,780);
 assert.notEqual(adopted.start,adopted.old);
 await page.reload({waitUntil:'domcontentloaded'});
 const kept=await page.evaluate(()=>{
  const p=JSON.parse(localStorage.getItem('YOS_DAYSTREAM_WEB_PLAN_V1'));
  return Object.values(p.days).flat().find(x=>x.t==='WEB PORT STORAGE SMOKE')?.s
 });
 assert.equal(kept,780,'adopted actual-start proposal survives reload');
 // Restore the downloaded package through the same file input used on iPhone.
 await Promise.all([
  page.waitForNavigation({waitUntil:'domcontentloaded'}),
  page.locator('#yosWebFile').setInputFiles({name:'restore.json',mimeType:'application/json',buffer:Buffer.from(packageText)})
 ]);
 const restored=await page.evaluate(()=>({
  plan:JSON.parse(localStorage.getItem('YOS_DAYSTREAM_WEB_PLAN_V1')),
  actions:JSON.parse(localStorage.getItem('YOS_DAYSTREAM_WEB_ACTIONS_V1')),
  tasks:JSON.parse(localStorage.getItem('YOS_DAYSTREAM_WEB_TASK_SNAPSHOT_V1')),
  calendar:JSON.parse(localStorage.getItem('YOS_DAYSTREAM_WEB_CAL_SNAPSHOT_V1')),
  prior:JSON.parse(localStorage.getItem('YOS_DAYSTREAM_WEB_PLAN_V1_BACKUP'))
 }));
 assert.deepEqual(restored.plan,pack.plan,'portable backup restores the actual downloaded plan');
 assert.deepEqual(restored.actions,pack.actions);
 assert.deepEqual(restored.tasks,pack.tasks);
 assert.deepEqual(restored.calendar,pack.calendar);
 assert.equal(Object.values(restored.prior.days).flat().find(x=>x.t==='WEB PORT STORAGE SMOKE').s,780,'pre-restore plan is backed up');
 const utcICS='BEGIN:VCALENDAR\nBEGIN:VEVENT\nUID:ui-utc\nSUMMARY:UTC FILE INPUT\nDTSTART:20261113T003000Z\nDTEND:20261113T010000Z\nEND:VEVENT\nEND:VCALENDAR';
 await Promise.all([
  page.waitForNavigation({waitUntil:'domcontentloaded'}),
  page.locator('#yosWebFile').setInputFiles({name:'calendar.ics',mimeType:'text/calendar',buffer:Buffer.from(utcICS)})
 ]);
 const imported=await page.evaluate(()=>JSON.parse(localStorage.getItem('YOS_DAYSTREAM_WEB_CAL_SNAPSHOT_V1')));
 assert.equal(imported.calendarDays['2026-11-13'][0].start,570,'file input converts UTC to Japan time');
 if(type==='chromium'){
  await page.evaluate(async()=>{await navigator.serviceWorker.ready});
  await page.reload({waitUntil:'networkidle'});
  assert.equal(await page.evaluate(()=>Boolean(navigator.serviceWorker.controller)),true);
  await page.context().setOffline(true);
  await page.reload({waitUntil:'domcontentloaded'});
  await page.locator('#timelinePanel').waitFor();
  const offline=await page.evaluate(()=>({plan:JSON.parse(localStorage.getItem('YOS_DAYSTREAM_WEB_PLAN_V1')),calendar:window.YOS_CHARCOAL_BOOT.calendarDays}));
  assert.deepEqual(offline.plan,pack.plan,'offline launch preserves restored plan');
  assert.equal(offline.calendar['2026-11-13'][0].start,570,'offline launch retains imported calendar');
 }
 // The public DAYSTREAM never initiates Google identity to read private Notion tasks.
 // Its single sync action opens the existing iPhone Scriptable route instead.
 const liveContext=await browser.newContext({viewport:{width:390,height:844},timezoneId:'Asia/Tokyo',serviceWorkers:'block'});
 const live=await liveContext.newPage();
 const remote=[];
 live.on('request',request=>{if(/accounts\.google\.com|project-y-yos-ai\.vercel\.app/.test(request.url()))remote.push(request.url())});
 await live.goto('http://127.0.0.1:4173/yos/daystream/',{waitUntil:'domcontentloaded'});
 const link=live.locator('#yosTimelineSync');
 assert.equal(await link.isVisible(),true);
 assert.equal(await link.getAttribute('href'),'scriptable:///run?scriptName=YOS%20DAYSTREAM%20Notion');
 assert.equal(await live.locator('#yosTimelineGoogle').count(),0);
 assert.equal(await live.locator('script[src="./yos-tasks-auth.js"]').count(),0);
 await live.evaluate(()=>{window.__syncHandoff=null;const el=document.getElementById('yosTimelineSync');el.addEventListener('click',event=>{event.preventDefault();window.__syncHandoff=el.href},{once:true})});
 await link.click();
 assert.equal(await live.evaluate(()=>window.__syncHandoff),'scriptable:///run?scriptName=YOS%20DAYSTREAM%20Notion');
 assert.deepEqual(remote,[],'no Google sign-in or server request for a one-tap handoff');
 await liveContext.close();

 // A private JSON import merges into THIS original PWA's existing plan.
 // It must not replace native cards, existing times, or unrelated app data.
 const mergeContext=await browser.newContext({viewport:{width:390,height:844},timezoneId:'Asia/Tokyo',serviceWorkers:'block'});
 const mergePage=await mergeContext.newPage();
 const mergeErrors=[];mergePage.on('pageerror',e=>mergeErrors.push(e.message));
 mergePage.on('dialog',dialog=>dialog.accept());
 await mergePage.goto('http://127.0.0.1:4173/yos/daystream/',{waitUntil:'domcontentloaded'});
 const beforeMerge=await mergePage.evaluate(()=>{
  const p={version:1,days:{
   '2026-12-01':[{id:7001,t:'既存テスト',s:900,d:30,kind:'task',done:false}],
   '2026-11-17':[{id:7002,t:'別の日',s:540,d:30,kind:'task',done:false}]
  },hiddenCalendar:{}};
  if(!window.YOS_DAYSTREAM_WEB.write(p))throw Error('Cannot store original plan');
  return p;
 });
 await mergePage.reload({waitUntil:'domcontentloaded'});
 const packageData={schema:'yos-daystream-direct-task-import-v1',items:[
  {sourceId:'a'.repeat(32),day:'2026-12-01',title:'起床',s:860,d:2},
  {sourceId:'b'.repeat(32),day:'2026-12-01',title:'水を飲む',s:862,d:3}
 ]};
 await Promise.all([
  mergePage.waitForNavigation({waitUntil:'domcontentloaded'}),
  mergePage.locator('#yosWebFile').setInputFiles({name:'private-daystream.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(packageData))})
 ]);
 const firstMerge=await mergePage.evaluate(()=>({
  plan:JSON.parse(localStorage.getItem('YOS_DAYSTREAM_WEB_PLAN_V1')),
  backup:JSON.parse(localStorage.getItem('YOS_DAYSTREAM_WEB_PLAN_BACKUP_V1'))
 }));
 assert.deepEqual(firstMerge.backup,beforeMerge,'the entire original plan is backed up');
 assert.equal(firstMerge.plan.days['2026-12-01'].length,3);
 assert.deepEqual(firstMerge.plan.days['2026-12-01'].map(x=>x.t),['既存テスト','起床','水を飲む']);
 assert.deepEqual(firstMerge.plan.days['2026-11-17'],beforeMerge.days['2026-11-17']);
 await mergePage.evaluate(()=>showDay('2026-12-01'));
 assert.equal(await mergePage.locator('#tl .card.task').count(),3);
 assert.equal(await mergePage.locator('#tl .yos-notion-projection').count(),0);
 const edit=await mergePage.evaluate(()=>{
  const p=JSON.parse(localStorage.getItem('YOS_DAYSTREAM_WEB_PLAN_V1'));
  p.days['2026-12-01'].find(x=>x.t==='水を飲む').s=920;
  return window.YOS_DAYSTREAM_WEB.write(p);
 });
 assert.equal(edit,true);
 await mergePage.reload({waitUntil:'domcontentloaded'});
 const importAgain=await mergePage.evaluate(p=>window.YOS_DAYSTREAM_WEB.importDirectTasks(p),packageData);
 assert.equal(importAgain,true,'manual reimport is idempotent');
 const afterAgain=await mergePage.evaluate(()=>JSON.parse(localStorage.getItem('YOS_DAYSTREAM_WEB_PLAN_V1')));
 assert.equal(afterAgain.days['2026-12-01'].length,3);
 assert.equal(afterAgain.days['2026-12-01'].find(x=>x.t==='水を飲む').s,920);
 assert.equal(afterAgain.days['2026-12-01'].find(x=>x.t==='既存テスト').s,900);
 const invalid=await mergePage.evaluate(p=>window.YOS_DAYSTREAM_WEB.importDirectTasks(p),
  {...packageData,items:[packageData.items[0],packageData.items[0]]});
 assert.equal(invalid,false);
 assert.deepEqual(await mergePage.evaluate(()=>JSON.parse(localStorage.getItem('YOS_DAYSTREAM_WEB_PLAN_V1'))),
  afterAgain,'invalid file cannot alter saved plan');
 assert.deepEqual(mergeErrors,[]);
 await mergeContext.close();

 // Screenshot scenario: long sleep overlaps multiple short tasks, two short tasks overlap,
 // and two tasks start at the same minute. Source times must remain unchanged.
 for(const width of [320,390,402]){
  const ctx=await browser.newContext({viewport:{width,height:844},isMobile:true,hasTouch:true,timezoneId:'Asia/Tokyo',serviceWorkers:'block'});
  const p=await ctx.newPage();const errs=[];
  p.on('pageerror',e=>errs.push(e.message));
  await p.goto('http://127.0.0.1:4173/yos/daystream/',{waitUntil:'domcontentloaded'});
  const before=await p.evaluate(()=>{
   const day=localISO(new Date());
   const slots=[
    [2100,'Health｜睡眠時間を確保する',0,470,'task'],
    [2101,'シャワー',100,13,'task'],
    [2102,'洗顔',345,5,'task'],
    [2103,'保湿',348,5,'task'],
    [2104,'歯磨き',353,5,'task'],
    [2105,'同じ開始時刻の長い名前を持つ確認タスク',353,5,'task'],
    [2106,'運動',600,15,'task'],
    [2107,'入浴',620,15,'task'],
    [2108,'メール',720,30,'task'],
    [2109,'記録',752,15,'habit'],
    [2110,'単独',1000,5,'task'],
    [2111,'深い作業',900,50,'task'],
    [2112,'散歩',1200,90,'task']
   ];
   const tasks=slots.map(([id,t,s,d,kind])=>({id,t,s,d,kind,done:false}));
   if(!window.YOS_DAYSTREAM_WEB.write({version:1,days:{[day]:tasks},hiddenCalendar:{}}))throw Error('fixture save failed');
   return tasks;
  });
  await p.reload({waitUntil:'domcontentloaded'});
  const cells=await p.locator('#tl .card').evaluateAll(nodes=>nodes.map(node=>{
   const r=node.getBoundingClientRect(),b=node.querySelector('b'),time=node.querySelector('small');
   return {id:Number(node.dataset.id),top:r.top,bottom:r.bottom,left:r.left,right:r.right,width:r.width,parallel:node.classList.contains('parallel-card'),
    backdrop:node.classList.contains('yos-backdrop'),foreground:node.classList.contains('yos-foreground'),
    thickness:r.height,band:node.dataset.durationBand||'',radius:getComputedStyle(node).borderRadius,
    title:b.textContent,time:time.textContent,color:getComputedStyle(node).backgroundColor,
    accent:getComputedStyle(node).getPropertyValue('--signal-accent').trim(),
    whiteSpace:getComputedStyle(b).whiteSpace,
    textOK:b.scrollWidth<=b.clientWidth+2&&b.scrollHeight<=b.clientHeight+2,
    timeOK:time.scrollWidth<=time.clientWidth+2};
  }));
  assert.equal(cells.length,before.length);
  const byId=new Map(cells.map(c=>[c.id,c]));
  assert.equal(byId.get(2100).backdrop,true,'long task is background, not a narrow lane');
  for(const id of [2101,2102,2103,2104,2105,2106,2107,2108,2110,2111,2112]){
   const item=byId.get(id);
   assert.equal(item.foreground,true,'full-width task '+id);
   assert.ok(item.width>width*(item.parallel ? .28 : .6),'title and hours have enough horizontal space: '+id);
   assert.ok(['normal','nowrap'].includes(item.whiteSpace),'compact rows or wrapped long titles: '+id);
   assert.equal(item.textOK,true,'title not cropped: '+id);
   assert.equal(item.timeOK,true,'full start-end times visible: '+id);
  }
  assert.equal(byId.get(2102).time,'05:45–05:50');
  assert.equal(byId.get(2103).time,'05:48–05:53');
  assert.equal(byId.get(2105).time,'05:53–05:58');

  // Slender short tasks, progressively thicker longer tasks; text-overflow
  // protection is always allowed to increase the height if needed.
  for(const [id,height,band] of [[2110,60,'xs'],[2101,62,'sm'],[2108,64,'md'],[2111,66,'lg'],[2112,68,'xl']]){
   assert.ok(byId.get(id).thickness>=height&&byId.get(id).thickness<=180,'touch-sized bar or necessary wrapping: '+id);
   assert.equal(byId.get(id).band,band,'duration class matches stored duration: '+id);
  }
  assert.ok(byId.get(2105).thickness>byId.get(2110).thickness,
   'long task title wraps instead of being cut in a slim bar');
  assert.equal(byId.get(2110).color,'rgb(232, 226, 243)','default task uses the lavender surface');
  for(const id of [2102,2106,2108,2110]){
   const surface=await p.locator('#tl [data-id="'+id+'"]').evaluate(el=>({
    shadow:getComputedStyle(el).boxShadow,
    before:getComputedStyle(el,'::before').display
   }));
   assert.equal(surface.before,'none','left stripe must be hidden for task '+id);
   assert.ok(!surface.shadow.includes('inset 4px'),'left accent shadow absent for task '+id);
  }
  assert.equal(byId.get(2106).color,'rgb(220, 235, 228)','exercise keeps its category surface');
  for(const [id,accent] of [[2106,'#299d6b'],[2108,'#ba701f'],[2102,'#c1475e'],[2110,'']]){
   assert.equal(byId.get(id).accent,accent,'the compatibility accent is independent of the category surface');
  }
  assert.equal(byId.get(2108).color,byId.get(2110).color,'advice preserves the task category');
  assert.equal(byId.get(2102).color,byId.get(2110).color,'conflicts preserve the task category');
  assert.equal(byId.get(2110).radius,'8px','compact task keeps a quiet rounded edge');

  const distinct=await p.locator('#tl [data-id="2100"], #tl [data-id="2102"], #tl [data-id="2110"]').evaluateAll(nodes=>nodes.map(el=>({
   id:Number(el.dataset.id),background:getComputedStyle(el).backgroundColor,
   border:getComputedStyle(el).borderWidth,borderStyle:getComputedStyle(el).borderStyle,
   borderColor:getComputedStyle(el).borderColor,shadow:getComputedStyle(el).boxShadow,image:getComputedStyle(el).backgroundImage
  })));
  const appearance=new Map(distinct.map(x=>[x.id,x]));
  assert.equal(appearance.get(2100).borderStyle,'solid','long backdrop has a quiet solid outline');
  assert.equal(appearance.get(2102).borderStyle,'solid','short overlapping card has a crisp solid edge');
  assert.equal(appearance.get(2102).border,'1px','short task keeps a quiet boundary');
  assert.equal(appearance.get(2102).borderColor,'rgba(0, 0, 0, 0)','same-tone short tasks use spacing rather than thick outlines');
  assert.equal(appearance.get(2102).shadow,'none','idle cards are flat');
  assert.notEqual(appearance.get(2100).background,appearance.get(2102).background,'background sleep does not look like the red foreground');
  assert.equal(appearance.get(2110).border,'1px','neutral cards share the quiet border');

  assert.equal(appearance.get(2100).image,'none','long sleep backdrop stays flat');
  for(const id of [2102,2110]){
   const fg=appearance.get(id);
   assert.equal(fg.image,'none','foreground cards have a quiet solid fill');
   assert.equal(fg.shadow,'none','idle cards have no decorative shadow');
   assert.ok(!fg.shadow.includes('inset 4px'),'do not restore a stripe on task '+id);
  }



  assert.deepEqual(await p.locator('#tl .hour span').allTextContents(),Array.from({length:24},(_,i)=>String(i).padStart(2,'0')+':00'));
  const visible=cells.filter(c=>!c.backdrop).sort((a,b)=>a.top-b.top);
  for(let i=0;i<visible.length;i++)for(let j=i+1;j<visible.length;j++){const a=visible[i],b=visible[j];assert.ok(a.bottom<=b.top+1||b.bottom<=a.top+1||a.right<=b.left+1||b.right<=a.left+1,'no rectangle collision '+a.id+'/'+b.id);}
  for(const [a,b] of [[2102,2103],[2104,2105]]){assert.equal(byId.get(a).parallel,true);assert.equal(byId.get(b).parallel,true);assert.ok(byId.get(a).right<=byId.get(b).left+1||byId.get(b).right<=byId.get(a).left+1);}
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,'no sideways overflow');
  const grip=p.locator('#tl [data-id="2102"] .task-drag-grip');
  // iPhone has a fixed bottom navigation bar: position the grip in the visible center,
  // not merely inside the viewport while still covered by the dock.
  await p.evaluate(()=>document.querySelector('#tl [data-id="2102"]').scrollIntoView({block:'center',behavior:'instant'}));
  const r=await grip.boundingBox();assert.ok(r&&r.width>=44&&r.height>=44,'draggable grip is reachable');
  await p.evaluate(()=>{const el=document.querySelector('#tl [data-id="2102"]');window.__yosDragTrace=[];for(const name of ['pointerdown','pointermove','pointerup','pointercancel','touchstart','touchmove','touchend'])el.addEventListener(name,e=>window.__yosDragTrace.push({event:name,y:e.clientY,pointerType:e.pointerType,button:e.button,target:e.target.className}),true)});
  await p.mouse.move(r.x+r.width/2,r.y+r.height/2);await p.mouse.down();
  await p.mouse.move(r.x+r.width/2,r.y+r.height/2+130,{steps:12});await p.mouse.up();
  assert.equal(await p.locator('#moveDialog').isVisible(),false,'drag drop must not open the large placement sheet');
  const dragState=await p.evaluate(()=>({s:items.find(x=>x.id===2102).s,note:note.textContent,events:window.__yosDragTrace,scrollY:scrollY}));
  assert.notEqual(dragState.s,345,'drag drop commits immediately without extra confirmation: '+JSON.stringify(dragState));
  assert.notEqual(dragState.s,345,'the grip actually moves a task: '+JSON.stringify(dragState));
  await p.locator('#yosUndoBtn').click();
  assert.equal(await p.evaluate(()=>items.find(x=>x.id===2102).s),345,'undo reverses task move');
  assert.deepEqual(errs,[]);
  await ctx.close();
 }


 // The Scriptable boot browser suite covers native finger drags, WebKit
 // gestures, preview/cancel, failure, undo/redo, and saved-plan reload.
 const gestureContext=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,timezoneId:'Asia/Tokyo',serviceWorkers:'block'});
 const gp=await gestureContext.newPage();
 const gestureErrors=[];gp.on('pageerror',e=>gestureErrors.push(e.message));
 await gp.goto('http://127.0.0.1:4173/yos/daystream/',{waitUntil:'domcontentloaded'});
 // Verify the existing timeline renders long fixed and editable windows behind live status cards.
 await gp.evaluate(()=>{
  items=[
   {id:1,t:'睡眠',s:30,d:450,kind:'schedule',f:true},
   {id:2,t:'テスト',s:260,d:30,kind:'task'},
   {id:3,t:'深い作業',s:390,d:120,kind:'task'},
   {id:4,t:'筋トレ',s:600,d:30,kind:'task'},
   {id:5,t:'入浴',s:635,d:30,kind:'habit'},
   {id:6,t:'読書',s:800,d:20,kind:'task'},
   {id:7,t:'掃除',s:823,d:20,kind:'habit'},
   {id:8,t:'自由時間',s:1140,d:20,kind:'task'}
  ];
  render();updateReview();
 });
 const card=id=>gp.locator('#tl .card[data-id="'+id+'"]');
 assert.match(await card(1).getAttribute('class'),/yos-backdrop/);
 assert.match(await card(3).getAttribute('class'),/yos-backdrop/);
 assert.equal(await card(2).locator('.layer-status').textContent(),'！');
 assert.match(await card(2).getAttribute('aria-label'),/時間衝突|時間重複/,'compact warning retains accessible conflict reason');
 assert.equal(await card(4).locator('.layer-status').textContent(),'＋ 相乗候補');
 assert.equal(await card(6).locator('.layer-status').textContent(),'− 注意');
 assert.equal(await card(8).locator('.layer-status').count(),0);
 const sleep=await card(1).boundingBox(),work=await card(3).boundingBox(),testCard=await card(2).boundingBox();
 assert.ok(sleep.x+sleep.width<=work.x,'overlapping long intervals have separate lanes');
 assert.ok(testCard.y>sleep.y&&testCard.y<sleep.y+sleep.height,'short action is inside the sleep window');
 assert.equal(await card(2).evaluate(el=>{
  const rect=el.getBoundingClientRect();
  return getComputedStyle(el).getPropertyValue('--signal-accent').trim()==='#c1475e'&&Number(getComputedStyle(el).zIndex)>Number(getComputedStyle(document.querySelector('.yos-backdrop')).zIndex)&&rect.width>0;
 }),true,'danger tint and foreground stacking are computed by the browser');
 await gp.evaluate(()=>{items.find(item=>item.id===2).s=540;render();updateReview();});
 assert.equal(await card(2).locator('.layer-status').count(),0,'conflict tint disappears when moved clear');
 assert.deepEqual(gestureErrors,[],'no browser errors in three-gesture interactions');
 await gestureContext.close();

 assert.deepEqual(errors,[],'no script errors during load, storage, reload or learning');
 console.log('DAYSTREAM Web port browser smoke PASS',type);
}finally{await browser.close()}
