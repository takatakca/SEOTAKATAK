// Standalone disposable CI fixture; never accept a production gateway.
// Public-site traffic is entirely synthetic. Only DB HTTP goes to loopback.
import assert from 'node:assert/strict';
import {createHmac} from 'node:crypto';
import {createStore} from '../src/store.mjs';
import {createAuditWorker} from '../src/audit-worker.mjs';
import {createAuditCollector} from '../src/audit-crawler.mjs';
import {dispatch} from '../src/app.mjs';
import {issueToken} from '../src/auth.mjs';
const root=process.env.AUDIT_CI_GATEWAY,secret=process.env.AUDIT_CI_JWT_SECRET;
assert.match(root??'',/^http:\/\/127\.0\.0\.1:[0-9]+$/);
assert.equal(secret,'only-disposable-seo-ci-jwt-key-000000000000000000');
let ready=false;
for(let attempt=0;attempt<40;attempt++){
 try{const response=await fetch(root+'/',{signal:AbortSignal.timeout(1000)});
  if([200,401,403,404].includes(response.status)){await response.body?.cancel();ready=true;break;}
  await response.body?.cancel();
 }catch{}
 await new Promise(resolve=>setTimeout(resolve,1000));
}
assert.ok(ready,'disposable gateway did not become ready');

const b64=x=>Buffer.from(JSON.stringify(x)).toString('base64url');
const unsigned=b64({alg:'HS256',typ:'JWT'})+'.'+b64({role:'service_role',exp:Math.floor(Date.now()/1000)+300});
const jwt=unsigned+'.'+createHmac('sha256',secret).update(unsigned).digest('base64url');
let actualHttp=0;
const store=createStore({baseUrl:'https://ci-fixture.invalid',serviceKey:jwt,auditHistoryEnabled:true,
 fetchImpl:async(url,init)=>{
  const u=new URL(url);assert.equal(u.origin,'https://ci-fixture.invalid');assert.ok(u.pathname.startsWith('/rest/v1/'));
  actualHttp++;const local=new URL(u.pathname.slice('/rest/v1'.length)+u.search,root);
  assert.equal(local.origin,root);return fetch(local,init);
 }});
const A='7d87a2c9-fb84-474a-8ccc-43d6fe47605c',B='8d87a2c9-fb84-474a-8ccc-43d6fe47605d',
 SITE='7d87a2c9-fb84-474a-8ccc-43d6fe47605e',OTHER='7d87a2c9-fb84-474a-8ccc-43d6fe476061';
const secretV1='synthetic-ci-v1-signing-key-0000000000000000000000';
const req=(tenant,site,method,route,body,query,permissions=['seo:view','seo:manage'])=>dispatch({
 method,path:'/v1/sites/'+site+'/audit/'+route,body,query,
 authorization:'Bearer '+issueToken({tenantId:tenant,subject:'synthetic-http-fixture',permissions},secretV1)
},{store,signingKey:secretV1,rateGate:{take:()=>({allowed:true})}});
assert.equal(await store.schemaReady(),true);
assert.equal((await dispatch({method:'GET',path:'/ready'},{store,signingKey:secretV1})).code,200);
const paths=[];
const collector=createAuditCollector({resolveHost:async()=>[{address:'93.184.216.34',family:4}],
 transport:async(url,opts)=>{
  assert.equal(url.origin,'https://example.com');assert.equal(opts.address,'93.184.216.34');paths.push(url.pathname);
  if(url.pathname==='/robots.txt')return {status:200,headers:{'content-type':'text/plain'},body:Buffer.from('User-agent: *\nDisallow: /denied\n')};
  if(url.pathname==='/pdf')return {status:200,headers:{'content-type':'application/pdf'},body:Buffer.from('synthetic non-HTML')};
  assert.equal(url.pathname,'/');
  return {status:200,headers:{'content-type':'text/html; charset=utf-8'},body:Buffer.from('<html><head><title>Fixture</title><script type="application/ld+json">{"@context":"https://schema.org","@type":"Organization","name":"synthetic raw label"}</script><meta name="description" content="Synthetic"><link rel="canonical" href="/"><meta name="viewport" content="width=device-width"></head><body><h1>Fixture</h1></body></html>')};
 }});
let proofs=0;
const worker=createAuditWorker({store,enabled:true,collector,verifyProof:async(domain,hash)=>{
 assert.equal(domain,'example.com');assert.equal(hash,'a'.repeat(64));proofs++;return true;
}});
const approval={authorized:true,domain:'example.com',paths:['/','/denied','/pdf']};
const result=await worker({tenantId:A,siteId:SITE,approval});
assert.deepEqual(result,{status:'succeeded'});assert.equal(proofs,2);
assert.deepEqual(paths,['/robots.txt','/','/pdf']);
const list=await store.listAuditSnapshots(A,SITE,0);
assert.equal(list.items.length,1);const id=list.items[0].id;
const stored=await store.getAuditSnapshot(A,SITE,id);
assert.equal(stored.report.source,'independent_bounded_https_fetch');assert.equal(stored.report.independentlyFetched,true);
assert.equal(stored.report.crawl.observed,1);
assert.deepEqual(stored.report.crawl.skippedPaths,[{path:'/denied',reason:'robots_disallowed'},{path:'/pdf',reason:'non_html'}]);
assert.equal(stored.report.pages[0].checks.title_missing,'measured');
assert.equal(stored.report.pages[0].checks.ai_html_heavy,'measured');
assert.equal(stored.report.pages[0].checks.ai_js_dependency,'unknown');
assert.equal(stored.report.pages[0].checks.structured_data_missing,'measured');
assert.deepEqual(stored.report.pages[0].structuredDataTypes,['Organization']);
assert.ok(!JSON.stringify(stored.report).includes('synthetic raw label'));
assert.equal(stored.report.pages[0].checks.internal_link_error,'measured');
assert.equal(await store.getAuditSnapshot(B,SITE,id),null);
assert.equal(await store.getAuditSnapshot(A,OTHER,id),null);
assert.equal((await req(B,SITE,'GET','history/'+id)).code,404);
assert.equal((await req(A,SITE,'GET','history/'+id)).code,200);
const csvRoute='history/'+id+'/export';
const csv=await req(A,SITE,'GET',csvRoute,undefined,undefined,['seo:view']);
assert.equal(csv.code,200);assert.equal(csv.contentType,'text/csv; charset=utf-8');
assert.match(csv.raw,/"independent_bounded_https_fetch","bounded_page_samples","true",""/);
assert.match(csv.raw,/"3","1","1","1","0",/);
assert.match(csv.raw,/"check","https:\/\/example\.com\/","200","title_missing","","measured"/);
assert.match(csv.raw,/"check","https:\/\/example\.com\/","200","ai_js_dependency","","unknown"/);
assert.ok(csv.raw.includes('"skipped","https://example.com/denied","","","","robots_disallowed"'));
assert.ok(csv.raw.includes('"skipped","https://example.com/pdf","200","","","non_html"'));
assert.ok(csv.raw.includes('"check","https://example.com/","200","structured_data_missing","","measured"'));
assert.match(csv.raw,/not_computed/);
assert.equal((await req(B,SITE,'GET',csvRoute)).code,404);
assert.equal((await req(A,OTHER,'GET',csvRoute)).code,404);
assert.equal((await req(A,SITE,'GET',csvRoute,undefined,undefined,['seo:import'])).code,403);
assert.equal(paths.length,3,'snapshot export must not recrawl');
assert.equal((await req(A,SITE,'POST','history',{requestId:id,pages:[]},null,['seo:view'])).code,403);
assert.equal((await worker({tenantId:A,siteId:SITE,approval})).status,'not_due');
assert.equal(paths.length,3);assert.equal((await store.listAuditSnapshots(A,SITE,0)).items.length,1);
assert.deepEqual((await store.listAuditSnapshots(B,OTHER,0)).items,[]);
const anon=await fetch(root+'/seo_active_audit_snapshots?select=id',{signal:AbortSignal.timeout(4000)});
assert.ok([401,403,404].includes(anon.status),'anonymous table read must be denied');
const anonRpc=await fetch(root+'/rpc/seo_claim_audit_job',{method:'POST',headers:{'content-type':'application/json'},
 body:JSON.stringify({p_tenant_id:A,p_site_id:SITE}),signal:AbortSignal.timeout(4000)});
assert.ok([401,403,404].includes(anonRpc.status),'anonymous claim must be denied');
assert.ok(actualHttp>20,'real local HTTP must exercise adapter');
console.log('PostgREST 16.8 disposable: actual schema reads, service-role quota/claim/lease/purge/atomic commit, signed A/B isolation and anonymous denial PASS');
