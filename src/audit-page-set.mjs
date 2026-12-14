import {auditOwnedPage} from './technical-audit.mjs';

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
  index.set(url,{id:index.size,url,status:input.status,findings,links,input,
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
  pages:[...current.values()].map(({id,url,status,structuredDataTypes})=>({id,url,status,structuredDataTypes})),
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
 const processedAt=typeof report.processedAt==='string'?report.processedAt:'';
 const header=['site_domain','source','coverage','independently_fetched','processed_at',
  'row_type','page_url','http_status','issue_id','severity','state','message',
  'target_url','target_http_status','link_sources','checked_links','unsampled_links','previous_http_status'];
 const rows=[];
 const meta=[report.siteDomain,report.source,report.coverage,String(report.independentlyFetched),processedAt];
 const links=report.links??{};
 const linkCoverage=[links.linkSources,links.checkedLinks,links.unsampledLinks];
 const add=(rowType,url,status,issueId,severity,state,message,targetUrl='',targetStatus='',previousStatus='')=>
  rows.push([...meta,rowType,url,status,issueId,severity,state,message,targetUrl,targetStatus,...linkCoverage,previousStatus].map(auditCsvCell).join(','));
 const pageById=new Map(report.pages.map(page=>[page.id,page]));
 for(const page of report.pages) {
  const findings=report.issues.filter(issue=>Array.isArray(issue.pages)&&issue.pages.includes(page.id));
  if(!findings.length) {
   add('page',page.url,page.status,'','','no_finding_observed',
    'No finding observed in this supplied page sample; this does not certify complete site health.');
   continue;
  }
  for(const issue of findings)
   add('finding',page.url,page.status,issue.id,issue.severity,'observed',issue.message);
 }
 // Preserve actionable source-to-target evidence without fetching any URL.
 for(const link of Array.isArray(links.brokenLinks)?links.brokenLinks:[]) {
  const from=pageById.get(link.from),to=pageById.get(link.to);
  if(!from||!to)continue;
  add('link',from.url,from.status,'internal_link_error','error','observed_target_http_error',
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
