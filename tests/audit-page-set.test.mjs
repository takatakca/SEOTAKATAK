import test from 'node:test';
import assert from 'node:assert/strict';
import {auditPageSet,auditPageSetCsv} from '../src/audit-page-set.mjs';

const domain='example.com';
const page=(path,extra={})=>({url:'https://example.com/'+path,status:200,title:'Page '+path,
 description:'Specific description '+path,canonical:'/'+path,robots:'index',h1Count:1,
 imagesWithoutAlt:0,viewport:true,...extra});
const report=(pages,previousPages)=>auditPageSet(domain,{pages,previousPages});

test('groups duplicates, sorts by severity and count, and uses a distinct page index for each affected URL',()=>{
 const r=report([page('1',{title:' Café   jeudi ',description:'A'}),page('2',{title:'cafe\u0301 Jeudi',description:'a'}),
  page('3',{title:'Different',viewport:false}),page('4',{status:404,title:'',h1Count:0})]);
 assert.deepEqual(r.issues.map(i=>[i.id,i.pages]),[
  ['http_status',[3]],['duplicate_title',[0,1]],['viewport_missing',[2]],['duplicate_description',[0,1]]]);
 assert.equal(r.independentlyFetched,false);
 assert.equal(r.comparison,null);
 assert.ok(!JSON.stringify(r).includes('Café'));
});

test('non-200 page bodies are not analyzed and 3xx responses stay informational, not broken links',()=>{
 const r=report([
  page('source',{internalLinks:['/redirect']}),
  page('redirect',{status:301,title:'',description:'',canonical:'javascript:alert(1)',robots:'noindex',
   h1Count:0,imagesWithoutAlt:2,viewport:false}),
  page('missing',{status:404,title:'',description:'',canonical:'javascript:alert(1)',robots:'noindex',
   h1Count:0,imagesWithoutAlt:2,viewport:false})
 ]);
 assert.deepEqual(r.issues.map(i=>[i.id,i.severity,i.pages]),[
  ['http_status','error',[2]],['http_status','info',[1]]
 ]);
 assert.equal(r.links.checkedLinks,1);
 assert.deepEqual(r.links.brokenLinks,[]);
 assert.ok(!r.issues.some(i=>['title_missing','description_missing','canonical_invalid','noindex',
  'h1_missing','image_alt','viewport_missing'].includes(i.id)));
});

test('a link is checked only against a supplied target, with per-source deduplication and no fragment',()=>{
 const r=report([page('a',{internalLinks:['/b','/b#fragment','/other','/c?x=1']}),
  page('b',{status:503}),page('c?x=1')]);
 assert.deepEqual(r.links,{linkSources:1,checkedLinks:2,unsampledLinks:1,brokenLinks:[{from:0,to:1,status:503}]});
 assert.deepEqual(r.issues.find(f=>f.id==='internal_link_error').pages,[0]);
});

test('an omitted URL, missing optional evidence or failed fetch never counts as a repaired page',()=>{
 const r=report([page('a',{viewport:false}),page('b',{status:500}),page('added')],
  [page('a#top',{title:'',requiresJavaScript:true}),page('b',{title:''}),page('gone',{title:''})]);
 assert.deepEqual(r.comparison.notResampled,['https://example.com/gone']);
 assert.deepEqual(r.comparison.addedPages,[2]);
 assert.deepEqual(r.comparison.changes,[
  {page:0,contentComparable:true,appeared:['viewport_missing'],stillPresent:[],noLongerObserved:['title_missing']},
  {page:1,contentComparable:false,appeared:['http_status'],stillPresent:[],noLongerObserved:[]}]);
});

test('rejects duplicate pages, excessive samples, credentials and unrelated observations in either sample',()=>{
 const bad=page('x',{url:'https://example.com.other.test/'});
 const large=Array.from({length:26},(_,i)=>page(String(i)));
 for(const pages of [null,[],large,[bad],[page('a'),page('a#other')],[page('a',{internalLinks:['//other.test/']})],
  [page('a',{internalLinks:['https://user:password@sub.example.com/']})],
  [page('a',{internalLinks:new Array(51).fill('/b')})],[page('a',{internalLinks:['javascript:void(0)']})]]){
  assert.throws(()=>report(pages),TypeError);
  assert.throws(()=>report([page('ok')],pages),TypeError);
 }
});

test('observations for separate groups or different crawler policies retain their affected URLs',()=>{
 const r=report(['a','a','b','b'].map((title,i)=>page(i,{title,
  aiCrawlerRules:{[i<2?'GPTBot':'ClaudeBot']:'disallow'}})));
 for(const id of ['duplicate_title','ai_crawler_blocked'])
  assert.deepEqual(r.issues.filter(x=>x.id===id).map(x=>x.pages),[[0,1],[2,3]]);
});


test('bulk CSV preserves provenance and distinguishes missing or unobserved pages from verified repairs',()=>{
 const current=[page('a',{title:'Current title'}),page('b',{viewport:false})];
 const previous=[page('a',{title:''}),page('gone',{title:''})];
 const result=report(current,previous);
 const csv=auditPageSetCsv({...result,processedAt:'2026-12-13T21:00:00.000Z'});
 assert.match(csv,/site_domain,source,coverage,independently_fetched,processed_at,row_type,page_url,http_status,issue_id,severity,state,message/);
 assert.match(csv,/caller_supplied_observations/);
 assert.match(csv,/bounded_page_samples/);
 assert.match(csv,/no_longer_observed_not_verified_fixed/);
 assert.match(csv,/not_resampled/);
 assert.match(csv,/still_present|appeared|added/);
 assert.match(csv,/no_finding_observed/);
 const injected=auditPageSetCsv({...result,siteDomain:'=HYPERLINK("x","x")'});
 assert.ok(injected.includes("'=HYPERLINK"));
});


test('bulk CSV includes exact observed broken link targets, unknown coverage and non-comparable content',()=>{
 const r=report([page('source',{internalLinks:['/error?x=1','/error?x=1#part','/unobserved','/ok']}),
  page('error?x=1',{status:503}),page('ok')],
  [page('source'),page('error?x=1',{title:''}),page('ok')]);
 const csv=auditPageSetCsv({...r,processedAt:'2026-12-13T21:00:00.000Z'});
 const lines=csv.split('\r\n').filter(Boolean);
 assert.ok(lines[0].endsWith(',target_url,target_http_status,link_sources,checked_links,unsampled_links,previous_http_status'));
 const linkRows=lines.filter(line=>line.includes(',"link",'));
 assert.equal(linkRows.length,1);
 assert.ok(linkRows[0].includes(',"https://example.com/source","200","internal_link_error","error","observed_target_http_error",'));
 assert.ok(linkRows[0].endsWith(',"https://example.com/error?x=1","503","1","2","1",""'));
 assert.ok(!csv.includes('https://example.com/unobserved'));
 assert.ok(lines.slice(1).every(line=>/,"1","2","1","(?:200)?"$/.test(line)));
 const comparison=lines.find(line=>line.includes(',"content_not_comparable",'));
 assert.ok(comparison.includes(',"https://example.com/error?x=1","503",'));
 assert.ok(!lines.some(line=>line.includes(',"https://example.com/error?x=1","503","title_missing",')));
 const none=auditPageSetCsv(report([page('no-links')]));
 assert.ok(none.split('\r\n')[1].endsWith(',"0","0","0",""'));
});


test('observed HTTP transitions preserve previous and current status even when the rule persists',()=>{
 const r=report([page('worse',{status:503}),page('recovered'),page('same'),page('new')],
  [page('worse',{status:404}),page('recovered',{status:503}),page('same'),page('gone',{status:404})]);
 assert.deepEqual(r.comparison.statusChanges,[{page:0,previousStatus:404,currentStatus:503},
  {page:1,previousStatus:503,currentStatus:200}]);
 assert.deepEqual(r.comparison.changes[0].stillPresent,['http_status']);
 assert.deepEqual(r.comparison.changes[1].noLongerObserved,['http_status']);
 const rows=auditPageSetCsv(r).split('\r\n').filter(line=>line.includes(',"http_status_changed",'));
 assert.equal(rows.length,2);
 assert.ok(rows[0].includes(',"https://example.com/worse","503","http_status",')&&rows[0].endsWith(',"404"'));
 assert.ok(rows[1].includes(',"https://example.com/recovered","200","http_status",')&&rows[1].endsWith(',"503"'));
 assert.ok(rows.every(line=>line.includes('no repair or independent verification')));
});
, with per-source deduplication and no fragment',()=>{
 const r=report([page('a',{internalLinks:['/b','/b#fragment','/other','/c?x=1']}),
  page('b',{status:503}),page('c?x=1')]);
 assert.deepEqual(r.links,{linkSources:1,checkedLinks:2,unsampledLinks:1,brokenLinks:[{from:0,to:1,status:503}]});
 assert.deepEqual(r.issues.find(f=>f.id==='internal_link_error').pages,[0]);
});

test('an omitted URL, missing optional evidence or failed fetch never counts as a repaired page',()=>{
 const r=report([page('a',{viewport:false}),page('b',{status:500}),page('added')],
  [page('a#top',{title:'',requiresJavaScript:true}),page('b',{title:''}),page('gone',{title:''})]);
 assert.deepEqual(r.comparison.notResampled,['https://example.com/gone']);
 assert.deepEqual(r.comparison.addedPages,[2]);
 assert.deepEqual(r.comparison.changes,[
  {page:0,contentComparable:true,appeared:['viewport_missing'],stillPresent:[],noLongerObserved:['title_missing']},
  {page:1,contentComparable:false,appeared:['http_status'],stillPresent:[],noLongerObserved:[]}]);
});

test('rejects duplicate pages, excessive samples, credentials and unrelated observations in either sample',()=>{
 const bad=page('x',{url:'https://example.com.other.test/'});
 const large=Array.from({length:26},(_,i)=>page(String(i)));
 for(const pages of [null,[],large,[bad],[page('a'),page('a#other')],[page('a',{internalLinks:['//other.test/']})],
  [page('a',{internalLinks:['https://user:password@sub.example.com/']})],
  [page('a',{internalLinks:new Array(51).fill('/b')})],[page('a',{internalLinks:['javascript:void(0)']})]]){
  assert.throws(()=>report(pages),TypeError);
  assert.throws(()=>report([page('ok')],pages),TypeError);
 }
});

test('observations for separate groups or different crawler policies retain their affected URLs',()=>{
 const r=report(['a','a','b','b'].map((title,i)=>page(i,{title,
  aiCrawlerRules:{[i<2?'GPTBot':'ClaudeBot']:'disallow'}})));
 for(const id of ['duplicate_title','ai_crawler_blocked'])
  assert.deepEqual(r.issues.filter(x=>x.id===id).map(x=>x.pages),[[0,1],[2,3]]);
});


test('bulk CSV preserves provenance and distinguishes missing or unobserved pages from verified repairs',()=>{
 const current=[page('a',{title:'Current title'}),page('b',{viewport:false})];
 const previous=[page('a',{title:''}),page('gone',{title:''})];
 const result=report(current,previous);
 const csv=auditPageSetCsv({...result,processedAt:'2026-12-13T21:00:00.000Z'});
 assert.match(csv,/site_domain,source,coverage,independently_fetched,processed_at,row_type,page_url,http_status,issue_id,severity,state,message/);
 assert.match(csv,/caller_supplied_observations/);
 assert.match(csv,/bounded_page_samples/);
 assert.match(csv,/no_longer_observed_not_verified_fixed/);
 assert.match(csv,/not_resampled/);
 assert.match(csv,/still_present|appeared|added/);
 assert.match(csv,/no_finding_observed/);
 const injected=auditPageSetCsv({...result,siteDomain:'=HYPERLINK("x","x")'});
 assert.ok(injected.includes("'=HYPERLINK"));
});


test('bulk CSV includes exact observed broken link targets, unknown coverage and non-comparable content',()=>{
 const r=report([page('source',{internalLinks:['/error?x=1','/error?x=1#part','/unobserved','/ok']}),
  page('error?x=1',{status:503}),page('ok')],
  [page('source'),page('error?x=1',{title:''}),page('ok')]);
 const csv=auditPageSetCsv({...r,processedAt:'2026-12-13T21:00:00.000Z'});
 const lines=csv.split('\r\n').filter(Boolean);
 assert.ok(lines[0].endsWith(',target_url,target_http_status,link_sources,checked_links,unsampled_links,previous_http_status'));
 const linkRows=lines.filter(line=>line.includes(',"link",'));
 assert.equal(linkRows.length,1);
 assert.ok(linkRows[0].includes(',"https://example.com/source","200","internal_link_error","error","observed_target_http_error",'));
 assert.ok(linkRows[0].endsWith(',"https://example.com/error?x=1","503","1","2","1",""'));
 assert.ok(!csv.includes('https://example.com/unobserved'));
 assert.ok(lines.slice(1).every(line=>/,"1","2","1","(?:200)?"$/.test(line)));
 const comparison=lines.find(line=>line.includes(',"content_not_comparable",'));
 assert.ok(comparison.includes(',"https://example.com/error?x=1","503",'));
 assert.ok(!lines.some(line=>line.includes(',"https://example.com/error?x=1","503","title_missing",')));
 const none=auditPageSetCsv(report([page('no-links')]));
 assert.ok(none.split('\r\n')[1].endsWith(',"0","0","0",""'));
});


test('observed HTTP transitions preserve previous and current status even when the rule persists',()=>{
 const r=report([page('worse',{status:503}),page('recovered'),page('same'),page('new')],
  [page('worse',{status:404}),page('recovered',{status:503}),page('same'),page('gone',{status:404})]);
 assert.deepEqual(r.comparison.statusChanges,[{page:0,previousStatus:404,currentStatus:503},
  {page:1,previousStatus:503,currentStatus:200}]);
 assert.deepEqual(r.comparison.changes[0].stillPresent,['http_status']);
 assert.deepEqual(r.comparison.changes[1].noLongerObserved,['http_status']);
 const rows=auditPageSetCsv(r).split('\r\n').filter(line=>line.includes(',"http_status_changed",'));
 assert.equal(rows.length,2);
 assert.ok(rows[0].includes(',"https://example.com/worse","503","http_status",')&&rows[0].endsWith(',"404"'));
 assert.ok(rows[1].includes(',"https://example.com/recovered","200","http_status",')&&rows[1].endsWith(',"503"'));
 assert.ok(rows.every(line=>line.includes('no repair or independent verification')));
});
