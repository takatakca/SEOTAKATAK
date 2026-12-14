import test from 'node:test';
import assert from 'node:assert/strict';
import {approvedCrawlTarget,compileRobots,createAuditCollector,CRAWL_LIMITS} from '../src/audit-crawler.mjs';
const domain='example.com',pub={address:'93.184.216.34',family:4};
const response=(status,body='',type='text/html; charset=utf-8',headers={})=>({status,body:Buffer.from(body),headers:{'content-type':type,...headers}});
const html='<html><head><title>Test &amp; title</title><meta name="description" content="Description"><meta name="viewport" content="width=device-width"><link rel="canonical" href="/"></head><body><h1>Heading</h1><script>let x="<h1>fake</h1>";</script><!-- <img src=x> --><template><h1>hidden</h1></template><img src="x" alt=""><a href="/broken#part">Link</a><a href="https://else.test/">Other</a><a href="/skip?token=private">Skip</a></body></html>';
function fixture(map,options={}){
 const calls=[];
 const collect=createAuditCollector({resolveHost:options.resolveHost??(async()=>[pub]),transport:async(url,opts)=>{
  calls.push({url:url.href,address:opts.address,family:opts.family,maxBytes:opts.maxBytes});
  assert.equal(url.origin,'https://example.com');assert.equal(opts.address,pub.address);
  const r=map[url.pathname];if(!r)throw Error('unexpected request');return r;
 }});
 return {calls,run:(paths,guard=async()=>true,signal)=>collect({domain,paths,guard,signal})};
}
test('target scope rejects unsafe host/path, duplicates, queries, ports, protected and action paths',()=>{
 for(const [host,paths] of [['inntime.ca',['/']],['127.0.0.1',['/']],['example.com:443',['/']],['example.com',['//else.test']],['example.com',['/a/../b']],['example.com',['/%2e%2e']],['example.com',['/x?key=secret']],['example.com',['/logout']],['example.com',['/api/private']],['example.com',['/','/']],['example.com',Array.from({length:9},(_,i)=>'/'+i)]]){
  assert.throws(()=>approvedCrawlTarget(host,paths),e=>e.kind==='invalid_target');
 }
 assert.deepEqual(approvedCrawlTarget(domain,['/','/about']).paths,['/','/about']);
});
test('robots exact agent precedence, wildcard, terminal and longest match; deny unsupported selected policy',()=>{
 const allow=compileRobots('User-agent: *\nDisallow: /\nUser-agent: SEOTAKATAK-Audit\nDisallow: /private*\nAllow: /private/public$\nDisallow: /same\nAllow: /same');
 assert.equal(allow('/'),true);assert.equal(allow('/private/x'),false);assert.equal(allow('/private/public'),true);assert.equal(allow('/private/public/x'),false);assert.equal(allow('/same'),true);
 for(const s of ['User-agent: *\nCrawl-delay: 10','User-agent: *\nDisallow: /%2F','malformed robots'])assert.throws(()=>compileRobots(s),e=>e.kind==='robots_unavailable');
});
test('approved static sample records source, scope, broken link and redirect without visiting destination',async()=>{
 const {calls,run}=fixture({'/robots.txt':response(200,'User-agent: *\nDisallow: /denied','text/plain'),'/':response(200,html),'/broken':response(404),'/redirect':response(302,'','text/html',{location:'https://else.test/'}),'/pdf':response(200,'PDF','application/pdf')});
 const r=await run(['/','/broken','/redirect','/denied','/pdf']);
 assert.deepEqual(calls.map(c=>c.url),['https://example.com/robots.txt','https://example.com/','https://example.com/broken','https://example.com/redirect','https://example.com/pdf']);
 assert.equal(r.source,'independent_bounded_https_fetch');assert.equal(r.independentlyFetched,true);
 assert.deepEqual(r.pages.map(x=>x.status),[200,404,302]);
 assert.equal(r.pages[0].checks.title_missing,'measured');
 assert.equal(r.pages[0].checks.ai_html_heavy,'measured');
 assert.equal(r.pages[0].checks.ai_js_dependency,'unknown');
 assert.equal(r.pages[0].checks.structured_data_missing,'measured');
 assert.deepEqual(r.pages[0].structuredDataTypes,[]);
 assert.equal(r.pages[0].checks.ai_crawler_blocked,'unknown');
 assert.equal(r.pages[0].checks.internal_link_error,'measured');
 assert.equal(r.pages[1].checks.title_missing,'unknown');
 assert.equal(r.pages[1].checks.http_status,'measured');
 assert.equal(r.crawl.robotsSkipped,1);assert.equal(r.crawl.nonHtmlSkipped,1);assert.equal(r.crawl.redirectsNotFollowed,1);
 assert.deepEqual(r.crawl.skippedPaths,[{path:'/denied',reason:'robots_disallowed'},{path:'/pdf',reason:'non_html'}]);
 assert.ok(!JSON.stringify(r.crawl).includes('else.test'));
 assert.ok(r.issues.some(i=>i.id==='internal_link_error'));
 assert.ok(r.issues.some(i=>i.id==='http_status'&&i.severity==='info'&&i.pages.includes(2)));
 for(const issue of ['h1_multiple','image_alt','title_missing','viewport_missing'])assert.ok(!r.issues.some(i=>i.id===issue));
 assert.ok(!JSON.stringify(r).includes('Test & title'));assert.ok(!JSON.stringify(r).includes('token=private'));
});
test('all DNS results must be public; re-resolve every approved request',async()=>{
 for(const unsafe of [[{address:'127.0.0.1',family:4}],[pub,{address:'10.0.0.1',family:4}],[{address:'::ffff:127.0.0.1',family:6}],[{address:'169.254.169.254',family:4}]]){
  const f=fixture({}, {resolveHost:async()=>unsafe});await assert.rejects(()=>f.run(['/']),e=>e.kind==='unsafe_dns');assert.equal(f.calls.length,0);
 }
 let n=0;const f=fixture({'/robots.txt':response(404)},{resolveHost:async()=>++n===1?[pub]:[{address:'192.168.1.1',family:4}]});
 await assert.rejects(()=>f.run(['/']),e=>e.kind==='unsafe_dns');assert.equal(f.calls.length,1);
});
test('robots redirect, auth, error and unsupported policy fail closed; 404 allows only approved paths',async()=>{
 for(const status of [302,401,403,429,500,503]){
  const f=fixture({'/robots.txt':response(status,'','text/plain',{location:'/other'})});
  await assert.rejects(()=>f.run(['/']),e=>e.kind==='robots_unavailable');assert.equal(f.calls.length,1);
 }
 const f=fixture({'/robots.txt':response(404),'/':response(200,html)});
 assert.equal((await f.run(['/'])).pages.length,1);
});
test('size, compression, cancellation and lost lease stop requests',async()=>{
 const big=fixture({'/robots.txt':response(404),'/':response(200,'x'.repeat(CRAWL_LIMITS.bodyBytes+1))});
 await assert.rejects(()=>big.run(['/']),e=>e.kind==='invalid_response');
 const zip=fixture({'/robots.txt':response(404),'/':response(200,html,'text/html',{'content-encoding':'gzip'})});
 await assert.rejects(()=>zip.run(['/']),e=>e.kind==='invalid_response');
 let guard=0;const f=fixture({'/robots.txt':response(404)});
 await assert.rejects(()=>f.run(['/'],async()=>++guard===1),e=>e.kind==='lease_invalid');assert.equal(f.calls.length,1);
 const controller=new AbortController();controller.abort();
 await assert.rejects(()=>f.run(['/'],async()=>true,controller.signal),e=>e.kind==='cancelled');
});
test('rate-limit response stops further requests and cannot manufacture a report',async()=>{
 const f=fixture({'/robots.txt':response(404),'/':response(429)});
 await assert.rejects(()=>f.run(['/','/next']),e=>e.kind==='origin_backoff');assert.equal(f.calls.length,2);
});

test('extracts bounded JSON-LD schema types from static HTML without exposing raw JSON',async()=>{
 const data={'@context':'https://schema.org','@graph':[
  {'@type':'Organization'},
  {'@type':['Article','https://schema.org/NewsArticle'],'mainEntity':{'@type':'Person'}}
 ]};
 const pageHtml=html.replace('</head>',`<script type="application/ld+json">${JSON.stringify(data)}</script></head>`);
 const f=fixture({'/robots.txt':response(404),'/':response(200,pageHtml)});
 const r=await f.run(['/']);
 assert.deepEqual(r.pages[0].structuredDataTypes,['Article','NewsArticle','Organization','Person']);
 assert.equal(r.pages[0].checks.structured_data_missing,'measured');
 assert.ok(!r.issues.some(i=>i.id==='structured_data_missing'));
 assert.ok(!JSON.stringify(r).includes('"@context"'));
 assert.ok(!JSON.stringify(r).includes('https://schema.org/NewsArticle'));
});

test('malformed and over-budget JSON-LD stays unknown, while inert template JSON-LD is not counted',async()=>{
 const malformed=html.replace('</head>','<script type="application/ld+json">{bad json}</script></head>');
 const tooLarge=JSON.stringify({'@type':'Article',description:'x'.repeat(65536)});
 const oversized=html.replace('</head>',`<script type="application/ld+json">${tooLarge}</script></head>`);
 for(const pageHtml of [malformed,oversized]){
  const f=fixture({'/robots.txt':response(404),'/':response(200,pageHtml)});
  const r=await f.run(['/']);
  assert.equal(r.pages[0].structuredDataTypes,null);
  assert.equal(r.pages[0].checks.structured_data_missing,'unknown');
  assert.ok(!r.issues.some(i=>i.id==='structured_data_missing'));
 }
 const inert=html.replace('</head>','<template><script type="application/ld+json">{"@type":"Article"}</script></template></head>');
 const f=fixture({'/robots.txt':response(404),'/':response(200,inert)});
 const r=await f.run(['/']);
 assert.deepEqual(r.pages[0].structuredDataTypes,[]);
 assert.equal(r.pages[0].checks.structured_data_missing,'measured');
 assert.ok(r.issues.some(i=>i.id==='structured_data_missing'));
});

test('JSON-LD only treats bare types as schema.org when the inline context proves the mapping',async()=>{
 const accepted=[
  {'@context':{'@vocab':'https://schema.org/','schema':{'@id':'https://schema.org/','@prefix':true},
   'OrganizationAlias':'https://schema.org/Organization'},
   '@graph':[{'@type':'Product'},{'@type':'schema:Article'},{'@type':'OrganizationAlias'}]},
  {'@context':'https://schema.org/docs/jsonldcontext.jsonld','@type':'NewsArticle'}
 ];
 for(const data of accepted){
  const pageHtml=html.replace('</head>',`<script type="application/ld+json">${JSON.stringify(data)}</script></head>`);
  const f=fixture({'/robots.txt':response(404),'/':response(200,pageHtml)});
  const r=await f.run(['/']);
  assert.ok(Array.isArray(r.pages[0].structuredDataTypes));
  assert.equal(r.pages[0].checks.structured_data_missing,'measured');
 }
 const data=accepted[0];
 const pageHtml=html.replace('</head>',`<script type="application/ld+json">${JSON.stringify(data)}</script></head>`);
 const f=fixture({'/robots.txt':response(404),'/':response(200,pageHtml)});
 const r=await f.run(['/']);
 assert.deepEqual(r.pages[0].structuredDataTypes,['Article','Organization','Product']);
});
test('unknown remote JSON-LD context never manufactures a schema.org type finding',async()=>{
 const data={'@context':'https://example.invalid/unknown-context.jsonld','@type':'Product'};
 const pageHtml=html.replace('</head>',`<script type="application/ld+json">${JSON.stringify(data)}</script></head>`);
 const f=fixture({'/robots.txt':response(404),'/':response(200,pageHtml)});
 const r=await f.run(['/']);
 assert.equal(r.pages[0].structuredDataTypes,null);
 assert.equal(r.pages[0].checks.structured_data_missing,'unknown');
 assert.ok(!r.issues.some(i=>i.id==='structured_data_missing'));
});
test('absolute schema.org IRIs remain measurable without a context; foreign ports are unknown',async()=>{
 const cases=[
  [{'@context':'https://example.invalid/context.jsonld','@type':'https://schema.org/Product'},['Product']],
  [{'@context':'https://schema.org','@type':'https://schema.org:444/Product'},null],
  [{'@context':{'schema':'https://schema.org:444/'},'@type':'schema:Product'},null],
  [{'@context':{'schema':{'@id':'https://schema.org/','@prefix':false}},'@type':'schema:Product'},null]
 ];
 for(const [data,expected] of cases){
  const pageHtml=html.replace('</head>',`<script type="application/ld+json">${JSON.stringify(data)}</script></head>`);
  const f=fixture({'/robots.txt':response(404),'/':response(200,pageHtml)});
  const r=await f.run(['/']);
  assert.deepEqual(r.pages[0].structuredDataTypes,expected);
  assert.equal(r.pages[0].checks.structured_data_missing,expected===null?'unknown':'measured');
 }
});
test('nested JSON-LD contexts are scoped and unknown contexts cannot inherit schema vocabulary',async()=>{
 const data={'@context':'https://schema.org','@graph':[
  {'@type':'Organization'},
  {'@context':'https://example.invalid/other.jsonld','@type':'Product'},
  {'@context':{'@vocab':'https://schema.org/'},'@type':'Article'}
 ]};
 const pageHtml=html.replace('</head>',`<script type="application/ld+json">${JSON.stringify(data)}</script></head>`);
 const f=fixture({'/robots.txt':response(404),'/':response(200,pageHtml)});
 const r=await f.run(['/']);
 assert.equal(r.pages[0].structuredDataTypes,null);
 assert.equal(r.pages[0].checks.structured_data_missing,'unknown');
});
