-- Optional operator diagnostic for the approved SEO database.
-- READ ONLY and catalog-only: no table rows, RPCs, secrets, or writes are read.
-- Run only after the database owner has approved access to the exact target.
WITH roles AS (
  SELECT
    pg_catalog.to_regrole('service_role') AS service_role,
    pg_catalog.to_regrole('anon') AS anon_role,
    pg_catalog.to_regrole('authenticated') AS authenticated_role
),
checks AS (
  SELECT 'table:seo_audit_policies'::text AS check_name,
         pg_catalog.to_regclass('public.seo_audit_policies') IS NOT NULL AS ok
  UNION ALL SELECT 'table:seo_audit_snapshots',
         pg_catalog.to_regclass('public.seo_audit_snapshots') IS NOT NULL
  UNION ALL SELECT 'table:seo_audit_jobs',
         pg_catalog.to_regclass('public.seo_audit_jobs') IS NOT NULL
  UNION ALL SELECT 'view:seo_active_audit_snapshots',
         pg_catalog.to_regclass('public.seo_active_audit_snapshots') IS NOT NULL
  UNION ALL SELECT 'column:seo_sites.audit_dns_proof_hash',
         EXISTS (SELECT 1 FROM information_schema.columns
                 WHERE table_schema='public' AND table_name='seo_sites' AND column_name='audit_dns_proof_hash')
  UNION ALL SELECT 'column:seo_sites.audit_dns_proof_at',
         EXISTS (SELECT 1 FROM information_schema.columns
                 WHERE table_schema='public' AND table_name='seo_sites' AND column_name='audit_dns_proof_at')
  UNION ALL SELECT 'rls:seo_audit_policies',
         COALESCE((SELECT c.relrowsecurity FROM pg_catalog.pg_class c
                   WHERE c.oid=pg_catalog.to_regclass('public.seo_audit_policies')),false)
  UNION ALL SELECT 'rls:seo_audit_snapshots',
         COALESCE((SELECT c.relrowsecurity FROM pg_catalog.pg_class c
                   WHERE c.oid=pg_catalog.to_regclass('public.seo_audit_snapshots')),false)
  UNION ALL SELECT 'rls:seo_audit_jobs',
         COALESCE((SELECT c.relrowsecurity FROM pg_catalog.pg_class c
                   WHERE c.oid=pg_catalog.to_regclass('public.seo_audit_jobs')),false)
  UNION ALL SELECT 'view:security_invoker',
         COALESCE((SELECT c.reloptions @> ARRAY['security_invoker=true']
                   FROM pg_catalog.pg_class c
                   WHERE c.oid=pg_catalog.to_regclass('public.seo_active_audit_snapshots')),false)
  UNION ALL SELECT 'index:seo_audit_snapshots_scope_idx',
         to_regclass('public.seo_audit_snapshots_scope_idx') IS NOT NULL
  UNION ALL SELECT 'index:seo_audit_snapshots_expiry_idx',
         to_regclass('public.seo_audit_snapshots_expiry_idx') IS NOT NULL
  UNION ALL SELECT 'index:seo_audit_jobs_single_lease',
         to_regclass('public.seo_audit_jobs_single_lease') IS NOT NULL
  UNION ALL SELECT 'index:seo_audit_jobs_active_expiry_idx',
         to_regclass('public.seo_audit_jobs_active_expiry_idx') IS NOT NULL
  UNION ALL SELECT 'index:seo_audit_policies_due_idx',
         to_regclass('public.seo_audit_policies_due_idx') IS NOT NULL
  UNION ALL SELECT 'role:service_role',
         (SELECT service_role IS NOT NULL FROM roles)
  UNION ALL SELECT 'function:seo_configure_audit_policy',
         to_regprocedure('public.seo_configure_audit_policy(uuid,uuid,integer,integer)') IS NOT NULL
  UNION ALL SELECT 'function:seo_capture_audit_snapshot',
         to_regprocedure('public.seo_capture_audit_snapshot(uuid,uuid,uuid,jsonb,uuid)') IS NOT NULL
  UNION ALL SELECT 'function:seo_claim_audit_job',
         to_regprocedure('public.seo_claim_audit_job(uuid,uuid)') IS NOT NULL
  UNION ALL SELECT 'function:seo_finish_audit_job',
         to_regprocedure('public.seo_finish_audit_job(uuid,uuid,uuid,uuid,boolean)') IS NOT NULL
  UNION ALL SELECT 'function:seo_purge_expired_audit_history',
         to_regprocedure('public.seo_purge_expired_audit_history(uuid,uuid)') IS NOT NULL
  UNION ALL SELECT 'function:seo_audit_lease_active',
         to_regprocedure('public.seo_audit_lease_active(uuid,uuid,uuid,uuid,text)') IS NOT NULL
  UNION ALL SELECT 'function:seo_commit_crawled_audit',
         to_regprocedure('public.seo_commit_crawled_audit(uuid,uuid,uuid,uuid,text,jsonb)') IS NOT NULL
  UNION ALL SELECT 'service:policies_select_insert_update',
         COALESCE((SELECT has_table_privilege(service_role,'public.seo_audit_policies','SELECT')
                          AND has_table_privilege(service_role,'public.seo_audit_policies','INSERT')
                          AND has_table_privilege(service_role,'public.seo_audit_policies','UPDATE')
                          AND NOT has_table_privilege(service_role,'public.seo_audit_policies','DELETE')
                   FROM roles),false)
  UNION ALL SELECT 'service:snapshots_select_insert_delete',
         COALESCE((SELECT has_table_privilege(service_role,'public.seo_audit_snapshots','SELECT')
                          AND has_table_privilege(service_role,'public.seo_audit_snapshots','INSERT')
                          AND has_table_privilege(service_role,'public.seo_audit_snapshots','DELETE')
                          AND NOT has_table_privilege(service_role,'public.seo_audit_snapshots','UPDATE')
                   FROM roles),false)
  UNION ALL SELECT 'service:jobs_select_insert_update_delete',
         COALESCE((SELECT has_table_privilege(service_role,'public.seo_audit_jobs','SELECT')
                          AND has_table_privilege(service_role,'public.seo_audit_jobs','INSERT')
                          AND has_table_privilege(service_role,'public.seo_audit_jobs','UPDATE')
                          AND has_table_privilege(service_role,'public.seo_audit_jobs','DELETE')
                   FROM roles),false)
  UNION ALL SELECT 'service:view_select',
         COALESCE((SELECT has_table_privilege(service_role,'public.seo_active_audit_snapshots','SELECT')
                   FROM roles),false)
  UNION ALL SELECT 'browser:policies_denied',
         COALESCE((SELECT NOT has_table_privilege(anon_role,'public.seo_audit_policies','SELECT')
                          AND NOT has_table_privilege(authenticated_role,'public.seo_audit_policies','SELECT')
                          AND NOT has_table_privilege(anon_role,'public.seo_audit_policies','INSERT')
                          AND NOT has_table_privilege(authenticated_role,'public.seo_audit_policies','INSERT')
                   FROM roles),false)
  UNION ALL SELECT 'browser:snapshots_denied',
         COALESCE((SELECT NOT has_table_privilege(anon_role,'public.seo_audit_snapshots','SELECT')
                          AND NOT has_table_privilege(authenticated_role,'public.seo_audit_snapshots','SELECT')
                          AND NOT has_table_privilege(anon_role,'public.seo_audit_snapshots','INSERT')
                          AND NOT has_table_privilege(authenticated_role,'public.seo_audit_snapshots','INSERT')
                   FROM roles),false)
  UNION ALL SELECT 'browser:jobs_denied',
         COALESCE((SELECT NOT has_table_privilege(anon_role,'public.seo_audit_jobs','SELECT')
                          AND NOT has_table_privilege(authenticated_role,'public.seo_audit_jobs','SELECT')
                          AND NOT has_table_privilege(anon_role,'public.seo_audit_jobs','INSERT')
                          AND NOT has_table_privilege(authenticated_role,'public.seo_audit_jobs','INSERT')
                   FROM roles),false)
  UNION ALL SELECT 'browser:view_denied',
         COALESCE((SELECT NOT has_table_privilege(anon_role,'public.seo_active_audit_snapshots','SELECT')
                          AND NOT has_table_privilege(authenticated_role,'public.seo_active_audit_snapshots','SELECT')
                   FROM roles),false)
  UNION ALL SELECT 'browser:quota_functions_denied',
         COALESCE((SELECT
           NOT has_function_privilege(anon_role,to_regprocedure('public.seo_audit_lease_active(uuid,uuid,uuid,uuid,text)'),'EXECUTE')
           AND NOT has_function_privilege(authenticated_role,to_regprocedure('public.seo_audit_lease_active(uuid,uuid,uuid,uuid,text)'),'EXECUTE')
           AND NOT has_function_privilege(anon_role,to_regprocedure('public.seo_commit_crawled_audit(uuid,uuid,uuid,uuid,text,jsonb)'),'EXECUTE')
           AND NOT has_function_privilege(authenticated_role,to_regprocedure('public.seo_commit_crawled_audit(uuid,uuid,uuid,uuid,text,jsonb)'),'EXECUTE')
                   FROM roles),false)
  UNION ALL SELECT 'service:all_seven_functions_executable',
         COALESCE((SELECT
           has_function_privilege(service_role,to_regprocedure('public.seo_configure_audit_policy(uuid,uuid,integer,integer)'),'EXECUTE')
           AND has_function_privilege(service_role,to_regprocedure('public.seo_capture_audit_snapshot(uuid,uuid,uuid,jsonb,uuid)'),'EXECUTE')
           AND has_function_privilege(service_role,to_regprocedure('public.seo_claim_audit_job(uuid,uuid)'),'EXECUTE')
           AND has_function_privilege(service_role,to_regprocedure('public.seo_finish_audit_job(uuid,uuid,uuid,uuid,boolean)'),'EXECUTE')
           AND has_function_privilege(service_role,to_regprocedure('public.seo_purge_expired_audit_history(uuid,uuid)'),'EXECUTE')
           AND has_function_privilege(service_role,to_regprocedure('public.seo_audit_lease_active(uuid,uuid,uuid,uuid,text)'),'EXECUTE')
           AND has_function_privilege(service_role,to_regprocedure('public.seo_commit_crawled_audit(uuid,uuid,uuid,uuid,text,jsonb)'),'EXECUTE')
                   FROM roles),false)
  UNION ALL SELECT 'functions:security_invoker_empty_search_path',
         (SELECT count(*)=7 FROM pg_catalog.pg_proc p
          WHERE p.oid IN (
            to_regprocedure('public.seo_configure_audit_policy(uuid,uuid,integer,integer)'),
            to_regprocedure('public.seo_capture_audit_snapshot(uuid,uuid,uuid,jsonb,uuid)'),
            to_regprocedure('public.seo_claim_audit_job(uuid,uuid)'),
            to_regprocedure('public.seo_finish_audit_job(uuid,uuid,uuid,uuid,boolean)'),
            to_regprocedure('public.seo_purge_expired_audit_history(uuid,uuid)'),
            to_regprocedure('public.seo_audit_lease_active(uuid,uuid,uuid,uuid,text)'),
            to_regprocedure('public.seo_commit_crawled_audit(uuid,uuid,uuid,uuid,text,jsonb)')
          )
          AND NOT p.prosecdef AND COALESCE(p.proconfig @> ARRAY['search_path=""'],false))
)
SELECT check_name, ok
FROM checks
ORDER BY check_name;
