import test from 'node:test';
import assert from 'node:assert/strict';
import {auditPage,auditOwnedPage} from '../src/technical-audit.mjs';
const good={url:'https://example.com/',status:200,title:'Example',description:'Example description',canonical:'/',robots:'index, follow',h1Count:1,imagesWithoutAlt:0,viewport:true};
test('clean observations and explicit provenance',()=>{const r=auditPage(good);assert.deepEqual(r.findings,[]);assert.equal(r.source,'caller_supplied_observations');assert.equal(r.aiDiscoverability.score,null);assert.equal(r.aiDiscoverability.coverage,'not_observed');});
test('reports observed issues',()=>{const r=auditPage({...good,url:'http://example.com/',status:200,title:'',description:'',canonical:'javascript:alert(1)',robots:'NOINDEX, follow',h1Count:0,imagesWithoutAlt:2,viewport:false});assert.deepEqual(r.findings.map(x=>x.id),['https','title_missing','description_missing','canonical_invalid','noindex','h1_missing','image_alt','viewport_missing']);});
test('non-200 responses do not analyze page content or claim AEO observations',()=>{
 const observation={...good,title:'',description:'',canonical:'javascript:alert(1)',robots:'NOINDEX, follow',
  h1Count:0,imagesWithoutAlt:2,viewport:false,requiresJavaScript:true,htmlBytes:1_200_000,
  structuredDataTypes:[],aiCrawlerRules:{GPTBot:'disallow'}};
 for(const [status,severity,pattern] of [[204,'info',/2xx/],[301,'info',/3xx/],[404,'error',/4xx\/5xx/],[503,'error',/4xx\/5xx/]]){
  const r=auditPage({...observation,status});
  assert.deepEqual(r.findings.map(x=>x.id),['http_status']);
  assert.equal(r.findings[0].severity,severity);
  assert.match(r.findings[0].message,pattern);
  assert.equal(r.aiDiscoverability.coverage,'not_observed');
  assert.equal(r.aiDiscoverability.observedCrawlerPolicies,null);
  assert.equal(r.aiDiscoverability.observedStructuredDataTypes,null);
 }
});
test('non-200 responses still validate supplied observations',()=>{
 assert.throws(()=>auditPage({...good,status:404,title:null}),TypeError);
 assert.throws(()=>auditPage({...good,status:404,h1Count:-1}),TypeError);
 assert.throws(()=>auditPage({...good,status:404,structuredDataTypes:'Organization'}),TypeError);
 assert.throws(()=>auditPage({...good,status:503,aiCrawlerRules:{UnknownBot:'allow'}}),TypeError);
});

test('rejects invalid or missing inputs',()=>{for(const patch of [{url:'file:///etc/passwd'},{status:0},{h1Count:-1},{viewport:'yes'},{title:null},{description:'x'.repeat(4097)},{requiresJavaScript:'yes'},{htmlBytes:-1},{htmlBytes:5_000_001},{structuredDataTypes:'Organization'},{structuredDataTypes:['bad schema type']},{aiCrawlerRules:{UnknownBot:'allow'}},{aiCrawlerRules:{GPTBot:'sometimes'}}])assert.throws(()=>auditPage({...good,...patch}));});
test('advisory findings do not claim ranking or indexing',()=>{const r=auditPage({...good,canonical:'https://other.example/',h1Count:2,robots:'none'});assert.deepEqual(r.findings.map(x=>x.id),['canonical_external','noindex','h1_multiple']);});

test('AI discoverability observations remain bounded and advisory',()=>{
 const r=auditPage({...good,requiresJavaScript:true,htmlBytes:1_200_000,structuredDataTypes:[],
  aiCrawlerRules:{GPTBot:'disallow',ClaudeBot:'allow','Google-Extended':'unknown'}});
 assert.deepEqual(r.findings.map(x=>x.id),['ai_js_dependency','ai_html_heavy','structured_data_missing','ai_crawler_blocked','ai_policy_mixed']);
 assert.equal(r.aiDiscoverability.score,null);
 assert.equal(r.aiDiscoverability.claim,'advisory_observations_only');
 assert.equal(r.aiDiscoverability.coverage,'bounded_caller_supplied_observations');
 assert.deepEqual(r.aiDiscoverability.observedStructuredDataTypes,[]);
 assert.equal(r.aiDiscoverability.observedCrawlerPolicies.GPTBot,'disallow');
});

test('AI observations can record machine-readable support without inventing a finding',()=>{
 const r=auditPage({...good,requiresJavaScript:false,htmlBytes:120000,
  structuredDataTypes:['Organization','Article','Organization'],
  aiCrawlerRules:{GPTBot:'allow',ClaudeBot:'allow'}});
 assert.deepEqual(r.findings,[]);
 assert.deepEqual(r.aiDiscoverability.observedStructuredDataTypes,['Organization','Article']);
});

test('owned-site audit refuses observations for another domain',()=>{
 const own=auditOwnedPage('example.com',good);assert.equal(own.siteDomain,'example.com');
 assert.throws(()=>auditOwnedPage('example.com',{...good,url:'https://evil.example.net/'}));
});
()=>{for(const patch of [{url:'file:///etc/passwd'},{status:0},{h1Count:-1},{viewport:'yes'},{title:null},{description:'x'.repeat(4097)},{requiresJavaScript:'yes'},{htmlBytes:-1},{htmlBytes:5_000_001},{structuredDataTypes:'Organization'},{structuredDataTypes:['bad schema type']},{aiCrawlerRules:{UnknownBot:'allow'}},{aiCrawlerRules:{GPTBot:'sometimes'}}])assert.throws(()=>auditPage({...good,...patch}));});
test('advisory findings do not claim ranking or indexing',()=>{const r=auditPage({...good,canonical:'https://other.example/',h1Count:2,robots:'none'});assert.deepEqual(r.findings.map(x=>x.id),['canonical_external','noindex','h1_multiple']);});

test('AI discoverability observations remain bounded and advisory',()=>{
 const r=auditPage({...good,requiresJavaScript:true,htmlBytes:1_200_000,structuredDataTypes:[],
  aiCrawlerRules:{GPTBot:'disallow',ClaudeBot:'allow','Google-Extended':'unknown'}});
 assert.deepEqual(r.findings.map(x=>x.id),['ai_js_dependency','ai_html_heavy','structured_data_missing','ai_crawler_blocked','ai_policy_mixed']);
 assert.equal(r.aiDiscoverability.score,null);
 assert.equal(r.aiDiscoverability.claim,'advisory_observations_only');
 assert.equal(r.aiDiscoverability.coverage,'bounded_caller_supplied_observations');
 assert.deepEqual(r.aiDiscoverability.observedStructuredDataTypes,[]);
 assert.equal(r.aiDiscoverability.observedCrawlerPolicies.GPTBot,'disallow');
});

test('AI observations can record machine-readable support without inventing a finding',()=>{
 const r=auditPage({...good,requiresJavaScript:false,htmlBytes:120000,
  structuredDataTypes:['Organization','Article','Organization'],
  aiCrawlerRules:{GPTBot:'allow',ClaudeBot:'allow'}});
 assert.deepEqual(r.findings,[]);
 assert.deepEqual(r.aiDiscoverability.observedStructuredDataTypes,['Organization','Article']);
});

test('owned-site audit refuses observations for another domain',()=>{
 const own=auditOwnedPage('example.com',good);assert.equal(own.siteDomain,'example.com');
 assert.throws(()=>auditOwnedPage('example.com',{...good,url:'https://evil.example.net/'}));
});
