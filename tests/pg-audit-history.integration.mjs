// Run only on the disposable database prepared by scripts/test-pg-direct.sh.
import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import pg from 'pg';
import {dispatch} from '../src/app.mjs';
import {issueToken} from '../src/auth.mjs';
import {historyReport} from '../src/audit-history.mjs';
import {createPgStore} from '../src/pg-store.mjs';

const appUrl=process.env.SEO_TEST_DATABASE_URL;
const adminUrl=process.env.SEO_TEST_ADMIN_DATABASE_URL;
const key='k'.repeat(64);
const rateGate={take:()=>({allowed:true,retryAfter:0})};
const permissions=['seo:view','seo:manage'];
const historyPath=siteId=>`/v1/sites/${siteId}/audit/history`;

const mockPage=domain=>({
 url:`https://${domain}/`,status:200,title:'Synthetic fixture',description:'Synthetic description',
 canonical:`https://${domain}/`,robots:'',h1Count:1,imagesWithoutAlt:0,viewport:true
});

async function fixture(admin,tenantId,domain){
 const siteId=randomUUID();
 await admin.query(`insert into public.seo_sites(id,tenant_id,domain,niche,market,verified_at)
  values($1,$2,$3,'SEO integration','Canada',now())`,[siteId,tenantId,domain]);
 const report=historyReport(domain,[mockPage(domain)]);
 async function snapshots(count,expiresIn){
  const {rows}=await admin.query(`insert into public.seo_audit_snapshots(tenant_id,site_id,request_id,captured_at,expires_at,report)
   select $1,$2,gen_random_uuid(),now()-interval '2 days',now()+$3::interval,$4::jsonb
     from generate_series(1,$5::int) returning id`,[tenantId,siteId,expiresIn,report,count]);
  return rows.map(({id})=>id);
 }
 return {siteId,snapshots};
}

function signedClient(store,tenantId){
 const authorization='Bearer '+issueToken({tenantId,subject:`history-${tenantId}`,permissions},key);
 return (method,path,query,body)=>dispatch({method,path,authorization,query,body},{store,signingKey:key,rateGate});
}

test('direct PostgreSQL lists and exports only active immutable snapshots owned by the signed tenant and site',{
 skip:!appUrl||!adminUrl
},async()=>{
 const admin=new pg.Client({connectionString:adminUrl});
 const store=createPgStore({connectionString:appUrl,auditHistoryReadOnly:true});
 const disabled=createPgStore({connectionString:appUrl});
 await admin.connect();
 try{
  const tenantA=randomUUID(),tenantB=randomUUID();
  const site=await fixture(admin,tenantA,'example-a.ca');
  const otherSite=await fixture(admin,tenantA,'example-other.ca');
  const tenantBSite=await fixture(admin,tenantB,'example-b.ca');
  const ids=(await site.snapshots(26,'1 day')).sort().reverse();
  const [expired]=await site.snapshots(1,'-1 day');
  const [otherSnapshot]=await otherSite.snapshots(1,'1 day');
  const [tenantBSnapshot]=await tenantBSite.snapshots(1,'1 day');
  assert.equal((await dispatch({method:'GET',path:'/ready'},{store,signingKey:key})).code,200);
  assert.equal((await signedClient(disabled,tenantA)('GET',historyPath(site.siteId))).code,503);
  const a=signedClient(store,tenantA),b=signedClient(store,tenantB);
  const first=await a('GET',historyPath(site.siteId));
  assert.equal(first.code,200);
  assert.deepEqual(first.result.snapshots.map(({id})=>id),ids.slice(0,25));
  assert.equal(first.result.hasMore,true);
  assert.equal(first.result.nextOffset,25);
  assert.deepEqual(Object.keys(first.result.snapshots[0]).sort(),['capturedAt','expiresAt','id']);
  const second=await a('GET',historyPath(site.siteId),{offset:'25'});
  assert.deepEqual(second.result.snapshots.map(({id})=>id),ids.slice(25));
  assert.equal(second.result.hasMore,false);
  assert.equal(second.result.nextOffset,null);

  const own=`${historyPath(site.siteId)}/${ids[0]}`;
  const report=await a('GET',own);
  assert.equal(report.code,200);
  assert.equal(report.result.report.siteDomain,'example-a.ca');
  const csv=await a('GET',`${own}/export`);
  assert.equal(csv.code,200);
  assert.equal(csv.contentType,'text/csv; charset=utf-8');
  assert.match(csv.raw,/"example-a\.ca","caller_supplied_observations"/);
  assert.doesNotMatch(csv.raw,/example-b\.ca|example-other\.ca/);
  assert.equal((await a('GET',`${historyPath(site.siteId)}/${expired}/export`)).code,404);
  assert.equal((await a('GET',`${historyPath(site.siteId)}/${otherSnapshot}/export`)).code,404);
  assert.equal((await a('GET',`${historyPath(site.siteId)}/${tenantBSnapshot}/export`)).code,404);
  assert.equal((await b('GET',`${own}/export`)).code,404);
  assert.deepEqual((await store.listAuditSnapshots(tenantB,site.siteId,0)).items,[]);
  assert.equal(await store.getAuditSnapshot(tenantB,site.siteId,ids[0]),null);

  const attemptedCapture=await a('POST',historyPath(site.siteId),undefined,{requestId:randomUUID(),pages:[mockPage('example-a.ca')]});
  assert.equal(attemptedCapture.code,503);
  assert.equal(attemptedCapture.result.error,'audit_history_disabled');
  const {rows:[scope]}=await admin.query(`select count(*)::int as snapshots,
   has_table_privilege('seotakatak_app','public.seo_audit_snapshots','INSERT,UPDATE,DELETE') as writable
   from public.seo_audit_snapshots where tenant_id=$1 and site_id=$2`,[tenantA,site.siteId]);
  assert.deepEqual(scope,{snapshots:27,writable:false});
 }finally{await Promise.all([admin.end(),store.close(),disabled.close()]);}
});
