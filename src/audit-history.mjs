import {auditPageSet,compareAuditReports,auditSnapshotCsv} from './audit-page-set.mjs';
const ID=/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const ok=(body,code=200)=>({code,result:{ok:true,...body}});
const fail=(code,error)=>({code,result:{ok:false,error}});
const policyFields=p=>p?{retentionDays:p.retention_days,cadenceHours:p.cadence_hours,
 nextDueAt:p.next_due_at,updatedAt:p.updated_at,scheduleExecution:'not_connected'}:null;
const snapshotFields=s=>({id:s.id,capturedAt:s.captured_at,expiresAt:s.expires_at});
const outcomes={site_unavailable:[409,'site_not_dns_verified'],policy_required:[409,'audit_policy_required'],
 invalid_policy:[400,'invalid_audit_policy'],invalid_report:[400,'invalid_audit_pages'],
 conflict:[409,'audit_request_conflict'],capacity:[409,'audit_history_capacity'],lease_invalid:[409,'audit_request_conflict']};
const responseFailure=r=>fail(...(outcomes[r?.outcome]??[503,'audit_history_unavailable']));

// Only the server-generated findings/report are persisted. No raw HTML,
// title/description text, cookies, caller timestamps or prior sample are saved.
// Query-bearing or nonstandard-port page URLs are rejected, not silently merged.
export function historyReport(domain,pages){
 const report=auditPageSet(domain,{pages});
 for(const p of report.pages){
  const u=new URL(p.url);
  if(u.search||u.port)throw new TypeError('history requires public query-free page URLs');
 }
 if(Buffer.byteLength(JSON.stringify(report),'utf8')>180000)throw new TypeError('history report too large');
 return report;
}
export async function auditHistoryRoute({parts,method,json,query,tenantId,siteId,site,store,signal}){
 const readOnlyHistory=store?.auditHistoryReadOnly===true&&method==='GET'&&parts[4]==='history';
 if(store?.auditHistoryEnabled!==true&&!readOnlyHistory)return fail(503,'audit_history_disabled');
 if(!site.verified_at)return fail(409,'site_not_dns_verified');
 if(parts.length===5&&parts[4]==='policy'){
  if(method==='GET')return ok({siteId,policy:policyFields(await store.getAuditPolicy(tenantId,siteId))});
  if(method==='POST'){
   const {retentionDays,cadenceHours=null,confirmRetention}=json;
   if(confirmRetention!==true||!Number.isInteger(retentionDays)||retentionDays<1||retentionDays>90||
      (cadenceHours!==null&&(!Number.isInteger(cadenceHours)||cadenceHours<24||cadenceHours>168)))
    return fail(400,'invalid_audit_policy');
   const result=await store.configureAuditPolicy(tenantId,siteId,retentionDays,cadenceHours);
   return result?.outcome==='ok'?ok({siteId,policy:policyFields(result.policy)}):responseFailure(result);
  }
 }
 if(parts.length===5&&parts[4]==='history'){
  if(method==='POST'){
   if(typeof json.requestId!=='string'||!ID.test(json.requestId)||json.previousPages!==undefined)return fail(400,'invalid_audit_history_request');
   let report;
   try{report=historyReport(site.domain,json.pages);}catch(e){if(e instanceof TypeError)return fail(400,'invalid_audit_pages');throw e;}
   const result=await store.captureAuditSnapshot(tenantId,siteId,json.requestId,report);
   if(result?.outcome==='created'||result?.outcome==='existing')
    return ok({siteId,snapshot:snapshotFields(result.snapshot),replayed:result.outcome==='existing'},result.outcome==='created'?201:200);
   return responseFailure(result);
  }
  if(method==='GET'){
   const offsetText=query?.offset??'0';
   if(typeof offsetText!=='string'||!/^(0|[1-9][0-9]{0,2})$/.test(offsetText)||Number(offsetText)>100)
    return fail(400,'invalid_audit_history_page');
   const offset=Number(offsetText),r=await store.listAuditSnapshots(tenantId,siteId,offset,{signal});
   return ok({siteId,snapshots:r.items.map(snapshotFields),offset,limit:25,hasMore:r.hasMore,
    nextOffset:r.hasMore?offset+r.items.length:null});
  }
 }
 // Export the immutable, active, tenant-scoped snapshot, never browser-supplied evidence.
 if(parts.length===7&&parts[4]==='history'&&ID.test(parts[5])&&parts[6]==='export'&&method==='GET'){
  if(query&&Object.keys(query).length)return fail(400,'invalid_audit_export_query');
  const current=await store.getAuditSnapshot(tenantId,siteId,parts[5],{signal});
  if(!current)return fail(404,'audit_snapshot_not_found');
  if(typeof current.id!=='string'||current.id.toLowerCase()!==parts[5].toLowerCase())
   return fail(503,'audit_history_unavailable');
  try{
   return {code:200,raw:auditSnapshotCsv(current.report,{siteDomain:site.domain,capturedAt:current.captured_at}),
    contentType:'text/csv; charset=utf-8',fileName:'seotakatak-audit-'+parts[5].toLowerCase()+'.csv'};
  }catch(error){if(error instanceof TypeError)return fail(503,'audit_history_unavailable');throw error;}
 }
 if(parts.length===6&&parts[4]==='history'&&method==='GET'&&ID.test(parts[5])){
  const compareTo=query?.compareTo;
  if(compareTo!==undefined&&(typeof compareTo!=='string'||!ID.test(compareTo)||compareTo.toLowerCase()===parts[5].toLowerCase()))return fail(400,'invalid_audit_comparison');
  const current=await store.getAuditSnapshot(tenantId,siteId,parts[5],{signal});
  if(!current)return fail(404,'audit_snapshot_not_found');
  let comparison=null;
  if(compareTo!==undefined){
   const previous=await store.getAuditSnapshot(tenantId,siteId,compareTo);
   if(!previous)return fail(404,'audit_snapshot_not_found');
   if(Date.parse(previous.captured_at)>Date.parse(current.captured_at))return fail(400,'invalid_audit_comparison_order');
   if(previous.report?.source!==current.report?.source)return fail(400,'incompatible_audit_sources');
   comparison={previousSnapshotId:previous.id,...compareAuditReports(previous.report,current.report)};
  }
  return ok({siteId,snapshot:snapshotFields(current),report:current.report,comparison});
 }
 return fail(404,'not_found');
}
