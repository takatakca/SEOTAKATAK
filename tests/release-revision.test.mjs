import test from 'node:test';
import assert from 'node:assert/strict';
import {resolveReleaseSha} from '../src/release-revision.mjs';

const actual='a'.repeat(40),other='b'.repeat(40);
const prod=(buildRevision,runtimeRevision)=>resolveReleaseSha({production:true,buildRevision,runtimeRevision});
test('production revision is derived from the image and cannot be relabelled at runtime',()=>{
 assert.equal(prod(actual,actual.toUpperCase()),actual);
 assert.equal(prod(actual,undefined),actual);
 for(const runtime of [other,'HEAD','',null,actual+'\n'])assert.equal(prod(actual,runtime),null);
});
test('production never accepts a runtime-only or malformed image revision',()=>{
 for(const built of [undefined,null,'','HEAD','a'.repeat(39),actual+'\n'])assert.equal(prod(built,actual),null);
});
test('nonproduction source execution preserves existing revision behavior',()=>{
 assert.equal(resolveReleaseSha({runtimeRevision:other,buildRevision:actual}),other);
 assert.equal(resolveReleaseSha({runtimeRevision:'HEAD',buildRevision:actual}),null);
 assert.equal(resolveReleaseSha({buildRevision:actual}),null);
});
