#!/usr/bin/env bash
# One anonymous, read-only pass. No Coolify credentials or deployment request.
set -euo pipefail
origin=${SEOTAKATAK_HEALTH_URL:-}
expected=${EXPECTED_COMMIT_SHA:-}
if [[ ! "$origin" =~ ^https://[a-zA-Z0-9.-]+(:[0-9]+)?/?$ || ! "$expected" =~ ^[0-9a-fA-F]{40}$ ]]; then
  echo "::error::Set SEOTAKATAK_HEALTH_URL to an HTTPS origin and EXPECTED_COMMIT_SHA to the full Git SHA." >&2
  exit 2
fi
body=$(mktemp)
trap 'rm -f "$body"' EXIT
probe() {
  local path=$1 code=$2 predicate=$3 status
  : > "$body"
  status=$(curl --disable --silent --show-error --max-time 12 --max-filesize 8192 \
    --header 'Cache-Control: no-cache' --output "$body" --write-out '%{http_code}' "${origin%/}$path") || {
    echo "$path transport failure" >&2
    return 1
  }
  if [[ "$status" != "$code" ]]; then
    echo "$path HTTP $status (expected $code)" >&2
    return 1
  fi
  if ! jq -es --arg sha "${expected,,}" "length == 1 and (.[0] | $predicate)" "$body" >/dev/null 2>&1; then
    echo "$path HTTP $status failed response or revision check" >&2
    return 1
  fi
}
probe /health 200 '.ok == true and .service == "seotakatak" and .status == "ok" and .release_sha == $sha'
probe /ready 200 '.ok == true and .status == "ready" and .database == "reachable" and .schema == "verified" and .release_sha == $sha'
probe /v1/sites 401 '.ok == false and .error == "unauthorized"'
echo "Public checks passed for ${expected,,} (/health 200, /ready 200, /v1/sites 401)."
