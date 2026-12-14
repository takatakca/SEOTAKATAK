import {auditOwnedPage,PAGE_CHECK_IDS} from './technical-audit.mjs';

export const AUDIT_CHECK_IDS=Object.freeze([...PAGE_CHECK_IDS,'duplicate_title','duplicate_description','internal_link_error']);

// No fetch or storage. The two samples must belong to the same verified site.
// Page indexes keep the size of the grouped result independent of URL length.
const severityOrder = ['error','warning','info'];
const normalizeText = s => s.normalize('NFC').trim().replace(/\s+/gu,' ').toLowerCase();

function pageKey(value, domain, base) {
 if (typeof value!=='string' || !value.trim() || value.length>2048) throw new TypeError('invalid URL');
 const url = new URL(value,base);
 url.hash='';
 url.hostname=url.hostname.replace(/\.$/,'');
 if (!['http:','https:'].includes(url.protocol) || url.username || url.password ||
     !(url.hostname===domain || url.hostname.endsWith('.'+domain)) || url.href.length>2048)
  throw new TypeError('invalid page reference');
 return url.href;
}

function sample(domain, pages) {
 if (!Array.isArray(pages) || !pages.length || pages.length>25) throw new TypeError('invalid page count');
 const index = new Map();
 for (const input of pages) {
  const audit=auditOwnedPage(domain,input);
  const url=pageKey(audit.pageUrl,domain);
  if (index.has(url)) throw new TypeError('duplicate page');
  // Do not diagnose missing content from an HTTP error or redirect body.
  const findings=audit.findings.filter(f=>input.status===200 || ['http_status','https'].includes(f.id));
  const hrefs=input.internalLinks;
  if (hrefs!==undefined && (!Array.isArray(hrefs)||hrefs.length>50)) throw new TypeError('invalid links');
  const links=new Set((hrefs??[]).map(href=>pageKey(href,domain,url)));
  const checks={...audit.checks,
   duplicate_title:input.status===200?'measured':'unknown',
   duplicate_description:input.status===200?'measured':'unknown',
   internal_link_error:input.status===200&&hrefs!==undefined?'measured':'unknown'};
  index.set(url,{id:index.size,url,status:input.status,findings,links,checks,input,
   structuredDataTypes:audit.aiDiscoverability.observedStructuredDataTypes});
 }
 return index;
}

function duplicateFindings(index,field,id,severity,message) {
 const groups=new Map();
 for (const page of index.values()) {
  if (page.status!==200) continue;
  const key=normalizeText(page.input[field]);
  if (!key) continue;
  if (!groups.has(key)) groups.set(key,[]);
  groups.get(key).push(page);
 }
 for (const group of groups.values()) {
  if (group.length<2) continue;
  for (const page of group) page.findings.push({id,severity,message,group:group[0].id});
 }
}

// Compare only mandatory single-page checks. Excluding optional and cross-page
// rules prevents omissions in the second sample from being labelled fixes.
const coreIds = new Set(['https','http_status','title_missing','title_length','description_missing',
 'description_length','canonical_missing','canonical_external','canonical_invalid','noindex',
 'h1_missing','h1_multiple','image_alt','viewport_missing']);
function compare(previous,current) {
 const changes=[],notResampled=[],addedPages=[],statusChanges=[];
 for (const [url,before] of previous) {
  const after=current.get(url);
  if (!after) {notResampled.push(url);continue;}
  // Preserve observed HTTP transitions even when the same rule remains present.
  if(before.status!==after.status) statusChanges.push({page:after.id,previousStatus:before.status,currentStatus:after.status});
  const measurable=id=>coreIds.has(id) && (id==='http_status'||id==='https'||
    (before.status===200 && after.status===200));
  const ids=p=>p.findings.map(f=>f.id).filter(measurable);
  const a=ids(before),b=ids(after);
  changes.push({page:after.id,contentComparable:before.status===200 && after.status===200,
   appeared:b.filter(id=>!a.includes(id)),stillPresent:b.filter(id=>a.includes(id)),
   noLongerObserved:a.filter(id=>!b.includes(id))});
 }
 for (const [url,page] of current) if (!previous.has(url)) addedPages.push(page.id);
 return {scope:'required_single_page_checks',changes,notResampled,addedPages,statusChanges};
}

// Reuse the same conservative comparison for immutable stored reports; do not
// persist previous samples or infer repair from missing/optional observations.
export function compareAuditReports(previous,current){
 if(previous?.version!==1||current?.version!==1||!['caller_supplied_observations','independent_bounded_https_fetch'].includes(previous.source)||
    current.source!==previous.source||current.independentlyFetched!==previous.independentlyFetched||previous.siteDomain!==current.siteDomain||
    previous.coverage!=='bounded_page_samples'||current.coverage!==previous.coverage)
  throw new TypeError('incompatible audit reports');
 function index(report){
  if(!Array.isArray(report.pages)||!Array.isArray(report.issues)||report.pages.length>25)
   throw new TypeError('invalid stored report');
  return new Map(report.pages.map(page=>[page.url,{...page,
   findings:report.issues.filter(issue=>issue.pages.includes(page.id)).map(issue=>({id:issue.id}))}]));
 }
 return compare(index(previous),index(current));
}

export function auditPageSet(domain,{pages,previousPages}={}) {
 const current=sample(domain,pages);
 const comparison=previousPages===undefined?null:compare(sample(domain,previousPages),current);
 duplicateFindings(current,'title','duplicate_title','warning',
  'Give distinct pages specific titles. Check canonical intent for equivalent pages.');
 duplicateFindings(current,'description','duplicate_description','info',
  'Describe what distinguishes each page in the sample.');
 let checkedLinks=0,unsampledLinks=0,linkSources=0;
 const brokenLinks=[],groups=new Map();
 for (const page of current.values()) {
  if (page.status===200 && page.input.internalLinks!==undefined) {
   linkSources++;
   let errors=0;
   for (const url of page.links) {
    const target=current.get(url);
    if (!target) {unsampledLinks++;continue;}
    checkedLinks++;
    if (target.status>=400) {
     brokenLinks.push({from:page.id,to:target.id,status:target.status});
     errors++;
    }
   }
   if (errors) page.findings.push({id:'internal_link_error',severity:'error',
    message:'Review the reported 4xx or 5xx target. Restore the page or update its incoming link.'});
  }
  for (const finding of page.findings) {
   const {id,severity,message,group}=finding;
   // A crawler rule can have different evidence on different pages.
   const key=JSON.stringify([id,group,message]);
   if (!groups.has(key)) groups.set(key,{id,severity,message,pages:[]});
   groups.get(key).pages.push(page.id);
  }
 }
 const issues=[...groups.values()].sort((a,b)=>severityOrder.indexOf(a.severity)-severityOrder.indexOf(b.severity)
  || b.pages.length-a.pages.length || a.id.localeCompare(b.id));
 return {
  version:1,source:'caller_supplied_observations',coverage:'bounded_page_samples',
  independentlyFetched:false,siteDomain:domain,
  pages:[...current.values()].map(({id,url,status,checks,structuredDataTypes})=>({id,url,status,checks,structuredDataTypes})),
  issues,links:{linkSources,checkedLinks,unsampledLinks,brokenLinks},comparison,
  note:'Only the supplied observations were evaluated. Missing URLs are untested. No indexing, ranking or repair is confirmed.'
 };
}


// Flatten the bounded report into one tenant-authenticated CSV snapshot.
// The source and coverage columns deliberately preserve the observation limits.
function auditCsvCell(value) {
 let text=String(value??'').replace(/[\u0000-\u001f\u007f]/g,' ').trim();
 if(/^[=+@-]/.test(text))text="'"+text;
 return '"'+text.replace(/"/g,'""')+'"';
}

export function auditPageSetCsv(report) {
 if(!report||report.version!==1||report.source!=='caller_supplied_observations'||
    !Array.isArray(report.pages)||!Array.isArray(report.issues)||report.pages.length>25)
  throw new TypeError('invalid audit report');
 return renderAuditCsv(report);
}

// Stored snapshot export: provenance is derived exclusively from the server's
// persisted report. Preserve the existing POST sample CSV format.
export function auditSnapshotCsv(report,{siteDomain,capturedAt}={}){
 const invalid=()=>{throw new TypeError('invalid stored audit report');};
 const independent=report?.source==='independent_bounded_https_fetch';
 if(!report||report.version!==1||report.coverage!=='bounded_page_samples'||
    !(independent&&report.independentlyFetched===true||report.source==='caller_supplied_observations'&&report.independentlyFetched===false)||
    typeof siteDomain!=='string'||report.siteDomain!==siteDomain||
    typeof capturedAt!=='string'||!Number.isFinite(Date.parse(capturedAt))||
    !Array.isArray(report.pages)||report.pages.length<1||report.pages.length>25||
    !Array.isArray(report.issues)||report.comparison!==null||
    Buffer.byteLength(JSON.stringify(report),'utf8')>180000)invalid();
 const ids=new Set(),urls=new Set(),pageStatus=new Map();
 for(const p of report.pages){
  if(!p||!Number.isSafeInteger(p.id)||p.id<0||p.id>=25||ids.has(p.id)||
     !Number.isInteger(p.status)||p.status<100||p.status>599||
     typeof p.url!=='string'||p.url.length>2048||urls.has(p.url))invalid();
  if(p.checks!==undefined){
   if(!p.checks||typeof p.checks!=='object'||Array.isArray(p.checks))invalid();
   const keys=Object.keys(p.checks);
   if(keys.length!==AUDIT_CHECK_IDS.length||
      AUDIT_CHECK_IDS.some(id=>!Object.hasOwn(p.checks,id)||!['measured','unknown'].includes(p.checks[id])))invalid();
  }
  // New integrated snapshots carry explicit type tokens and their matching
  // measurement state. Older snapshots may lack either field; do not invent it.
  if(Object.hasOwn(p,'structuredDataTypes')){
   const types=p.structuredDataTypes;
   if(types!==null&&(!Array.isArray(types)||types.length>32||p.status!==200||
      types.some(t=>typeof t!=='string'||!/^[A-Za-z][A-Za-z0-9._:-]{0,79}$/.test(t))||
      new Set(types).size!==types.length))invalid();
   if(p.checks&&p.checks.structured_data_missing!==(types===null?'unknown':'measured'))invalid();
  }
  let u;try{u=new URL(p.url);}catch{invalid();}
  if(!['https:','http:'].includes(u.protocol)||u.username||u.password||u.port||u.search||u.hash||
     !(u.hostname===siteDomain||u.hostname.endsWith('.'+siteDomain))||
     independent&&(u.protocol!=='https:'||u.hostname!==siteDomain))invalid();
  ids.add(p.id);urls.add(p.url);pageStatus.set(p.id,p.status);
 }
 for(const issue of report.issues){
  if(!issue||typeof issue.id!=='string'||issue.id.length>100||
     !severityOrder.includes(issue.severity)||typeof issue.message!=='string'||issue.message.length>2048||
     !Array.isArray(issue.pages)||!issue.pages.length||issue.pages.length>25||
     issue.pages.some(id=>!ids.has(id))||new Set(issue.pages).size!==issue.pages.length)invalid();
 }
 const count=(v,max)=>Number.isSafeInteger(v)&&v>=0&&v<=max;
 const links=report.links;
 if(!links||!count(links.linkSources,25)||!count(links.checkedLinks,1250)||!count(links.unsampledLinks,1250)||
    links.checkedLinks+links.unsampledLinks>1250||links.linkSources>report.pages.length||
    !Array.isArray(links.brokenLinks)||links.brokenLinks.length>links.checkedLinks)invalid();
 for(const link of links.brokenLinks){
  if(!link||!ids.has(link.from)||!ids.has(link.to)||!Number.isInteger(link.status)||link.status<400||link.status>599||pageStatus.get(link.to)!==link.status||pageStatus.get(link.from)!==200)invalid();
 }
 let crawl=null;
 if(independent){
  crawl=report.crawl;
  if(!crawl||!count(crawl.requested,8)||crawl.requested<1||
     !count(crawl.observed,8)||crawl.observed!==report.pages.length||
     !count(crawl.robotsSkipped,8)||!count(crawl.nonHtmlSkipped,8)||
     crawl.requested!==crawl.observed+crawl.robotsSkipped+crawl.nonHtmlSkipped||
     !count(crawl.redirectsNotFollowed,8)||crawl.redirectsNotFollowed!==report.pages.filter(p=>p.status>=300&&p.status<400).length||
     !count(crawl.bytes,1048576))invalid();
  // Legacy immutable snapshots contain only aggregate counts. Never invent URLs.
  if(crawl.skippedPaths!==undefined){
   if(!Array.isArray(crawl.skippedPaths)||crawl.skippedPaths.length!==crawl.robotsSkipped+crawl.nonHtmlSkipped)invalid();
   const seen=new Set();let robots=0,nonHtml=0;
   for(const entry of crawl.skippedPaths){
    if(!entry||typeof entry!=='object'||Array.isArray(entry)||Object.keys(entry).length!==2||
       typeof entry.path!=='string'||!/^\/[A-Za-z0-9/_.~-]{0,511}$/.test(entry.path)||
       entry.path.includes('//')||entry.path.split('/').some(s=>s==='.'||s==='..')||
       entry.path==='/robots.txt'||/(?:^|\/)(?:api|admin|auth|login|logout|signout|checkout|cart|order|pay|delete|reset|unsubscribe)(?:\/|$)/i.test(entry.path)||
       seen.has(entry.path)||urls.has('https://'+siteDomain+entry.path))invalid();
    seen.add(entry.path);
    if(entry.reason==='robots_disallowed')robots++;
    else if(entry.reason==='non_html')nonHtml++;
    else invalid();
   }
   if(robots!==crawl.robotsSkipped||nonHtml!==crawl.nonHtmlSkipped)invalid();
  }
 }else if(report.crawl!==undefined)invalid();
 const result=renderAuditCsv(report,{capturedAt:new Date(capturedAt).toISOString(),crawl,independent});
 if(Buffer.byteLength(result,'utf8')>2_000_000)invalid();
 return result;
}

function renderAuditCsv(report,snapshot) {
 const processedAt=snapshot?'':typeof report.processedAt==='string'?report.processedAt:'';
 const header=['site_domain','source','coverage','independently_fetched','processed_at',
  'row_type','page_url','http_status','issue_id','severity','state','message',
  'target_url','target_http_status','link_sources','checked_links','unsampled_links','previous_http_status'];
 if(snapshot)header.push('snapshot_captured_at','requested_paths','observed_paths','robots_skipped',
  'non_html_skipped','redirects_not_followed','crawl_bytes','aeo_score_state','coverage_note');
 const rows=[];
 const meta=[report.siteDomain,report.source,report.coverage,String(report.independentlyFetched),processedAt];
 const links=report.links??{};
 const linkCoverage=[links.linkSources,links.checkedLinks,links.unsampledLinks];
 const crawl=snapshot?.crawl;
 const independent=snapshot?.independent===true;
 const extra=snapshot?[snapshot.capturedAt,crawl?.requested,crawl?.observed??report.pages.length,
  crawl?.robotsSkipped,crawl?.nonHtmlSkipped,crawl?.redirectsNotFollowed,crawl?.bytes,'not_computed',
  independent?'Bounded static HTTPS observations; skipped paths were not measured; redirects not followed; no JavaScript rendering or repair claim.':
   'Caller-supplied observations; unsampled paths were not measured; no independent fetch or repair claim.']:[];
 let outputBytes=snapshot?Buffer.byteLength(header.join(','),'utf8')+2:0;
 const add=(rowType,url,status,issueId,severity,state,message,targetUrl='',targetStatus='',previousStatus='')=>{
  const row=[...meta,rowType,url,status,issueId,severity,state,message,targetUrl,targetStatus,...linkCoverage,previousStatus,...extra].map(auditCsvCell).join(',');
  if(snapshot&&(outputBytes+=Buffer.byteLength(row,'utf8')+2)>2_000_000)throw new TypeError('stored audit CSV too large');
  rows.push(row);
 };
 const pageById=new Map(report.pages.map(page=>[page.id,page]));
 for(const page of report.pages) {
  if(snapshot){
   const explicit=page.checks;
   for(const id of AUDIT_CHECK_IDS){
    const state=explicit?.[id]??'unknown';
    const message=!explicit
     ?'Legacy snapshot has no explicit per-check measurement metadata; state remains unknown.'
     :state==='measured'
      ?'Rule was measured for this page in the bounded sample; absence of a finding is not site-wide certification.'
      :'Rule was not measured for this page; no clean result is inferred.';
    add('check',page.url,page.status,id,'',state,message);
   }
  }
  const findings=report.issues.filter(issue=>Array.isArray(issue.pages)&&issue.pages.includes(page.id));
  if(!findings.length) {
   add('page',page.url,page.status,'','','no_finding_observed',
    independent?'No finding observed in this bounded static HTTPS sample; this does not certify complete site health.':
    'No finding observed in this supplied page sample; this does not certify complete site health.');
   continue;
  }
  for(const issue of findings)
   add('finding',page.url,page.status,issue.id,issue.severity,'observed',issue.message);
 }
 // Only newer independent snapshots include validated per-path evidence.
 if(independent&&Array.isArray(crawl?.skippedPaths)){
  for(const entry of crawl.skippedPaths){
   const robots=entry.reason==='robots_disallowed';
   add('skipped','https://'+report.siteDomain+entry.path,robots?'':200,'','',entry.reason,
    robots?'Disallowed by robots policy; no page request or content check was performed.':
    'HTTP 200 returned non-HTML content; HTML checks were not performed.');
  }
 }
 // Preserve actionable source-to-target evidence without fetching any URL.
 for(const link of Array.isArray(links.brokenLinks)?links.brokenLinks:[]) {
  const from=pageById.get(link.from),to=pageById.get(link.to);
  if(!from||!to)continue;
  add('link',from.url,from.status,'internal_link_error','error','observed_target_http_error',
   independent?'Target returned an error in the independent bounded HTTPS sample.':
   'Target returned an error in the supplied sample; not independently fetched.',to.url,link.status);
 }
 const comparison=report.comparison;
 if(comparison&&Array.isArray(comparison.notResampled))
  for(const url of comparison.notResampled)
   add('comparison',url,'','','','not_resampled',
    'Previous sample URL is absent from the current sample; it was not rechecked.');
 if(comparison&&Array.isArray(comparison.statusChanges)) {
  for(const transition of comparison.statusChanges) {
   const page=pageById.get(transition.page);
   if(!page)continue;
   add('comparison',page.url,transition.currentStatus,'http_status','','http_status_changed',
    'HTTP status differs between supplied samples; no repair or independent verification is inferred.','','',transition.previousStatus);
  }
 }
 if(comparison&&Array.isArray(comparison.changes)) {
  const states=[
   ['appeared','appeared','Finding appears in the current sample.'],
   ['stillPresent','still_present','Finding remains observable in both samples.'],
   ['noLongerObserved','no_longer_observed_not_verified_fixed',
    'Finding was not observed in the current sample; this is not proof of repair.']
  ];
  for(const change of comparison.changes) {
   const page=pageById.get(change.page);
   if(!page)continue;
   if(change.contentComparable===false)
    add('comparison',page.url,page.status,'','','content_not_comparable',
     'Content comparison requires HTTP 200 in both samples; no content repair is inferred.');
   for(const [field,state,message] of states)
    for(const id of Array.isArray(change[field])?change[field]:[]) {
     const issue=report.issues.find(item=>item.id===id&&Array.isArray(item.pages)&&item.pages.includes(page.id));
     add('comparison',page.url,page.status,id,issue?.severity??'',state,message);
    }
  }
  for(const id of Array.isArray(comparison.addedPages)?comparison.addedPages:[]) {
   const page=pageById.get(id);
   if(page)add('comparison',page.url,page.status,'','','added','Page appears only in the current sample.');
  }
 }
 return [header.join(','),...rows].join('\r\n')+'\r\n';
}
