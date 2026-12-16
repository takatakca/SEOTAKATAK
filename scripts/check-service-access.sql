-- Optional operator diagnostic. Run on an authorized connection to the intended database.
-- Catalog-only. Returns object names and permission flags. Does not call the quota RPC.
WITH server_role AS (
  SELECT pg_catalog.to_regrole('service_role')::oid AS role_oid
), expected(relation_name) AS (
  VALUES ('seo_sites'), ('seo_opportunities'), ('seo_prospects'),
         ('seo_briefs'), ('seo_site_deletion_receipts'), ('seo_api_rate_buckets')
), target AS (
  SELECT relation_name, role_oid,
         pg_catalog.to_regclass('public.' || relation_name)::oid AS relation_oid,
         pg_catalog.to_regprocedure('public.seo_consume_api_quota(uuid,text,text)')::oid AS quota_oid
  FROM expected CROSS JOIN server_role
)
SELECT relation_name,
  role_oid IS NOT NULL AS service_role_exists,
  relation_oid IS NOT NULL AS relation_exists,
  pg_catalog.has_schema_privilege(role_oid, 'public', 'USAGE') AS schema_usage,
  pg_catalog.has_table_privilege(role_oid, relation_oid, 'SELECT') AS can_read_table,
  CASE WHEN relation_name = 'seo_api_rate_buckets'
       THEN pg_catalog.has_table_privilege(role_oid, relation_oid, 'INSERT') END AS quota_insert,
  CASE WHEN relation_name = 'seo_api_rate_buckets'
       THEN pg_catalog.has_table_privilege(role_oid, relation_oid, 'UPDATE') END AS quota_update,
  quota_oid IS NOT NULL AS quota_function_exists,
  pg_catalog.has_function_privilege(role_oid, quota_oid, 'EXECUTE') AS can_call_quota
FROM target
ORDER BY relation_name;
