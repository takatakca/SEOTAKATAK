#!/usr/bin/env bash
set -euo pipefail
missing=false
for required in COOLIFY_API_URL COOLIFY_API_TOKEN COOLIFY_APP_UUID SEOTAKATAK_HEALTH_URL EXPECTED_COMMIT_SHA; do
  if [[ -z "${!required:-}" ]]; then
    echo "::error::Missing production setting: $required"
    missing=true
  fi
done
if [[ "$missing" == true ]]; then exit 1; fi
if [[ ! "$COOLIFY_API_URL" =~ ^https://[a-zA-Z0-9.-]+(:[0-9]+)?/?$ ]] || [[ ! "$SEOTAKATAK_HEALTH_URL" =~ ^https://[a-zA-Z0-9.-]+(:[0-9]+)?/?$ ]]; then
  echo "::error::Trusted HTTPS origins required, without credentials or paths."
  exit 1
fi
if [[ ! "$COOLIFY_APP_UUID" =~ ^[a-zA-Z0-9_-]{8,100}$ ]]; then
  echo "::error::Invalid Coolify resource UUID."
  exit 1
fi
if [[ ! "$EXPECTED_COMMIT_SHA" =~ ^[a-fA-F0-9]{40}$ ]]; then
  echo "::error::Expected release commit must be a complete 40-character Git SHA."
  exit 1
fi
COOLIFY_API_URL="${COOLIFY_API_URL%/}"
SEOTAKATAK_HEALTH_URL="${SEOTAKATAK_HEALTH_URL%/}"

deploy_body=$(mktemp)
probe_body=""
trap 'rm -f "$deploy_body" "${probe_body:-}"' EXIT

request_deployment() {
  local payload=$1 status
  status=$(curl --silent --show-error --max-time 25 \
    --output "$deploy_body" --write-out '%{http_code}' \
    -X POST "$COOLIFY_API_URL/api/v1/deploy" \
    -H "Authorization: Bearer $COOLIFY_API_TOKEN" -H "Content-Type: application/json" \
    --data "$payload") || return 1
  printf '%s' "$status"
}

payload=$(printf '{"uuid":"%s","force":false,"cancel_previous":"queued"}' "$COOLIFY_APP_UUID")
deploy_status=$(request_deployment "$payload") || {
  echo "::error::Coolify deployment request failed at transport level."
  exit 1
}
if [[ "$deploy_status" == "400" || "$deploy_status" == "422" ]]; then
  echo "::warning::Coolify rejected queued-deployment cancellation; retrying with the legacy deploy payload."
  payload=$(printf '{"uuid":"%s","force":false}' "$COOLIFY_APP_UUID")
  deploy_status=$(request_deployment "$payload") || {
    echo "::error::Coolify legacy deployment request failed at transport level."
    exit 1
  }
fi
if [[ ! "$deploy_status" =~ ^2[0-9][0-9]$ ]]; then
  echo "::error::Coolify deployment request failed with HTTP $deploy_status."
  exit 1
fi
response=$(cat "$deploy_body")
deployment_uuid=$(printf '%s' "$response" | jq -er --arg resource "$COOLIFY_APP_UUID" \
  '[.deployments[]? | select(.resource_uuid == $resource) | .deployment_uuid] | first // empty') || {
  echo "::error::Coolify did not queue the requested app deployment."
  exit 1
}
if [[ ! "$deployment_uuid" =~ ^[a-zA-Z0-9_-]{8,100}$ ]]; then
  echo "::error::Unexpected deployment UUID."
  exit 1
fi

complete=false
for attempt in $(seq 1 60); do
  response=$(curl --fail --silent --show-error --max-time 25 \
    -H "Authorization: Bearer $COOLIFY_API_TOKEN" \
    "$COOLIFY_API_URL/api/v1/deployments/$deployment_uuid") || {
    sleep 12
    continue
  }
  status=$(printf '%s' "$response" | jq -r '.status // "unknown"')
  case "$status" in
    finished|success)
      deployed_commit=$(printf '%s' "$response" | jq -r '.commit // empty')
      if [[ "$deployed_commit" != "$EXPECTED_COMMIT_SHA" ]]; then
        echo "::error::Coolify deployed commit does not match the CI-verified SHA (or commit metadata is missing)."
        exit 1
      fi
      complete=true
      break
      ;;
    failed|error|cancelled|canceled|cancelled-by-user|canceled-by-user) echo "::error::Deployment failed: $status";exit 1;;
    *) echo "Awaiting Coolify deployment ($attempt/60): $status";sleep 12;;
  esac
done
if [[ "$complete" != true ]]; then
  echo "::error::Coolify did not complete within verification window."
  exit 1
fi
probe_body=$(mktemp)
probe() {
  local path=$1 expected=$2 predicate=$3 status
  status=$(curl --silent --show-error --max-time 12 --max-filesize 8192 \
    --output "$probe_body" --write-out '%{http_code}' "$SEOTAKATAK_HEALTH_URL$path") || return 1
  [[ "$status" == "$expected" ]] && jq -es "length == 1 and (.[0] | $predicate)" "$probe_body" >/dev/null 2>&1
}
for attempt in $(seq 1 12); do
  if probe /health 200 '.ok == true and .service == "seotakatak" and .status == "ok"' &&
     probe /ready 200 '.ok == true and .status == "ready" and .database == "reachable" and .schema == "verified"' &&
     probe /v1/sites 401 '.ok == false and .error == "unauthorized"'; then
    echo "SEOTAKATAK production ready. Verified /health (200), /ready (200) and anonymous /v1/sites (401)."
    exit 0
  fi
  sleep 5
done
echo "::error::The production origin failed its health, database readiness or anonymous-access check."
exit 1
