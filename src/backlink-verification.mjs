// Validates caller-supplied backlink observations without claiming an independent crawl.
// Prospects remain prospects: this module never marks a link as earned or verified by SEOTAKATAK.
const HOST=/^(?=.{4,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/;
function owned(host,siteDomain){return host===siteDomain||host.endsWith('.'+siteDomain);}
function httpsUrl(value,base){
 if(typeof value!=='string'||value.length<1||value.length>2048)throw new TypeError('invalid URL');
 const url=new URL(value,base);
 if(url.protocol!=='https:'||url.username||url.password||url.port)throw new TypeError('invalid URL');
 url.hash='';
 return url;
}
function tokens(value){
 if(typeof value!=='string'||value.length>512)throw new TypeError('invalid rel');
 return new Set(value.toLowerCase().split(/\s+/).filter(Boolean));
}
export function verifyBacklinkObservation(siteDomain,input){
 if(typeof siteDomain!=='string'||siteDomain!==siteDomain.toLowerCase()||!HOST.test(siteDomain))throw new TypeError('invalid site domain');
 if(!input||typeof input!=='object'||Array.isArray(input))throw new TypeError('invalid observation');
 const source=httpsUrl(input.sourceUrl),target=httpsUrl(input.targetUrl);
 if(owned(source.hostname.toLowerCase(),siteDomain))throw new TypeError('source must be external');
 if(!owned(target.hostname.toLowerCase(),siteDomain))throw new TypeError('target outside verified site');
 if(!Number.isInteger(input.status)||input.status<100||input.status>599)throw new TypeError('invalid status');
 if(typeof input.contentType!=='string'||input.contentType.length>200)throw new TypeError('invalid content type');
 if(!Array.isArray(input.links)||input.links.length>200)throw new TypeError('invalid links');
 const targetKey=target.toString(),matches=[];
 for(const item of input.links){
  if(!item||typeof item!=='object'||Array.isArray(item))throw new TypeError('invalid link');
  if(typeof item.href!=='string'||item.href.length<1||item.href.length>2048)throw new TypeError('invalid href');
  if(item.anchor!==undefined&&(typeof item.anchor!=='string'||item.anchor.length>1000))throw new TypeError('invalid anchor');
  const rel=tokens(item.rel??'');
  let href;try{href=httpsUrl(item.href,source);}catch{continue;}
  if(href.toString()===targetKey)matches.push(rel);
 }
 const html=/^text\/html(?:;|$)/i.test(input.contentType.trim());
 const eligible=input.status>=200&&input.status<300&&html;
 const observed=eligible&&matches.length>0;
 const aggregate=new Set();for(const rel of matches)for(const token of rel)aggregate.add(token);
 return {
  version:1,source:'caller_supplied_observations',coverage:'single_source_page_offline',
  sourceUrl:source.toString(),targetUrl:targetKey,status:input.status,contentType:input.contentType.trim(),
  linkObserved:observed,matchedLinks:observed?matches.length:0,
  rel:{nofollow:aggregate.has('nofollow'),sponsored:aggregate.has('sponsored'),ugc:aggregate.has('ugc')},
  independentlyFetched:false,earnedBacklinkVerified:false,
  note:'Observation validated structurally only; an independent bounded crawler is required before claiming an earned or verified backlink.'
 };
}

import https from 'node:https';
import {lookup as dnsLookup} from 'node:dns/promises';
import net from 'node:net';

export class BacklinkVerificationError extends Error{
 constructor(kind){super('Backlink verification failed');this.kind=kind;}
}
function privateV4(address){
 const parts=address.split('.').map(Number);
 if(parts.length!==4||parts.some(n=>!Number.isInteger(n)||n<0||n>255))return true;
 const [a,b,c]=parts;
 return a===0||a===10||a===127||(a===100&&b>=64&&b<=127)||(a===169&&b===254)||
  (a===172&&b>=16&&b<=31)||(a===192&&b===0&&c===0)||(a===192&&b===0&&c===2)||
  (a===192&&b===168)||(a===198&&(b===18||b===19))||(a===198&&b===51&&c===100)||
  (a===203&&b===0&&c===113)||a>=224;
}
export function isPublicAddress(address){
 const family=net.isIP(address);
 if(family===4)return !privateV4(address);
 if(family!==6)return false;
 const value=address.toLowerCase();
 if(value==='::'||value==='::1'||value.startsWith('fc')||value.startsWith('fd'))return false;
 if(/^fe[89ab]/.test(value)||value.startsWith('2001:db8:'))return false;
 if(value.startsWith('::ffff:')){
  const tail=value.slice(7);
  if(net.isIP(tail)===4)return !privateV4(tail);
 }
 return true;
}
async function defaultResolve(host){
 return dnsLookup(host,{all:true,verbatim:true});
}
function pinnedTransport(url,{address,family,maxBytes=524288,timeoutMs=5000}){
 return new Promise((resolve,reject)=>{
  const req=https.request({
   protocol:'https:',hostname:url.hostname,port:443,path:url.pathname+url.search,method:'GET',
   servername:url.hostname,rejectUnauthorized:true,
   headers:{'user-agent':'SEOTAKATAK/1 backlink-verifier','accept':'text/html,application/xhtml+xml;q=0.9,*/*;q=0.1'},
   lookup(_host,options,callback){
    if(options?.all)callback(null,[{address,family}]);
    else callback(null,address,family);
   }
  },res=>{
   const status=Number(res.statusCode||0),headers=res.headers;
   const declared=Number(headers['content-length']);
   if(Number.isFinite(declared)&&declared>maxBytes){res.resume();reject(new BacklinkVerificationError('response_too_large'));return;}
   const chunks=[];let bytes=0,finished=false;
   res.on('data',chunk=>{
    if(finished)return;
    bytes+=chunk.length;
    if(bytes>maxBytes){finished=true;req.destroy(new BacklinkVerificationError('response_too_large'));return;}
    chunks.push(chunk);
   });
   res.on('end',()=>{if(!finished)resolve({status,headers,body:Buffer.concat(chunks,bytes).toString('utf8')});});
  });
  req.setTimeout(timeoutMs,()=>req.destroy(new BacklinkVerificationError('timeout')));
  req.on('error',error=>reject(error instanceof BacklinkVerificationError?error:new BacklinkVerificationError('unavailable')));
  req.end();
 });
}
function extractAnchorEvidence(html,baseUrl,targetKey){
 if(typeof html!=='string'||Buffer.byteLength(html)>524288)throw new BacklinkVerificationError('response_too_large');
 const matches=[],tag=/<a\b[^>]*>/gi;let found;
 while((found=tag.exec(html))&&matches.length<200){
  const element=found[0];
  const hrefMatch=/\bhref\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>]+))/i.exec(element);
  if(!hrefMatch)continue;
  const href=(hrefMatch[1]??hrefMatch[2]??hrefMatch[3]??'').replace(/&amp;/gi,'&');
  let resolved;try{resolved=httpsUrl(href,baseUrl);}catch{continue;}
  if(resolved.toString()!==targetKey)continue;
  const relMatch=/\brel\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>]+))/i.exec(element);
  matches.push(tokens(relMatch?(relMatch[1]??relMatch[2]??relMatch[3]??''):''));
 }
 return matches;
}
export function createBacklinkVerifier({resolveHost=defaultResolve,transport=pinnedTransport}={}){
 return async function verify(siteDomain,{sourceUrl,targetUrl}={}){
  if(typeof siteDomain!=='string'||siteDomain!==siteDomain.toLowerCase()||!HOST.test(siteDomain))
   throw new BacklinkVerificationError('invalid_request');
  let source,target;
  try{source=httpsUrl(sourceUrl);target=httpsUrl(targetUrl);}catch{throw new BacklinkVerificationError('invalid_request');}
  if(owned(source.hostname.toLowerCase(),siteDomain)||!owned(target.hostname.toLowerCase(),siteDomain))
   throw new BacklinkVerificationError('invalid_request');
  const targetKey=target.toString();
  let current=source,redirects=0,page;
  for(;;){
   let addresses;
   try{addresses=await resolveHost(current.hostname);}catch{throw new BacklinkVerificationError('dns_unavailable');}
   if(!Array.isArray(addresses)||addresses.length<1||addresses.length>32)throw new BacklinkVerificationError('unsafe_source');
   const publicAddress=addresses.find(entry=>entry&&isPublicAddress(entry.address)&&[4,6].includes(entry.family));
   if(!publicAddress)throw new BacklinkVerificationError('unsafe_source');
   try{page=await transport(current,{address:publicAddress.address,family:publicAddress.family,maxBytes:524288,timeoutMs:5000});}
   catch(error){throw error instanceof BacklinkVerificationError?error:new BacklinkVerificationError('unavailable');}
   if(!page||!Number.isInteger(page.status)||!page.headers||typeof page.body!=='string')
    throw new BacklinkVerificationError('invalid_response');
   if(Buffer.byteLength(page.body)>524288)throw new BacklinkVerificationError('response_too_large');
   const location=page.headers.location;
   if([301,302,303,307,308].includes(page.status)&&typeof location==='string'){
    if(redirects>=3)throw new BacklinkVerificationError('too_many_redirects');
    try{current=httpsUrl(location,current);}catch{throw new BacklinkVerificationError('unsafe_redirect');}
    redirects++;continue;
   }
   break;
  }
  const contentType=String(page.headers['content-type']||'').slice(0,200);
  const html=page.status>=200&&page.status<300&&/^text\/html(?:;|$)/i.test(contentType.trim());
  const matches=html?extractAnchorEvidence(page.body,current,targetKey):[];
  const aggregate=new Set();for(const rel of matches)for(const token of rel)aggregate.add(token);
  return {
   version:1,source:'independent_bounded_https_fetch',coverage:'single_source_page',
   sourceUrl:source.toString(),finalSourceUrl:current.toString(),targetUrl:targetKey,
   status:page.status,contentType,redirects,linkObserved:matches.length>0,matchedLinks:matches.length,
   rel:{nofollow:aggregate.has('nofollow'),sponsored:aggregate.has('sponsored'),ugc:aggregate.has('ugc')},
   independentlyFetched:true,backlinkVerified:matches.length>0,earnedBacklinkVerified:false,
   note:'SEOTAKATAK verified that the fetched source page linked to the target at check time; editorial earning, permanence and ranking impact are not inferred.'
  };
 };
}
export const verifyBacklink=createBacklinkVerifier();
