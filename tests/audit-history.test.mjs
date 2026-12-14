import test from 'node:test';
import assert from 'node:assert/strict';
import {dispatch} from '../src/app.mjs';
import {issueToken} from '../src/auth.mjs';
import {createStore} from '../src/store.mjs';
import {historyReport} from '../src/audit-history.mjs';
import {compareAuditReports} from '../src/audit-page-set.mjs';

const A='7d87a2c9-fb84-474a-8ccc-43d6fe47605c',B='8d87a2c9-fb84-474a-8ccc-43d6fe47605d';
const SITE='7d87a2c9-fb84-474a-8ccc-43d6fe47605e',FIRST='7d87a2c9-fb84-474a-8ccc-43d6fe47605f';
const SECOND='7d87a2c9-fb84-474a-8ccc-43d6fe476061',REQ='7d87a2c9-fb84-474a-8ccc-43d6fe476062';
const key='h'.repeat(64),root='/v1/sites/'+SITE+'/audit/';
const page=(path,status=200)=>({url:'https://example.com/'+path,status,title:'private raw title',description:'private raw description',canonical:'/'+path,robots:'index',h1Count:1,imagesWithoutAlt:0,viewport:true});
const report=pages=>historyReport('example.com',pages);
const snapshot=(id,captured_at,r)=>({id,captured_at,expires_at:'2027-01-01T00:00:00Z',report:r,tenant_id:A,request_id:REQ});
function setup(){
 const calls=[];
 const rows=[snapshot(FIRST,'2026-12-11T00:00:00Z',report([page('same',404),page('gone')])),
  snapshot(SECOND,'2026-12-12T00:00:00Z',report([page('same',503),page('new')]))];
 const store={auditHistoryEnabled:true,
  ownedSite:async(t,s)=>t===A&&s===SITE?{id:s,domain:'example.com',verified_at:'2026-12-10'}:null,
  getAuditPolicy:async(t,s)=>{calls.push(['policy',t,s]);return null;},
  configureAuditPolicy:async(t,s,r,c)=>{calls.push(['configure',t,s,r,c]);return {outcome:'ok',policy:{retention_days:r,cadence_hours:c,next_due_at:null,updated_at:'now'}};},
  captureAuditSnapshot:async(t,s,id,r)=>{calls.push(['capture',t,s,id,r]);return {outcome:'created',snapshot:rows[0]};},
  listAuditSnapshots:async(t,s,offset)=>{calls.push(['list',t,s,offset]);return {items:rows,hasMore:false};},
  getAuditSnapshot:async(t,s,id)=>{calls.push(['get',t,s,id]);return rows.find(r=>r.id===id)??null;}
 };
 const req=(method,path,body,query,tenant=A,permissions=['seo:view','seo:manage'])=>dispatch({
  method,path:root+path,body,query,authorization:tenant?'Bearer '+issueToken({tenantId:tenant,subject:'audit-test',permissions},key):null
 },{store,signingKey:key,rateGate:{take:()=>({allowed:true})}});
 return {calls,store,req};
}
test('history is disabled by default, requires signed owned verified site and manager writes',async()=>{
 const {req,store,calls}=setup();
 assert.equal((await req('GET','history',null,null,null)).code,401);
 assert.equal((await req('POST','history',{requestId:REQ,pages:[page('a')]},null,A,['seo:view'])).code,403);
 assert.equal((await req('GET','history',null,null,B)).code,404);
 store.auditHistoryEnabled=false;
 assert.equal((await req('GET','history')).result.error,'audit_history_disabled');
 store.auditHistoryEnabled=true;store.ownedSite=async()=>({domain:'example.com',verified_at:null});
 assert.equal((await req('GET','history')).code,409);
 assert.deepEqual(calls,[]);
});
test('policy requires explicit retention and bounded cadence; no scheduler is connected',async()=>{
 const {req,calls}=setup();
 for(const body of [{retentionDays:30},{confirmRetention:true,retentionDays:91},{confirmRetention:true,retentionDays:30,cadenceHours:1}]){
  assert.equal((await req('POST','policy',body)).code,400);
 }
 const r=await req('POST','policy',{confirmRetention:true,retentionDays:30,cadenceHours:48,tenantId:B});
 assert.equal(r.code,200);assert.equal(r.result.policy.scheduleExecution,'not_connected');
 assert.deepEqual(calls,[['configure',A,SITE,30,48]]);
});
test('manual snapshot validates and persists only server-generated current report with signed scope',async()=>{
 const {req,store,calls}=setup();
 for(const body of [{requestId:'bad',pages:[page('a')]},{requestId:[REQ],pages:[page('a')]},{requestId:REQ,pages:[page('a')],previousPages:[page('b')]},
  {requestId:REQ,pages:[page('a?secret=value')]},{requestId:REQ,pages:[{...page('a'),url:'https://example.com:444/a'}]}]){
  assert.equal((await req('POST','history',body)).code,400);
 }
 const r=await req('POST','history',{requestId:REQ,pages:[page('a')],tenantId:B,report:{fabricated:true}});
 assert.equal(r.code,201);assert.equal(r.result.replayed,false);
 assert.deepEqual(calls[0].slice(0,4),['capture',A,SITE,REQ]);
 const stored=JSON.stringify(calls[0][4]);assert.ok(!stored.includes('private raw'));assert.ok(!stored.includes('fabricated'));
 assert.equal(calls[0][4].comparison,null);assert.equal(calls[0][4].independentlyFetched,false);
 assert.equal(r.result.snapshot.tenant_id,undefined);assert.equal(r.result.snapshot.request_id,undefined);
 store.captureAuditSnapshot=async()=>({outcome:'existing',snapshot:{id:FIRST,captured_at:'a',expires_at:'b'}});
 assert.equal((await req('POST','history',{requestId:REQ,pages:[page('a')]})).result.replayed,true);
 for(const outcome of ['policy_required','conflict','capacity']){
  store.captureAuditSnapshot=async()=>({outcome});
  assert.equal((await req('POST','history',{requestId:REQ,pages:[page('a')]})).code,409);
 }
});
test('metadata pagination and comparison read both snapshots under same signed tenant and site',async()=>{
 const {req,calls}=setup();
 assert.equal((await req('GET','history',null,{offset:'101'})).code,400);
 const listing=await req('GET','history',null,{offset:'25'});
 assert.equal(listing.code,200);assert.equal(listing.result.snapshots[0].report,undefined);
 const r=await req('GET','history/'+SECOND,null,{compareTo:FIRST});
 assert.equal(r.code,200);assert.equal(r.result.comparison.previousSnapshotId,FIRST);
 assert.deepEqual(r.result.comparison.statusChanges,[{page:0,previousStatus:404,currentStatus:503}]);
 assert.deepEqual(r.result.comparison.notResampled,['https://example.com/gone']);
 assert.deepEqual(r.result.comparison.addedPages,[1]);
 assert.equal(r.result.snapshot.request_id,undefined);
 assert.deepEqual(calls,[['list',A,SITE,25],['get',A,SITE,SECOND],['get',A,SITE,FIRST]]);
 assert.equal((await req('GET','history/'+FIRST,null,{compareTo:SECOND})).code,400);
 assert.equal((await req('GET','history/'+SECOND,null,{compareTo:REQ})).code,404);
 assert.equal((await req('GET','history/'+SECOND,null,{compareTo:[FIRST]})).code,400);
 assert.throws(()=>compareAuditReports(report([page('a')]),{...report([page('a')]),siteDomain:'other.test'}),TypeError);
});
test('PostgREST history adapter uses scope, active-view reads, restricted columns, and service-only RPC',async()=>{
 const calls=[];
 const store=createStore({baseUrl:'https://example.supabase.co',serviceKey:'synthetic',auditHistoryEnabled:true,
  fetchImpl:async(url,init)=>{calls.push({url:new URL(url),init});return new Response(init.method==='GET'?'[]':'{"outcome":"ok"}',{status:200});}});
 await store.schemaReady();assert.equal(calls.length,9);
 assert.ok(calls.every(c=>c.url.searchParams.get('limit')==='0'));
 calls.length=0;
 await store.getAuditPolicy(A,SITE);
 await store.listAuditSnapshots(A,SITE,25);
 await store.getAuditSnapshot(A,SITE,FIRST);
 await store.configureAuditPolicy(A,SITE,30,48);
 await store.captureAuditSnapshot(A,SITE,REQ,report([page('a')]));
 for(const c of calls.slice(0,3)){
  assert.equal(c.url.searchParams.get('tenant_id'),'eq.'+A);assert.equal(c.url.searchParams.get('site_id'),'eq.'+SITE);
 }
 assert.match(calls[1].url.pathname,/seo_active_audit_snapshots$/);
 assert.equal(calls[1].url.searchParams.get('select'),'id,captured_at,expires_at');
 assert.equal(calls[1].url.searchParams.get('limit'),'26');
 assert.equal(calls[2].url.searchParams.get('id'),'eq.'+FIRST);
 assert.deepEqual(JSON.parse(calls[3].init.body),{p_tenant_id:A,p_site_id:SITE,p_retention_days:30,p_cadence_hours:48});
 const body=JSON.parse(calls[4].init.body);assert.equal(body.p_tenant_id,A);assert.equal(body.p_site_id,SITE);assert.equal(body.p_request_id,REQ);
 assert.equal(body.p_lease_token,undefined);
});
test('opt-in readiness fails closed when optional history migration is absent',async()=>{
 const store=createStore({baseUrl:'https://example.supabase.co',serviceKey:'synthetic',auditHistoryEnabled:true,
  fetchImpl:async url=>new Response(new URL(url).pathname.endsWith('seo_audit_jobs')?'missing':'[]',
   {status:new URL(url).pathname.endsWith('seo_audit_jobs')?404:200})});
 await assert.rejects(()=>store.schemaReady());
});
