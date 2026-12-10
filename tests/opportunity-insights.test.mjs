import test from 'node:test';
import assert from 'node:assert/strict';
import { opportunityInsights } from '../src/opportunity-insights.mjs';
test('weighted CTR uses observed counts and selects low CTR candidates',()=>{
 const result=opportunityInsights([{keyword:'low',clicks:1,impressions:100,position:8},{keyword:'high',clicks:90,impressions:900,position:2}]);
 assert.equal(result.weightedCtr,0.091);
 assert.deepEqual(result.candidates.map(x=>x.keyword),['low']);
 assert.equal(result.countsAreComplete,false);
 assert.equal(result.period,'not_recorded');
});
test('empty and invalid evidence cannot invent CTR',()=>{
 const result=opportunityInsights([{keyword:'bad',clicks:5,impressions:0,position:5}]);
 assert.equal(result.weightedCtr,null);
 assert.equal(result.rowsUsed,0);
 assert.deepEqual(result.candidates,[]);
});

test('comparison excludes invalid rows, exposes only public fields and caps both the sample and recommendations',()=>{
 const bad=[null,{keyword:'ad',source:'other',clicks:0,impressions:900,position:5}];
 const candidates=Array.from({length:210},(_,i)=>({keyword:'query '+i,tenant_id:'private',
  clicks:1,impressions:100+i,position:i%2===0?4:20,source:'search_console'}));
 const r=opportunityInsights([...bad,{keyword:'baseline',clicks:900,impressions:1000,position:1},...candidates]);
 assert.equal(r.rowsUsed,198);
 assert.equal(r.candidates.length,20);
 assert.equal(r.candidates[0].keyword,'query 196');
 assert.equal(JSON.stringify(r).includes('private'),false);
});
