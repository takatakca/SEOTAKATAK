#!/usr/bin/env bash
set -euo pipefail
# Disposable isolated integration fixture. No production configuration accepted.
network="seo-audit-http-ci-$$"
pg="seo-audit-pg-ci-$$"
gateway="seo-audit-pgrst-ci-$$"
secret="only-disposable-seo-ci-jwt-key-000000000000000000"
cleanup(){
 docker rm -f "$gateway" "$pg" >/dev/null 2>&1 || true
 docker network rm "$network" >/dev/null 2>&1 || true
}
trap cleanup EXIT
docker network create --internal "$network" >/dev/null
docker run -d --rm --network "$network" --name "$pg" -e POSTGRES_PASSWORD=fixture-only -e POSTGRES_DB=seo_ci postgres:16-alpine >/dev/null
ready=false
for n in $(seq 1 40); do
 if docker exec "$pg" psql -v ON_ERROR_STOP=1 -U postgres -d seo_ci -tAc 'SELECT 1' >/dev/null 2>&1; then ready=true;break;fi
 sleep 1
done
[[ "$ready" == true ]] || { echo "::error::Disposable PostgreSQL unavailable";exit 1; }
docker exec -i "$pg" psql -v ON_ERROR_STOP=1 -U postgres -d seo_ci <<'SQL' >/dev/null
CREATE ROLE anon NOLOGIN;
CREATE ROLE authenticated NOLOGIN;
CREATE ROLE service_role NOLOGIN BYPASSRLS;
CREATE ROLE authenticator NOINHERIT LOGIN PASSWORD 'fixture-only';
GRANT anon,authenticated,service_role TO authenticator;
GRANT USAGE ON SCHEMA public TO anon,authenticated,service_role;
SQL
for file in sql/0001_seo_core.sql sql/0002_domain_verification.sql sql/0003_brief_editorial_review.sql sql/0004_site_deletion_receipts.sql sql/0005_shared_rate_limits.sql sql/0006_audit_history.sql; do
 docker exec -i "$pg" psql -v ON_ERROR_STOP=1 -U postgres -d seo_ci < "$file" >/dev/null
done
docker exec -i "$pg" psql -v ON_ERROR_STOP=1 -U postgres -d seo_ci <<'SQL' >/dev/null
GRANT SELECT ON public.seo_sites,public.seo_opportunities,public.seo_prospects,public.seo_briefs,public.seo_site_deletion_receipts,public.seo_api_rate_buckets TO service_role;
GRANT UPDATE ON public.seo_sites TO service_role;
GRANT INSERT,UPDATE ON public.seo_api_rate_buckets TO service_role;
INSERT INTO public.seo_sites(id,tenant_id,domain,niche,market,verified_at,audit_dns_proof_hash,audit_dns_proof_at)
 VALUES('7d87a2c9-fb84-474a-8ccc-43d6fe47605e','7d87a2c9-fb84-474a-8ccc-43d6fe47605c','example.com','SEO tests','Canada',now(),repeat('a',64),now()),
 ('7d87a2c9-fb84-474a-8ccc-43d6fe476061','8d87a2c9-fb84-474a-8ccc-43d6fe47605d','example.net','SEO tests','Canada',now(),repeat('b',64),now());
SELECT public.seo_configure_audit_policy('7d87a2c9-fb84-474a-8ccc-43d6fe47605c','7d87a2c9-fb84-474a-8ccc-43d6fe47605e',30,24);
UPDATE public.seo_audit_policies SET next_due_at=now()-interval '1 minute';
SQL
# Gateway is reachable only from the runner loopback. No customer credentials.
docker run -d --rm --network "$network" --name "$gateway" -p 127.0.0.1::3000 \
 -e "PGRST_DB_URI=postgres://authenticator:fixture-only@$pg:5432/seo_ci" \
 -e PGRST_DB_SCHEMAS=public -e PGRST_DB_ANON_ROLE=anon \
 -e "PGRST_JWT_SECRET=$secret" postgrest/postgrest:v16.8 >/dev/null
address=$(docker port "$gateway" 3000/tcp)
[[ "$address" =~ ^127\.0\.0\.1:[0-9]+$ ]] || { echo "::error::Gateway not loopback-bound";exit 1; }
ready=false
for n in $(seq 1 40); do
 code=$(curl -s -o /dev/null --max-time 2 -w '%{http_code}' "http://$address/" || true)
 if [[ "$code" == 200 || "$code" == 401 || "$code" == 403 ]]; then ready=true;break;fi
 sleep 1
done
[[ "$ready" == true ]] || { echo "::error::Disposable PostgREST unavailable";docker logs "$gateway" 2>&1 | tail -15;exit 1; }
AUDIT_CI_GATEWAY="http://$address" AUDIT_CI_JWT_SECRET="$secret" node scripts/smoke-audit-postgrest.mjs
echo "Disposable PostgREST HTTP worker, readiness and tenant isolation PASS"
