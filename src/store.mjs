// PostgREST server-side adapter. No service key is ever exposed to a browser.
export class DatabaseError extends Error{constructor(status){super('SEO datastore unavailable');this.status=status;}}
export const POSTGREST_REQUEST_TIMEOUT_MS=8000;
const TABLES=new Set(['seo_sites','seo_opportunities','seo_prospects','seo_briefs','seo_site_deletion_receipts','seo_api_rate_buckets','seo_audit_policies','seo_audit_jobs','seo_active_audit_snapshots']);
const RPC_DELETE='rpc/seo_delete_site_with_receipt';
const RPC_QUOTA='rpc/seo_consume_api_quota';
const RPC_AUDIT_POLICY='rpc/seo_configure_audit_policy',RPC_AUDIT_CAPTURE='rpc/seo_capture_audit_snapshot';
const RPC_AUDIT_CLAIM='rpc/seo_claim_audit_job',RPC_AUDIT_FINISH='rpc/seo_finish_audit_job',RPC_AUDIT_ACTIVE='rpc/seo_audit_lease_active',RPC_AUDIT_COMMIT='rpc/seo_commit_crawled_audit',RPC_AUDIT_PURGE='rpc/seo_purge_expired_audit_history';
export function createStore({baseUrl,serviceKey,fetchImpl=fetch,auditHistoryEnabled=false}){
 if(!baseUrl||!serviceKey||!/^https:\/\//.test(baseUrl))throw new Error('Server-side Supabase configuration required');
 const root=new URL('/rest/v1/',baseUrl);
 async function request(table,{method='GET',filter={},body,order,limit,offset,select='*',upsert=false,signal:parentSignal}={}){
  if(!TABLES.has(table)&&![RPC_DELETE,RPC_QUOTA,RPC_AUDIT_POLICY,RPC_AUDIT_CAPTURE,RPC_AUDIT_CLAIM,RPC_AUDIT_FINISH,RPC_AUDIT_ACTIVE,RPC_AUDIT_COMMIT,RPC_AUDIT_PURGE].includes(table))throw new Error('Unknown table');
  const url=new URL(table,root);
  for(const [key,value] of Object.entries(filter))url.searchParams.set(key,value);
  if(order)url.searchParams.set('order',order);
  if(limit!==undefined)url.searchParams.set('limit',String(limit));
  if(offset!==undefined)url.searchParams.set('offset',String(offset));
  if(upsert)url.searchParams.set('on_conflict','tenant_id,site_id,keyword,source');
  if(method==='GET')url.searchParams.set('select',select);
  const headers={apikey:serviceKey,Authorization:'Bearer '+serviceKey,Accept:'application/json'};
  if(body!==undefined)headers['Content-Type']='application/json';
  if(method!=='GET')headers.Prefer=(upsert?'resolution=merge-duplicates,':'')+'return=representation';
  const timeoutController=new AbortController(),timeout=setTimeout(()=>timeoutController.abort(),POSTGREST_REQUEST_TIMEOUT_MS);
  const requestSignal=parentSignal?AbortSignal.any([timeoutController.signal,parentSignal]):timeoutController.signal;
  try{
   const response=await fetchImpl(url,{method,headers,body:body===undefined?undefined:JSON.stringify(body),signal:requestSignal,redirect:'error'});
   if(!response.ok)throw new DatabaseError(response.status);
   // Enforce the response limit *while streaming*, before untrusted PostgREST
   // bytes can accumulate in process memory. Content-Length is only a hint.
   const maxResponseBytes=1_048_576;
   const declared=Number(response.headers.get('content-length'));
   if(Number.isFinite(declared)&&declared>maxResponseBytes)
    throw new DatabaseError(502);
   const chunks=[];let received=0;
   if(response.body){
    const reader=response.body.getReader();
    try{
     for(;;){
      const {done,value}=await reader.read();
      if(done)break;
      received+=value.byteLength;
      if(received>maxResponseBytes){
       await reader.cancel().catch(()=>{});
       throw new DatabaseError(502);
      }
      chunks.push(value);
     }
    }finally{reader.releaseLock();}
   }
   const result=Buffer.concat(chunks,received).toString('utf8');
   const data=result?JSON.parse(result):null;
   if(method==='GET'&&(!Array.isArray(data)||(limit===0&&data.length!==0)))
    throw new DatabaseError(502);
   return data??[];
  }catch(e){if(e instanceof DatabaseError)throw e;throw new DatabaseError(503);}finally{clearTimeout(timeout);}
 }
 const eq=x=>'eq.'+x,filter=(tenantId,siteId)=>({tenant_id:eq(tenantId),site_id:eq(siteId)});
 // Public /ready probes must not amplify unauthenticated traffic into four
 // PostgREST requests per caller. Cache per store instance, never across tenants.
 let readinessUntil=0,readinessResult=null,readinessPending=null;
 return {
  auditHistoryEnabled:auditHistoryEnabled===true,
  async schemaReady(){
   if(readinessResult!==null&&Date.now()<readinessUntil){
    if(!readinessResult)throw new DatabaseError(503);
    return true;
   }
   if(readinessPending)return readinessPending;
   readinessPending=(async()=>{
    try{
     // Limit zero validates schema without accessing customer records.
     await Promise.all([
      request('seo_sites',{select:'id,tenant_id,domain,verification_token,verification_issued_at,verified_at'+(auditHistoryEnabled===true?',audit_dns_proof_hash,audit_dns_proof_at':''),limit:0}),
      request('seo_opportunities',{select:'id,tenant_id,site_id,keyword',limit:0}),
      request('seo_prospects',{select:'id,tenant_id,site_id,status',limit:0}),
      request('seo_briefs',{select:'id,tenant_id,site_id,status,reviewed_at,reviewed_by,review_note',limit:0}),
      request('seo_site_deletion_receipts',{
       select:'id,tenant_id,site_id,deleted_at,opportunities_removed,prospects_removed,briefs_removed',
       limit:0
      }),
      request('seo_api_rate_buckets',{select:'tenant_id,subject_hash,bucket,window_started,used_count',limit:0}),
      ...(auditHistoryEnabled===true?[
       request('seo_audit_policies',{select:'tenant_id,site_id,retention_days,cadence_hours,next_due_at,updated_at',limit:0}),
       request('seo_active_audit_snapshots',{select:'id,tenant_id,site_id,captured_at,expires_at,report',limit:0}),
       request('seo_audit_jobs',{select:'id,tenant_id,site_id,scheduled_for,state,attempts,lease_until',limit:0})
      ]:[]),
     ]);
     readinessResult=true;
     readinessUntil=Date.now()+10_000;
     return true;
    }catch(error){
     readinessResult=false;
     readinessUntil=Date.now()+5_000;
     throw error;
    }finally{readinessPending=null;}
   })();
   return readinessPending;
  },
  async consumeQuota(tenantId,subject,bucket,{signal}={}){
   const rows=await request(RPC_QUOTA,{method:'POST',body:{
    p_tenant_id:tenantId,p_subject:subject,p_bucket:bucket
   },signal});
   const row=rows[0];
   if(!row||typeof row.allowed!=='boolean'||!Number.isInteger(row.retry_after)||
     row.retry_after<0||row.retry_after>60)throw new DatabaseError(503);
   return {allowed:row.allowed,retryAfter:row.retry_after};
  },
  async getAuditPolicy(tenantId,siteId){
   const rows=await request('seo_audit_policies',{filter:filter(tenantId,siteId),limit:1,
    select:'retention_days,cadence_hours,next_due_at,updated_at'});
   return rows[0]??null;
  },
  async configureAuditPolicy(tenantId,siteId,retentionDays,cadenceHours){
   return request(RPC_AUDIT_POLICY,{method:'POST',body:{p_tenant_id:tenantId,p_site_id:siteId,
    p_retention_days:retentionDays,p_cadence_hours:cadenceHours}});
  },
  async captureAuditSnapshot(tenantId,siteId,requestId,report){
   return request(RPC_AUDIT_CAPTURE,{method:'POST',body:{p_tenant_id:tenantId,p_site_id:siteId,
    p_request_id:requestId,p_report:report}});
  },
  async claimAuditJob(tenantId,siteId){
   return request(RPC_AUDIT_CLAIM,{method:'POST',body:{p_tenant_id:tenantId,p_site_id:siteId}});
  },
  async auditLeaseActive(tenantId,siteId,jobId,leaseToken,proofHash){
   return request(RPC_AUDIT_ACTIVE,{method:'POST',body:{p_tenant_id:tenantId,p_site_id:siteId,
    p_job_id:jobId,p_lease_token:leaseToken,p_expected_proof:proofHash}});
  },
  async commitCrawledAudit(tenantId,siteId,jobId,leaseToken,proofHash,report){
   return request(RPC_AUDIT_COMMIT,{method:'POST',body:{p_tenant_id:tenantId,p_site_id:siteId,
    p_job_id:jobId,p_lease_token:leaseToken,p_expected_proof:proofHash,p_report:report}});
  },
  async finishAuditJob(tenantId,siteId,jobId,leaseToken,succeeded){
   return request(RPC_AUDIT_FINISH,{method:'POST',body:{p_tenant_id:tenantId,p_site_id:siteId,
    p_job_id:jobId,p_lease_token:leaseToken,p_succeeded:succeeded}});
  },
  async purgeExpiredAuditHistory(tenantId,siteId){
   return request(RPC_AUDIT_PURGE,{method:'POST',body:{p_tenant_id:tenantId,p_site_id:siteId}});
  },
  async listAuditSnapshots(tenantId,siteId,offset,{signal}={}){
   if(!Number.isSafeInteger(offset)||offset<0||offset>100)throw new DatabaseError(400);
   const rows=await request('seo_active_audit_snapshots',{filter:filter(tenantId,siteId),
    select:'id,captured_at,expires_at',order:'captured_at.desc,id.desc',limit:26,offset,signal});
   return {items:rows.slice(0,25),hasMore:rows.length>25};
  },
  async getAuditSnapshot(tenantId,siteId,id,{signal}={}){
   const rows=await request('seo_active_audit_snapshots',{filter:{...filter(tenantId,siteId),id:eq(id)},
    select:'id,captured_at,expires_at,report',limit:1,signal});
   return rows[0]??null;
  },
  async exportWorkspacePage(tenantId,collection,offset,pageSize=200){
   const allowed={
    sites:['seo_sites','id,domain,niche,market,locale,created_at,verified_at'],
    opportunities:['seo_opportunities','id,site_id,keyword,source,clicks,impressions,position,priority,updated_at'],
    prospects:['seo_prospects','id,site_id,publication,url,relevance,status,created_at,updated_at'],
    briefs:['seo_briefs','id,site_id,keyword,angle,status,created_at,reviewed_at,review_note']
   };
   if(!Object.hasOwn(allowed,collection)||!Number.isSafeInteger(offset)||offset<0||
      offset>1_000_000||pageSize!==200)throw new DatabaseError(400);
   const [table,select]=allowed[collection];
   // Select only export-safe columns at PostgREST: secrets and reviewer identities never leave DB.
   const rows=await request(table,{filter:{tenant_id:eq(tenantId)},
    select,order:'id.asc',limit:pageSize+1,offset});
   return {items:rows.slice(0,pageSize),hasMore:rows.length>pageSize};
  },
  async listSites(tenantId){return request('seo_sites',{filter:{tenant_id:eq(tenantId)},order:'created_at.desc',limit:200,select:'id,domain,niche,market,locale,created_at,verified_at'});},
  async createSite(tenantId,data){return request('seo_sites',{method:'POST',body:{...data,tenant_id:tenantId}});},
  async updateSiteVerification(tenantId,id,updates,expectedToken){
   return request('seo_sites',{method:'PATCH',filter:{
    tenant_id:eq(tenantId),id:eq(id),...(expectedToken?{verification_token:eq(expectedToken)}:{})
   },body:updates});
  },
  async ownedSite(tenantId,id,{signal}={}){const rows=await request('seo_sites',{filter:{tenant_id:eq(tenantId),id:eq(id)},limit:1,signal});return rows[0]||null;},
  async deleteSite(tenantId,id,expectedDomain,actor){
   return request(RPC_DELETE,{method:'POST',body:{
    p_tenant_id:tenantId,p_site_id:id,p_expected_domain:expectedDomain,
    p_actor_subject:actor
   }});
  },
  async listDeletionReceipts(tenantId,offset){
   if(!Number.isSafeInteger(offset)||offset<0||offset>1_000_000)throw new DatabaseError(400);
   const rows=await request('seo_site_deletion_receipts',{
    filter:{tenant_id:eq(tenantId)},order:'deleted_at.desc,id.desc',
    select:'id,site_id,deleted_at,opportunities_removed,prospects_removed,briefs_removed',
    limit:101,offset
   });
   return {items:rows.slice(0,100),hasMore:rows.length>100};
  },
  async listOpportunities(tenantId,siteId){return request('seo_opportunities',{filter:filter(tenantId,siteId),order:'priority.desc',limit:200,select:'id,site_id,keyword,source,clicks,impressions,position,priority,updated_at'});},
  async importOpportunities(tenantId,siteId,rows){return request('seo_opportunities',{method:'POST',body:rows.map(row=>({...row,tenant_id:tenantId,site_id:siteId})),upsert:true});},
  async listProspects(tenantId,siteId){return request('seo_prospects',{filter:filter(tenantId,siteId),order:'created_at.desc',limit:200,select:'id,site_id,publication,url,relevance,status,created_at,updated_at'});},
  async createProspect(tenantId,siteId,data){return request('seo_prospects',{method:'POST',body:{...data,tenant_id:tenantId,site_id:siteId}});},
  async updateProspect(tenantId,siteId,id,data){return request('seo_prospects',{method:'PATCH',filter:{...filter(tenantId,siteId),id:eq(id)},body:data});},
  async listBriefs(tenantId,siteId){return request('seo_briefs',{filter:filter(tenantId,siteId),order:'created_at.desc',limit:200,select:'id,site_id,keyword,angle,status,created_at,reviewed_at,review_note'});},
  async createBrief(tenantId,siteId,data){return request('seo_briefs',{method:'POST',body:{...data,tenant_id:tenantId,site_id:siteId}});},
  async reviewBrief(tenantId,siteId,id,updates){
   return request('seo_briefs',{method:'PATCH',filter:{
    ...filter(tenantId,siteId),id:eq(id),status:'eq.draft'
   },body:updates});
  }
 };
}
