// Trusted operator-only one-shot batch. No timer, network listener or CLI.
// No automatic tenant/site discovery. Defaults to no-op (dry run).
import {approvedCrawlTarget} from './audit-crawler.mjs';
import {createAuditWorker} from './audit-worker.mjs';
const ID=/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const STATES=new Set(['disabled','denied','busy','not_planned','not_due','rate_limited','fleet_busy','tenant_busy',
 'exhausted','site_unavailable','unavailable','succeeded','failed','unknown_commit']);
const MAX_TARGETS=8;
function validate(targets){
 if(!Array.isArray(targets)||!targets.length||targets.length>MAX_TARGETS)return null;
 const seen=new Set(),out=[];
 for(const t of targets){
  if(!t||typeof t.tenantId!=='string'||!ID.test(t.tenantId)||typeof t.siteId!=='string'||!ID.test(t.siteId)||
    t.approval?.authorized!==true)return null;
  const key=t.tenantId.toLowerCase()+':'+t.siteId.toLowerCase();
  if(seen.has(key))return null;seen.add(key);
  let target;try{target=approvedCrawlTarget(t.approval.domain,t.approval.paths);}catch{return null;}
  out.push({tenantId:t.tenantId,siteId:t.siteId,approval:{authorized:true,domain:target.domain,paths:target.paths},
   cleanupAuthorized:t.cleanupAuthorized===true});
 }
 return out;
}
export function createAuditOperatorRunner({store,enabled=false,worker=createAuditWorker({store,enabled})}={}){
 let busy=false;
 return async function run({targets,dryRun=true,signal}={}){
  const list=validate(targets);
  if(!list)return {status:'denied',reason:'invalid_approved_targets'};
  if(dryRun!==false)return {status:'dry_run',approvedTargets:list.length,networkRequests:0};
  if(enabled!==true||store?.auditHistoryEnabled!==true)return {status:'disabled'};
  if(busy)return {status:'busy'};
  if(signal?.aborted)return {status:'cancelled',processed:0};
  busy=true;
  const counts=Object.create(null);let processed=0,purged=0,cleanupFailures=0,stop;
  try{
   // Serial within one instance; SQL claim caps enforce active lease limits
   // between instances. Abort or unknown commit stops the remaining batch.
   for(const target of list){
    if(signal?.aborted){stop='cancelled';break;}
    if(target.cleanupAuthorized){
     try{
      const site=await store.ownedSite(target.tenantId,target.siteId);
      if(!site||site.domain!==target.approval.domain)throw Error('scope');
      if(signal?.aborted){stop='cancelled';break;}
      const n=await store.purgeExpiredAuditHistory(target.tenantId,target.siteId);
      if(!Number.isSafeInteger(n)||n<0)throw Error('purge');
      purged+=n;
     }catch{cleanupFailures++;stop='cleanup_failed';break;}
    }
    if(signal?.aborted){stop='cancelled';break;}
    let status;
    try{const r=await worker({...target,signal});status=STATES.has(r?.status)?r.status:'unavailable';}
    catch{status='unavailable';}
    counts[status]=(counts[status]??0)+1;processed++;
    if(status==='unknown_commit'){stop='unknown_commit';break;}
   }
   return {status:stop??'completed',processed,remaining:list.length-processed,counts:{...counts},purged,cleanupFailures};
  }finally{busy=false;}
 };
}
