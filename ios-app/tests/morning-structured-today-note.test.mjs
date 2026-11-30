import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const source=readFileSync(new URL('../scriptable/YOS Today Note.js',import.meta.url),'utf8');
const AsyncFunction=Object.getPrototypeOf(async function(){}).constructor;
async function run(args){const log={present:0,complete:0};class WebView{async loadHTML(s){log.html=s}async present(){log.present++}};const Script={complete(){log.complete++},setShortcutOutput(v){log.output=v}};await new AsyncFunction('args','WebView','Script',source)(args,WebView,Script);assert.equal(log.present,1);assert.equal(log.complete,1);return log}
test('Morning legacy text preserves old output, escaping, journal and DAYSTREAM',async()=>{const text='【予定】\nテスト <script>';const r=await run({shortcutParameter:text});assert.equal(r.output,text);assert.ok(r.html.includes('テスト &lt;script&gt;'));assert.ok(r.html.includes('journal-headlines'));assert.ok(r.html.includes('morning-daystream-next'));const m=await run({});assert.ok(m.html.includes('入力未取得'));assert.ok(!m.html.includes('id="morning-daystream-next"'));assert.equal((await run({shortcutParameter:{text:'旧形式'}})).output,'旧形式')});
test('Morning structured envelope is explicit, missing inputs never become free time, links are fixed',async()=>{for(const shortcutParameter of [{schema:'YOS_MORNING_VIEW_V1',input:{}},JSON.stringify({schema:'YOS_MORNING_VIEW_V1',input:{}})]){const r=await run({shortcutParameter});assert.equal(JSON.parse(r.output).status,'flow_unconfirmed');assert.ok(r.html.includes('住まい・家事'));assert.ok(r.html.includes('未確認'));assert.ok(r.html.includes('https://yskn0008-bot.github.io/ProjectY/yos/daystream/'));assert.ok(r.html.includes('https://yskn0008-bot.github.io/ProjectY/journal-v2/'));assert.equal((r.html.match(/<button disabled>/g)||[]).length,6)}const r=await run({shortcutParameter:{schema:'YOS_MORNING_VIEW_V1',input:null}});assert.equal(JSON.parse(r.output).status,'unconfirmed')});

test('Morning local routes require unique installed files and exact user link; no implicit launch',async()=>{const local=['Self.js'],cloud=['YOS TAXI.js'],opened=[];const fm=list=>({documentsDirectory:()=>'/scripts',joinPath:(p,n)=>p+'/'+n,fileExists:p=>list.includes(p.split('/').pop())});let html;class WebView{async loadHTML(s){html=s}async present(){assert.equal(this.shouldAllowRequest({url:'scriptable:///run?scriptName=Self&extra=1'}),false);assert.equal(opened.length,0);assert.equal(this.shouldAllowRequest({url:'scriptable:///run?scriptName=YOS%20TAXI'}),false);assert.equal(this.shouldAllowRequest({url:'scriptable:///run?scriptName=YOS%20TAXI'}),false)}}const Script={complete(){},setShortcutOutput(){}};await new AsyncFunction('args','WebView','Script','FileManager','Safari',source)({shortcutParameter:{schema:'YOS_MORNING_VIEW_V1',input:{}}},WebView,Script,{local:()=>fm(local),iCloud:()=>fm(cloud)},{open:u=>opened.push(u)});assert.deepEqual(opened,['scriptable:///run?scriptName=YOS%20TAXI']);assert.equal((html.match(/<button disabled>/g)||[]).length,4);assert.ok(html.includes('scriptable:///run?scriptName=Self'))});

test('Morning release satisfies both real installer source format gates',()=>{
 for(const name of ['YOS Common Installer.js','YOS Common Installer 2.js']){
  const installer=readFileSync(new URL('../scriptable/'+name,import.meta.url),'utf8');
  const guard=installer.split('\n').find(line=>line.includes('GitHub元コードの形式が不一致'));
  assert.ok(guard);const validate=new Function('raw','entry','isRemoteEntry',guard);
  assert.doesNotThrow(()=>validate(source,{},()=>false));
  assert.throws(()=>validate(source.replace(/^\/\/ Variables used by Scriptable\.\n\/\/ icon-color:[^\n]*\n/,''),{},()=>false),/形式が不一致/);
 }
 assert.match(source,/^\/\/ Variables used by Scriptable\.\n\/\/ icon-color: [a-z-]+; icon-glyph: [a-z-]+;\n\/\/ YOS_SCRIPT_NAME: YOS Today Note\n/);
});
