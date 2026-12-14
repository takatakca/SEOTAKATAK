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
  UNION ALL SELECT 'function:seo_consume_api_quota',
         to_regprocedure('public.seo_consume_api_quota(uuid,text,text)') IS NOT NULL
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
                          AND NOT has_table_privilege(anon_role,'public.seo_audit_policies','UPDATE')
                          AND NOT has_table_privilege(authenticated_role,'public.seo_audit_policies','UPDATE')
                          AND NOT has_table_privilege(anon_role,'public.seo_audit_policies','DELETE')
                          AND NOT has_table_privilege(authenticated_role,'public.seo_audit_policies','DELETE')
                   FROM roles),false)
  UNION ALL SELECT 'browser:snapshots_denied',
         COALESCE((SELECT NOT has_table_privilege(anon_role,'public.seo_audit_snapshots','SELECT')
                          AND NOT has_table_privilege(authenticated_role,'public.seo_audit_snapshots','SELECT')
                          AND NOT has_table_privilege(anon_role,'public.seo_audit_snapshots','INSERT')
                          AND NOT has_table_privilege(authenticated_role,'public.seo_audit_snapshots','INSERT')
                          AND NOT has_table_privilege(anon_role,'public.seo_audit_snapshots','UPDATE')
                          AND NOT has_table_privilege(authenticated_role,'public.seo_audit_snapshots','UPDATE')
                          AND NOT has_table_privilege(anon_role,'public.seo_audit_snapshots','DELETE')
                          AND NOT has_table_privilege(authenticated_role,'public.seo_audit_snapshots','DELETE')
                   FROM roles),false)
  UNION ALL SELECT 'browser:jobs_denied',
         COALESCE((SELECT NOT has_table_privilege(anon_role,'public.seo_audit_jobs','SELECT')
                          AND NOT has_table_privilege(authenticated_role,'public.seo_audit_jobs','SELECT')
                          AND NOT has_table_privilege(anon_role,'public.seo_audit_jobs','INSERT')
                          AND NOT has_table_privilege(authenticated_role,'public.seo_audit_jobs','INSERT')
                          AND NOT has_table_privilege(anon_role,'public.seo_audit_jobs','UPDATE')
                          AND NOT has_table_privilege(authenticated_role,'public.seo_audit_jobs','UPDATE')
                          AND NOT has_table_privilege(anon_role,'public.seo_audit_jobs','DELETE')
                          AND NOT has_table_privilege(authenticated_role,'public.seo_audit_jobs','DELETE')
                   FROM roles),false)
  UNION ALL SELECT 'browser:view_denied',
         COALESCE((SELECT NOT has_table_privilege(anon_role,'public.seo_active_audit_snapshots','SELECT')
                          AND NOT has_table_privilege(authenticated_role,'public.seo_active_audit_snapshots','SELECT')
                   FROM roles),false)
  UNION ALL SELECT 'browser:all_worker_and_quota_functions_denied',
         COALESCE((SELECT
           NOT has_function_privilege(anon_role,to_regprocedure('public.seo_configure_audit_policy(uuid,uuid,integer,integer)'),'EXECUTE')
           AND NOT has_function_privilege(authenticated_role,to_regprocedure('public.seo_configure_audit_policy(uuid,uuid,integer,integer)'),'EXECUTE')
           AND NOT has_function_privilege(anon_role,to_regprocedure('public.seo_capture_audit_snapshot(uuid,uuid,uuid,jsonb,uuid)'),'EXECUTE')
           AND NOT has_function_privilege(authenticated_role,to_regprocedure('public.seo_capture_audit_snapshot(uuid,uuid,uuid,jsonb,uuid)'),'EXECUTE')
           AND NOT has_function_privilege(anon_role,to_regprocedure('public.seo_claim_audit_job(uuid,uuid)'),'EXECUTE')
           AND NOT has_function_privilege(authenticated_role,to_regprocedure('public.seo_claim_audit_job(uuid,uuid)'),'EXECUTE')
           AND NOT has_function_privilege(anon_role,to_regprocedure('public.seo_finish_audit_job(uuid,uuid,uuid,uuid,boolean)'),'EXECUTE')
           AND NOT has_function_privilege(authenticated_role,to_regprocedure('public.seo_finish_audit_job(uuid,uuid,uuid,uuid,boolean)'),'EXECUTE')
           AND NOT has_function_privilege(anon_role,to_regprocedure('public.seo_purge_expired_audit_history(uuid,uuid)'),'EXECUTE')
           AND NOT has_function_privilege(authenticated_role,to_regprocedure('public.seo_purge_expired_audit_history(uuid,uuid)'),'EXECUTE')
           AND NOT has_function_privilege(anon_role,to_regprocedure('public.seo_audit_lease_active(uuid,uuid,uuid,uuid,text)'),'EXECUTE')
           AND NOT has_function_privilege(authenticated_role,to_regprocedure('public.seo_audit_lease_active(uuid,uuid,uuid,uuid,text)'),'EXECUTE')
           AND NOT has_function_privilege(anon_role,to_regprocedure('public.seo_commit_crawled_audit(uuid,uuid,uuid,uuid,text,jsonb)'),'EXECUTE')
           AND NOT has_function_privilege(authenticated_role,to_regprocedure('public.seo_commit_crawled_audit(uuid,uuid,uuid,uuid,text,jsonb)'),'EXECUTE')
           AND NOT has_function_privilege(anon_role,to_regprocedure('public.seo_consume_api_quota(uuid,text,text)'),'EXECUTE')
           AND NOT has_function_privilege(authenticated_role,to_regprocedure('public.seo_consume_api_quota(uuid,text,text)'),'EXECUTE')
                   FROM roles),false)
  UNION ALL SELECT 'service:all_eight_functions_executable',
         COALESCE((SELECT
           has_function_privilege(service_role,to_regprocedure('public.seo_configure_audit_policy(uuid,uuid,integer,integer)'),'EXECUTE')
           AND has_function_privilege(service_role,to_regprocedure('public.seo_capture_audit_snapshot(uuid,uuid,uuid,jsonb,uuid)'),'EXECUTE')
           AND has_function_privilege(service_role,to_regprocedure('public.seo_claim_audit_job(uuid,uuid)'),'EXECUTE')
           AND has_function_privilege(service_role,to_regprocedure('public.seo_finish_audit_job(uuid,uuid,uuid,uuid,boolean)'),'EXECUTE')
           AND has_function_privilege(service_role,to_regprocedure('public.seo_purge_expired_audit_history(uuid,uuid)'),'EXECUTE')
           AND has_function_privilege(service_role,to_regprocedure('public.seo_audit_lease_active(uuid,uuid,uuid,uuid,text)'),'EXECUTE')
           AND has_function_privilege(service_role,to_regprocedure('public.seo_commit_crawled_audit(uuid,uuid,uuid,uuid,text,jsonb)'),'EXECUTE')
           AND has_function_privilege(service_role,to_regprocedure('public.seo_consume_api_quota(uuid,text,text)'),'EXECUTE')
                   FROM roles),false)
  UNION ALL SELECT 'functions:security_invoker_empty_search_path',
         (SELECT count(*)=8 FROM pg_catalog.pg_proc p
          WHERE p.oid IN (
            to_regprocedure('public.seo_configure_audit_policy(uuid,uuid,integer,integer)'),
            to_regprocedure('public.seo_capture_audit_snapshot(uuid,uuid,uuid,jsonb,uuid)'),
            to_regprocedure('public.seo_claim_audit_job(uuid,uuid)'),
            to_regprocedure('public.seo_finish_audit_job(uuid,uuid,uuid,uuid,boolean)'),
            to_regprocedure('public.seo_purge_expired_audit_history(uuid,uuid)'),
            to_regprocedure('public.seo_audit_lease_active(uuid,uuid,uuid,uuid,text)'),
            to_regprocedure('public.seo_commit_crawled_audit(uuid,uuid,uuid,uuid,text,jsonb)'),
            to_regprocedure('public.seo_consume_api_quota(uuid,text,text)')
          )
          AND NOT p.prosecdef AND COALESCE(p.proconfig @> ARRAY['search_path=""'],false))
  UNION ALL SELECT 'quota:rate_bucket_rls_and_service_access',
         COALESCE((SELECT
          COALESCE((SELECT relrowsecurity FROM pg_class WHERE oid=to_regclass('public.seo_api_rate_buckets')),false)
          AND has_table_privilege(service_role,'public.seo_api_rate_buckets','SELECT')
          AND has_table_privilege(service_role,'public.seo_api_rate_buckets','INSERT')
          AND has_table_privilege(service_role,'public.seo_api_rate_buckets','UPDATE')
          AND NOT has_table_privilege(service_role,'public.seo_api_rate_buckets','DELETE')
          AND NOT has_table_privilege(anon_role,'public.seo_api_rate_buckets','SELECT')
          AND NOT has_table_privilege(anon_role,'public.seo_api_rate_buckets','INSERT')
          AND NOT has_table_privilege(anon_role,'public.seo_api_rate_buckets','UPDATE')
          AND NOT has_table_privilege(anon_role,'public.seo_api_rate_buckets','DELETE')
          AND NOT has_table_privilege(authenticated_role,'public.seo_api_rate_buckets','SELECT')
          AND NOT has_table_privilege(authenticated_role,'public.seo_api_rate_buckets','INSERT')
          AND NOT has_table_privilege(authenticated_role,'public.seo_api_rate_buckets','UPDATE')
          AND NOT has_table_privilege(authenticated_role,'public.seo_api_rate_buckets','DELETE')
          FROM roles),false)
  UNION ALL SELECT 'columns:full_audit_and_quota_contract',
         (SELECT count(*)=30 AND bool_and(c.column_name IS NOT NULL
           AND c.data_type=r.data_type AND c.is_nullable=r.is_nullable)
          FROM (VALUES
           ('seo_sites','verified_at','timestamp with time zone','YES'),
           ('seo_sites','audit_dns_proof_hash','text','YES'),
           ('seo_sites','audit_dns_proof_at','timestamp with time zone','YES'),
           ('seo_audit_policies','tenant_id','uuid','NO'),
           ('seo_audit_policies','site_id','uuid','NO'),
           ('seo_audit_policies','retention_days','integer','NO'),
           ('seo_audit_policies','cadence_hours','integer','YES'),
           ('seo_audit_policies','next_due_at','timestamp with time zone','YES'),
           ('seo_audit_policies','updated_at','timestamp with time zone','NO'),
           ('seo_audit_snapshots','id','uuid','NO'),
           ('seo_audit_snapshots','tenant_id','uuid','NO'),
           ('seo_audit_snapshots','site_id','uuid','NO'),
           ('seo_audit_snapshots','request_id','uuid','NO'),
           ('seo_audit_snapshots','captured_at','timestamp with time zone','NO'),
           ('seo_audit_snapshots','expires_at','timestamp with time zone','NO'),
           ('seo_audit_snapshots','report','jsonb','NO'),
           ('seo_audit_jobs','id','uuid','NO'),
           ('seo_audit_jobs','tenant_id','uuid','NO'),
           ('seo_audit_jobs','site_id','uuid','NO'),
           ('seo_audit_jobs','scheduled_for','timestamp with time zone','NO'),
           ('seo_audit_jobs','state','text','NO'),
           ('seo_audit_jobs','attempts','integer','NO'),
           ('seo_audit_jobs','lease_token','uuid','YES'),
           ('seo_audit_jobs','lease_until','timestamp with time zone','YES'),
           ('seo_audit_jobs','finished_at','timestamp with time zone','YES'),
           ('seo_api_rate_buckets','tenant_id','uuid','NO'),
           ('seo_api_rate_buckets','subject_hash','text','NO'),
           ('seo_api_rate_buckets','bucket','text','NO'),
           ('seo_api_rate_buckets','window_started','timestamp with time zone','NO'),
           ('seo_api_rate_buckets','used_count','integer','NO')
          ) AS r(table_name,column_name,data_type,is_nullable)
          LEFT JOIN information_schema.columns c
           ON c.table_schema='public' AND c.table_name=r.table_name AND c.column_name=r.column_name)
  UNION ALL SELECT 'constraints:composite_tenant_site_foreign_keys',
         (SELECT count(*)=3 AND bool_and(c.confrelid='public.seo_sites'::regclass AND c.confdeltype='c'
           AND (SELECT array_agg(a.attname::text ORDER BY k.ord)
                FROM unnest(c.conkey) WITH ORDINALITY AS k(attnum,ord)
                JOIN pg_attribute a ON a.attrelid=c.conrelid AND a.attnum=k.attnum)
             = ARRAY['site_id','tenant_id']::text[]
           AND (SELECT array_agg(a.attname::text ORDER BY k.ord)
                FROM unnest(c.confkey) WITH ORDINALITY AS k(attnum,ord)
                JOIN pg_attribute a ON a.attrelid=c.confrelid AND a.attnum=k.attnum)
             = ARRAY['id','tenant_id']::text[])
          FROM pg_constraint c WHERE c.contype='f' AND c.conrelid IN
           ('public.seo_audit_policies'::regclass,'public.seo_audit_snapshots'::regclass,
            'public.seo_audit_jobs'::regclass))
  UNION ALL SELECT 'constraints:policy_retention_cadence_and_due_pair',
         (EXISTS(SELECT 1 FROM pg_constraint c WHERE c.conrelid='public.seo_audit_policies'::regclass
           AND c.contype='c' AND pg_get_constraintdef(c.oid) ILIKE '%retention_days >= 1%'
           AND pg_get_constraintdef(c.oid) ILIKE '%retention_days <= 90%')
          AND EXISTS(SELECT 1 FROM pg_constraint c WHERE c.conrelid='public.seo_audit_policies'::regclass
           AND c.contype='c' AND pg_get_constraintdef(c.oid) ILIKE '%cadence_hours >= 24%'
           AND pg_get_constraintdef(c.oid) ILIKE '%cadence_hours <= 168%')
          AND EXISTS(SELECT 1 FROM pg_constraint c WHERE c.conrelid='public.seo_audit_policies'::regclass
           AND c.contype='c' AND pg_get_constraintdef(c.oid) ILIKE '%cadence_hours IS NULL%'
           AND pg_get_constraintdef(c.oid) ILIKE '%next_due_at IS NULL%'))
  UNION ALL SELECT 'constraints:snapshot_expiry_size_and_page_bounds',
         (EXISTS(SELECT 1 FROM pg_constraint c WHERE c.conrelid='public.seo_audit_snapshots'::regclass
           AND c.contype='c' AND pg_get_constraintdef(c.oid) ILIKE '%expires_at%'
           AND pg_get_constraintdef(c.oid) ILIKE '%captured_at%'
           AND pg_get_constraintdef(c.oid) ILIKE '%90 days%')
          AND EXISTS(SELECT 1 FROM pg_constraint c WHERE c.conrelid='public.seo_audit_snapshots'::regclass
           AND c.contype='c' AND pg_get_constraintdef(c.oid) ILIKE '%octet_length%'
           AND pg_get_constraintdef(c.oid) ILIKE '%196608%')
          AND EXISTS(SELECT 1 FROM pg_constraint c WHERE c.conrelid='public.seo_audit_snapshots'::regclass
           AND c.contype='c' AND pg_get_constraintdef(c.oid) ILIKE '%jsonb_array_length%'
           AND pg_get_constraintdef(c.oid) ILIKE '%>= 1%'
           AND pg_get_constraintdef(c.oid) ILIKE '%<= 25%'))
  UNION ALL SELECT 'constraints:job_state_attempts_and_lease_shape',
         (EXISTS(SELECT 1 FROM pg_constraint c WHERE c.conrelid='public.seo_audit_jobs'::regclass
           AND c.contype='c' AND pg_get_constraintdef(c.oid) ILIKE '%attempts >= 1%'
           AND pg_get_constraintdef(c.oid) ILIKE '%attempts <= 3%')
          AND EXISTS(SELECT 1 FROM pg_constraint c WHERE c.conrelid='public.seo_audit_jobs'::regclass
           AND c.contype='c' AND pg_get_constraintdef(c.oid) ILIKE '%state = ''leased''%'
           AND pg_get_constraintdef(c.oid) ILIKE '%lease_token IS NOT NULL%'
           AND pg_get_constraintdef(c.oid) ILIKE '%lease_until IS NOT NULL%'
           AND pg_get_constraintdef(c.oid) ILIKE '%finished_at IS NULL%'))
  UNION ALL SELECT 'constraints:request_and_schedule_idempotency_keys',
         (EXISTS(SELECT 1 FROM pg_constraint c WHERE c.conrelid='public.seo_audit_snapshots'::regclass
           AND c.contype='u' AND pg_get_constraintdef(c.oid) ILIKE '%tenant_id, site_id, request_id%')
          AND EXISTS(SELECT 1 FROM pg_constraint c WHERE c.conrelid='public.seo_audit_jobs'::regclass
           AND c.contype='u' AND pg_get_constraintdef(c.oid) ILIKE '%tenant_id, site_id, scheduled_for%'))
  UNION ALL SELECT 'index:single_lease_is_unique_and_partial',
         EXISTS(SELECT 1 FROM pg_index i JOIN pg_class x ON x.oid=i.indexrelid
          WHERE x.oid=to_regclass('public.seo_audit_jobs_single_lease')
           AND i.indisunique AND i.indpred IS NOT NULL
           AND pg_get_expr(i.indpred,i.indrelid) ILIKE '%state = ''leased''%')
  UNION ALL SELECT 'dns:proof_pair_bound_to_verified_timestamp',
         (EXISTS(SELECT 1 FROM pg_constraint c WHERE c.conrelid='public.seo_sites'::regclass
           AND c.conname='seo_audit_dns_proof_pair' AND c.contype='c')
          AND EXISTS(SELECT 1 FROM pg_proc p WHERE p.oid=
           to_regprocedure('public.seo_audit_lease_active(uuid,uuid,uuid,uuid,text)')
           AND pg_get_functiondef(p.oid) ILIKE '%audit_dns_proof_at=s.verified_at%'
           AND pg_get_functiondef(p.oid) ILIKE '%audit_dns_proof_hash=p_expected_proof%'))
  UNION ALL SELECT 'worker:global_tenant_attempt_and_lease_caps',
         EXISTS(SELECT 1 FROM pg_proc p WHERE p.oid=
          to_regprocedure('public.seo_claim_audit_job(uuid,uuid)')
          AND pg_get_functiondef(p.oid) ILIKE '%pg_advisory_xact_lock%'
          AND pg_get_functiondef(p.oid) ILIKE '%>=4%'
          AND pg_get_functiondef(p.oid) ILIKE '%tenant_busy%'
          AND pg_get_functiondef(p.oid) ILIKE '%attempts>=3%'
          AND pg_get_functiondef(p.oid) ILIKE '%interval ''10 minutes''%')
  UNION ALL SELECT 'worker:independent_atomic_commit_and_eight_page_cap',
         EXISTS(SELECT 1 FROM pg_proc p WHERE p.oid=
          to_regprocedure('public.seo_commit_crawled_audit(uuid,uuid,uuid,uuid,text,jsonb)')
          AND pg_get_functiondef(p.oid) ILIKE '%independent_bounded_https_fetch%'
          AND pg_get_functiondef(p.oid) ILIKE '%seo_audit_lease_active%'
          AND pg_get_functiondef(p.oid) ILIKE '%between 1 and 8%'
          AND pg_get_functiondef(p.oid) ILIKE '%p_expected_proof%')
  UNION ALL SELECT 'worker:manual_capture_provenance_and_page_limit',
         EXISTS(SELECT 1 FROM pg_proc p WHERE p.oid=
          to_regprocedure('public.seo_capture_audit_snapshot(uuid,uuid,uuid,jsonb,uuid)')
          AND pg_get_functiondef(p.oid) ILIKE '%caller_supplied_observations%'
          AND pg_get_functiondef(p.oid) ILIKE '%lease_invalid%'
          AND pg_get_functiondef(p.oid) ILIKE '%between 1 and 25%')
  UNION ALL SELECT 'worker:cadence_retention_and_scoped_expiry_cleanup',
         (EXISTS(SELECT 1 FROM pg_proc p WHERE p.oid=
           to_regprocedure('public.seo_configure_audit_policy(uuid,uuid,integer,integer)')
           AND pg_get_functiondef(p.oid) ILIKE '%not between 1 and 90%'
           AND pg_get_functiondef(p.oid) ILIKE '%not between 24 and 168%')
          AND EXISTS(SELECT 1 FROM pg_proc p WHERE p.oid=
           to_regprocedure('public.seo_purge_expired_audit_history(uuid,uuid)')
           AND pg_get_functiondef(p.oid) ILIKE '%expires_at<=clock_timestamp%'
           AND pg_get_functiondef(p.oid) ILIKE '%tenant_id=p_tenant_id%'
           AND pg_get_functiondef(p.oid) ILIKE '%site_id=p_site_id%'))
  UNION ALL SELECT 'quota:shared_read_write_import_rate_caps',
         EXISTS(SELECT 1 FROM pg_proc p WHERE p.oid=
          to_regprocedure('public.seo_consume_api_quota(uuid,text,text)')
          AND pg_get_functiondef(p.oid) ILIKE '%when ''read'' then 120%'
          AND pg_get_functiondef(p.oid) ILIKE '%when ''write'' then 30%'
          AND pg_get_functiondef(p.oid) ILIKE '%when ''import'' then 8%'
          AND pg_get_functiondef(p.oid) ILIKE '%interval ''60 seconds''%')

)
SELECT check_name, ok
FROM checks
ORDER BY check_name;
