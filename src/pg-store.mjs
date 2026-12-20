// Direct PostgreSQL adapter for the owner-approved SEOTAKATAK database on Coolify.
// Server-side only: the connection string never reaches a browser, a log or a response.
// It exposes exactly the same methods and row shapes as the PostgREST adapter in
// store.mjs, and every query carries the tenant filter derived from the verified JWT.
import pg from 'pg';
import { DatabaseError } from './store.mjs';

const TIMESTAMPTZ=1184,NUMERIC=1700,INT8=20;
const baseDate=pg.types.getTypeParser(TIMESTAMPTZ);
// PostgREST returns ISO-8601 strings and JSON numbers. Keep the API identical.
const parsers={
 [TIMESTAMPTZ]:text=>{const value=baseDate(text);return value instanceof Date&&Number.isFinite(value.getTime())?value.toISOString():null;},
 [NUMERIC]:text=>Number(text),
 [INT8]:text=>Number(text)
};
export const pgTypes={getTypeParser:(oid,format)=>parsers[oid]??pg.types.getTypeParser(oid,format)};

const SITE_COLUMNS='id,domain,niche,market,locale,created_at,verified_at';
const OPPORTUNITY_COLUMNS='id,site_id,keyword,source,clicks,impressions,position,priority,updated_at';
const PROSPECT_COLUMNS='id,site_id,publication,url,relevance,status,created_at,updated_at';
const BRIEF_COLUMNS='id,site_id,keyword,angle,status,created_at,reviewed_at,review_note';
const RECEIPT_COLUMNS='id,site_id,deleted_at,opportunities_removed,prospects_removed,briefs_removed';
const SNAPSHOT_COLUMNS='id,captured_at,expires_at';
const ACTIVE_SNAPSHOTS='public.seo_active_audit_snapshots';
// Writable columns per operation. Unknown keys are refused, never interpolated.
const WRITABLE={
 site:['domain','niche','market','locale'],
 verification:['verification_token','verification_issued_at','verified_at'],
 opportunity:['keyword','source','clicks','impressions','position','priority','updated_at'],
 prospect:['publication','url','relevance','status'],
 prospectStatus:['status','updated_at'],
 brief:['keyword','angle','status'],
 review:['status','review_note','reviewed_by','reviewed_at']
};
const READY_TABLES=[
 ['seo_sites','id,tenant_id,domain,verification_token,verification_issued_at,verified_at'],
 ['seo_opportunities','id,tenant_id,site_id,keyword'],
 ['seo_prospects','id,tenant_id,site_id,status'],
 ['seo_briefs','id,tenant_id,site_id,status,reviewed_at,reviewed_by,review_note'],
 ['seo_site_deletion_receipts','id,tenant_id,site_id,deleted_at,opportunities_removed,prospects_removed,briefs_removed'],
 ['seo_api_rate_buckets','tenant_id,subject_hash,bucket,window_started,used_count']
];
// Privileges the running role needs; checked without reading customer rows.
const READY_PRIVILEGES=`
select
 (select bool_and(has_table_privilege(rel,priv)) from (values
  ('public.seo_sites','SELECT'),('public.seo_sites','INSERT'),('public.seo_sites','UPDATE'),('public.seo_sites','DELETE'),
  ('public.seo_opportunities','SELECT'),('public.seo_opportunities','INSERT'),('public.seo_opportunities','UPDATE'),
  ('public.seo_prospects','SELECT'),('public.seo_prospects','INSERT'),('public.seo_prospects','UPDATE'),
  ('public.seo_briefs','SELECT'),('public.seo_briefs','INSERT'),('public.seo_briefs','UPDATE'),
  ('public.seo_site_deletion_receipts','SELECT'),('public.seo_site_deletion_receipts','INSERT'),
  ('public.seo_api_rate_buckets','SELECT'),('public.seo_api_rate_buckets','INSERT'),('public.seo_api_rate_buckets','UPDATE')
 ) as required(rel,priv)) as tables_ok,
 has_function_privilege('public.seo_delete_site_with_receipt(uuid,uuid,text,text)','EXECUTE')
  and has_function_privilege('public.seo_consume_api_quota(uuid,text,text)','EXECUTE') as functions_ok,
 -- Row security is enabled without policies: the server role must bypass it,
 -- otherwise reads silently return nothing and writes fail.
 coalesce((select rolbypassrls from pg_catalog.pg_roles where rolname=current_user),false) as rls_bypass,
 -- The API must never run as a superuser: use the seotakatak_app role created by db-provision.
 coalesce((select rolsuper from pg_catalog.pg_roles where rolname=current_user),true) as is_superuser
`;

const quote=name=>'"'+name+'"';
function writable(data,allowed){
 if(!data||typeof data!=='object'||Array.isArray(data))throw new DatabaseError(400);
 const keys=Object.keys(data);
 if(!keys.length||keys.some(key=>!allowed.includes(key)))throw new DatabaseError(400);
 return keys;
}
export function mapPgError(error){
 if(error instanceof DatabaseError)return error;
 const code=typeof error?.code==='string'?error.code:'';
 // Same statuses PostgREST returns: duplicates and missing parents are conflicts.
 if(code==='23505'||code==='23503')return new DatabaseError(409);
 if(/^2[23][0-9A-Z]{3}$/.test(code))return new DatabaseError(400);
 return new DatabaseError(503);
}
// Only an error class (for example 28P01, 42P01 or ECONNREFUSED) is ever logged:
// never a message, host name, user name or URL.
export function diagnosticCode(error){
 const code=error?.code;
 return typeof code==='string'&&/^([0-9A-Z]{5}|E[A-Z]{2,20})$/.test(code)?code:'unknown';
}
export function validateDatabaseUrl(connectionString){
 if(typeof connectionString!=='string'||connectionString.length>2048||
    !/^postgres(ql)?:\/\//.test(connectionString))return false;
 try{
  const url=new URL(connectionString);
  return !!url.hostname&&!!url.username&&url.pathname.length>1;
 }catch{return false;}
}

export function createPgStore({connectionString,pool,auditHistoryReadOnly=false,log=line=>console.log(line)}={}){
 if(!pool){
  if(!validateDatabaseUrl(connectionString))throw new Error('Server-side PostgreSQL configuration required');
  pool=new pg.Pool({
   connectionString,max:5,idleTimeoutMillis:30_000,connectionTimeoutMillis:5_000,
   statement_timeout:8_000,query_timeout:9_000,application_name:'seotakatak',types:pgTypes
  });
  // An idle client error must never crash the API; the next query reports 503.
  pool.on('error',()=>{});
 }
 async function rawQuery(text,values=[]){
  const result=await pool.query({text,values});
  return Array.isArray(result?.rows)?result.rows:[];
 }
 async function query(text,values=[]){
  try{return await rawQuery(text,values);}catch(error){throw mapPgError(error);}
 }
 // One operator-facing line per readiness state change, so a failing /ready can be
 // diagnosed from the Coolify logs without exposing any credential.
 let lastReadinessNote=null;
 function noteReadiness(state,code){
  const key=state+':'+(code||'');
  if(key===lastReadinessNote)return;
  lastReadinessNote=key;
  try{log(JSON.stringify(code?{event:'datastore_readiness',state,code}:{event:'datastore_readiness',state}));}catch{}
 }
 let readinessUntil=0,readinessResult=null,readinessPending=null;
 return {
  adapter:'postgresql',
  auditHistoryReadOnly:auditHistoryReadOnly===true,
  async schemaReady(){
   if(readinessResult!==null&&Date.now()<readinessUntil){
    if(!readinessResult)throw new DatabaseError(503);
    return true;
   }
   if(readinessPending)return readinessPending;
   readinessPending=(async()=>{
    try{
     // LIMIT 0 validates every expected column without reading customer records.
     let checks;
     try{
      await Promise.all(READY_TABLES.map(([table,columns])=>
       rawQuery(`select ${columns} from public.${table} limit 0`)));
      if(auditHistoryReadOnly===true)
       await rawQuery(`select tenant_id,site_id,${SNAPSHOT_COLUMNS},report from ${ACTIVE_SNAPSHOTS} limit 0`);
      [checks]=await rawQuery(READY_PRIVILEGES);
     }catch(error){
      noteReadiness('database_error',diagnosticCode(error));
      throw mapPgError(error);
     }
     const refused=!checks?'no_answer'
      :checks.is_superuser!==false?'superuser_role'
      :checks.rls_bypass!==true?'no_rls_bypass'
      :checks.tables_ok!==true?'missing_table_privileges'
      :checks.functions_ok!==true?'missing_function_privileges':null;
     if(refused){noteReadiness(refused);throw new DatabaseError(503);}
     noteReadiness('ready');
     readinessResult=true;
     readinessUntil=Date.now()+10_000;
     return true;
    }catch(error){
     readinessResult=false;
     readinessUntil=Date.now()+5_000;
     throw mapPgError(error);
    }finally{readinessPending=null;}
   })();
   return readinessPending;
  },
  async consumeQuota(tenantId,subject,bucket){
   const rows=await query('select allowed,retry_after from public.seo_consume_api_quota($1::uuid,$2::text,$3::text)',
    [tenantId,subject,bucket]);
   const row=rows[0];
   if(!row||typeof row.allowed!=='boolean'||!Number.isInteger(row.retry_after)||
     row.retry_after<0||row.retry_after>60)throw new DatabaseError(503);
   return {allowed:row.allowed,retryAfter:row.retry_after};
  },
  async listAuditSnapshots(tenantId,siteId,offset){
   if(!Number.isSafeInteger(offset)||offset<0||offset>100)throw new DatabaseError(400);
   const rows=await query(`select ${SNAPSHOT_COLUMNS} from ${ACTIVE_SNAPSHOTS}
    where tenant_id=$1 and site_id=$2 order by captured_at desc,id desc limit 26 offset $3`,[tenantId,siteId,offset]);
   return {items:rows.slice(0,25),hasMore:rows.length>25};
  },
  async getAuditSnapshot(tenantId,siteId,id){
   const rows=await query(`select ${SNAPSHOT_COLUMNS},report from ${ACTIVE_SNAPSHOTS}
    where tenant_id=$1 and site_id=$2 and id=$3 limit 1`,[tenantId,siteId,id]);
   return rows[0]??null;
  },
  async exportWorkspacePage(tenantId,collection,offset,pageSize=200){
   const allowed={
    sites:['seo_sites',SITE_COLUMNS],
    opportunities:['seo_opportunities',OPPORTUNITY_COLUMNS],
    prospects:['seo_prospects',PROSPECT_COLUMNS],
    briefs:['seo_briefs',BRIEF_COLUMNS]
   };
   if(!Object.hasOwn(allowed,collection)||!Number.isSafeInteger(offset)||offset<0||
      offset>1_000_000||pageSize!==200)throw new DatabaseError(400);
   const [table,columns]=allowed[collection];
   // Export-safe columns only: DNS secrets and reviewer identities never leave the database.
   const rows=await query(`select ${columns} from public.${table} where tenant_id=$1 order by id asc limit $2 offset $3`,
    [tenantId,pageSize+1,offset]);
   return {items:rows.slice(0,pageSize),hasMore:rows.length>pageSize};
  },
  async listSites(tenantId){
   return query(`select ${SITE_COLUMNS} from public.seo_sites where tenant_id=$1 order by created_at desc limit 200`,[tenantId]);
  },
  async createSite(tenantId,data){
   const keys=writable(data,WRITABLE.site);
   return query(`insert into public.seo_sites (tenant_id,${keys.map(quote).join(',')}) values ($1,${keys.map((_,i)=>'$'+(i+2)).join(',')}) returning *`,
    [tenantId,...keys.map(key=>data[key])]);
  },
  async updateSiteVerification(tenantId,id,updates,expectedToken){
   const keys=writable(updates,WRITABLE.verification);
   const values=[tenantId,id,...keys.map(key=>updates[key])];
   let guard='';
   if(expectedToken){values.push(expectedToken);guard=` and verification_token=$${values.length}`;}
   return query(`update public.seo_sites set ${keys.map((key,i)=>quote(key)+'=$'+(i+3)).join(',')} where tenant_id=$1 and id=$2${guard} returning *`,values);
  },
  async ownedSite(tenantId,id){
   const rows=await query('select * from public.seo_sites where tenant_id=$1 and id=$2 limit 1',[tenantId,id]);
   return rows[0]||null;
  },
  async deleteSite(tenantId,id,expectedDomain,actor){
   return query('select * from public.seo_delete_site_with_receipt($1::uuid,$2::uuid,$3::text,$4::text)',
    [tenantId,id,expectedDomain,actor]);
  },
  async listDeletionReceipts(tenantId,offset){
   if(!Number.isSafeInteger(offset)||offset<0||offset>1_000_000)throw new DatabaseError(400);
   const rows=await query(`select ${RECEIPT_COLUMNS} from public.seo_site_deletion_receipts where tenant_id=$1 order by deleted_at desc,id desc limit 101 offset $2`,
    [tenantId,offset]);
   return {items:rows.slice(0,100),hasMore:rows.length>100};
  },
  async listOpportunities(tenantId,siteId){
   return query(`select ${OPPORTUNITY_COLUMNS} from public.seo_opportunities where tenant_id=$1 and site_id=$2 order by priority desc limit 200`,[tenantId,siteId]);
  },
  async importOpportunities(tenantId,siteId,rows){
   if(!Array.isArray(rows)||rows.length>100)throw new DatabaseError(400);
   if(!rows.length)return [];
   const keys=writable(rows[0],WRITABLE.opportunity);
   const values=[tenantId,siteId],tuples=[];
   for(const row of rows){
    const rowKeys=writable(row,WRITABLE.opportunity);
    if(rowKeys.length!==keys.length||keys.some(key=>!Object.hasOwn(row,key)))throw new DatabaseError(400);
    tuples.push('($1,$2,'+keys.map(key=>{values.push(row[key]);return '$'+values.length;}).join(',')+')');
   }
   const updates=keys.filter(key=>key!=='keyword'&&key!=='source');
   // One statement: the whole import is applied atomically (merge-duplicates semantics).
   return query(`insert into public.seo_opportunities (tenant_id,site_id,${keys.map(quote).join(',')}) values ${tuples.join(',')}
    on conflict (tenant_id,site_id,keyword,source) do update set ${updates.map(key=>quote(key)+'=excluded.'+quote(key)).join(',')} returning *`,values);
  },
  async listProspects(tenantId,siteId){
   return query(`select ${PROSPECT_COLUMNS} from public.seo_prospects where tenant_id=$1 and site_id=$2 order by created_at desc limit 200`,[tenantId,siteId]);
  },
  async createProspect(tenantId,siteId,data){
   const keys=writable(data,WRITABLE.prospect);
   return query(`insert into public.seo_prospects (tenant_id,site_id,${keys.map(quote).join(',')}) values ($1,$2,${keys.map((_,i)=>'$'+(i+3)).join(',')}) returning *`,
    [tenantId,siteId,...keys.map(key=>data[key])]);
  },
  async updateProspect(tenantId,siteId,id,data){
   const keys=writable(data,WRITABLE.prospectStatus);
   return query(`update public.seo_prospects set ${keys.map((key,i)=>quote(key)+'=$'+(i+4)).join(',')} where tenant_id=$1 and site_id=$2 and id=$3 returning *`,
    [tenantId,siteId,id,...keys.map(key=>data[key])]);
  },
  async listBriefs(tenantId,siteId){
   return query(`select ${BRIEF_COLUMNS} from public.seo_briefs where tenant_id=$1 and site_id=$2 order by created_at desc limit 200`,[tenantId,siteId]);
  },
  async createBrief(tenantId,siteId,data){
   const keys=writable(data,WRITABLE.brief);
   return query(`insert into public.seo_briefs (tenant_id,site_id,${keys.map(quote).join(',')}) values ($1,$2,${keys.map((_,i)=>'$'+(i+3)).join(',')}) returning *`,
    [tenantId,siteId,...keys.map(key=>data[key])]);
  },
  async reviewBrief(tenantId,siteId,id,updates){
   // Only a draft can be reviewed: decisions are immutable once recorded.
   const keys=writable(updates,WRITABLE.review);
   return query(`update public.seo_briefs set ${keys.map((key,i)=>quote(key)+'=$'+(i+4)).join(',')} where tenant_id=$1 and site_id=$2 and id=$3 and status='draft' returning *`,
    [tenantId,siteId,id,...keys.map(key=>updates[key])]);
  },
  async close(){await pool.end?.();}
 };
}
