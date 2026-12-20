import {randomBytes,timingSafeEqual,createHash} from 'node:crypto';
import {Resolver} from 'node:dns/promises';
export const DOMAIN_VERIFICATION_PREFIX='seotakatak-verify=';
const TOKEN=/^[a-f0-9]{64}$/;
const HOST=/^(?=.{4,238}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/;
export const CHALLENGE_MAX_AGE_MS=7*24*60*60*1000;
export function issueChallenge(){
 return randomBytes(32).toString('hex');
}
export function challengeDetails(host,token){
 if(!HOST.test(host)||!TOKEN.test(token))return null;
 return {recordName:'_seotakatak.'+host,recordValue:DOMAIN_VERIFICATION_PREFIX+token};
}
export async function publicTxtLookup(recordName){
 const resolver=new Resolver({timeout:2500,tries:2});
 return resolver.resolveTxt(recordName);
}
export async function verifySiteTxt(host,token,lookup=publicTxtLookup){
 const details=challengeDetails(host,token);
 if(!details)return false;
 try{
  const records=await lookup(details.recordName);
  if(!Array.isArray(records)||records.length>100)return false;
  const candidate=Buffer.from(details.recordValue,'utf8');
  for(const segments of records){
   if(!Array.isArray(segments))continue;
   const value=segments.join('').trim();
   if(value.length!==details.recordValue.length)continue;
   const actual=Buffer.from(value,'utf8');
   if(actual.length===candidate.length&&timingSafeEqual(actual,candidate))return true;
  }
 }catch{}
 return false;
}

// Retain a digest, not the raw challenge. Scheduled crawls must verify the
// matching TXT record again, and bind the digest to the verified_at version.
export function auditDnsProofHash(token){
 if(typeof token!=='string'||!TOKEN.test(token))throw new TypeError('invalid proof');
 return createHash('sha256').update(token,'utf8').digest('hex');
}
export async function verifyAuditDnsProof(host,digest,lookup=publicTxtLookup){
 if(typeof host!=='string'||!HOST.test(host)||typeof digest!=='string'||!TOKEN.test(digest))return false;
 try{
  const records=await lookup('_seotakatak.'+host);
  if(!Array.isArray(records)||records.length>100)return false;
  const expected=Buffer.from(digest,'hex');
  return records.some(parts=>{
   if(!Array.isArray(parts)||parts.some(p=>typeof p!=='string'))return false;
   const raw=parts.join('').trim();if(!raw.startsWith(DOMAIN_VERIFICATION_PREFIX))return false;
   const token=raw.slice(DOMAIN_VERIFICATION_PREFIX.length);
   return TOKEN.test(token)&&timingSafeEqual(expected,Buffer.from(auditDnsProofHash(token),'hex'));
  });
 }catch{return false;}
}
