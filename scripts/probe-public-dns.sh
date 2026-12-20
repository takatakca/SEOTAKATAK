#!/usr/bin/env bash
set -euo pipefail

zone=takatak.ca
host=seo.takatak.ca
names=("$host" "$zone" coolify.takatak.ca)
dns_options=(+time=4 +tries=1 +comments +question +answer +authority)

for resolver in local 8.8.8.8 1.1.1.1; do
  echo "RECURSIVE_RESOLVER=$resolver"
  resolver_args=()
  if [[ $resolver != local ]]; then
    resolver_args=("@$resolver")
  fi
  for name in "${names[@]}"; do
    for record in A AAAA CNAME; do
      dig "${resolver_args[@]}" "${dns_options[@]}" "$name" "$record" || true
    done
  done
done

# Confirm delegation at the .ca parent independently of the child apex NS answer.
dig "${dns_options[@]}" "$zone" NS || true
mapfile -t parents < <(dig +time=4 +tries=1 +short NS ca. | sort -u)
delegation=()
for parent in "${parents[@]}"; do
  echo "PARENT_AUTHORITY=$parent"
  answer=$(dig "@$parent" +norecurse "${dns_options[@]}" "$zone" NS || true)
  printf '%s\n' "$answer"
  mapfile -t -O "${#delegation[@]}" delegation < <(
    awk -v zone="$zone." 'tolower($1) == zone && $4 == "NS" { print tolower($5) }' <<< "$answer"
  )
done
if ((${#delegation[@]} == 0)); then
  echo 'PARENT_DELEGATION=unavailable'
fi
mapfile -t authorities < <(printf '%s\n' "${delegation[@]}" | awk 'NF' | sort -u)
for authority in "${authorities[@]}"; do
  echo "CHILD_AUTHORITY=$authority"
  dig "@$authority" +norecurse "${dns_options[@]}" "$zone" SOA || true
  dig "@$authority" +norecurse "${dns_options[@]}" "$zone" NS || true
  for name in "${names[@]}"; do
    for record in A AAAA CNAME; do
      dig "@$authority" +norecurse "${dns_options[@]}" "$name" "$record" || true
    done
  done
done

for candidate in 31.220.96.134 209.145.49.63; do
  echo "SNI_CANDIDATE=$candidate"
  # Certificate metadata is observational. The HTTPS requests below verify trust and hostname.
  timeout 12 openssl s_client -connect "$candidate:443" -servername "$host" -showcerts </dev/null 2>/dev/null |
    openssl x509 -noout -subject -issuer -dates -ext subjectAltName 2>/dev/null |
    sed 's/^/  /' || echo 'CERTIFICATE_METADATA=unavailable'

  for path in /health /ready /v1/sites; do
    if status=$(curl --disable --proto '=https' --silent --show-error --connect-timeout 5 --max-time 12 \
      --resolve "$host:443:$candidate" --output /dev/null --write-out '%{http_code}' "https://$host$path" 2>/dev/null); then
      echo "VERIFIED_TLS $path HTTP=$status"
    else
      echo "VERIFIED_TLS $path HTTP=unavailable"
    fi
  done
done
