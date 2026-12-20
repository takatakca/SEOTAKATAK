import test from 'node:test';
import assert from 'node:assert/strict';
import {createAuditOperatorRunner} from '../src/audit-operator.mjs';
const A='7d87a2c9-fb84-474a-8ccc-43d6fe47605c',S='7d87a2c9-fb84-474a-8ccc-43d6fe47605e',S2='7d87a2c9-fb84-474a-8ccc-43d6fe476061';
const target=(siteId=S,extra={})=>({tenantId:A,siteId,approval:{authorized:true,domain:'example.com',paths:['/']},...extra});
function fixture(){
 const calls=[],store={auditHistoryEnabled:true,ownedSite:async(...a)=>{calls.push(['site',...a]);return {domain:'example.com'};},
  purgeExpiredAuditHistory:async(...a)=>{calls.push(['purge',...a]);return 2;}};
 const worker=async t=>{calls.push(['worker',t.tenantId,t.siteId]);return {status:'not_due'};};
 return {calls,store,run:opts=>createAuditOperatorRunner({store,enabled:true,worker,...opts})};
}
test('default dry run and disabled operator perform no store or worker calls',async()=>{
 const f=fixture();assert.deepEqual(await f.run()({targets:[target()]}),{status:'dry_run',approvedTargets:1,networkRequests:0});
 assert.deepEqual(await f.run({enabled:false})({targets:[target()],dryRun:false}),{status:'disabled'});
 assert.deepEqual(f.calls,[]);
});
test('complete approval validation occurs before any mutation or worker invocation',async()=>{
 const f=fixture();
 for(const targets of [[target(),target()],[target(),target(S2,{approval:{authorized:false,domain:'example.com',paths:['/']}})],
  [target(),target(S2,{approval:{authorized:true,domain:'inntime.ca',paths:['/']}})],Array(9).fill(target())]){
  assert.equal((await f.run()({targets,dryRun:false})).status,'denied');
 }
 assert.deepEqual(f.calls,[]);
});
test('scoped explicit cleanup works on idle approved site; summary excludes identities',async()=>{
 const f=fixture(),r=await f.run()({targets:[target(S,{cleanupAuthorized:true}),target(S2)],dryRun:false});
 assert.deepEqual(r,{status:'completed',processed:2,remaining:0,counts:{not_due:2},purged:2,cleanupFailures:0});
 assert.deepEqual(f.calls,[['site',A,S],['purge',A,S],['worker',A,S],['worker',A,S2]]);
 assert.ok(!JSON.stringify(r).includes(A));
});
test('wrong cleanup scope stops batch before purge and worker',async()=>{
 const f=fixture();f.store.ownedSite=async()=>({domain:'wrong.test'});
 const r=await f.run()({targets:[target(S,{cleanupAuthorized:true}),target(S2)],dryRun:false});
 assert.equal(r.status,'cleanup_failed');assert.equal(r.processed,0);assert.equal(r.cleanupFailures,1);assert.deepEqual(f.calls,[]);
});
test('unknown commit and cancellation halt further targets; reentry returns busy',async()=>{
 const f=fixture();let calls=0;
 const run=f.run({worker:async()=>{calls++;return {status:'unknown_commit'};}});
 const r=await run({targets:[target(),target(S2)],dryRun:false});assert.equal(r.status,'unknown_commit');assert.equal(r.remaining,1);assert.equal(calls,1);
 const controller=new AbortController();controller.abort();
 assert.equal((await run({targets:[target()],dryRun:false,signal:controller.signal})).status,'cancelled');
 let unblock;const wait=new Promise(resolve=>{unblock=resolve;});
 const other=f.run({worker:async()=>{await wait;return {status:'succeeded'};}});
 const pending=other({targets:[target()],dryRun:false});
 assert.equal((await other({targets:[target(S2)],dryRun:false})).status,'busy');
 unblock();assert.equal((await pending).status,'completed');
});
