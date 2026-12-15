#!/usr/bin/env bash
set -euo pipefail
mode="${1:-backend}"
if [[ "$mode" != "backend" && "$mode" != "--interrepo" ]]; then
 echo "::error::Unknown audit PostgREST test mode: $mode" >&2
 exit 2
fi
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
# Keep the internal network, publish NO host port. The test client shares
# the disposable gateway's network namespace and can only reach it locally.
docker run -d --rm --network "$network" --name "$gateway" \
 -e "PGRST_DB_URI=postgres://authenticator:fixture-only@$pg:5432/seo_ci" \
 -e PGRST_DB_SCHEMAS=public -e PGRST_DB_ANON_ROLE=anon \
 -e "PGRST_JWT_SECRET=$secret" postgrest/postgrest:v16.8 >/dev/null
if ! docker run --rm --network "container:$gateway" --read-only \
 -v "$PWD:/repo:ro" -w /repo \
 -e AUDIT_CI_GATEWAY=http://127.0.0.1:3000 -e "AUDIT_CI_JWT_SECRET=$secret" \
 node:22-alpine node scripts/smoke-audit-postgrest.mjs; then
 echo "::error::Disposable PostgREST HTTP integration failed"
 docker logs "$gateway" 2>&1 | tail -15
 exit 1
fi
echo "Disposable PostgREST HTTP worker, readiness and tenant isolation PASS"

if [[ "$mode" == "--interrepo" ]]; then
 : "${V1_REPO_ROOT:?V1_REPO_ROOT must point to the V1 checkout}"
 [[ -f "$V1_REPO_ROOT/scripts/seotakatak-interrepo-tests.ts" ]] || {
  echo "::error::V1 inter-repo test script is missing" >&2; exit 1;
 }
 [[ -f "$V1_REPO_ROOT/node_modules/tsx/package.json" ]] || {
  echo "::error::V1 npm dependencies (tsx) are not installed" >&2; exit 1;
 }
 docker exec -i "$pg" psql -v ON_ERROR_STOP=1 -U postgres -d seo_ci <<'SQL' >/dev/null
WITH fixtures AS (
 SELECT n,
  CASE WHEN n<=99 THEN '7d87a2c9-fb84-474a-8ccc-43d6fe47605c'::uuid
       ELSE '8d87a2c9-fb84-474a-8ccc-43d6fe47605d'::uuid END AS tenant_id,
  CASE WHEN n<=99 THEN '7d87a2c9-fb84-474a-8ccc-43d6fe47605e'::uuid
       ELSE '7d87a2c9-fb84-474a-8ccc-43d6fe476061'::uuid END AS site_id,
  CASE WHEN n<=99 THEN 'example.com' ELSE 'example.net' END AS domain
 FROM generate_series(1,102) AS n
)
INSERT INTO public.seo_audit_snapshots
 (tenant_id,site_id,request_id,captured_at,expires_at,report)
SELECT tenant_id,site_id,gen_random_uuid(),now()-(n||' minutes')::interval,
 now()+interval '30 days',
 jsonb_build_object(
  'version',1,'source','caller_supplied_observations',
  'coverage','bounded_page_samples','independentlyFetched',false,
  'siteDomain',domain,
  'pages',jsonb_build_array(jsonb_build_object(
   'id',0,'url','https://'||domain||'/','status',200)),
  'issues','[]'::jsonb,
  'links',jsonb_build_object('linkSources',0,'checkedLinks',0,
   'unsampledLinks',0,'brokenLinks','[]'::jsonb),
  'comparison',null,'note','synthetic inter-repo fixture'
 )
FROM fixtures;

INSERT INTO public.seo_audit_snapshots
 (id,tenant_id,site_id,request_id,captured_at,expires_at,report)
VALUES(
 '10000000-0000-4000-8000-000000000001',
 '7d87a2c9-fb84-474a-8ccc-43d6fe47605c',
 '7d87a2c9-fb84-474a-8ccc-43d6fe47605e',
 '10000000-0000-4000-8000-000000000002',
 now()-interval '31 days',now()-interval '1 day',
 jsonb_build_object(
  'version',1,'source','caller_supplied_observations',
  'coverage','bounded_page_samples','independentlyFetched',false,
  'siteDomain','example.com',
  'pages',jsonb_build_array(jsonb_build_object(
   'id',0,'url','https://example.com/','status',200)),
  'issues','[]'::jsonb,
  'links',jsonb_build_object('linkSources',0,'checkedLinks',0,
   'unsampledLinks',0,'brokenLinks','[]'::jsonb),
  'comparison',null,'note','expired synthetic fixture'
 )
);
SQL
 echo "Starting SEO HTTP dispatch + V1 signed bridge against disposable PostgREST"
 docker run --rm --network "container:$gateway" --read-only \
  --tmpfs /tmp:rw,nosuid,nodev,size=96m \
  -v "$PWD:/seo:ro" -v "$V1_REPO_ROOT:/v1:ro" -w /v1 \
  -e SEO_REPO_ROOT=/seo -e SEO_CI_GATEWAY=http://127.0.0.1:3000 \
  -e SEO_CI_JWT_SECRET="$secret" \
  node:22-bookworm-slim \
  node --require ./scripts/register-server-only.cjs --import tsx scripts/seotakatak-interrepo-tests.ts
 echo "SEOTAKATAK ↔ V1 inter-repo HTTP integration PASS"
fi
