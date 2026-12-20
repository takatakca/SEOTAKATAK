// Approved static HTTPS observations only. No automatic traversal, redirects,
// browser, credentials, cookies, query strings, resources or form submission.
import https from 'node:https';
import net from 'node:net';
import {lookup} from 'node:dns/promises';
import {isPublicAddress} from './backlink-verification.mjs';
import {auditPageSet} from './audit-page-set.mjs';
const HOST=/^(?=.{4,238}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/;
const PATH=/^\/[A-Za-z0-9/_.~-]{0,511}$/;
const AGENT='SEOTAKATAK-Audit';
export const CRAWL_LIMITS=Object.freeze({pages:8,bodyBytes:262144,totalBytes:1048576,requestMs:4000,jobMs:45000});
export class CrawlError extends Error{constructor(kind){super('Audit observation unavailable');this.kind=kind;}}
export function approvedCrawlTarget(domain,paths){
 if(typeof domain!=='string'||!HOST.test(domain)||domain==='inntime.ca'||domain.endsWith('.inntime.ca')||
  !Array.isArray(paths)||paths.length<1||paths.length>CRAWL_LIMITS.pages)throw new CrawlError('invalid_target');
 const origin='https://'+domain,seen=new Set();
 for(const path of paths){
  if(typeof path!=='string'||!PATH.test(path)||path.includes('//')||path.split('/').some(x=>x==='.'||x==='..')||
   /(?:^|\/)(?:api|admin|auth|login|logout|signout|checkout|cart|order|pay|delete|reset|unsubscribe)(?:\/|$)/i.test(path)||
   path==='/robots.txt'||seen.has(path))throw new CrawlError('invalid_target');
  const u=new URL(path,origin);
  if(u.origin!==origin||u.pathname!==path||u.search||u.hash)throw new CrawlError('invalid_target');
  seen.add(path);
 }
 return {domain,origin,paths:[...seen]};
}
function aborted(signal){if(signal?.aborted)throw new CrawlError('cancelled');}
async function bounded(fn,signal,ms=CRAWL_LIMITS.requestMs){
 aborted(signal);
 const local=AbortSignal.timeout(ms),combined=signal?AbortSignal.any([signal,local]):local;
 let listener;
 try{return await Promise.race([Promise.resolve().then(()=>fn(combined)),new Promise((_,reject)=>{
  listener=()=>reject(new CrawlError(signal?.aborted?'cancelled':'timeout'));
  if(combined.aborted)listener();else combined.addEventListener('abort',listener,{once:true});
 })]);}finally{if(listener)combined.removeEventListener('abort',listener);}
}
export function pinnedAuditTransport(url,{address,family,maxBytes,signal}){
 return new Promise((resolve,reject)=>{
  const req=https.request({hostname:url.hostname,port:443,path:url.pathname,method:'GET',servername:url.hostname,
   rejectUnauthorized:true,agent:false,signal,maxHeaderSize:16384,
   headers:{'user-agent':AGENT+'/1.0','accept':'text/html,text/plain;q=0.9','accept-encoding':'identity'},
   lookup(_host,options,cb){if(options?.all)cb(null,[{address,family}]);else cb(null,address,family);}
  },res=>{
   const declared=Number(res.headers['content-length']);
   if((Number.isFinite(declared)&&declared>maxBytes)||!['','identity'].includes(String(res.headers['content-encoding']??'').toLowerCase())){
    req.destroy(new CrawlError('response_limit'));return;
   }
   let count=0;const chunks=[];
   res.on('data',chunk=>{count+=chunk.length;if(count>maxBytes){req.destroy(new CrawlError('response_limit'));return;}chunks.push(chunk);});
   res.on('aborted',()=>reject(new CrawlError('incomplete_response')));
   res.on('error',()=>reject(new CrawlError('unavailable')));
   res.on('end',()=>res.complete?resolve({status:res.statusCode,headers:res.headers,body:Buffer.concat(chunks,count)}):reject(new CrawlError('incomplete_response')));
  });
  req.on('error',e=>reject(e instanceof CrawlError?e:new CrawlError('unavailable')));req.end();
 });
}
function utf8(body){try{return new TextDecoder('utf-8',{fatal:true}).decode(body);}catch{throw new CrawlError('unsupported_encoding');}}
function mime(headers,expected){
 const v=String(headers['content-type']??'').trim().toLowerCase();
 if(v.split(';')[0].trim()!==expected)return false;
 const charset=v.match(/(?:^|;)\s*charset\s*=\s*["']?([^;"'\s]+)/);
 if(charset&&!['utf-8','utf8','us-ascii'].includes(charset[1]))throw new CrawlError('unsupported_encoding');
 return true;
}
// Deterministic wildcard matching; no untrusted regular expression.
function matches(rule,path){
 const terminal=rule.endsWith('$');if(terminal)rule=rule.slice(0,-1);
 let prev=new Uint8Array(path.length+1);prev[0]=1;
 for(const c of rule){
  const cur=new Uint8Array(path.length+1);
  if(c==='*'){cur[0]=prev[0];for(let j=1;j<=path.length;j++)cur[j]=prev[j]||cur[j-1];}
  else for(let j=1;j<=path.length;j++)cur[j]=prev[j-1]&&c===path[j-1]?1:0;
  prev=cur;
 }
 return terminal?!!prev[path.length]:prev.some(Boolean);
}
export function compileRobots(text){
 if(typeof text!=='string'||Buffer.byteLength(text)>65536)throw new CrawlError('robots_unavailable');
 const groups=[];let group=null,total=0;
 for(const raw of text.replace(/^\uFEFF/,'').split(/\r?\n/)){
  const line=raw.split('#',1)[0].trim();if(!line)continue;
  const at=line.indexOf(':');if(at<1)throw new CrawlError('robots_unavailable');
  const field=line.slice(0,at).trim().toLowerCase(),value=line.slice(at+1).trim();
  if(field==='user-agent'){
   if(!/^(?:\*|[A-Za-z0-9_-]+)$/.test(value))throw new CrawlError('robots_unavailable');
   if(!group||group.directives){group={agents:[],rules:[],directives:false,unsupported:false};groups.push(group);}
   group.agents.push(value.toLowerCase());continue;
  }
  if(!group)continue;
  if(['allow','disallow','crawl-delay','request-rate'].includes(field))group.directives=true;
  if(field==='crawl-delay'||field==='request-rate'){group.unsupported=true;continue;}
  if(field!=='allow'&&field!=='disallow')continue;
  if(!value)continue;
  if(++total>200||value.length>256||!/^\/[A-Za-z0-9/_.~*-]*\$?$/.test(value)){group.unsupported=true;continue;}
  group.rules.push({allow:field==='allow',value,weight:value.replace(/[*$]/g,'').length});
 }
 const exact=groups.filter(g=>g.agents.includes(AGENT.toLowerCase()));
 const selected=exact.length?exact:groups.filter(g=>g.agents.includes('*'));
 if(selected.some(g=>g.unsupported))throw new CrawlError('robots_unavailable');
 const rules=selected.flatMap(g=>g.rules);
 return path=>{let best=null;for(const r of rules)if(matches(r.value,path)&&(!best||r.weight>best.weight||(r.weight===best.weight&&r.allow)))best=r;return best?best.allow:true;};
}
const RAW=new Set(['script','style','textarea','title','xmp','iframe','noembed','noframes','noscript']);
const INERT=new Set(['template','svg','math']);
function entity(v){return v.replace(/&(?:amp|lt|gt|quot|apos|nbsp);/gi,s=>({'&amp;':'&','&lt;':'<','&gt;':'>','&quot;':'"','&apos;':"'",'&nbsp;':' '})[s.toLowerCase()]);}
function tagAt(html,start){
 const head=/<(\/?)([a-z][a-z0-9:-]*)/iy;head.lastIndex=start;const m=head.exec(html);if(!m)return null;
 const attrs=Object.create(null),attr=/([^\t\n\f\r "'<>/=]+)(?:[\t\n\f\r ]*=[\t\n\f\r ]*(?:"([^"]*)"|'([^']*)'|([^\t\n\f\r "'<>]+)))?/y;
 let i=head.lastIndex;
 while(i<html.length){
  if(html[i]==='>')return {name:m[2].toLowerCase(),closing:!!m[1],attrs,next:i+1};
  if(/[\t\n\f\r /]/.test(html[i])){i++;continue;}
  attr.lastIndex=i;const a=attr.exec(html);if(!a)return null;
  const key=a[1].toLowerCase();if(!Object.hasOwn(attrs,key))attrs[key]=entity(a[2]??a[3]??a[4]??'');i=attr.lastIndex;
 }
 return null;
}
const JSON_LD_LIMITS=Object.freeze({scripts:16,bytes:65536,nodes:2048,depth:16,types:32});
const SCHEMA_HOSTS=new Set(['schema.org','www.schema.org']);
function schemaUrl(value){
 if(typeof value!=='string'||value.length>512)return null;
 let url;try{url=new URL(value);}catch{return null;}
 if(!['http:','https:'].includes(url.protocol)||!SCHEMA_HOSTS.has(url.hostname.toLowerCase())||
    url.port||url.username||url.password||url.search||url.hash)return null;
 return url;
}
function normalizeSchemaIri(value){
 const url=schemaUrl(value);if(!url)return null;
 const parts=url.pathname.split('/').filter(Boolean);
 if(parts.length!==1||!/^[A-Za-z][A-Za-z0-9._:-]{0,79}$/.test(parts[0]))return null;
 return parts[0];
}
function isSchemaContext(value){
 const url=schemaUrl(value);if(!url)return false;
 return url.pathname===''||url.pathname==='/'||url.pathname==='/docs/jsonldcontext.jsonld';
}
function emptySchemaContext(){return {vocab:false,prefixes:new Set(),terms:new Map()};}
function applySchemaContext(parent,value){
 if(value===undefined)return parent;
 const state={vocab:parent.vocab,prefixes:new Set(parent.prefixes),terms:new Map(parent.terms)};
 const contexts=Array.isArray(value)?value:[value];
 for(const context of contexts){
  if(context===null){state.vocab=false;state.prefixes.clear();state.terms.clear();continue;}
  if(typeof context==='string'){
   if(isSchemaContext(context)){state.vocab=true;state.prefixes.add('schema');}
   else{state.vocab=false;state.prefixes.clear();state.terms.clear();}
   continue;
  }
  if(!context||typeof context!=='object'||Array.isArray(context))return null;
  if(Object.hasOwn(context,'@vocab')){
   const vocab=schemaUrl(context['@vocab']);
   state.vocab=!!vocab&&(vocab.pathname===''||vocab.pathname==='/');
  }
  for(const [term,definition] of Object.entries(context)){
   if(term.startsWith('@'))continue;
   let id=null,prefixDisabled=false;
   if(typeof definition==='string')id=definition;
   else if(definition&&typeof definition==='object'&&!Array.isArray(definition)){
    id=definition['@id'];prefixDisabled=definition['@prefix']===false;
   }
   if(typeof id!=='string'){state.prefixes.delete(term);state.terms.delete(term);continue;}
   const base=schemaUrl(id);
   if(base&&(base.pathname===''||base.pathname==='/')&&!prefixDisabled){
    state.prefixes.add(term);state.terms.delete(term);continue;
   }
   state.prefixes.delete(term);
   const type=normalizeSchemaIri(id);
   if(type)state.terms.set(term,type);else state.terms.delete(term);
  }
 }
 return state;
}
function normalizeSchemaType(value,context){
 if(typeof value!=='string'||value.length>512)return null;
 const name=value.trim();if(!name)return null;
 const iri=normalizeSchemaIri(name);if(iri)return iri;
 if(context.terms.has(name))return context.terms.get(name);
 const colon=name.indexOf(':');
 if(colon>0){
  const prefix=name.slice(0,colon),local=name.slice(colon+1);
  return context.prefixes.has(prefix)&&/^[A-Za-z][A-Za-z0-9._:-]{0,79}$/.test(local)?local:null;
 }
 return context.vocab&&/^[A-Za-z][A-Za-z0-9._:-]{0,79}$/.test(name)?name:null;
}
function collectJsonLdTypes(source,types){
 let root;try{root=JSON.parse(source);}catch{return false;}
 if(!root||typeof root!=='object'||(Array.isArray(root)&&root.some(item=>!item||typeof item!=='object')))return false;
 const pending=[{node:root,depth:0,context:emptySchemaContext()}];let visited=0;
 while(pending.length){
  const {node,depth,context}=pending.pop();
  if(!node||typeof node!=='object')continue;
  if(depth>JSON_LD_LIMITS.depth||++visited>JSON_LD_LIMITS.nodes)return false;
  if(Array.isArray(node)){
   if(node.length>JSON_LD_LIMITS.nodes)return false;
   for(const child of node)if(child&&typeof child==='object')pending.push({node:child,depth:depth+1,context});
   continue;
  }
  const current=applySchemaContext(context,node['@context']);if(!current)return false;
  if(Object.hasOwn(node,'@type')){
   const values=Array.isArray(node['@type'])?node['@type']:[node['@type']];
   if(!values.length||values.length>JSON_LD_LIMITS.types)return false;
   for(const value of values){const type=normalizeSchemaType(value,current);if(!type)return false;types.add(type);if(types.size>JSON_LD_LIMITS.types)return false;}
  }
  for(const [key,child] of Object.entries(node)){
   if(key!=='@context'&&key!=='@type'&&child&&typeof child==='object')pending.push({node:child,depth:depth+1,context:current});
  }
 }
 return true;
}

function observe(url,status,body,headers,target){
 const p={url:url.href,status,title:'',description:'',canonical:'',robots:'',h1Count:0,imagesWithoutAlt:0,viewport:false};
 if(status!==200)return p;
 let html=utf8(body),i=0,stack=[],base=url,baseSeen=false,anchors=[],canonical,structuredTypes=new Set(),structuredComplete=true,jsonLdScripts=0,jsonLdBytes=0;
 p.htmlBytes=body.length;
 while((i=html.indexOf('<',i))!==-1){
  if(html.startsWith('<!--',i)){const end=html.indexOf('-->',i+4);if(end<0)throw new CrawlError('invalid_html');i=end+3;continue;}
  if(html[i+1]==='!'||html[i+1]==='?'){const end=html.indexOf('>',i+2);if(end<0)throw new CrawlError('invalid_html');i=end+1;continue;}
  if(!/[a-z/]/i.test(html[i+1]??'')){i++;continue;}
  const tag=tagAt(html,i);if(!tag)throw new CrawlError('invalid_html');i=tag.next;
  const {name,closing,attrs}=tag;
  if(INERT.has(name)){if(closing){if(stack.at(-1)===name)stack.pop();}else stack.push(name);continue;}
  if(closing)continue;
  if(name==='plaintext')throw new CrawlError('invalid_html');
  if(RAW.has(name)){
   const re=new RegExp('</'+name+'(?=[\\t\\n\\f\\r />])','ig');re.lastIndex=i;const end=re.exec(html);
   if(!end)throw new CrawlError('invalid_html');
   if(!stack.length&&name==='title'&&!p.title)p.title=entity(html.slice(i,end.index)).trim().slice(0,4096);
   if(!stack.length&&name==='script'&&String(attrs.type??'').split(';',1)[0].trim().toLowerCase()==='application/ld+json'){
    jsonLdScripts++;
    const source=html.slice(i,end.index);jsonLdBytes+=Buffer.byteLength(source,'utf8');
    if(jsonLdScripts>JSON_LD_LIMITS.scripts||jsonLdBytes>JSON_LD_LIMITS.bytes||!collectJsonLdTypes(source,structuredTypes))structuredComplete=false;
   }
   i=end.index;continue;
  }
  if(stack.length)continue;
  if(name==='meta'){
   const n=String(attrs.name??'').toLowerCase();
   if(n==='description'&&!p.description)p.description=(attrs.content??'').slice(0,4096);
   if(n==='robots')p.robots=(p.robots+' '+(attrs.content??'')).slice(0,4096);
   if(n==='viewport'&&attrs.content)p.viewport=true;
  }
  if(name==='h1')p.h1Count++;
  if(name==='img'&&!Object.hasOwn(attrs,'alt'))p.imagesWithoutAlt++;
  if(name==='base'&&!baseSeen&&attrs.href!==undefined){baseSeen=true;try{base=new URL(attrs.href,url);}catch{throw new CrawlError('invalid_html');}}
  if(name==='link'&&String(attrs.rel??'').toLowerCase().split(/\s+/).includes('canonical')&&canonical===undefined)canonical=attrs.href??'';
  if(name==='a'&&typeof attrs.href==='string'&&anchors.length<200)anchors.push(attrs.href);
 }
 if(stack.length)throw new CrawlError('invalid_html');
 if(structuredComplete)p.structuredDataTypes=[...structuredTypes].sort();
 if(canonical){try{p.canonical=new URL(canonical,base).href.slice(0,4096);}catch{p.canonical=canonical.slice(0,4096);}}
 // Site-wide meta robots only; X-Robots-Tag may contain agent-specific
 // directives and is deliberately not inferred as a global noindex.
 const links=new Set();
 for(const href of anchors){try{const l=new URL(href,base);if(l.origin!==target.origin||l.username||l.password||l.search||!PATH.test(l.pathname))continue;l.hash='';links.add(l.href);if(links.size>=50)break;}catch{}}
 p.internalLinks=[...links];return p;
}
export function createAuditCollector({resolveHost=host=>lookup(host,{all:true,verbatim:true}),transport=pinnedAuditTransport}={}){
 return async function collect({domain,paths,guard,signal}){
  if(typeof guard!=='function')throw new CrawlError('approval_required');
  const target=approvedCrawlTarget(domain,paths);
  const deadline=AbortSignal.timeout(CRAWL_LIMITS.jobMs),jobSignal=signal?AbortSignal.any([signal,deadline]):deadline;
  let total=0;
  async function fetchPath(path,cap){
   aborted(jobSignal);if(await bounded(s=>guard(s),jobSignal)!==true)throw new CrawlError('lease_invalid');
   const url=new URL(path,target.origin);
   let addresses;try{addresses=await bounded(()=>resolveHost(url.hostname),jobSignal);}catch(e){throw e instanceof CrawlError?e:new CrawlError('dns_unavailable');}
   if(!Array.isArray(addresses)||!addresses.length||addresses.length>32||addresses.some(a=>!a||net.isIP(a.address)!==a.family||!isPublicAddress(a.address)))throw new CrawlError('unsafe_dns');
   const maxBytes=Math.min(cap,CRAWL_LIMITS.totalBytes-total);if(maxBytes<1)throw new CrawlError('response_limit');
   const {address,family}=addresses[0],r=await bounded(s=>transport(url,{address,family,maxBytes,signal:s}),jobSignal);
   if(!r||!Number.isInteger(r.status)||r.status<100||r.status>599||!r.headers||!Buffer.isBuffer(r.body)||r.body.length>maxBytes||
     !['','identity'].includes(String(r.headers['content-encoding']??'').toLowerCase()))throw new CrawlError('invalid_response');
   total+=r.body.length;return {url,...r};
  }
  const robots=await fetchPath('/robots.txt',65536);
  let permits;
  if([404,410].includes(robots.status))permits=()=>true;
  else if(robots.status===200&&mime(robots.headers,'text/plain'))permits=compileRobots(utf8(robots.body));
  else throw new CrawlError('robots_unavailable');
  const observed=[],stats={requested:target.paths.length,observed:0,robotsSkipped:0,nonHtmlSkipped:0,redirectsNotFollowed:0,bytes:0,skippedPaths:[]};
  for(const path of target.paths){
   if(!permits(path)){stats.robotsSkipped++;stats.skippedPaths.push({path,reason:'robots_disallowed'});continue;}
   const r=await fetchPath(path,CRAWL_LIMITS.bodyBytes);
   if(r.status===429||r.status===503)throw new CrawlError('origin_backoff');
   if(r.status>=300&&r.status<400)stats.redirectsNotFollowed++;
   if(r.status===200&&!mime(r.headers,'text/html')){stats.nonHtmlSkipped++;stats.skippedPaths.push({path,reason:'non_html'});continue;}
   observed.push(observe(r.url,r.status,r.body,r.headers,target));
  }
  aborted(jobSignal);if(!observed.length)throw new CrawlError('no_observations');
  stats.observed=observed.length;stats.bytes=total;
  const report={...auditPageSet(domain,{pages:observed}),source:'independent_bounded_https_fetch',independentlyFetched:true,crawl:stats,
   note:'Approved static HTTPS observations only; redirects not followed, no JavaScript, no indexing or repair claim.'};
  if(Buffer.byteLength(JSON.stringify(report),'utf8')>180000)throw new CrawlError('response_limit');
  return report;
 };
}
