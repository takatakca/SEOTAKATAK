import test from 'node:test';
import assert from 'node:assert/strict';
import {createAuditWorker} from '../src/audit-worker.mjs';
import {CrawlError} from '../src/audit-crawler.mjs';
import {auditDnsProofHash,verifyAuditDnsProof} from '../src/verification.mjs';
import {createStore} from '../src/store.mjs';
const A='7d87a2c9-fb84-474a-8ccc-43d6fe47605c',SITE='7d87a2c9-fb84-474a-8ccc-43d6fe47605e',JOB='7d87a2c9-fb84-474a-8ccc-43d6fe47605f',LEASE='7d87a2c9-fb84-474a-8ccc-43d6fe476061',PROOF='a'.repeat(64),date='2026-12-13T00:00:00Z';
const approval={authorized:true,domain:'example.com',paths:['/']},args={tenantId:A,siteId:SITE,approval};
const report={siteDomain:'example.com',source:'independent_bounded_https_fetch',independentlyFetched:true};
function fixture(){
 const calls=[];
 const store={auditHistoryEnabled:true,
  ownedSite:async(...a)=>{calls.push(['site',...a]);return {domain:approval.domain,verified_at:date,audit_dns_proof_at:date,audit_dns_proof_hash:PROOF};},
  getAuditPolicy:async(...a)=>{calls.push(['policy',...a]);return {cadence_hours:24};},
  consumeQuota:async(...a)=>{calls.push(['quota',...a]);return {allowed:true};},
  claimAuditJob:async(...a)=>{calls.push(['claim',...a]);return {outcome:'leased',job_id:JOB,lease_token:LEASE};},
  auditLeaseActive:async(...a)=>{calls.push(['active',...a]);return true;},
  purgeExpiredAuditHistory:async(...a)=>{calls.push(['purge',...a]);return 0;},
  commitCrawledAudit:async(...a)=>{calls.push(['commit',...a]);return {outcome:'succeeded'};},
  finishAuditJob:async(...a)=>{calls.push(['finish',...a]);return {outcome:'failed'};}
 };
 const verifyProof=async(...a)=>{calls.push(['proof',...a]);return true;};
 const collector=async({domain,paths,guard})=>{calls.push(['collect',domain,paths]);assert.equal(await guard(),true);return report;};
 return {calls,store,worker:opts=>createAuditWorker({store,enabled:true,verifyProof,collector,...opts})};
}
test('worker disabled and missing explicit approval perform no reads or network calls',async()=>{
 const f=fixture();assert.equal((await f.worker({enabled:false})(args)).status,'disabled');
 assert.equal((await f.worker()({...args,approval:{...approval,authorized:false}})).status,'denied');
 assert.equal((await f.worker()({...args,approval:{...approval,paths:['/login']}})).status,'denied');
 assert.deepEqual(f.calls,[]);
});
test('worker uses scoped inputs, shared quota, DNS proof, active lease and one atomic commit',async()=>{
 const f=fixture();assert.deepEqual(await f.worker()(args),{status:'succeeded'});
 assert.deepEqual(f.calls.filter(c=>c[0]==='proof'),[['proof','example.com',PROOF],['proof','example.com',PROOF]]);
 assert.deepEqual(f.calls.find(c=>c[0]==='quota'),['quota',A,'seo-scheduled-audit-worker','write']);
 assert.deepEqual(f.calls.find(c=>c[0]==='commit'),['commit',A,SITE,JOB,LEASE,PROOF,report]);
 assert.ok(f.calls.filter(c=>c[0]==='active').every(c=>c.slice(1).join()=== [A,SITE,JOB,LEASE,PROOF].join()));
 assert.ok(!f.calls.some(c=>c[0]==='finish'));
});
test('missing/replaced proof, quota denial and busy claim never collect',async()=>{
 for(const variant of ['proof','quota','busy']){
  const f=fixture();
  if(variant==='proof')f.store.ownedSite=async()=>({domain:approval.domain,verified_at:date,audit_dns_proof_at:'old',audit_dns_proof_hash:PROOF});
  if(variant==='quota')f.store.consumeQuota=async()=>({allowed:false});
  if(variant==='busy')f.store.claimAuditJob=async()=>({outcome:'busy'});
  assert.notEqual((await f.worker()(args)).status,'succeeded');assert.ok(!f.calls.some(c=>c[0]==='collect'));
 }
});
test('failed DNS, lost lease, collector failure and cancellation cannot commit',async()=>{
 for(const variant of ['dns','lease','collector','cancel']){
  const f=fixture();const controller=new AbortController(),opts={};
  if(variant==='dns')opts.verifyProof=async()=>false;
  if(variant==='lease')f.store.auditLeaseActive=async()=>false;
  if(variant==='collector')opts.collector=async()=>{throw new CrawlError('robots_unavailable');};
  if(variant==='cancel')controller.abort();
  assert.notEqual((await f.worker(opts)({...args,signal:controller.signal})).status,'succeeded');assert.ok(!f.calls.some(c=>c[0]==='commit'));
 }
});
test('uncertain atomic response does not retry or mark failure; concurrent runner is busy',async()=>{
 const f=fixture();f.store.commitCrawledAudit=async()=>{throw Error('transport');};
 assert.equal((await f.worker()(args)).status,'unknown_commit');assert.ok(!f.calls.some(c=>c[0]==='finish'));
 const g=fixture(),run=g.worker();const results=await Promise.all([run(args),run(args)]);
 assert.deepEqual(results.map(x=>x.status),['succeeded','busy']);
});
test('DNS revalidation requires original TXT digest, never only a verified flag',async()=>{
 const token='a'.repeat(64),digest=auditDnsProofHash(token);
 assert.equal(await verifyAuditDnsProof('example.com',digest,async name=>{assert.equal(name,'_seotakatak.example.com');return [['seotakatak-verify=',token]];}),true);
 assert.equal(await verifyAuditDnsProof('example.com',digest,async()=>[['seotakatak-verify='+'b'.repeat(64)]]),false);
 assert.equal(await verifyAuditDnsProof('example.com',digest,async()=>{throw Error('DNS');}),false);
});
test('adapter uses scoped service-only RPCs',async()=>{
 const calls=[],store=createStore({baseUrl:'https://example.supabase.co',serviceKey:'test-only',auditHistoryEnabled:true,
  fetchImpl:async(url,init)=>{calls.push({path:new URL(url).pathname,body:JSON.parse(init.body)});return new Response('true');}});
 await store.claimAuditJob(A,SITE);await store.auditLeaseActive(A,SITE,JOB,LEASE,PROOF);
 await store.commitCrawledAudit(A,SITE,JOB,LEASE,PROOF,report);await store.finishAuditJob(A,SITE,JOB,LEASE,false);await store.purgeExpiredAuditHistory(A,SITE);
 assert.deepEqual(calls.map(c=>c.path.split('/').at(-1)),['seo_claim_audit_job','seo_audit_lease_active','seo_commit_crawled_audit','seo_finish_audit_job','seo_purge_expired_audit_history']);
 assert.ok(calls.every(c=>c.body.p_tenant_id===A&&c.body.p_site_id===SITE));
 assert.deepEqual(calls[2].body,{p_tenant_id:A,p_site_id:SITE,p_job_id:JOB,p_lease_token:LEASE,p_expected_proof:PROOF,p_report:report});
});
