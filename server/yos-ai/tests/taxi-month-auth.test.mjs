import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createTaskDashboardHandler} from '../dist/tasks/handler.js';
import {IdentityGate,sha256Base64Url} from '../dist/auth/identity-gate.js';
const origin='https://owner.example';
test('rejects anonymous, wrong-origin, wrong identity, and writes before querying Notion',async()=>{
 const clock=Math.floor(Date.now()/1000);
 const gate=new IdentityGate({expectedAudience:'app',allowedSubjectHash:await sha256Base64Url('owner'),clock:()=>clock,requireEmailVerified:true});
 let reads=0;
 const handler=createTaskDashboardHandler({allowedOrigins:[origin],identityGate:gate,identityVerifier:{verify:async token=>({issuer:'https://accounts.google.com',audience:'app',expiresAt:clock+900,emailVerified:true,subject:token})},googleWorkloadAuth:{},notionToken:'test',taxiDataSourceId:'aaaaaaaabbbbccccddddeeeeeeeeeeee',fetchImpl:async()=>{reads++;return Response.json({has_more:false,results:[]})}});
 const req=(token,method='GET',from=origin,month='2026-12')=>new Request('https://api.example/api/yos/tasks?source=taxi-notion-month&month='+month,{method,headers:{Origin:from,...(token?{Authorization:'Bearer '+token}:{})}});
 for(const [r,status] of [[req(null),401],[req('nobody'),401],[req('owner','GET','https://evil.example'),403],[req('owner','PATCH'),405],[req('owner','GET',origin,'2026-13'),400]])assert.equal((await handler(r)).status,status);
 assert.equal(reads,0);
 const accepted=await handler(req('owner'));assert.equal(accepted.status,200);assert.equal(accepted.headers.get('cache-control'),'no-store');
 assert.equal(accepted.headers.get('access-control-allow-origin'),origin);
 assert.equal(reads,1);
 assert.deepEqual((await accepted.json()).rows,[]);
});
