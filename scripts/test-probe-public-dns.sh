#!/usr/bin/env bash
set -euo pipefail

probe=$(dirname -- "$0")/probe-public-dns.sh
bash -n "$probe"
fixture=$(mktemp -d)
trap 'rm -rf "$fixture"' EXIT
export PROBE_FIXTURE_LOG="$fixture/requests"

cat > "$fixture/commands.bash" <<'STUB'
dig() {
  printf 'dig %s\n' "$*" >> "$PROBE_FIXTURE_LOG"
  case "$*" in
    *'+short NS ca.') echo 'parent.example.invalid.' ;;
    '@parent.example.invalid.'*' takatak.ca NS')
      echo 'takatak.ca. 60 IN NS delegated.example.invalid.' ;;
    *) printf '%s\n' 'DNS fixture answer' ;;
  esac
}

timeout() {
  [[ $1 == 12 && $2 == openssl ]] || return 90
  shift
  "$@"
}

openssl() {
  printf 'openssl %s\n' "$*" >> "$PROBE_FIXTURE_LOG"
  if [[ $1 == s_client ]]; then
    echo 'fixture certificate'
  else
    cat >/dev/null
    echo 'issuer=fixture'
  fi
}

curl() {
  printf 'curl %s\n' "$*" >> "$PROBE_FIXTURE_LOG"
  case "$*" in
    *'--insecure'*|*' -k '*|*'--header'*|*'--request'*|*'--data'*) return 9 ;;
    *'31.220.96.134'*' https://seo.takatak.ca/health') printf '200' ;;
    *'31.220.96.134'*' https://seo.takatak.ca/ready') printf '503' ;;
    *'31.220.96.134'*' https://seo.takatak.ca/v1/sites') printf '401' ;;
    *'209.145.49.63'*' https://seo.takatak.ca/'*) printf '000'; return 60 ;;
    *) return 9 ;;
  esac
}
STUB
BASH_ENV="$fixture/commands.bash" bash "$probe" > "$fixture/output"

grep -Fq 'PARENT_AUTHORITY=parent.example.invalid.' "$fixture/output"
grep -Fq 'CHILD_AUTHORITY=delegated.example.invalid.' "$fixture/output"
grep -Fq 'dig @delegated.example.invalid. +norecurse' "$PROBE_FIXTURE_LOG"
grep -Fq 'openssl s_client -connect 31.220.96.134:443 -servername seo.takatak.ca' "$PROBE_FIXTURE_LOG"
grep -Fxq 'VERIFIED_TLS /health HTTP=200' "$fixture/output"
grep -Fxq 'VERIFIED_TLS /ready HTTP=503' "$fixture/output"
grep -Fxq 'VERIFIED_TLS /v1/sites HTTP=401' "$fixture/output"
[[ $(grep -Fc 'HTTP=unavailable' "$fixture/output") == 3 ]]
[[ $(grep -c "^curl --disable --proto =https" "$PROBE_FIXTURE_LOG") == 6 ]]
! grep -Eq '^curl .* (-(k|H|X|d)|--(insecure|header|request|data))([[:space:]]|=)' "$PROBE_FIXTURE_LOG"
echo 'Public DNS/SNI fixtures passed without network'
