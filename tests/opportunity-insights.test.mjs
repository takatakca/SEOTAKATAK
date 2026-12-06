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
