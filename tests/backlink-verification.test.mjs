import test from 'node:test';
import assert from 'node:assert/strict';
import {verifyBacklinkObservation,createBacklinkVerifier,isPublicAddress,BacklinkVerificationError} from '../src/backlink-verification.mjs';
const observation={sourceUrl:'https://publisher.example/story',targetUrl:'https://takatak.ca/guide',status:200,contentType:'text/html; charset=utf-8',links:[{href:'https://takatak.ca/guide',rel:'nofollow ugc',anchor:'Guide'}]};
test('records observed external backlink evidence without claiming earned verification',()=>{const r=verifyBacklinkObservation('takatak.ca',observation);assert.equal(r.linkObserved,true);assert.equal(r.matchedLinks,1);assert.equal(r.rel.nofollow,true);assert.equal(r.rel.ugc,true);assert.equal(r.independentlyFetched,false);assert.equal(r.earnedBacklinkVerified,false);});
test('requires an external HTTPS source and owned HTTPS target',()=>{assert.throws(()=>verifyBacklinkObservation('takatak.ca',{...observation,sourceUrl:'https://blog.takatak.ca/post'}));assert.throws(()=>verifyBacklinkObservation('takatak.ca',{...observation,targetUrl:'https://evil.example/'}));assert.throws(()=>verifyBacklinkObservation('takatak.ca',{...observation,sourceUrl:'http://publisher.example/story'}));});
test('non-html or failing source cannot count as observed backlink',()=>{assert.equal(verifyBacklinkObservation('takatak.ca',{...observation,status:404}).linkObserved,false);assert.equal(verifyBacklinkObservation('takatak.ca',{...observation,contentType:'application/pdf'}).linkObserved,false);});
test('bounds supplied evidence and ignores unsafe href schemes',()=>{assert.throws(()=>verifyBacklinkObservation('takatak.ca',{...observation,links:Array.from({length:201},()=>({href:'https://takatak.ca/guide'}))}));const r=verifyBacklinkObservation('takatak.ca',{...observation,links:[{href:'javascript:alert(1)',rel:''}]});assert.equal(r.linkObserved,false);});

test('public-address guard blocks loopback, private and documentation ranges',()=>{
 for(const ip of ['127.0.0.1','10.0.0.1','169.254.169.254','192.168.1.2','203.0.113.4','::1','fc00::1','2001:db8::1'])assert.equal(isPublicAddress(ip),false,ip);
 assert.equal(isPublicAddress('93.184.216.34'),true);
 assert.equal(isPublicAddress('2606:2800:220:1:248:1893:25c8:1946'),true);
});
test('independent verifier follows bounded public redirects and detects the link',async()=>{
 const calls=[];
 const verify=createBacklinkVerifier({
  resolveHost:async()=>[{address:'93.184.216.34',family:4}],
  transport:async url=>{calls.push(url.toString());return calls.length===1?
   {status:302,headers:{location:'https://publisher.example/final'},body:''}:
   {status:200,headers:{'content-type':'text/html; charset=utf-8'},body:'<a rel="nofollow sponsored" href="https://takatak.ca/guide">Guide</a>'};}
 });
 const r=await verify('takatak.ca',{sourceUrl:'https://publisher.example/start',targetUrl:'https://takatak.ca/guide'});
 assert.equal(r.independentlyFetched,true);assert.equal(r.backlinkVerified,true);assert.equal(r.earnedBacklinkVerified,false);assert.equal(r.redirects,1);assert.equal(r.rel.sponsored,true);assert.equal(calls.length,2);
});
test('independent verifier rejects private DNS targets before transport',async()=>{
 let transported=false;
 const verify=createBacklinkVerifier({resolveHost:async()=>[{address:'127.0.0.1',family:4}],transport:async()=>{transported=true;}});
 await assert.rejects(()=>verify('takatak.ca',{sourceUrl:'https://publisher.example/',targetUrl:'https://takatak.ca/'}),error=>error instanceof BacklinkVerificationError&&error.kind==='unsafe_source');
 assert.equal(transported,false);
});
test('independent verifier blocks redirect chains into private hosts',async()=>{
 const verify=createBacklinkVerifier({
  resolveHost:async host=>host==='publisher.example'?[{address:'93.184.216.34',family:4}]:[{address:'169.254.169.254',family:4}],
  transport:async()=>({status:302,headers:{location:'https://metadata.example/latest'},body:''})
 });
 await assert.rejects(()=>verify('takatak.ca',{sourceUrl:'https://publisher.example/',targetUrl:'https://takatak.ca/'}),error=>error instanceof BacklinkVerificationError&&error.kind==='unsafe_source');
});
