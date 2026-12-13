#!/usr/bin/env node
// Read-only post-deployment tenant isolation smoke.
// JWTs MUST be minted by the TAKATAK V1 identity authority for two authorized
// client workspaces. This script never mints JWTs or mutates SEO/Google data.
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';

const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const MAX_BYTES=262_144;
const MAX_MS=8_000;

export class SmokeError extends Error {
 constructor(code){super(code);this.name='SmokeError';}
}
function trustedOrigin(raw){
 if(typeof raw!=='string'||raw.length>250)throw new SmokeError('invalid_health_origin');
 try{
  const parsed=new URL(raw);
  if(parsed.protocol!=='https:'||parsed.username||parsed.password||
     parsed.port||parsed.pathname!=='/'||parsed.search||parsed.hash)
   throw new SmokeError('invalid_health_origin');
  return parsed.origin;
 }catch{throw new SmokeError('invalid_health_origin');}
}
function inspectV1Token(raw,now){
 if(typeof raw!=='string'||raw.length>12000||!/^ey[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(raw))
  throw new SmokeError('invalid_smoke_token');
 try{
  const token=JSON.parse(Buffer.from(raw.split('.')[1],'base64url').toString('utf8'));
  // These are *untrusted* preliminary assertions only. SEO validates the
  // signature itself on every API request. Do not infer authorization here.
  if(token.iss!=='takatak-v1'||token.aud!=='seotakatak'||
     typeof token.tenant_id!=='string'||!UUID.test(token.tenant_id)||
     !Array.isArray(token.permissions)||token.permissions.length!==1||
     token.permissions[0]!=='seo:view'||!Number.isInteger(token.exp)||
     !Number.isInteger(token.iat)||token.exp>token.iat+60||
     token.iat>now+15||token.exp<=now+20)
   throw new SmokeError('invalid_smoke_token');
  return {tenantId:token.tenant_id.toLowerCase()};
 }catch{throw new SmokeError('invalid_smoke_token');}
}
async function boundedJson(response,path){
 const type=response.headers?.get('content-type')||'';
 if(!/^application\/json(?:\s*;|$)/i.test(type))
  throw new SmokeError('invalid_response_content_type:'+path);
 if(!response.body)throw new SmokeError('invalid_response_body:'+path);
 const declared=Number(response.headers.get('content-length'));
 if(Number.isFinite(declared)&&declared>MAX_BYTES)
  throw new SmokeError('response_too_large:'+path);
 const reader=response.body.getReader();const buffers=[];let length=0;
 try{
  for(;;){
   const {done,value}=await reader.read();
   if(done)break;
   length+=value.byteLength;
   if(length>MAX_BYTES){
    await reader.cancel().catch(()=>{});
    throw new SmokeError('response_too_large:'+path);
   }
   buffers.push(value);
  }
 }finally{reader.releaseLock();}
 try{
  const json=JSON.parse(Buffer.concat(buffers,length).toString('utf8'));
  if(!json||typeof json!=='object'||Array.isArray(json))
   throw new SmokeError('invalid_response_body:'+path);
  return json;
 }catch{throw new SmokeError('invalid_response_body:'+path);}
}
function requirePublicSite(site,label){
 if(!site||typeof site!=='object'||typeof site.id!=='string'||!UUID.test(site.id)||
    typeof site.domain!=='string'||!site.domain)
  throw new SmokeError('invalid_site_record:'+label);
 const privateKeys=['tenant_id','verification_token','verification_issued_at','reviewed_by','actor_subject'];
 if(privateKeys.some(k=>Object.hasOwn(site,k)))throw new SmokeError('site_private_fields:'+label);
}
export async function verifyLiveTenants({origin,expectedSha,tokenA,tokenB,fetchImpl=fetch,now=Math.floor(Date.now()/1000)}){
 if(typeof expectedSha!=='string'||!/^[0-9a-f]{40}$/i.test(expectedSha))
  throw new SmokeError('invalid_expected_revision');
 const revision=expectedSha.toLowerCase();
 const base=trustedOrigin(origin),a=inspectV1Token(tokenA,now),b=inspectV1Token(tokenB,now);
 if(tokenA===tokenB||a.tenantId===b.tenantId)
  throw new SmokeError('smoke_tenants_must_differ');
 async function get(path,expected,token){
  const response=await fetchImpl(base+path,{
   method:'GET',
   headers:{Accept:'application/json',...(token?{Authorization:'Bearer '+token}:{})},
   redirect:'error',cache:'no-store',signal:AbortSignal.timeout(MAX_MS)
  });
  const label=path.startsWith('/v1/sites/')?'/v1/sites/:id':path;
  if(response.status!==expected)
   throw new SmokeError('unexpected_http_status:'+label+':'+response.status);
  return boundedJson(response,label);
 }
 // Passive checks only. Nothing is created, imported, reviewed, deleted or uploaded.
 const health=await get('/health',200);
 if(health.ok!==true||health.service!=='seotakatak'||health.status!=='ok')
  throw new SmokeError('invalid_health_contract');
 if(health.release_sha!==revision)throw new SmokeError('unexpected_public_revision');
 const ready=await get('/ready',200);
 if(ready.ok!==true||ready.status!=='ready'||ready.database!=='reachable'||ready.schema!=='verified')
  throw new SmokeError('invalid_readiness_contract');
 if(ready.release_sha!==revision)throw new SmokeError('unexpected_public_revision');
 const anonymous=await get('/v1/sites',401);
 if(anonymous.ok!==false||anonymous.error!=='unauthorized')
  throw new SmokeError('anonymous_access_not_denied');
 const aSites=await get('/v1/sites',200,tokenA);
 const bSites=await get('/v1/sites',200,tokenB);
 if(aSites.ok!==true||bSites.ok!==true||
   !Array.isArray(aSites.sites)||!Array.isArray(bSites.sites))
  throw new SmokeError('invalid_portfolio_response');
 if(aSites.sites.length===0)throw new SmokeError('tenant_a_needs_existing_site_fixture');
 // List and export pages use different sort orders. Compare the union of
 // observed IDs per workspace without assuming either page is exhaustive.
 const seen=new Map();
 function checkSites(records,name,source){
  for(const site of records){
   requirePublicSite(site,source==='export'?name+'_export':name);
   const id=site.id.toLowerCase();
   if(seen.has(id)&&seen.get(id)!==name)throw new SmokeError('cross_tenant_'+source+'_leak');
   seen.set(id,name);
  }
 }
 checkSites(aSites.sites,'tenant_a','portfolio');
 checkSites(bSites.sites,'tenant_b','portfolio');
 const siteId=aSites.sites[0].id;
 const owner=await get('/v1/sites/'+siteId,200,tokenA);
 if(owner.ok!==true||owner.site?.id!==siteId)
  throw new SmokeError('owner_site_read_failed');
 requirePublicSite(owner.site,'owner_read');
 const forbidden=await get('/v1/sites/'+siteId,404,tokenB);
 if(forbidden.ok!==false||forbidden.error!=='site_not_found')
  throw new SmokeError('cross_tenant_read_not_denied');
 for(const [name,token] of [['tenant_a',tokenA],['tenant_b',tokenB]]){
  const page=await get('/v1/workspace/export?collection=sites&offset=0',200,token);
  const e=page.export;
  if(page.ok!==true||!e||e.collection!=='sites'||e.pageSize!==200||
     e.offset!==0||!Array.isArray(e.records)||e.records.length>200||
     e.coverage?.scope!=='signed_takatak_client_workspace')
   throw new SmokeError('invalid_workspace_export:'+name);
  checkSites(e.records,name,'export');
 }
 return {
  ok:true,origin:base,release_sha:revision,checks:['health','ready','anonymous_401',
   'tenant_a_portfolio','tenant_b_portfolio','owner_site_200',
   'other_tenant_site_404','tenant_a_export','tenant_b_export'],
  tenantAVisibleSites:aSites.sites.length,tenantBVisibleSites:bSites.sites.length,
  note:'Read-only sample of two portfolios, the first export page per workspace and one site lookup across both workspaces.'
 };
}

if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const env=process.env;
 verifyLiveTenants({origin:env.SEOTAKATAK_HEALTH_URL,expectedSha:env.EXPECTED_COMMIT_SHA,
  tokenA:env.SEO_SMOKE_V1_VIEW_TOKEN_A,
  tokenB:env.SEO_SMOKE_V1_VIEW_TOKEN_B})
 .then(result=>{process.stdout.write(JSON.stringify(result)+'\n');})
 .catch(error=>{
  // Never log the access token, domain, response body or fetch exception.
  const code=error instanceof SmokeError?error.message:'smoke_network_or_runtime_failed';
  process.stderr.write('SEO live isolation smoke failed: '+code+'\n');
  process.exitCode=1;
 });
}
