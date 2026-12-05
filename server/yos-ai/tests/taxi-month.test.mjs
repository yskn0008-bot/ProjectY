import {test} from 'node:test';
import assert from 'node:assert/strict';
import {loadNotionTaxiMonth} from '../dist/taxi/month.js';
const id='aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee';
const page=(date,number,state)=>({id,properties:{営業日:{date:{start:date}},売上:{number},確認状態:{rich_text:[{plain_text:state}]}}});
const basic={month:'2026-12',notionToken:'fake-for-test',dataSourceId:id};
test('confirmed and provisional remain separate; never queries other sources',async()=>{
  let requests=0;
  const result=await loadNotionTaxiMonth({...basic,fetchImpl:async(url,req)=>{
    requests++;
    assert.equal(req.redirect,'error');
    assert.equal(req.cache,'no-store');
    if(url.includes('data_sources')){
      assert.equal(url,'https://api.notion.com/v1/data_sources/'+id+'/query');
      assert.deepEqual(JSON.parse(req.body).filter.and.map(x=>x.date??x.select),[{equals:'乗務'},{on_or_after:'2026-12-01'},{before:'2027-01-01'}]);
      return Response.json({has_more:false,results:[page('2026-12-01',400,'写真照合済'),page('2026-12-04',null,'暫定：写真')]});
    }
    return Response.json({results:[{paragraph:{rich_text:[{plain_text:'端末履歴写真2枚で3件・1,500円を確認（平均）'}]}}]});
  }});
  assert.equal(requests,2);
  assert.deepEqual(result.rows,[{day:'2026-12-01',yen:400,status:'confirmed'},{day:'2026-12-04',yen:1500,status:'provisional'}]);
});
test('invalid month, incomplete set, duplicate dates, and invalid dates are not accepted',async()=>{
  await assert.rejects(loadNotionTaxiMonth({...basic,month:'2026-13',fetchImpl:()=>{throw Error('unexpected call')}}),/source/);
  for(const reply of [{has_more:true,results:[]},{has_more:false,results:[page('2026-12-01',0,''),page('2026-12-01',0,'')]},{has_more:false,results:[page('2026-12-32',0,'')]}]){
    await assert.rejects(loadNotionTaxiMonth({...basic,fetchImpl:()=>Response.json(reply)}),/incomplete|invalid/);
  }
});
test('unconfirmed text is not silently counted',async()=>{
 const result=await loadNotionTaxiMonth({...basic,fetchImpl:(url)=>Response.json(url.includes('data_sources')?{has_more:false,results:[page('2026-12-04',null,'暫定：写真')]}:{results:[{paragraph:{rich_text:[{plain_text:'平均1,500円、差額950円'}]}}]})});
 assert.deepEqual(result.rows,[{day:'2026-12-04',yen:null,status:'provisional'}]);
});
