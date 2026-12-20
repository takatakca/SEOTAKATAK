-- Operator diagnostic for core deletion/quota RPCs (0004/0005).
-- Run only on the explicitly approved SEO database in a READ ONLY transaction.
-- No application rows, RPC execution, secrets, grants, or writes.
-- This is deliberately separate from the optional 0006 worker catalog.
-- A false flag is an investigation gate, not a recommendation to grant privileges.
WITH roles AS (
 SELECT to_regrole('service_role')::oid AS svc,
        to_regrole('anon')::oid AS anon_role,
        to_regrole('authenticated')::oid AS auth_role
), objects AS (
 SELECT to_regclass('public.seo_sites')::oid AS sites,
        to_regclass('public.seo_opportunities')::oid AS opportunities,
        to_regclass('public.seo_prospects')::oid AS prospects,
        to_regclass('public.seo_briefs')::oid AS briefs,
        to_regclass('public.seo_site_deletion_receipts')::oid AS receipts,
        to_regclass('public.seo_api_rate_buckets')::oid AS quota,
        to_regprocedure('public.seo_delete_site_with_receipt(uuid,uuid,text,text)')::oid AS delete_rpc,
        to_regprocedure('public.seo_consume_api_quota(uuid,text,text)')::oid AS quota_rpc
), checks AS (
 SELECT 'roles:non_superuser_service_role' AS check_name,
        EXISTS(SELECT 1 FROM pg_roles WHERE oid=svc AND NOT rolsuper) AS ok
 FROM roles
 UNION ALL SELECT 'roles:browser_roles_exist', anon_role IS NOT NULL AND auth_role IS NOT NULL FROM roles
 UNION ALL SELECT 'service:schema_usage', COALESCE(has_schema_privilege(svc,'public','USAGE'),false) FROM roles
 UNION ALL SELECT 'core:all_six_tables_exist', sites IS NOT NULL AND opportunities IS NOT NULL AND prospects IS NOT NULL AND briefs IS NOT NULL AND receipts IS NOT NULL AND quota IS NOT NULL FROM objects
 UNION ALL SELECT 'core:rls_on_all_six', (SELECT count(*)=6 FROM pg_class WHERE oid IN (sites,opportunities,prospects,briefs,receipts,quota) AND relrowsecurity) FROM objects
 UNION ALL SELECT 'rpc:both_security_invoker_empty_search_path',
        (SELECT count(*)=2 FROM pg_proc WHERE oid IN (delete_rpc,quota_rpc) AND NOT prosecdef AND COALESCE(proconfig @> ARRAY['search_path=""'],false))
 FROM objects
 UNION ALL SELECT 'rpc:service_can_execute_both',
        COALESCE(has_function_privilege(svc,delete_rpc,'EXECUTE') AND has_function_privilege(svc,quota_rpc,'EXECUTE'),false)
 FROM roles CROSS JOIN objects
 UNION ALL SELECT 'rpc:browser_roles_denied_both',
        COALESCE(NOT has_function_privilege(anon_role,delete_rpc,'EXECUTE') AND NOT has_function_privilege(auth_role,delete_rpc,'EXECUTE') AND
                 NOT has_function_privilege(anon_role,quota_rpc,'EXECUTE') AND NOT has_function_privilege(auth_role,quota_rpc,'EXECUTE'),false)
 FROM roles CROSS JOIN objects
 UNION ALL SELECT 'rpc:public_execute_revoked_both',
        (SELECT count(*)=2 FROM pg_proc p WHERE p.oid IN (delete_rpc,quota_rpc)
          AND NOT EXISTS(SELECT 1 FROM aclexplode(COALESCE(p.proacl,acldefault('f',p.proowner))) a WHERE a.grantee=0 AND a.privilege_type='EXECUTE'))
 FROM objects
 UNION ALL SELECT 'deletion:site_select_lock_delete',
        COALESCE(has_table_privilege(svc,sites,'SELECT') AND has_any_column_privilege(svc,sites,'UPDATE') AND has_table_privilege(svc,sites,'DELETE'),false)
 FROM roles CROSS JOIN objects
 UNION ALL SELECT 'deletion:child_count_reads',
        COALESCE(has_table_privilege(svc,opportunities,'SELECT') AND has_table_privilege(svc,prospects,'SELECT') AND has_table_privilege(svc,briefs,'SELECT'),false)
 FROM roles CROSS JOIN objects
 UNION ALL SELECT 'deletion:receipt_insert_returning',
        COALESCE(has_table_privilege(svc,receipts,'INSERT') AND has_table_privilege(svc,receipts,'SELECT'),false)
 FROM roles CROSS JOIN objects
 UNION ALL SELECT 'quota:select_insert_update',
        COALESCE(has_table_privilege(svc,quota,'SELECT') AND has_table_privilege(svc,quota,'INSERT') AND has_table_privilege(svc,quota,'UPDATE'),false)
 FROM roles CROSS JOIN objects
 UNION ALL SELECT 'roles:bypassrls_for_current_no_policy_schema',
        EXISTS(SELECT 1 FROM pg_roles WHERE oid=svc AND rolbypassrls AND NOT rolsuper)
 FROM roles
)
SELECT check_name,ok FROM checks ORDER BY check_name;
