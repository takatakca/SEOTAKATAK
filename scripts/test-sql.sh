#!/usr/bin/env bash
set -euo pipefail
name="seotakatak-schema-ci"
docker run -d --rm --name "$name" -e POSTGRES_PASSWORD=only-ci-test -e POSTGRES_DB=seo_ci postgres:16-alpine >/dev/null
trap 'docker rm -f "$name" >/dev/null 2>&1 || true' EXIT
ready=false
for attempt in $(seq 1 35); do
  if docker exec "$name" psql -v ON_ERROR_STOP=1 -U postgres -d seo_ci -tAc 'SELECT 1' >/dev/null 2>&1; then ready=true; break; fi
  sleep 1
done
if [[ "$ready" != true ]]; then echo "::error::CI PostgreSQL unavailable"; exit 1; fi
# Supabase provides anon/authenticated roles; vanilla PostgreSQL does not.
docker exec "$name" psql -v ON_ERROR_STOP=1 -U postgres -d seo_ci \
 -c 'CREATE ROLE anon NOLOGIN; CREATE ROLE authenticated NOLOGIN; CREATE ROLE service_role NOLOGIN;' >/dev/null
for file in sql/0001_seo_core.sql sql/0002_domain_verification.sql sql/0003_brief_editorial_review.sql sql/0004_site_deletion_receipts.sql sql/0005_shared_rate_limits.sql; do
  docker exec -i "$name" psql -v ON_ERROR_STOP=1 -U postgres -d seo_ci < "$file" >/dev/null
done

# Backup/restore rehearsal BEFORE optional 0006. This container and both DBs
# are disposable CI resources, with synthetic records only. No production
# connection, archive retention, or global-role backup is performed.
docker exec -i "$name" psql -X -v ON_ERROR_STOP=1 -U postgres -d seo_ci >/dev/null <<'SQL'
BEGIN;
INSERT INTO public.seo_sites(id,tenant_id,domain,niche,market,verified_at) VALUES
 ('30000000-0000-4000-8000-000000000001','40000000-0000-4000-8000-000000000001','restore-a.test','SEO tests','Canada','2026-01-01T00:00:00Z'),
 ('30000000-0000-4000-8000-000000000002','40000000-0000-4000-8000-000000000002','restore-b.test','SEO tests','Canada',NULL),
 ('30000000-0000-4000-8000-000000000003','40000000-0000-4000-8000-000000000001','restore-deleted.test','SEO tests','Canada',NULL);
INSERT INTO public.seo_opportunities(tenant_id,site_id,keyword,source,clicks,impressions,position,priority) VALUES
 ('40000000-0000-4000-8000-000000000001','30000000-0000-4000-8000-000000000001','restore alpha','search_console',2,20,4,60),
 ('40000000-0000-4000-8000-000000000002','30000000-0000-4000-8000-000000000002','restore beta','search_console',1,10,5,50);
INSERT INTO public.seo_prospects(tenant_id,site_id,publication,url,relevance) VALUES
 ('40000000-0000-4000-8000-000000000001','30000000-0000-4000-8000-000000000001','Synthetic publication','https://example.org/restore','Synthetic relevance for restoration');
INSERT INTO public.seo_briefs(tenant_id,site_id,keyword,angle,status,reviewed_at,reviewed_by) VALUES
 ('40000000-0000-4000-8000-000000000001','30000000-0000-4000-8000-000000000001','restore alpha','Synthetic editorial research','approved','2026-01-01T00:00:00Z','fixture-reviewer');
SELECT * FROM public.seo_delete_site_with_receipt(
 '40000000-0000-4000-8000-000000000001','30000000-0000-4000-8000-000000000003','restore-deleted.test','fixture-restore');
SELECT * FROM public.seo_consume_api_quota('40000000-0000-4000-8000-000000000001','fixture-restore','read');
COMMIT;
SQL
# Hash ordered rows from all six synthetic tables, without printing row data.
fingerprint_sql=$(cat <<'SQL'
SELECT encode(sha256(convert_to(jsonb_build_object(
 'sites',(SELECT jsonb_agg(to_jsonb(t) ORDER BY id) FROM public.seo_sites t),
 'opportunities',(SELECT jsonb_agg(to_jsonb(t) ORDER BY id) FROM public.seo_opportunities t),
 'prospects',(SELECT jsonb_agg(to_jsonb(t) ORDER BY id) FROM public.seo_prospects t),
 'briefs',(SELECT jsonb_agg(to_jsonb(t) ORDER BY id) FROM public.seo_briefs t),
 'receipts',(SELECT jsonb_agg(to_jsonb(t) ORDER BY id) FROM public.seo_site_deletion_receipts t),
 'quota',(SELECT jsonb_agg(to_jsonb(t) ORDER BY tenant_id,subject_hash,bucket) FROM public.seo_api_rate_buckets t)
)::text,'UTF8')),'hex');
SQL
)
source_hash=$(docker exec "$name" psql -X -qAt -v ON_ERROR_STOP=1 -U postgres -d seo_ci -c "$fingerprint_sql")
[[ "$source_hash" =~ ^[a-f0-9]{64}$ ]] || { echo "::error::Invalid backup source fingerprint"; exit 1; }
docker exec "$name" createdb -U postgres seo_ci_restore
docker exec "$name" pg_dump -U postgres -d seo_ci -Fc |
  docker exec -i "$name" pg_restore -U postgres -d seo_ci_restore --exit-on-error
restored_hash=$(docker exec "$name" psql -X -qAt -v ON_ERROR_STOP=1 -U postgres -d seo_ci_restore -c "$fingerprint_sql")
[[ "$source_hash" == "$restored_hash" ]] || { echo "::error::Backup restore data fingerprint mismatch"; exit 1; }
restored_counts=$(docker exec "$name" psql -X -qAt -F '|' -v ON_ERROR_STOP=1 -U postgres -d seo_ci_restore -c "
 SELECT (SELECT count(*) FROM public.seo_sites),(SELECT count(*) FROM public.seo_opportunities),
 (SELECT count(*) FROM public.seo_prospects),(SELECT count(*) FROM public.seo_briefs),
 (SELECT count(*) FROM public.seo_site_deletion_receipts),(SELECT count(*) FROM public.seo_api_rate_buckets),
 to_regclass('public.seo_audit_policies') IS NULL,
 EXISTS(SELECT 1 FROM public.seo_site_deletion_receipts WHERE site_id='30000000-0000-4000-8000-000000000003'),
 NOT EXISTS(SELECT 1 FROM public.seo_sites WHERE id='30000000-0000-4000-8000-000000000003');")
[[ "$restored_counts" == "2|2|1|1|1|1|t|t|t" ]] || { echo "::error::Backup restore seed/receipt/core-only invariants failed"; exit 1; }
source_core=$(docker exec -i "$name" psql -X -qAt -F '|' -v ON_ERROR_STOP=1 -U postgres -d seo_ci \
  -c 'BEGIN READ ONLY' -f - -c 'ROLLBACK' < scripts/check-core-runtime-catalog.sql)
restored_core=$(docker exec -i "$name" psql -X -qAt -F '|' -v ON_ERROR_STOP=1 -U postgres -d seo_ci_restore \
  -c 'BEGIN READ ONLY' -f - -c 'ROLLBACK' < scripts/check-core-runtime-catalog.sql)
[[ "$source_core" == "$restored_core" ]] || { echo "::error::Restore changed core catalog/ACL flags"; exit 1; }
awk -F '|' '
  NF != 2 {failed=1}
  $1 ~ /^deletion:/ || $1 == "roles:bypassrls_for_current_no_policy_schema" || $1 == "quota:select_insert_update" {if ($2 != "f") failed=1; denied++; next}
  $2 != "t" {failed=1}
  END {if (NR != 14 || denied != 5 || failed) exit 1}
' <<<"$restored_core"
# Restore preserves existing ACLs, not a claim that the bare role is usable.
# Confirm restored foreign keys still reject cross-tenant inserts.
docker exec -i "$name" psql -X -v ON_ERROR_STOP=1 -U postgres -d seo_ci_restore >/dev/null <<'SQL'
DO $restore$
BEGIN
 BEGIN
  INSERT INTO public.seo_opportunities(tenant_id,site_id,keyword,source,clicks,impressions,position,priority)
  VALUES('40000000-0000-4000-8000-000000000002','30000000-0000-4000-8000-000000000001','wrong tenant','search_console',0,10,4,50);
  RAISE EXCEPTION 'Restored composite tenant FK accepted wrong tenant';
 EXCEPTION WHEN foreign_key_violation THEN NULL;
 END;
END $restore$;
SQL
# Remove only synthetic rehearsal data before existing worker tests.
docker exec "$name" psql -X -v ON_ERROR_STOP=1 -U postgres -d seo_ci -c "
 DELETE FROM public.seo_sites WHERE id IN ('30000000-0000-4000-8000-000000000001','30000000-0000-4000-8000-000000000002');
 DELETE FROM public.seo_site_deletion_receipts WHERE site_id='30000000-0000-4000-8000-000000000003';
 DELETE FROM public.seo_api_rate_buckets WHERE tenant_id='40000000-0000-4000-8000-000000000001';" >/dev/null
echo "Core 0001-0005 backup/restore PASS: six table fingerprints, restored tenant FK, 14 unchanged catalog flags (five bare-role deficiencies); 0006 absent (disposable PostgreSQL only)"
# Optional audit history is applied only after the core-only rehearsal.
docker exec -i "$name" psql -v ON_ERROR_STOP=1 -U postgres -d seo_ci < sql/0006_audit_history.sql >/dev/null

# Compile the operator diagnostic in a read-only transaction. The disposable
# role is intentionally bare, so check object discovery separately from access.
catalog=$(docker exec -i "$name" psql -X -qAt -v ON_ERROR_STOP=1 -U postgres -d seo_ci \
  -c 'BEGIN READ ONLY' -f - -c 'ROLLBACK' < scripts/check-service-access.sql)
awk -F '|' '
  NF != 9 || $2 != "t" || $3 != "t" || $8 != "t" || $9 != "t" {exit 1}
  $1 == "seo_api_rate_buckets" && $6 ~ /^[tf]$/ && $7 ~ /^[tf]$/ {quota++}
  END {if (NR != 6 || quota != 1) exit 1}
' <<<"$catalog"
echo "Service access diagnostic found six tables and the quota function"

# Core 0004/0005 diagnostic: prove both denial in a bare role and success
# under the explicitly simulated non-superuser server role. The only writes
# are fixture role/grants in a transaction rolled back in disposable seo_ci.
core_catalog=$(docker exec -i "$name" psql -X -qAt -F '|' -v ON_ERROR_STOP=1 -U postgres -d seo_ci \
  -c 'BEGIN READ ONLY' -f - -c 'ROLLBACK' < scripts/check-core-runtime-catalog.sql)
awk -F '|' '
  NF != 2 {failed=1}
  $1 ~ /^deletion:/ || $1 == "roles:bypassrls_for_current_no_policy_schema" {if ($2 != "f") failed=1; denied++; next}
  $2 != "t" {failed=1}
  END {if (NR != 14 || denied != 4 || failed) exit 1}
' <<<"$core_catalog"
core_granted=$(docker exec -i "$name" psql -X -qAt -F '|' -v ON_ERROR_STOP=1 -U postgres -d seo_ci \
  -c 'BEGIN' \
  -c 'ALTER ROLE service_role BYPASSRLS; GRANT USAGE ON SCHEMA public TO service_role; GRANT SELECT,DELETE ON public.seo_sites TO service_role; GRANT UPDATE(id) ON public.seo_sites TO service_role; GRANT SELECT ON public.seo_opportunities,public.seo_prospects,public.seo_briefs TO service_role; GRANT SELECT,INSERT ON public.seo_site_deletion_receipts TO service_role; GRANT SELECT,INSERT,UPDATE ON public.seo_api_rate_buckets TO service_role;' \
  -f - -c 'ROLLBACK' < scripts/check-core-runtime-catalog.sql)
awk -F '|' '
  NF != 2 || $2 != "t" {print "::error::Core runtime catalog check failed: " $0; failed=1}
  END {if (NR != 14 || failed) exit 1}
' <<<"$core_granted"
echo "Core runtime catalog 14/14 PASS; bare-role denial detected (disposable PostgreSQL only)"

# Inspect optional migration 0006 and worker privileges without reading rows or invoking RPCs.
# The SQL itself is catalog-only; the read-only transaction is an additional guard.
worker_catalog=$(docker exec -i "$name" psql -X -qAt -F '|' -v ON_ERROR_STOP=1 -U postgres -d seo_ci \
  -c 'BEGIN READ ONLY' -f - -c 'ROLLBACK' < scripts/check-audit-worker-catalog.sql)
awk -F '|' '
  NF != 2 {print "::error::Malformed audit worker catalog row: " $0; failed=1; next}
  $2 != "t" {print "::error::Audit worker catalog check failed: " $1; failed=1}
  END {
    if (NR != 49) {print "::error::Unexpected audit worker catalog check count: " NR; failed=1}
    if (failed) exit 1
  }
' <<<"$worker_catalog"
echo "Optional audit worker catalog, columns, constraints, fleet caps, RLS and effective grants PASS (read-only catalog checks)"

docker exec -i "$name" psql -v ON_ERROR_STOP=1 -U postgres -d seo_ci < tests/sql/schema-smoke.sql
docker exec -i "$name" psql -v ON_ERROR_STOP=1 -U postgres -d seo_ci < tests/sql/audit-history-smoke.sql
echo "Optional audit history and lease invariants PASS (disposable PostgreSQL)"
docker exec -i "$name" psql -v ON_ERROR_STOP=1 -U postgres -d seo_ci < tests/sql/audit-worker-smoke.sql
echo "Independent crawl provenance and atomic lease commit PASS (disposable PostgreSQL)"
docker exec -i "$name" psql -v ON_ERROR_STOP=1 -U postgres -d seo_ci < tests/sql/audit-fleet-smoke.sql
echo "Tenant and fleet lease caps PASS (disposable PostgreSQL)"
# Exercise the shared rate quota under real concurrent PostgreSQL connections.
# 20 parallel requests for an 8/minute import bucket must admit exactly 8,
# never one allowance per process. Run only inside disposable CI database.
quota_dir=$(mktemp -d)
trap 'rm -rf "$quota_dir"; docker rm -f "$name" >/dev/null 2>&1 || true' EXIT
for n in $(seq 1 20); do
 (
  docker exec "$name" psql -v ON_ERROR_STOP=1 -U postgres -d seo_ci -tAc \
   "SELECT allowed FROM public.seo_consume_api_quota('7d87a2c9-fb84-474a-8ccc-43d6fe47605c','ci-concurrent-actor','import')" \
   > "$quota_dir/$n"
 ) &
done
wait
passed=0
rejected=0
for n in $(seq 1 20); do
 if [[ "$(tr -d '\r\n ' < "$quota_dir/$n")" == "t" ]]; then
  passed=$((passed+1))
 elif [[ "$(tr -d '\r\n ' < "$quota_dir/$n")" == "f" ]]; then
  rejected=$((rejected+1))
 else
  echo "::error::Unexpected result from concurrent PostgreSQL quota operation $n"
  exit 1
 fi
done
if [[ "$passed" != 8 || "$rejected" != 12 ]]; then
 echo "::error::Shared quota concurrency invariant failed: allowed=$passed denied=$rejected"
 exit 1
fi
echo "20 concurrent import calls: 8 allowed, 12 rejected (shared quota PASS)"
# Race multiple real database sessions for the same due site. Exactly one lease.
docker exec "$name" psql -v ON_ERROR_STOP=1 -U postgres -d seo_ci -c "
 INSERT INTO public.seo_sites(id,tenant_id,domain,niche,market,verified_at)
 VALUES('7d87a2c9-fb84-474a-8ccc-43d6fe47605e','7d87a2c9-fb84-474a-8ccc-43d6fe47605c','ci-schedule.test','SEO tests','Canada',now());
 SELECT public.seo_configure_audit_policy('7d87a2c9-fb84-474a-8ccc-43d6fe47605c','7d87a2c9-fb84-474a-8ccc-43d6fe47605e',30,24);
 UPDATE public.seo_audit_policies SET next_due_at=now()-interval '1 minute';" >/dev/null
for n in $(seq 1 8); do
 (
  docker exec "$name" psql -v ON_ERROR_STOP=1 -U postgres -d seo_ci -tAc \
   "SELECT public.seo_claim_audit_job('7d87a2c9-fb84-474a-8ccc-43d6fe47605c','7d87a2c9-fb84-474a-8ccc-43d6fe47605e')->>'outcome'" \
   > "$quota_dir/claim-$n"
 ) &
done
wait
leased=0
busy=0
for n in $(seq 1 8); do
 case "$(tr -d '\r\n ' < "$quota_dir/claim-$n")" in
  leased) leased=$((leased+1));;
  busy) busy=$((busy+1));;
  *) echo "::error::Unexpected audit claim result"; exit 1;;
 esac
done
[[ "$leased" == 1 && "$busy" == 7 ]] || { echo "::error::Audit lease concurrency invariant failed"; exit 1; }
echo "8 concurrent audit claims: 1 lease, 7 busy (PASS)"
# Same idempotency key sent through eight real database sessions.
for n in $(seq 1 8); do
 (
  docker exec "$name" psql -v ON_ERROR_STOP=1 -U postgres -d seo_ci -tAc \
   "SELECT public.seo_capture_audit_snapshot('7d87a2c9-fb84-474a-8ccc-43d6fe47605c','7d87a2c9-fb84-474a-8ccc-43d6fe47605e','7d87a2c9-fb84-474a-8ccc-43d6fe47607e','{\"version\":1,\"source\":\"caller_supplied_observations\",\"coverage\":\"bounded_page_samples\",\"independentlyFetched\":false,\"comparison\":null,\"siteDomain\":\"ci-schedule.test\",\"pages\":[{\"id\":0,\"url\":\"https://ci-schedule.test/\",\"status\":200}],\"issues\":[],\"links\":{}}'::jsonb)->>'outcome'" \
   > "$quota_dir/capture-$n"
 ) &
done
wait
created=0
existing=0
for n in $(seq 1 8); do
 case "$(tr -d '\r\n ' < "$quota_dir/capture-$n")" in
  created) created=$((created+1));;
  existing) existing=$((existing+1));;
  *) echo "::error::Unexpected audit capture result"; exit 1;;
 esac
done
[[ "$created" == 1 && "$existing" == 7 ]] || { echo "::error::Audit capture idempotency failed"; exit 1; }
echo "8 concurrent snapshot captures: 1 created, 7 existing (PASS)"
echo "SEO migrations and PostgreSQL invariants PASS"
