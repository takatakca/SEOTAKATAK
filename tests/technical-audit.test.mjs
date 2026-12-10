import test from 'node:test';
import assert from 'node:assert/strict';
import {auditPage,auditOwnedPage} from '../src/technical-audit.mjs';
const good={url:'https://example.com/',status:200,title:'Example',description:'Example description',canonical:'/',robots:'index, follow',h1Count:1,imagesWithoutAlt:0,viewport:true};
test('clean observations and explicit provenance',()=>{const r=auditPage(good);assert.deepEqual(r.findings,[]);assert.equal(r.source,'caller_supplied_observations');});
test('reports observed issues',()=>{const r=auditPage({...good,url:'http://example.com/',status:404,title:'',description:'',canonical:'javascript:alert(1)',robots:'NOINDEX, follow',h1Count:0,imagesWithoutAlt:2,viewport:false});assert.deepEqual(r.findings.map(x=>x.id),['https','http_status','title_missing','description_missing','canonical_invalid','noindex','h1_missing','image_alt','viewport_missing']);});
test('rejects invalid or missing inputs',()=>{for(const patch of [{url:'file:///etc/passwd'},{status:0},{h1Count:-1},{viewport:'yes'},{title:null},{description:'x'.repeat(4097)}])assert.throws(()=>auditPage({...good,...patch}));});
test('advisory findings do not claim ranking or indexing',()=>{const r=auditPage({...good,canonical:'https://other.example/',h1Count:2,robots:'none'});assert.deepEqual(r.findings.map(x=>x.id),['canonical_external','noindex','h1_multiple']);});

test('owned-site audit refuses observations for another domain',()=>{
 const own=auditOwnedPage('example.com',good);assert.equal(own.siteDomain,'example.com');
 assert.throws(()=>auditOwnedPage('example.com',{...good,url:'https://evil.example.net/'}));
});
