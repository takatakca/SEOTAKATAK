import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';

const wanted='a'.repeat(40),wrong='b'.repeat(40);
const shell=`#!/usr/bin/env bash
output_file=""
endpoint=""
payload=""
while [[ $# -gt 0 ]]; do
 case "$1" in
  --data) payload="$2"; shift 2 ;;
  --output) output_file="$2"; shift 2 ;;
  https://*) endpoint="$1"; shift ;;
  *) shift ;;
 esac
done
case "$endpoint" in
 */api/v1/deploy)
   [[ -n "$output_file" ]] || exit 2
   echo '{"deployments":[{"resource_uuid":"resource12345","deployment_uuid":"deployment12345"}]}' > "$output_file"
   if [[ "$payload" != *cancel_previous* ]]; then echo 200; exit 0; fi
   echo "$MOCK_DEPLOY_STATUS" ;;
 */api/v1/deployments/deployment12345)
   if [[ -n "$MOCK_COOLIFY_STATUS_SEQUENCE" ]]; then
    count=0
    [[ -f "$MOCK_COOLIFY_POLL_FILE" ]] && count=$(cat "$MOCK_COOLIFY_POLL_FILE")
    count=$((count+1))
    echo "$count" > "$MOCK_COOLIFY_POLL_FILE"
    if (( count == 1 )); then
     printf '{"status":"queued"}'
    else
     printf '{"status":"%s"}' "$MOCK_COOLIFY_STATUS_SEQUENCE"
    fi
   else
    printf '{"status":"finished","commit":"%s"}' "$MOCK_COOLIFY_COMMIT"
   fi ;;
 */health) echo "$MOCK_HEALTH_BODY" > "$output_file"; echo 200 ;;
 */ready) echo "$MOCK_READY_BODY" > "$output_file"; echo 200 ;;
 */v1/sites) echo '{"ok":false,"error":"unauthorized"}' > "$output_file"; echo "$MOCK_PRIVATE_STATUS" ;;
 *) exit 22 ;;
esac
`;
function simulate(commit,settings={}){
 const tmp=mkdtempSync(join(tmpdir(),'seotakatak-ci-'));
 try{
  writeFileSync(join(tmp,'curl'),shell,{mode:0o700});
  writeFileSync(join(tmp,'sleep'),'#!/bin/sh\nexit 0\n',{mode:0o700});
  return spawnSync('bash',['scripts/deploy-coolify.sh'],{
   cwd:process.cwd(),encoding:'utf8',timeout:15000,
   env:{...process.env,PATH:tmp+':'+process.env.PATH,
    COOLIFY_API_URL:'https://coolify.example.test',
    COOLIFY_API_TOKEN:'DUMMY_TEST_TOKEN',
    COOLIFY_APP_UUID:'resource12345',
    SEOTAKATAK_HEALTH_URL:'https://seo.example.test',
    EXPECTED_COMMIT_SHA:wanted,
    MOCK_HEALTH_BODY:JSON.stringify({ok:true,service:'seotakatak',status:'ok',release_sha:wanted}),
    MOCK_READY_BODY:JSON.stringify({ok:true,status:'ready',database:'reachable',schema:'verified',release_sha:wanted}),
    MOCK_DEPLOY_STATUS:'200',MOCK_PRIVATE_STATUS:'401',MOCK_COOLIFY_COMMIT:commit,MOCK_COOLIFY_POLL_FILE:join(tmp,'polls'),MOCK_COOLIFY_STATUS_SEQUENCE:'',...settings}
  });
 }finally{rmSync(tmp,{recursive:true,force:true});}
}
test('Coolify deploy verifies exact SHA and database-ready HTTP probe',()=>{
 const result=simulate(wanted);
 assert.equal(result.status,0,result.stderr);
 assert.match(result.stdout,/production ready/);
});
test('completed deployment of different SHA fails closed',()=>{
 const result=simulate(wrong);
 assert.notEqual(result.status,0);
 assert.match(result.stdout+result.stderr,/does not match/);
});
test('missing production URL fails before network',()=>{
 const result=simulate(wanted,{COOLIFY_API_URL:''});
 assert.notEqual(result.status,0);
 assert.match(result.stdout+result.stderr,/Missing production setting/);
});

test('release rejects a partial readiness payload and an unexpected anonymous status',()=>{
 for(const settings of [
  {MOCK_READY_BODY:JSON.stringify({ok:true,status:'ready',database:'reachable',release_sha:wanted})},
  {MOCK_PRIVATE_STATUS:'200'},
 ]){
  const result=simulate(wanted,settings);
  assert.equal(result.status,1,result.stderr);
  assert.match(result.stdout,/failed its health/);
 }
});
test('preflight lists every missing setting without contacting Coolify',()=>{
 const result=simulate(wanted,{COOLIFY_API_URL:'',COOLIFY_APP_UUID:'',COOLIFY_API_TOKEN:''});
 assert.equal(result.status,1);
 for(const name of ['COOLIFY_API_URL','COOLIFY_APP_UUID','COOLIFY_API_TOKEN'])
  assert.ok(result.stdout.includes('Missing production setting: '+name));
});

test('only 400 or 422 allows retry with the legacy deployment payload',()=>{
 for(const code of ['400','422']){
  const result=simulate(wanted,{MOCK_DEPLOY_STATUS:code});
  assert.equal(result.status,0,result.stderr);
  assert.match(result.stdout,/retrying with the legacy deploy payload/);
 }
 for(const code of ['401','403','429','500','504']){
  const result=simulate(wanted,{MOCK_DEPLOY_STATUS:code});
  assert.equal(result.status,1);
  assert.ok(result.stdout.includes('failed with HTTP '+code));
  assert.doesNotMatch(result.stdout,/retrying|production ready/);
 }
});

test('Coolify user-cancelled deployment is terminal after a queued response',()=>{
 for(const status of ['cancelled-by-user','canceled-by-user']){
  const result=simulate(wanted,{MOCK_COOLIFY_STATUS_SEQUENCE:status});
  assert.equal(result.status,1,result.stderr);
  assert.match(result.stdout,/Awaiting Coolify deployment \(1\/60\): queued/);
  assert.ok(result.stdout.includes('Deployment failed: '+status));
  assert.doesNotMatch(result.stdout,/Awaiting Coolify deployment \(2\/60\)/);
 }
});

test('a successful control-plane record cannot mask a stale or unversioned public response',()=>{
 const health={ok:true,service:'seotakatak',status:'ok'};
 const ready={ok:true,status:'ready',database:'reachable',schema:'verified'};
 for(const settings of [
  {MOCK_HEALTH_BODY:JSON.stringify(health)},
  {MOCK_HEALTH_BODY:JSON.stringify({...health,release_sha:wrong})},
  {MOCK_READY_BODY:JSON.stringify({...ready,release_sha:wrong})},
  {MOCK_READY_BODY:JSON.stringify({...ready,release_sha:null})},
 ]){
  const result=simulate(wanted,settings);
  assert.equal(result.status,1,result.stderr);
  assert.match(result.stderr,/failed response or revision check/);
  assert.doesNotMatch(result.stdout,/production ready/);
 }
});
