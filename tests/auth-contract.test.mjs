import test from 'node:test';
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { issueToken, verifyBearer } from '../src/auth.mjs';

const key = 'synthetic-test-signing-key-at-least-32-chars';
const tenantId = '11111111-1111-4111-8111-111111111111';
const claims = {tenantId, subject:'synthetic', now:1000};
const sign = (payload) => {
 const header = Buffer.from(JSON.stringify({alg:'HS256',typ:'JWT'})).toString('base64url');
 const body = Buffer.from(JSON.stringify(payload)).toString('base64url');
 const data = header+'.'+body;
 return 'Bearer '+data+'.'+createHmac('sha256',key).update(data).digest('base64url');
};

test('issuer rejects overlong subject and too many allowed permissions',()=>{
 assert.throws(()=>issueToken({...claims,subject:'x'.repeat(129)},key));
 assert.throws(()=>issueToken({...claims,permissions:Array(4).fill('seo:view')},key));
});
test('issuer rejects non-string tenant or merchant identifiers',()=>{
 assert.throws(()=>issueToken({...claims,tenantId:[tenantId]},key));
 assert.throws(()=>issueToken({...claims,merchantAccountId:123,permissions:['seo:import']},key));
});
test('issuer rejects invalid clock values and unsafe expiration',()=>{
 for(const now of [NaN,Infinity,1000.5,'1000',Number.MAX_SAFE_INTEGER])
  assert.throws(()=>issueToken({...claims,now},key));
});
test('valid boundary values round-trip, including string merchant ID',()=>{
 const token=issueToken({...claims,subject:'x'.repeat(128),permissions:['seo:view','seo:manage','seo:import'],merchantAccountId:'123'},key);
 assert.equal(verifyBearer('Bearer '+token,key,1001).merchantAccountId,'123');
 assert.equal(verifyBearer('Bearer '+token,key,1060),null);
});
test('verifier rejects signed tenant arrays and noncanonical signature encoding',()=>{
 const payload={iss:'takatak-v1',aud:'seotakatak',sub:'synthetic',tenant_id:[tenantId],permissions:['seo:view'],iat:1000,exp:1060};
 assert.equal(verifyBearer(sign(payload),key,1001),null);
 const token=issueToken(claims,key);
 const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
 const final=alphabet.indexOf(token.at(-1));
 const alternate=token.slice(0,-1)+alphabet[final|1];
 assert.notEqual(alternate,token);
 assert.equal(verifyBearer('Bearer '+alternate,key,1001),null);
});
