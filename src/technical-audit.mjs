// Offline, caller-supplied observations; no network, indexing or AI-citation claims.
const AI_CRAWLERS=new Set(['GPTBot','ChatGPT-User','ClaudeBot','Claude-User','PerplexityBot','Google-Extended','CCBot']);
export const PAGE_CHECK_IDS=Object.freeze([
 'https','http_status','title_missing','title_length','description_missing','description_length',
 'canonical_missing','canonical_external','canonical_invalid','noindex','h1_missing','h1_multiple',
 'image_alt','viewport_missing','ai_js_dependency','ai_html_heavy','structured_data_missing',
 'ai_crawler_blocked','ai_policy_mixed'
]);
const CONTENT_CHECK_IDS=PAGE_CHECK_IDS.slice(2,14);

export function auditPage(input) {
 if (!input || typeof input !== 'object' || Array.isArray(input)) throw new TypeError('invalid observations');
 const {
  url,status,title,description,canonical,robots,h1Count,imagesWithoutAlt,viewport,
  requiresJavaScript,htmlBytes,structuredDataTypes,aiCrawlerRules
 }=input;
 const parse=value=>{if(typeof value!=='string'||value.length>2048)throw new TypeError('invalid URL');const u=new URL(value);if(!['http:','https:'].includes(u.protocol)||u.username||u.password)throw new TypeError('invalid URL');return u;};
 const page=parse(url);
 if(!Number.isInteger(status)||status<100||status>599)throw new TypeError('invalid status');
 for(const value of [title,description,canonical,robots])if(typeof value!=='string'||value.length>4096)throw new TypeError('invalid text');
 for(const value of [h1Count,imagesWithoutAlt])if(!Number.isSafeInteger(value)||value<0)throw new TypeError('invalid count');
 if(typeof viewport!=='boolean')throw new TypeError('invalid viewport');

 // Only HTTP 200 provides a page body suitable for content and AEO analysis.
 const contentAnalyzed=status===200;
 const aiObserved=contentAnalyzed&&(requiresJavaScript!==undefined||htmlBytes!==undefined||
  structuredDataTypes!==undefined||aiCrawlerRules!==undefined);
 if(requiresJavaScript!==undefined&&typeof requiresJavaScript!=='boolean')throw new TypeError('invalid javascript observation');
 if(htmlBytes!==undefined&&(!Number.isSafeInteger(htmlBytes)||htmlBytes<0||htmlBytes>5_000_000))
  throw new TypeError('invalid html size');
 let schemaTypes=null;
 if(structuredDataTypes!==undefined){
  if(!Array.isArray(structuredDataTypes)||structuredDataTypes.length>32)throw new TypeError('invalid structured data');
  schemaTypes=[];
  for(const value of structuredDataTypes){
   if(typeof value!=='string'||value.length<1||value.length>80||!/^[A-Za-z][A-Za-z0-9._:-]*$/.test(value))
    throw new TypeError('invalid structured data');
   if(!schemaTypes.includes(value))schemaTypes.push(value);
  }
 }
 let crawlerPolicies=null;
 if(aiCrawlerRules!==undefined){
  if(!aiCrawlerRules||typeof aiCrawlerRules!=='object'||Array.isArray(aiCrawlerRules))throw new TypeError('invalid AI crawler policy');
  const entries=Object.entries(aiCrawlerRules);
  if(entries.length>AI_CRAWLERS.size)throw new TypeError('invalid AI crawler policy');
  crawlerPolicies={};
  for(const [crawler,policy] of entries){
   if(!AI_CRAWLERS.has(crawler)||!['allow','disallow','unknown'].includes(policy))
    throw new TypeError('invalid AI crawler policy');
   crawlerPolicies[crawler]=policy;
  }
 }

 const checks=Object.fromEntries(PAGE_CHECK_IDS.map(id=>[id,'unknown']));
 checks.https='measured';checks.http_status='measured';
 if(contentAnalyzed){
  for(const id of CONTENT_CHECK_IDS)checks[id]='measured';
  if(requiresJavaScript!==undefined)checks.ai_js_dependency='measured';
  if(htmlBytes!==undefined)checks.ai_html_heavy='measured';
  if(structuredDataTypes!==undefined)checks.structured_data_missing='measured';
  if(aiCrawlerRules!==undefined){checks.ai_crawler_blocked='measured';checks.ai_policy_mixed='measured';}
 }

 const findings=[];
 const add=(id,severity,message)=>findings.push({id,severity,message});
 if(page.protocol!=='https:')add('https','warning','Use HTTPS.');
 if(!contentAnalyzed){
  if(status>=300&&status<400)
   add('http_status','info','Observed HTTP 3xx response; page content was not analyzed. Confirm whether this status is expected; redirects are not followed.');
  else if(status>=400)
   add('http_status','error','Observed HTTP 4xx/5xx response; page content was not analyzed.');
  else if(status>=200)
   add('http_status','info','Observed non-200 2xx response; page content was not analyzed.');
  else
   add('http_status','warning','Observed HTTP 1xx response; page content was not analyzed.');
 }else{
  if(!title.trim())add('title_missing','error','Add a descriptive title.');
  else if(title.trim().length>60)add('title_length','info','Review title length; display width varies.');
  if(!description.trim())add('description_missing','warning','Add a descriptive meta description.');
  else if(description.trim().length>160)add('description_length','info','Review description length; snippets vary.');
  if(!canonical.trim())add('canonical_missing','info','Review whether a canonical URL is needed.');
  else {try{const c=parse(new URL(canonical,page).href);if(c.origin!==page.origin)add('canonical_external','info','Review cross-origin canonical intent.');}catch{add('canonical_invalid','warning','Review malformed canonical URL.');}}
  if(/(?:^|[\s,])(?:noindex|none)(?:$|[\s,])/i.test(robots))add('noindex','warning','Observed robots directive requests no indexing; verify intent.');
  if(h1Count===0)add('h1_missing','warning','Review primary heading.');
  if(h1Count>1)add('h1_multiple','info','Review heading structure; multiple H1 elements are not automatically an SEO error.');
  if(imagesWithoutAlt>0)add('image_alt','warning','Review images missing alt attributes; decorative images may use empty alt.');
  if(!viewport)add('viewport_missing','warning','Review mobile viewport configuration.');

  if(requiresJavaScript===true)
   add('ai_js_dependency','warning','Observed primary content requires JavaScript; review a server-rendered fallback for crawlers that do not execute it.');
  if(htmlBytes!==undefined&&htmlBytes>1_048_576)
   add('ai_html_heavy','info','Observed HTML exceeds 1 MiB; review payload size and machine-readable content accessibility.');
  if(schemaTypes&&schemaTypes.length===0)
   add('structured_data_missing','info','No structured-data types were observed; review whether relevant schema would improve machine readability.');
  if(crawlerPolicies){
   const blocked=Object.entries(crawlerPolicies).filter(([,policy])=>policy==='disallow').map(([crawler])=>crawler);
   const allowed=Object.values(crawlerPolicies).some(policy=>policy==='allow');
   if(blocked.length)add('ai_crawler_blocked','warning','Observed policy blocks '+blocked.join(', ')+'; verify this is intentional.');
   if(blocked.length&&allowed)add('ai_policy_mixed','info','Observed AI crawler policies differ; review whether the mixed policy is intentional.');
  }
 }
 return {
  version:1,
  source:'caller_supplied_observations',
  coverage:'single_page_offline',
  aiDiscoverability:{
   score:null,
   claim:'advisory_observations_only',
   coverage:aiObserved?'bounded_caller_supplied_observations':'not_observed',
   observedCrawlerPolicies:contentAnalyzed?crawlerPolicies:null,
   observedStructuredDataTypes:contentAnalyzed?schemaTypes:null
  },
  checks,
  findings
 };
}

export function auditOwnedPage(siteDomain,input){
 if(typeof siteDomain!=='string'||siteDomain!==siteDomain.toLowerCase()||siteDomain.length>253)throw new TypeError('invalid site domain');
 const page=new URL(input?.url);
 const host=page.hostname.toLowerCase().replace(/\.$/,'');
 if(!(host===siteDomain||host.endsWith('.'+siteDomain)))throw new TypeError('page outside verified site');
 const result=auditPage(input);
 return {...result,pageUrl:page.toString(),siteDomain};
}
