// Real PostgreSQL integration test for the direct adapter, run by scripts/test-sql.sh
// against a disposable database provisioned with scripts/db-provision.mjs.
// SEO_TEST_DATABASE_URL must use the least-privilege seotakatak_app role.
// Never point it at a database holding real customer data.
import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import pg from 'pg';
import {dispatch} from '../src/app.mjs';
import {issueToken} from '../src/auth.mjs';
import {createPgStore} from '../src/pg-store.mjs';

const appUrl=process.env.SEO_TEST_DATABASE_URL;
const adminUrl=process.env.SEO_TEST_ADMIN_DATABASE_URL;
const skip=!appUrl&&'SEO_TEST_DATABASE_URL not set';
const key='k'.repeat(64);
const openGate={take:()=>({allowed:true,retryAfter:0})};

function client(store,tenantId,permissions,subject='manager-'+tenantId.slice(0,8)){
 const authorization='Bearer '+issueToken({tenantId,subject,permissions},key);
 return (method,path,body,{query,dnsLookup}={})=>dispatch({method,path,authorization,body,query},
  {store,signingKey:key,rateGate:openGate,dnsLookup});
}

test('direct PostgreSQL adapter serves the full tenant-scoped API as seotakatak_app',{skip},async()=>{
 const store=createPgStore({connectionString:appUrl});
 try{
  const ready=await dispatch({method:'GET',path:'/ready'},{store,signingKey:key});
  assert.equal(ready.code,200);
  assert.deepEqual(ready.result,{ok:true,status:'ready',database:'reachable',schema:'verified'});

  const tenantA=randomUUID(),tenantB=randomUUID();
  const a=client(store,tenantA,['seo:view','seo:manage']);
  const b=client(store,tenantB,['seo:view','seo:manage']);
  const importer=client(store,tenantA,['seo:import'],'gsc-import-'+tenantA.slice(0,8));

  const created=await a('POST','/v1/sites',{domain:'Example-Integration.ca',niche:'plumbing',market:'Montreal',locale:'fr-CA'});
  assert.equal(created.code,201);
  const site=created.result.site;
  assert.equal(site.domain,'example-integration.ca');
  assert.match(site.createdAt??site.created_at,/^\d{4}-\d{2}-\d{2}T/);
  const siteId=site.id;
  assert.equal((await a('POST','/v1/sites',{domain:'example-integration.ca',niche:'plumbing',market:'Montreal'})).code,409);

  // Tenant isolation: tenant B cannot list, read, write or delete tenant A's site.
  assert.deepEqual((await b('GET','/v1/sites')).result.sites,[]);
  assert.equal((await b('GET','/v1/sites/'+siteId)).code,404);
  assert.equal((await b('POST','/v1/sites/'+siteId+'/briefs',{keyword:'leak',angle:'should never be stored'})).code,404);
  assert.equal((await b('DELETE','/v1/sites/'+siteId,{confirmDelete:true,confirmDomain:'example-integration.ca'})).code,404);
  assert.equal((await a('GET','/v1/sites')).result.sites.length,1);

  // DNS ownership: the challenge write and the token-guarded verification write.
  const started=await a('POST','/v1/sites/'+siteId+'/verification/start',{});
  assert.equal(started.code,201);
  const record=started.result.challenge.recordValue;
  const wrong=await a('POST','/v1/sites/'+siteId+'/verification/check',{},{dnsLookup:async()=>[['seotakatak-verify='+'0'.repeat(64)]]});
  assert.equal(wrong.code,409);
  const verified=await a('POST','/v1/sites/'+siteId+'/verification/check',{},{dnsLookup:async()=>[[record]]});
  assert.equal(verified.code,200);
  assert.equal(verified.result.verified,true);
  const status=await a('GET','/v1/sites/'+siteId+'/verification');
  assert.equal(status.result.verified,true);
  assert.equal(status.result.challenge,null);

  // Search Console import is an atomic upsert keyed by tenant/site/keyword/source.
  const rows=[{keyword:'Plombier Montreal',clicks:4,impressions:300,position:7.25},{keyword:'urgence plomberie',clicks:0,impressions:50,position:14}];
  assert.equal((await importer('POST','/v1/sites/'+siteId+'/opportunities/import',{source:'search_console',rows})).code,201);
  const again=await importer('POST','/v1/sites/'+siteId+'/opportunities/import',
   {source:'search_console',rows:[{keyword:'plombier montreal',clicks:9,impressions:400,position:5.5}]});
  assert.equal(again.result.imported,1);
  const opportunities=(await a('GET','/v1/sites/'+siteId+'/opportunities')).result.opportunities;
  assert.equal(opportunities.length,2);
  const upserted=opportunities.find(row=>row.keyword==='plombier montreal');
  assert.equal(upserted.clicks,9);
  assert.equal(upserted.position,5.5);
  assert.equal(typeof upserted.position,'number');
  // Insights need real JS numbers from PostgreSQL (integer counts, numeric position).
  const insights=(await a('GET','/v1/sites/'+siteId+'/opportunity-insights')).result.insights;
  assert.equal(insights.rowsUsed,2);
  assert.equal(insights.clicks,9);
  assert.equal(insights.impressions,450);
  assert.equal((await b('GET','/v1/sites/'+siteId+'/opportunity-insights')).code,404);
  assert.deepEqual((await b('GET','/v1/workspace/export',undefined,{query:{collection:'opportunities',offset:'0'}})).result.export.records,[]);

  const prospect=await a('POST','/v1/sites/'+siteId+'/prospects',{publication:'Journal local',url:'https://journal.example.org/plomberie',relevance:'Covers home services in Montreal'});
  assert.equal(prospect.code,201);
  const prospectId=prospect.result.prospect.id;
  assert.equal((await a('PATCH','/v1/sites/'+siteId+'/prospects/'+prospectId+'/status',{status:'contacted'})).result.prospect.status,'contacted');
  assert.equal((await a('PATCH','/v1/sites/'+siteId+'/prospects/'+randomUUID()+'/status',{status:'contacted'})).code,404);

  const brief=await a('POST','/v1/sites/'+siteId+'/briefs',{keyword:'chauffe-eau',angle:'Guide de remplacement de chauffe-eau'});
  assert.equal(brief.code,201);
  const briefId=brief.result.brief.id;
  const approved=await a('PATCH','/v1/sites/'+siteId+'/briefs/'+briefId+'/review',{status:'approved'});
  assert.equal(approved.code,200);
  assert.equal(approved.result.brief.status,'approved');
  assert.equal((await a('PATCH','/v1/sites/'+siteId+'/briefs/'+briefId+'/review',{status:'rejected',note:'second decision refused'})).code,409);

  const snapshot=await a('GET','/v1/sites/'+siteId+'/export');
  assert.equal(snapshot.code,200);
  assert.equal(JSON.stringify(snapshot.result).includes('verification_token'),false);
  const page=await a('GET','/v1/workspace/export',undefined,{query:{collection:'sites',offset:'0'}});
  assert.equal(page.result.export.records.length,1);
  assert.equal(page.result.export.hasMore,false);

  const removed=await a('DELETE','/v1/sites/'+siteId,{confirmDelete:true,confirmDomain:'example-integration.ca'});
  assert.equal(removed.code,200);
  assert.deepEqual([removed.result.receipt.opportunitiesRemoved,removed.result.receipt.prospectsRemoved,removed.result.receipt.briefsRemoved],[2,1,1]);
  assert.match(removed.result.receipt.deletedAt,/^\d{4}-\d{2}-\d{2}T.*Z$/);
  assert.equal((await a('GET','/v1/sites/'+siteId)).code,404);
  const receipts=await a('GET','/v1/workspace/deletion-receipts');
  assert.equal(receipts.result.receipts.length,1);
  assert.equal(receipts.result.receipts[0].site_id,siteId);
  assert.equal((await b('GET','/v1/workspace/deletion-receipts')).result.receipts.length,0);
 }finally{await store.close();}
});

test('shared PostgreSQL quota admits exactly 8 imports per minute per signed actor',{skip},async()=>{
 const store=createPgStore({connectionString:appUrl});
 try{
  const tenantId=randomUUID();
  const importer=client(store,tenantId,['seo:import'],'quota-'+tenantId.slice(0,8));
  const site=randomUUID();
  const codes=[];
  for(let n=0;n<9;n++){
   const response=await importer('POST','/v1/sites/'+site+'/opportunities/import',{source:'search_console',rows:[]});
   codes.push(response.code);
   if(n===8){
    assert.equal(response.code,429);
    assert.ok(Number(response.headers['Retry-After'])>=1);
   }
  }
  // The first eight pass the shared gate (then 404: the site does not exist for this tenant).
  assert.deepEqual(codes.slice(0,8),Array(8).fill(404));
 }finally{await store.close();}
});

test('readiness refuses a role that cannot bypass row security',{skip:skip||(!adminUrl&&'SEO_TEST_ADMIN_DATABASE_URL not set')},async()=>{
 const admin=new pg.Client({connectionString:adminUrl});
 await admin.connect();
 const password='p'.repeat(40);
 try{
  await admin.query('drop role if exists seotakatak_norls');
  await admin.query(`create role seotakatak_norls login nobypassrls password '${password}'`);
  await admin.query('grant usage on schema public to seotakatak_norls');
  await admin.query('grant select,insert,update,delete on all tables in schema public to seotakatak_norls');
  const url=new URL(appUrl);url.username='seotakatak_norls';url.password=password;
  const states=[];
  const store=createPgStore({connectionString:url.toString(),log:line=>states.push(JSON.parse(line).state)});
  try{
   const ready=await dispatch({method:'GET',path:'/ready'},{store,signingKey:key});
   assert.equal(ready.code,503);
   assert.equal(ready.result.error,'database_unavailable');
   assert.deepEqual(states,['no_rls_bypass']);
  }finally{await store.close();}
 }finally{
  await admin.query('drop owned by seotakatak_norls').catch(()=>{});
  await admin.query('drop role if exists seotakatak_norls').catch(()=>{});
  await admin.end();
 }
});

test('readiness refuses a superuser connection (the admin URL must never be the app URL)',{skip:skip||(!adminUrl&&'SEO_TEST_ADMIN_DATABASE_URL not set')},async()=>{
 const lines=[];
 const store=createPgStore({connectionString:adminUrl,log:line=>lines.push(line)});
 try{
  const ready=await dispatch({method:'GET',path:'/ready'},{store,signingKey:key});
  assert.equal(ready.code,503);
  assert.deepEqual(lines.map(line=>JSON.parse(line)),[{event:'datastore_readiness',state:'superuser_role'}]);
  assert.equal(lines.join().includes(new URL(adminUrl).password),false);
 }finally{await store.close();}
});
