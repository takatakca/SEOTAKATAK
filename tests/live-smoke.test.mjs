import test from 'node:test';
import assert from 'node:assert/strict';
import {issueToken} from '../src/auth.mjs';
import {verifyLiveTenants,SmokeError} from '../scripts/verify-live-tenant-isolation.mjs';

const A='7d87a2c9-fb84-474a-8ccc-43d6fe47605c';
const B='8d87a2c9-fb84-474a-8ccc-43d6fe47605d';
const SITE_A='7d87a2c9-fb84-474a-8ccc-43d6fe47605e';
const SITE_B='8d87a2c9-fb84-474a-8ccc-43d6fe47605e';
const expectedSha='a'.repeat(40);
const key='test-signing-key-that-is-long-enough-for-hs256';
const now=1796432400;
const tokens=(tenantA=A,tenantB=B)=>({
 tokenA:issueToken({tenantId:tenantA,subject:'test-actor-a',permissions:['seo:view'],now},key),
 tokenB:issueToken({tenantId:tenantB,subject:'test-actor-b',permissions:['seo:view'],now},key)
});
function fixture({healthSha=expectedSha,readySha=expectedSha,exportsByTenant,portfolios={A:[{id:SITE_A,domain:'example.ca'}],
 B:[{id:SITE_B,domain:'example.org'}]},leak=false,emptyA=false}={}){
 const calls=[];
 const fetchImpl=async (url,options)=>{
  const path=new URL(url).pathname+new URL(url).search;
  calls.push({path,options});
  const t=options.headers.Authorization;
  const role=t==='Bearer '+tokens().tokenA?'A':t==='Bearer '+tokens().tokenB?'B':null;
  let status=200,body={ok:true};
  if(path==='/health')body={ok:true,service:'seotakatak',status:'ok',release_sha:healthSha};
  else if(path==='/ready')body={ok:true,status:'ready',database:'reachable',schema:'verified',release_sha:readySha};
  else if(path==='/v1/sites'&&!role){status=401;body={ok:false,error:'unauthorized'};}
  else if(path==='/v1/sites'){
   body={ok:true,sites:emptyA&&role==='A'?[]:portfolios[role]||[]};
  }else if(path==='/v1/sites/'+SITE_A){
   if(role==='B'&&!leak){status=404;body={ok:false,error:'site_not_found'};}
   else body={ok:true,site:{id:SITE_A,domain:'example.ca'}};
  }else if(path==='/v1/workspace/export?collection=sites&offset=0'){
   body={ok:true,export:{
    collection:'sites',pageSize:200,offset:0,coverage:{scope:'signed_takatak_client_workspace'},
    records:exportsByTenant?.[role]??portfolios[role]??[]
   }};
  }else throw Error('Unexpected test route '+path);
  return new Response(JSON.stringify(body),{status,headers:{'Content-Type':'application/json'}});
 };
 return {fetchImpl,calls};
}
const options=fn=>({expectedSha,origin:'https://seo.example.test',...tokens(),fetchImpl:fn,now});
test('live smoke verifies real API contract, tenant-scoped portfolio and export with read-only calls',async()=>{
 const f=fixture();const result=await verifyLiveTenants(options(f.fetchImpl));
 assert.equal(result.ok,true);
 assert.equal(result.checks.length,9);
 assert.equal(f.calls.length,9);
 assert.ok(f.calls.every(call=>call.options.method==='GET'));
 assert.ok(f.calls.every(call=>call.options.redirect==='error'));
 assert.ok(f.calls.every(call=>call.options.cache==='no-store'));
 assert.equal(f.calls.filter(call=>call.path==='/v1/sites').length,3);
 assert.equal(f.calls.at(-1).path,'/v1/workspace/export?collection=sites&offset=0');
 assert.equal(JSON.stringify(result).includes('example.ca'),false);
 assert.equal(JSON.stringify(result).includes(tokens().tokenA),false);
});
test('live smoke refuses same tenant, expired token and non-HTTPS origin before any request',async()=>{
 let called=false;
 const fetchImpl=async()=>{called=true;throw Error('must not call');};
 for(const entry of [
  {...tokens(A,A),origin:'https://seo.example.test'},
  {...tokens(),origin:'http://seo.example.test'},
  {...tokens(),origin:'https://user:pass@seo.example.test'},
  {...tokens(),origin:'https://seo.example.test/private'},
  {tokenA:'invalid',tokenB:tokens().tokenB,origin:'https://seo.example.test'},
  {...tokens(),origin:'https://seo.example.test',now:now+90}
 ]){
  await assert.rejects(()=>verifyLiveTenants({fetchImpl,now,expectedSha,...entry}),SmokeError);
 }
 assert.equal(called,false);
});
test('live smoke fails when no existing site can prove cross-tenant access denial',async()=>{
 const f=fixture({emptyA:true});
 await assert.rejects(()=>verifyLiveTenants(options(f.fetchImpl)),
  e=>e instanceof SmokeError&&e.message==='tenant_a_needs_existing_site_fixture');
});
test('live smoke detects an incorrectly exposed site for a different tenant',async()=>{
 const f=fixture({leak:true});
 await assert.rejects(()=>verifyLiveTenants(options(f.fetchImpl)),
  e=>e instanceof SmokeError&&e.message.includes('unexpected_http_status'));
});
test('live smoke detects private field leakage and does not log sensitive customer data',async()=>{
 const f=fixture({portfolios:{
  A:[{id:SITE_A,domain:'example.ca',tenant_id:A}],B:[]}
 });
 await assert.rejects(()=>verifyLiveTenants(options(f.fetchImpl)),
  e=>e instanceof SmokeError&&e.message==='site_private_fields:tenant_a');
});
test('live smoke fails closed on invalid JSON and non-JSON responses',async()=>{
 const f=fixture();
 const fetchImpl=async(url,opts)=>{
  const r=await f.fetchImpl(url,opts);
  if(new URL(url).pathname==='/ready')
   return new Response('<html>not ready</html>',{status:200,headers:{'Content-Type':'text/html'}});
  return r;
 };
 await assert.rejects(()=>verifyLiveTenants(options(fetchImpl)),
  e=>e instanceof SmokeError&&e.message.includes('invalid_response_content_type'));
});
test('live smoke rejects oversized responses while streaming without accumulating all bytes',async()=>{
 const f=fixture();let cancelled=false;
 const fetchImpl=async(url,opts)=>{
  if(new URL(url).pathname==='/v1/sites'&&opts.headers.Authorization)
   return new Response(new ReadableStream({
    pull(controller){controller.enqueue(new Uint8Array(32768));},
    cancel(){cancelled=true;}
   }),{status:200,headers:{'Content-Type':'application/json'}});
  return f.fetchImpl(url,opts);
 };
 await assert.rejects(()=>verifyLiveTenants(options(fetchImpl)),
  e=>e instanceof SmokeError&&e.message.includes('response_too_large'));
 assert.equal(cancelled,true);
});

test('tenant smoke requires a known revision before any request',async()=>{
 for(const invalid of [undefined,'main','a'.repeat(8)]){
  const f=fixture();
  await assert.rejects(()=>verifyLiveTenants({...options(f.fetchImpl),expectedSha:invalid}),
   e=>e instanceof SmokeError&&e.message==='invalid_expected_revision');
  assert.equal(f.calls.length,0);
 }
});
test('tenant smoke never presents a token to a stale or unversioned service',async()=>{
 for(const field of ['healthSha','readySha']){
  for(const value of [null,'b'.repeat(40)]){
   const f=fixture({[field]:value});
   await assert.rejects(()=>verifyLiveTenants(options(f.fetchImpl)),
    e=>e instanceof SmokeError&&e.message==='unexpected_public_revision');
   assert.ok(f.calls.every(c=>!c.options.headers.Authorization));
   assert.equal(f.calls.length,field==='healthSha'?1:2);
  }
 }
});
test('tenant smoke rejects one workspace represented with different UUID casing',async()=>{
 const f=fixture();
 await assert.rejects(()=>verifyLiveTenants({...options(f.fetchImpl),...tokens(A,A.toUpperCase())}),
  e=>e instanceof SmokeError&&e.message==='smoke_tenants_must_differ');
 assert.equal(f.calls.length,0);
});
test('tenant smoke compares all returned portfolio IDs across workspaces',async()=>{
 const f=fixture({portfolios:{
  A:[{id:SITE_A,domain:'a.test'},{id:SITE_B,domain:'b.test'}],
  B:[{id:SITE_B.toUpperCase(),domain:'b.test'}]
 }});
 await assert.rejects(()=>verifyLiveTenants(options(f.fetchImpl)),
  e=>e instanceof SmokeError&&e.message==='cross_tenant_portfolio_leak');
});
test('tenant smoke checks both export directions and overlap between first pages',async()=>{
 const extra={id:'9d87a2c9-fb84-474a-8ccc-43d6fe47605e',domain:'other.test'};
 for(const exportsByTenant of [
  {A:[{id:SITE_B,domain:'b.test'}]},
  {B:[{id:SITE_A,domain:'a.test'}]},
  {A:[extra],B:[extra]}
 ]){
  const f=fixture({exportsByTenant});
  await assert.rejects(()=>verifyLiveTenants(options(f.fetchImpl)),
   e=>e instanceof SmokeError&&e.message==='cross_tenant_export_leak');
 }
});
test('failed per-site checks redact the site ID from diagnostics',async()=>{
 const f=fixture({leak:true});
 await assert.rejects(()=>verifyLiveTenants(options(f.fetchImpl)),
  e=>e instanceof SmokeError&&e.message.includes('unexpected_http_status')&&!e.message.includes(SITE_A));
});
