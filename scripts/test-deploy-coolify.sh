#!/usr/bin/env bash
set -euo pipefail
repo_root=$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT

cat > "$tmp/curl" <<'MOCK_CURL'
#!/usr/bin/env bash
set -euo pipefail
out="" data="" url="" method="GET"
args=("$@")
for ((i=0;i<${#args[@]};i++)); do
  case "${args[$i]}" in
    --output) out="${args[$((i+1))]}";;
    --data) data="${args[$((i+1))]}";;
    -X) method="${args[$((i+1))]}";;
    http*) url="${args[$i]}";;
  esac
done
if [[ "$method" == "POST" && "$url" == */api/v1/deploy ]]; then
  printf '%s\n' "$data" >> "${MOCK_PAYLOAD_LOG:?}"
  if [[ "$data" == *cancel_previous* ]]; then
    [[ -n "$out" ]] && printf '{"message":"unsupported"}' > "$out"
    printf '422'
  else
    [[ -n "$out" ]] && printf '{"deployments":[{"resource_uuid":"app123456","deployment_uuid":"dep123456"}]}' > "$out"
    printf '200'
  fi
  exit 0
fi
if [[ "$url" == */api/v1/deployments/dep123456 ]]; then
  n=0
  [[ -f "${MOCK_STATE_FILE:?}" ]] && n=$(cat "$MOCK_STATE_FILE")
  n=$((n+1))
  echo "$n" > "$MOCK_STATE_FILE"
  if (( n < 2 )); then
    printf '{"status":"queued"}'
  else
    printf '{"status":"finished","commit":"aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"}'
  fi
  exit 0
fi
case "$url" in
  */health) body='{"ok":true,"release_sha":"aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa","service":"seotakatak","status":"ok"}'; code=200;;
  */ready) body='{"ok":true,"release_sha":"aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa","status":"ready","database":"reachable","schema":"verified"}'; code=200;;
  */v1/sites) body='{"ok":false,"error":"unauthorized"}'; code=401;;
  *) echo "unexpected URL: $url" >&2; exit 2;;
esac
[[ -n "$out" ]] && printf '%s' "$body" > "$out"
printf '%s' "$code"
MOCK_CURL
chmod +x "$tmp/curl"

cat > "$tmp/sleep" <<'MOCK_SLEEP'
#!/usr/bin/env bash
exit 0
MOCK_SLEEP
chmod +x "$tmp/sleep"

export PATH="$tmp:$PATH"
export MOCK_STATE_FILE="$tmp/state"
export MOCK_PAYLOAD_LOG="$tmp/payloads"

output=$(
  COOLIFY_API_URL=https://coolify.example \
  COOLIFY_API_TOKEN=synthetic-token \
  COOLIFY_APP_UUID=app123456 \
  SEOTAKATAK_HEALTH_URL=https://seo.example \
  EXPECTED_COMMIT_SHA=aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa \
  bash "$repo_root/scripts/deploy-coolify.sh" 2>&1
)

grep -F '"cancel_previous":"queued"' "$MOCK_PAYLOAD_LOG" >/dev/null
grep -F '"force":false}' "$MOCK_PAYLOAD_LOG" >/dev/null
grep -F 'retrying with the legacy deploy payload' <<<"$output" >/dev/null
grep -F 'Awaiting Coolify deployment (1/60): queued' <<<"$output" >/dev/null
grep -F 'SEOTAKATAK production ready.' <<<"$output" >/dev/null
echo "deploy-coolify queue/fallback smoke passed"
