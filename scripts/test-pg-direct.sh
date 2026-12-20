#!/usr/bin/env bash
# Disposable CI check of the direct PostgreSQL path (SEO_DATABASE_URL).
# Starts its own throwaway postgres:16-alpine container on 127.0.0.1 and removes it on exit.
# Never point this script, or anything it runs, at a real database.
set -euo pipefail
name="seotakatak-pg-direct-ci"
port="${SEO_CI_PG_PORT:-55433}"
ci_password="only-ci-test"
trap 'docker rm -f "$name" >/dev/null 2>&1 || true' EXIT
docker run -d --rm --name "$name" -p "127.0.0.1:${port}:5432" \
  -e POSTGRES_PASSWORD="$ci_password" -e POSTGRES_DB=postgres postgres:16-alpine >/dev/null
ready=false
for attempt in $(seq 1 45); do
  # TCP readiness only succeeds after the image has finished its init restart.
  if docker exec "$name" psql -h 127.0.0.1 -U postgres -d postgres -tAc 'SELECT 1' >/dev/null 2>&1; then ready=true; break; fi
  sleep 1
done
if [[ "$ready" != true ]]; then echo "::error::CI PostgreSQL unavailable"; exit 1; fi
docker exec "$name" psql -h 127.0.0.1 -v ON_ERROR_STOP=1 -U postgres -d postgres -c 'CREATE DATABASE seo_provision_ci' >/dev/null

# Owner provisioning path on a blank database, exactly as documented for Coolify:
# dry run, refused mismatched confirmation, apply twice (idempotent).
admin_url="postgres://postgres:${ci_password}@127.0.0.1:${port}/seo_provision_ci"
app_password=$(node -e 'process.stdout.write(require("node:crypto").randomBytes(32).toString("hex"))')
SEO_PROVISION_DATABASE_URL="$admin_url" node scripts/db-provision.mjs >/dev/null
if SEO_PROVISION_DATABASE_URL="$admin_url" node scripts/db-provision.mjs --apply --confirm-database=wrong_name >/dev/null 2>&1; then
  echo "::error::Provisioning accepted a mismatched --confirm-database"; exit 1
fi
for run in 1 2; do
  SEO_PROVISION_DATABASE_URL="$admin_url" SEO_APP_DB_PASSWORD="$app_password" \
    node scripts/db-provision.mjs --apply --confirm-database=seo_provision_ci >/dev/null
done
echo "Provisioning dry run, confirmation guard and two idempotent applies PASS"

# Full API through the direct adapter as the least-privilege seotakatak_app role:
# tenant isolation, DNS verification, GSC upsert, insights, briefs, export, deletion
# receipts, shared quota and refusal of a role without BYPASSRLS.
SEO_TEST_DATABASE_URL="postgres://seotakatak_app:${app_password}@127.0.0.1:${port}/seo_provision_ci" \
SEO_TEST_ADMIN_DATABASE_URL="$admin_url" \
  node --test tests/pg-store.integration.mjs
echo "Direct PostgreSQL adapter PASS"

# The optional history schema is intentionally excluded from the ordinary
# provisioner. Apply it only in this disposable database for the read-only API.
docker exec -i "$name" psql -h 127.0.0.1 -v ON_ERROR_STOP=1 -U postgres -d seo_provision_ci \
  < sql/0006_audit_history.sql >/dev/null
docker exec "$name" psql -h 127.0.0.1 -v ON_ERROR_STOP=1 -U postgres -d seo_provision_ci \
  -c 'GRANT SELECT ON public.seo_audit_snapshots, public.seo_active_audit_snapshots TO seotakatak_app' >/dev/null
SEO_TEST_DATABASE_URL="postgres://seotakatak_app:${app_password}@127.0.0.1:${port}/seo_provision_ci" \
SEO_TEST_ADMIN_DATABASE_URL="$admin_url" \
  node --test tests/pg-audit-history.integration.mjs
