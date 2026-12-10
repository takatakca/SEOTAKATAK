// Validates caller-supplied backlink observations without claiming an independent crawl.
// Prospects remain prospects: this module never marks a link as earned or verified by SEOTAKATAK.
const HOST=/^(?=.{4,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/;
function owned(host,siteDomain){return host===siteDomain||host.endsWith('.'+siteDomain);}
function httpsUrl(value,base){
 if(typeof value!=='string'||value.length<1||value.length>2048)throw new TypeError('invalid URL');
 const url=new URL(value,base);
 if(url.protocol!=='https:'||url.username||url.password||url.port)throw new TypeError('invalid URL');
 // The DNS root dot does not turn an owned host into an external publisher.
 if(url.hostname.endsWith('..'))throw new TypeError('invalid URL');
 if(url.hostname.endsWith('.'))url.hostname=url.hostname.slice(0,-1);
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
 const aggregate=new Set();if(observed)for(const rel of matches)for(const token of rel)aggregate.add(token);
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
  (a===192&&b===88&&c===99)||(a===192&&b===168)||(a===198&&(b===18||b===19))||(a===198&&b===51&&c===100)||
  (a===203&&b===0&&c===113)||a>=224;
}
export function isPublicAddress(address){
 const family=net.isIP(address);
 if(family===4)return !privateV4(address);
 if(family!==6||address.includes('%'))return false;
 // Restrict to global unicast. Canonicalization prevents long/short spellings,
 // IPv4-mapped addresses and embedded dotted quads bypassing prefix checks.
 const host=new URL('https://['+address+']/').hostname;
 const [first,second]=host.slice(1,-1).split(':').map(word=>parseInt(word||'0',16));
 if(first<0x2000||first>0x3fff)return false;
 if(first===0x2001&&(second<0x200||second===0xdb8))return false;
 if(first===0x2002||first===0x3ffe||(first===0x3fff&&second<0x1000))return false;
 return true;
}
async function defaultResolve(host){
 return dnsLookup(host,{all:true,verbatim:true});
}
function pinnedTransport(url,{address,family,maxBytes=524288,timeoutMs=5000}){
 return new Promise((resolve,reject)=>{
  const req=https.request({
   protocol:'https:',hostname:url.hostname,port:443,path:url.pathname+url.search,method:'GET',
   servername:url.hostname,rejectUnauthorized:true,agent:false,
   headers:{'user-agent':'SEOTAKATAK/1 backlink-verifier','accept':'text/html,application/xhtml+xml;q=0.9,*/*;q=0.1'},
   lookup(_host,options,callback){
    if(options?.all)callback(null,[{address,family}]);
    else callback(null,address,family);
   }
  },res=>{
   const status=Number(res.statusCode||0),headers=res.headers;
   const declared=Number(headers['content-length']);
   if(Number.isFinite(declared)&&declared>maxBytes){res.destroy();reject(new BacklinkVerificationError('response_too_large'));return;}
   const chunks=[];let bytes=0,finished=false;
   res.on('data',chunk=>{
    if(finished)return;
    bytes+=chunk.length;
    if(bytes>maxBytes){finished=true;req.destroy(new BacklinkVerificationError('response_too_large'));return;}
    chunks.push(chunk);
   });
   res.on('error',()=>reject(new BacklinkVerificationError('unavailable')));
   res.on('end',()=>{if(!finished)resolve({status,headers,body:Buffer.concat(chunks,bytes).toString('utf8')});});
  });
  // An idle-socket timeout alone would let a trickle of bytes hold the worker.
  const timer=setTimeout(()=>req.destroy(new BacklinkVerificationError('timeout')),timeoutMs);
  req.once('close',()=>clearTimeout(timer));
  req.on('error',error=>reject(error instanceof BacklinkVerificationError?error:new BacklinkVerificationError('unavailable')));
  req.end();
 });
}
// Conservative static HTML scan. Consume whole quoted values before looking for
// the next tag. Never count inert markup, comments, data-href or inline code.
const rawText=new Set(['script','style','textarea','title','xmp','iframe','noembed','noframes','noscript']);
function readTag(html,start){
 const head=/<(\/?)([a-z][^\t\n\f\r />]*)/iy;
 head.lastIndex=start;
 const tag=head.exec(html);
 if(!tag)return null;
 const attrs=Object.create(null);
 const attr=/([^\t\n\f\r "'<>/=]+)(?:[\t\n\f\r ]*=[\t\n\f\r ]*(?:"([^"]*)"|'([^']*)'|([^\t\n\f\r "'<>]+)))?/y;
 let i=head.lastIndex;
 while(i<html.length){
  if(html[i]==='>')return {name:tag[2].toLowerCase(),closing:!!tag[1],attrs,next:i+1};
  if(/[\t\n\f\r /]/.test(html[i])){i++;continue;}
  attr.lastIndex=i;
  const match=attr.exec(html);
  if(!match)return null;
  const key=match[1].toLowerCase();
  if((key==='href'||key==='rel')&&!(key in attrs))attrs[key]=match[2]??match[3]??match[4]??'';
  i=attr.lastIndex;
 }
 return null;
}
function extractAnchorEvidence(html,baseUrl,targetKey){
 if(typeof html!=='string'||Buffer.byteLength(html)>524288)throw new BacklinkVerificationError('response_too_large');
 const matches=[],anchors=[];
 let index=0,depth=0,base;
 while((index=html.indexOf('<',index))!==-1){
  if(html.startsWith('<!--',index)){
   const end=html.indexOf('-->',index+4);
   if(end===-1)break;
   index=end+3;continue;
  }
  if(html[index+1]==='!'||html[index+1]==='?'){
   const end=html.indexOf('>',index+2);
   if(end===-1)break;
   index=end+1;continue;
  }
  if(!/[a-z/]/i.test(html[index+1]||'')){index++;continue;}
  const tag=readTag(html,index);
  if(!tag)break; // ambiguous or truncated markup
  index=tag.next;
  const {name,closing,attrs}=tag;
  if(name==='template'){depth=closing?Math.max(0,depth-1):depth+1;continue;}
  if(closing)continue;
  if(name==='plaintext')break;
  if(rawText.has(name)){
   const close=new RegExp('</'+name+'(?=[\\t\\n\\f\\r />])','ig');
   close.lastIndex=index;
   const end=close.exec(html);
   if(!end)break;
   index=end.index;continue;
  }
  if(depth||attrs.href===undefined)continue;
  if(name==='base'&&base===undefined){
   try{base=new URL(attrs.href.replace(/&amp;/gi,'&'),baseUrl);}catch{base=baseUrl;}
  }
  if(name==='a'&&attrs.href.length<=2048&&(attrs.rel??'').length<=512)anchors.push(attrs);
 }
 for(const anchor of anchors){
  let resolved;try{resolved=httpsUrl(anchor.href.replace(/&amp;/gi,'&'),base??baseUrl);}catch{continue;}
  if(resolved.toString()===targetKey)matches.push(tokens(anchor.rel??''));
  if(matches.length===200)break;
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
   // Recheck external ownership and disallow literal IPs on every hop. Node
   // can bypass custom DNS lookups entirely for IP-literal request hosts.
   if(owned(current.hostname,siteDomain)||!HOST.test(current.hostname))
    throw new BacklinkVerificationError(redirects?'unsafe_redirect':'unsafe_source');
   let addresses;
   try{addresses=await resolveHost(current.hostname);}catch{throw new BacklinkVerificationError('dns_unavailable');}
   if(!Array.isArray(addresses)||addresses.length<1||addresses.length>32)throw new BacklinkVerificationError('unsafe_source');
   const publicAddress=addresses.find(entry=>entry&&isPublicAddress(entry.address)&&net.isIP(entry.address)===entry.family);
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
   note:matches.length
    ?'SEOTAKATAK observed the target link in static HTML at check time. Editorial earning, permanence and ranking impact are not inferred.'
    :'No matching link was confirmed in the fetched static HTML. This does not rule out a link in rendered content.'
  };
 };
}
export const verifyBacklink=createBacklinkVerifier();
