import test from 'node:test';
import assert from 'node:assert/strict';
import {dispatch} from '../src/app.mjs';
import {issueToken} from '../src/auth.mjs';
import {createStore,POSTGREST_REQUEST_TIMEOUT_MS} from '../src/store.mjs';
import {AUDIT_HISTORY_DEADLINE_MS} from '../src/app.mjs';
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


test('stored caller snapshot CSV preserves source, capture time, scope and safe download',async()=>{
 const {req,calls}=setup();
 const r=await req('GET','history/'+FIRST+'/export',null,null,A,['seo:view']);
 assert.equal(r.code,200);
 assert.equal(r.contentType,'text/csv; charset=utf-8');
 assert.equal(r.fileName,'seotakatak-audit-'+FIRST+'.csv');
 assert.match(r.raw,/snapshot_captured_at,requested_paths,observed_paths,robots_skipped/);
 assert.match(r.raw,/"caller_supplied_observations","bounded_page_samples","false",""/);
 assert.match(r.raw,/"2026-12-11T00:00:00.000Z"/);
 assert.match(r.raw,/unsampled paths were not measured/);
 assert.ok(!r.raw.includes('private raw'));assert.ok(!r.raw.includes(A));assert.ok(!r.raw.includes(REQ));
 assert.deepEqual(calls,[['get',A,SITE,FIRST]]);
});
test('independent stored export keeps independent coverage and treats skips and redirects as unmeasured',async()=>{
 const {req,store}=setup();
 const captured=report([page('start'),page('redirect',302),page('broken',404)]);
 captured.source='independent_bounded_https_fetch';captured.independentlyFetched=true;
 captured.crawl={requested:5,observed:3,robotsSkipped:1,nonHtmlSkipped:1,redirectsNotFollowed:1,bytes:2048};
 captured.issues.push({id:'synthetic_formula',severity:'info',message:'=HYPERLINK("x","x")',pages:[0]});
 captured.unexported='RAW_PRIVATE_FIXTURE';
 store.getAuditSnapshot=async(t,s,id)=>{
  assert.deepEqual([t,s,id],[A,SITE,FIRST]);
  return snapshot(FIRST,'2026-12-11T00:00:00Z',captured);
 };
 const r=await req('GET','history/'+FIRST+'/export',null,null,A,['seo:view']);
 assert.equal(r.code,200);
 assert.match(r.raw,/"independent_bounded_https_fetch","bounded_page_samples","true",""/);
 assert.match(r.raw,/"5","3","1","1","1","2048","not_computed"/);
 assert.match(r.raw,/skipped paths were not measured; redirects not followed; no JavaScript/);
 assert.ok(r.raw.includes('"\'=HYPERLINK(""x"",""x"")"'));
 assert.ok(!r.raw.includes('RAW_PRIVATE_FIXTURE'));
 assert.ok(!r.raw.includes('not independently fetched'));
 assert.ok(!r.raw.includes('no_longer_observed_not_verified_fixed'));
});
test('stored export rejects anonymous, missing scope, foreign site, bad UUID, missing snapshot and disabled history',async()=>{
 const {req,store,calls}=setup(),route='history/'+FIRST+'/export';
 assert.equal((await req('GET',route,null,null,null)).code,401);
 assert.equal((await req('GET',route,null,null,A,['seo:import'])).code,403);
 assert.equal((await req('GET',route,null,null,B,['seo:view'])).code,404);
 assert.equal((await req('GET','history/bad/export')).code,404);
 assert.equal((await req('GET',route,null,{compareTo:SECOND})).code,400);
 assert.equal((await req('GET','history/'+REQ+'/export')).code,404);
 assert.deepEqual(calls,[['get',A,SITE,REQ]]);
 store.auditHistoryEnabled=false;
 assert.equal((await req('GET',route)).result.error,'audit_history_disabled');
 store.auditHistoryEnabled=true;store.ownedSite=async()=>({domain:'example.com',verified_at:null});
 assert.equal((await req('GET',route)).code,409);
});
test('stored CSV fails closed for inconsistent provenance, domain, counts or capture date',async()=>{
 const {req,store}=setup(),route='history/'+FIRST+'/export';
 const original=report([page('a')]);
 for(const malformed of [
  {...original,source:'independent_bounded_https_fetch'},
  {...original,independentlyFetched:true},
  {...original,source:'unknown'},
  {...original,siteDomain:'other.test'},
  {...original,pages:[{id:0,url:'https://example.com/a?secret=value',status:200}]},
  {...original,pages:[{id:0,url:'https://other.test/a',status:200}]},
  {...original,source:'independent_bounded_https_fetch',independentlyFetched:true,crawl:{requested:2,observed:1,robotsSkipped:0,nonHtmlSkipped:0,redirectsNotFollowed:0,bytes:0}},
  {...original,comparison:{notResampled:['https://example.com/a']}},
  {...original,pages:original.pages.map(p=>({...p,checks:{title_missing:'measured'}}))},
  {...original,unexported:'x'.repeat(180001)}
 ]){
  store.getAuditSnapshot=async()=>snapshot(FIRST,'2026-12-11T00:00:00Z',malformed);
  const r=await req('GET',route);assert.equal(r.code,503);assert.equal(r.raw,undefined);
 }
 store.getAuditSnapshot=async()=>snapshot(FIRST,'not-a-date',original);
 assert.equal((await req('GET',route)).code,503);
 store.getAuditSnapshot=async()=>snapshot(SECOND,'2026-12-11T00:00:00Z',original);
 assert.equal((await req('GET',route)).code,503);
});

test('independent snapshot CSV exports exact skipped paths without inventing observations',async()=>{
 const {req,store}=setup(),route='history/'+FIRST+'/export';
 const r=report([page('start'),page('redirect',302)]);
 r.source='independent_bounded_https_fetch';r.independentlyFetched=true;
 r.crawl={requested:4,observed:2,robotsSkipped:1,nonHtmlSkipped:1,redirectsNotFollowed:1,bytes:2048,
  skippedPaths:[{path:'/denied',reason:'robots_disallowed'},{path:'/pdf',reason:'non_html'}]};
 store.getAuditSnapshot=async()=>snapshot(FIRST,'2026-12-11T00:00:00Z',r);
 const out=await req('GET',route,null,null,A,['seo:view']);
 assert.equal(out.code,200);
 assert.ok(out.raw.includes('"skipped","https://example.com/denied","","","","robots_disallowed"'));
 assert.ok(out.raw.includes('"skipped","https://example.com/pdf","200","","","non_html"'));
 assert.ok(out.raw.includes('"check","https://example.com/start","200","title_missing","","measured"'));
 assert.ok(out.raw.includes('"check","https://example.com/start","200","ai_js_dependency","","unknown"'));
 assert.match(out.raw,/no page request or content check was performed/);
 assert.match(out.raw,/HTML checks were not performed/);
 // Old immutable reports remain exportable without fabricated URLs.
 delete r.crawl.skippedPaths;
 const old=await req('GET',route);
 assert.equal(old.code,200);assert.ok(!old.raw.includes('"skipped","https://'));
});
test('independent snapshot CSV rejects malformed skipped-path provenance',async()=>{
 const {req,store}=setup(),route='history/'+FIRST+'/export';
 const r=report([page('start')]);r.source='independent_bounded_https_fetch';r.independentlyFetched=true;
 const robots={path:'/denied',reason:'robots_disallowed'},nonHtml={path:'/pdf',reason:'non_html'};
 for(const bad of [null,[],[robots,robots],[robots,{...nonHtml,path:'/start'}],
  [robots,{...nonHtml,path:'/x?token=private'}],[robots,{...nonHtml,path:'//else.test/a'}],
  [robots,{...nonHtml,path:'/a/../b'}],[robots,{...nonHtml,path:'/api/private'}],
  [robots,{...nonHtml,reason:'robots_disallowed'}],[robots,{...nonHtml,raw:'private'}]]){
  r.crawl={requested:3,observed:1,robotsSkipped:1,nonHtmlSkipped:1,redirectsNotFollowed:0,bytes:128,skippedPaths:bad};
  store.getAuditSnapshot=async()=>snapshot(FIRST,'2026-12-11T00:00:00Z',r);
  const out=await req('GET',route);assert.equal(out.code,503);assert.equal(out.raw,undefined);
 }
});

test('legacy stored snapshot keeps per-check state unknown instead of inferring clean coverage',async()=>{
 const {req,store}=setup(),route='history/'+FIRST+'/export';
 const legacy=report([page('legacy')]);delete legacy.pages[0].checks;
 store.getAuditSnapshot=async()=>snapshot(FIRST,'2026-12-11T00:00:00Z',legacy);
 const out=await req('GET',route,null,null,A,['seo:view']);
 assert.equal(out.code,200);
 assert.ok(out.raw.includes('"check","https://example.com/legacy","200","title_missing","","unknown"'));
 assert.match(out.raw,/Legacy snapshot has no explicit per-check measurement metadata; state remains unknown/);
});

test('integrated stored CSV rejects contradictory type evidence and keeps legacy snapshots readable',async()=>{
 const {req,store}=setup(),route='history/'+FIRST+'/export';
 const original=report([{...page('schema'),structuredDataTypes:['Organization']}]);
 const p=original.pages[0];
 assert.deepEqual(p.structuredDataTypes,['Organization']);assert.equal(p.checks.structured_data_missing,'measured');
 store.getAuditSnapshot=async()=>snapshot(FIRST,'2026-12-11T00:00:00Z',original);
 let out=await req('GET',route,null,null,A,['seo:view']);
 assert.equal(out.code,200);
 assert.ok(out.raw.includes('"check","https://example.com/schema","200","structured_data_missing","","measured"'));
 for(const bad of [
  {...p,structuredDataTypes:null},
  {...p,structuredDataTypes:['Organization','Organization']},
  {...p,structuredDataTypes:['https://example.com/private']},
  {...p,structuredDataTypes:Array.from({length:33},(_,i)=>'Type'+i)},
  {...p,status:404},
  {...p,checks:{...p.checks,structured_data_missing:'unknown'}}
 ]){
  store.getAuditSnapshot=async()=>snapshot(FIRST,'2026-12-11T00:00:00Z',{...original,pages:[bad]});
  out=await req('GET',route);assert.equal(out.code,503);assert.equal(out.raw,undefined);
 }
 const legacy={...p};delete legacy.structuredDataTypes;
 store.getAuditSnapshot=async()=>snapshot(FIRST,'2026-12-11T00:00:00Z',{...original,pages:[legacy]});
 assert.equal((await req('GET',route)).code,200);
});

test('history deadline exceeds the PostgREST request timeout at the approved budgets',()=>{
 assert.equal(POSTGREST_REQUEST_TIMEOUT_MS,8000);
 assert.equal(AUDIT_HISTORY_DEADLINE_MS,26000);
});
