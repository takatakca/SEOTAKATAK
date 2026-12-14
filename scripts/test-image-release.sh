#!/usr/bin/env bash
# Disposable CI image only; no published port, secrets, or external network.
set -euo pipefail
image=${1:?image required}
revision=${2:?revision required}
[[ "$image" == "seotakatak:ci" && "$revision" =~ ^[0-9a-f]{40}$ ]]
[[ "$(docker image inspect --format '{{ index .Config.Labels "org.opencontainers.image.revision" }}' "$image")" == "$revision" ]]
container=""
cleanup(){ if [[ -n "$container" ]]; then docker rm -f "$container" >/dev/null 2>&1 || true; fi; }
trap cleanup EXIT
run_case(){
  local expected=$1
  shift
  local args=(--network none --read-only --cap-drop ALL
    -e SEO_SUPABASE_URL=https://example.invalid
    -e SEO_SUPABASE_SERVICE_ROLE_KEY=synthetic-test-key
    -e SEOTAKATAK_SIGNING_KEY=synthetic-test-signing-key-at-least-32-bytes)
  if (( $# )); then args+=(-e "SOURCE_COMMIT=$1"); fi
  container=$(docker run -d "${args[@]}" "$image")
  docker exec "$container" node --input-type=module -e '
    import assert from "node:assert/strict";
    const expected=process.argv[1]==="null"?null:process.argv[1];
    let response;
    for(let i=0;i<30;i++){
      try{response=await fetch("http://127.0.0.1:3000/health",{signal:AbortSignal.timeout(500)});break;}
      catch{await new Promise(r=>setTimeout(r,100));}
    }
    assert.ok(response,"container health endpoint did not start");
    assert.equal(response.status,200);
    const body=await response.json();
    assert.equal(body.service,"seotakatak");
    assert.equal(body.release_sha,expected);
    const anon=await fetch("http://127.0.0.1:3000/v1/sites",{signal:AbortSignal.timeout(1000)});
    assert.equal(anon.status,401);
    assert.deepEqual(await anon.json(),{ok:false,error:"unauthorized"});
  ' "$expected"
  cleanup
  container=""
}
run_case "$revision"
run_case "$revision" "$revision"
if [[ "$revision" == "$(printf 'b%.0s' {1..40})" ]]; then
  wrong=$(printf 'c%.0s' {1..40})
else
  wrong=$(printf 'b%.0s' {1..40})
fi
run_case null "$wrong"
run_case null HEAD
echo "Docker image revision and runtime mismatch checks passed (4 cases, no external network)"
