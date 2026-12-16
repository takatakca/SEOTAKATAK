#!/usr/bin/env bash
set -euo pipefail
root=$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
# Extract the actual inline shell blocks, not a duplicated gate.
awk '/name: Require exact main SHA and successful push CI/{found=1} found && /run: \|/{run=1;next} run && /^  deploy:/{exit} run && /^          /{print substr($0,11)}' "$root/.github/workflows/deploy.yml" > "$tmp/qualify"
awk '/name: Recheck current main after environment approval/{found=1} found && /run: \|/{run=1;next} run && /name: Deploy through Coolify/{exit} run && /^          /{print substr($0,11)}' "$root/.github/workflows/deploy.yml" > "$tmp/recheck"
[[ -s "$tmp/qualify" && -s "$tmp/recheck" ]]
bash -n "$tmp/qualify"; bash -n "$tmp/recheck"
cat > "$tmp/gh" <<'MOCK'
#!/usr/bin/env bash
set -euo pipefail
case "$*" in
  *git/ref/heads/main*) [[ "${MOCK_REF_FAIL:-0}" == 0 ]] || exit 1; printf '%s\n' "$MOCK_MAIN";;
  *actions/workflows/ci.yml/runs*) [[ "${MOCK_CI_FAIL:-0}" == 0 ]] || exit 1; printf '%s\n' "$MOCK_RUNS";;
  *) exit 99;;
esac
MOCK
chmod +x "$tmp/gh"
export PATH="$tmp:$PATH"
export GITHUB_REPOSITORY=synthetic/example GITHUB_REF=refs/heads/main
export EXPECTED_SHA=aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
export GITHUB_SHA="$EXPECTED_SHA" MOCK_MAIN="$EXPECTED_SHA"
good=$(jq -nc --arg sha "$EXPECTED_SHA" '{workflow_runs:[{head_sha:$sha,head_branch:"main",event:"push",conclusion:"success",status:"completed",id:123}]}')
export MOCK_RUNS="$good"
count=0
check(){
  local label="$1" expected="$2" script="$3"; shift 3
  local result=0
  env "$@" bash "$tmp/$script" >/dev/null 2>&1 || result=$?
  if [[ "$expected" == pass && "$result" != 0 || "$expected" == reject && "$result" == 0 ]]; then
    echo "FAIL $label (exit $result)" >&2; exit 1
  fi
  count=$((count+1)); echo "PASS $label"
}
check valid pass qualify
check wrong-ref reject qualify GITHUB_REF=refs/heads/feature
check invalid-sha reject qualify EXPECTED_SHA=short
check sha-mismatch reject qualify GITHUB_SHA=bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb
check main-advanced reject qualify MOCK_MAIN=bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb
check ref-api-failure reject qualify MOCK_REF_FAIL=1
check ci-api-failure reject qualify MOCK_CI_FAIL=1
check no-runs reject qualify 'MOCK_RUNS={"workflow_runs":[]}'
check malformed-json reject qualify MOCK_RUNS=invalid
for field in 'head_sha="wrong"' 'head_branch="feature"' 'event="pull_request"' 'conclusion="failure"' 'conclusion="cancelled"' 'conclusion="skipped"' 'status="in_progress"' 'id=null' 'id=0' 'id="123"'; do
  bad=$(jq ".workflow_runs[0].$field" <<<"$good")
  check "$field" reject qualify "MOCK_RUNS=$bad"
done
check recheck-valid pass recheck
check recheck-advanced reject recheck MOCK_MAIN=bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb
check recheck-wrong-ref reject recheck GITHUB_REF=refs/heads/feature
check recheck-ref-api-failure reject recheck MOCK_REF_FAIL=1
check recheck-sha-mismatch reject recheck GITHUB_SHA=bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb
echo "$count release gate cases passed"
