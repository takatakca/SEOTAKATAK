// One explicitly approved target per invocation. No timer, CLI, server route
// or automatic discovery. Nothing invokes this module in the live server.
import {approvedCrawlTarget,createAuditCollector,CrawlError,CRAWL_LIMITS} from './audit-crawler.mjs';
import {verifyAuditDnsProof} from './verification.mjs';
const ID=/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const HASH=/^[a-f0-9]{64}$/;
const outcome=(status,reason)=>({status,...(reason?{reason}:{})});
const safeReasons=new Set(['invalid_target','approval_required','cancelled','timeout','lease_invalid','dns_unavailable',
 'unsafe_dns','response_limit','incomplete_response','unavailable','unsupported_encoding','robots_unavailable','invalid_response',
 'invalid_html','origin_backoff','no_observations','ownership_unverified']);
const validId=v=>typeof v==='string'&&ID.test(v);
const sameProof=(site,domain)=>!!site&&site.domain===domain&&typeof site.verified_at==='string'&&
 site.verified_at===site.audit_dns_proof_at&&HASH.test(site.audit_dns_proof_hash??'');
export function createAuditWorker({store,enabled=false,collector=createAuditCollector(),verifyProof=verifyAuditDnsProof}={}){
 let busy=false;
 return async function run({tenantId,siteId,approval,signal}={}){
  if(enabled!==true||store?.auditHistoryEnabled!==true)return outcome('disabled');
  if(!validId(tenantId)||!validId(siteId)||approval?.authorized!==true)return outcome('denied','approval_required');
  let target;try{target=approvedCrawlTarget(approval.domain,approval.paths);}catch{return outcome('denied','invalid_target');}
  if(busy)return outcome('busy');
  busy=true;
  let lease,proof,phase='before_claim';
  const deadline=AbortSignal.timeout(CRAWL_LIMITS.jobMs+30000),runSignal=signal?AbortSignal.any([signal,deadline]):deadline;
  const abort=()=>{if(runSignal.aborted)throw new CrawlError('cancelled');};
  try{
   abort();
   const site=await store.ownedSite(tenantId,siteId);
   if(!sameProof(site,target.domain))return outcome('denied','ownership_unverified');
   proof=site.audit_dns_proof_hash;
   const policy=await store.getAuditPolicy(tenantId,siteId);
   if(!policy||!Number.isInteger(policy.cadence_hours))return outcome('not_planned');
   const quota=await store.consumeQuota(tenantId,'seo-scheduled-audit-worker','write');
   if(quota?.allowed!==true)return outcome('rate_limited');
   abort();
   const claim=await store.claimAuditJob(tenantId,siteId);
   if(claim?.outcome!=='leased')return outcome(['not_due','not_planned','busy','fleet_busy','tenant_busy','exhausted','site_unavailable'].includes(claim?.outcome)?claim.outcome:'unavailable');
   if(!validId(claim.job_id)||!validId(claim.lease_token))return outcome('unavailable');
   lease=claim;phase='leased';
   const guard=async()=>{
    abort();
    if(await store.auditLeaseActive(tenantId,siteId,lease.job_id,lease.lease_token,proof)!==true)return false;
    return !runSignal.aborted;
   };
   if(!await guard()||await verifyProof(target.domain,proof)!==true)throw new CrawlError('ownership_unverified');
   await store.purgeExpiredAuditHistory(tenantId,siteId);
   const report=await collector({domain:target.domain,paths:target.paths,guard,signal:runSignal});
   if(report?.source!=='independent_bounded_https_fetch'||report.independentlyFetched!==true||report.siteDomain!==target.domain)
    throw new CrawlError('invalid_response');
   if(!await guard()||await verifyProof(target.domain,proof)!==true||!await guard())throw new CrawlError('ownership_unverified');
   abort();
   // Unknown commit response must not trigger another write or failure update.
   phase='committing';
   const result=await store.commitCrawledAudit(tenantId,siteId,lease.job_id,lease.lease_token,proof,report);
   if(result?.outcome==='succeeded')return outcome('succeeded');
   phase='leased';throw new CrawlError(result?.outcome==='lease_invalid'?'lease_invalid':'unavailable');
  }catch(error){
   if(phase==='committing')return outcome('unknown_commit');
   const reason=error instanceof CrawlError&&safeReasons.has(error.kind)?error.kind:'unavailable';
   if(lease){try{await store.finishAuditJob(tenantId,siteId,lease.job_id,lease.lease_token,false);}catch{}}
   return outcome('failed',reason);
  }finally{busy=false;}
 };
}
