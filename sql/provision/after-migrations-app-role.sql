-- Owner-run provisioning, step 3 of 3, after migrations 0001..0005.
-- Creates the least-privilege login role used by SEO_DATABASE_URL.
-- The role has no password here: set one out of band (psql \password seotakatak_app,
-- or scripts/db-provision.mjs with SEO_APP_DB_PASSWORD). Idempotent.
do $app_role$
begin
 if not exists (select 1 from pg_catalog.pg_roles where rolname='seotakatak_app') then
  create role seotakatak_app login;
 end if;
end
$app_role$;
-- Row security is enabled on every SEO table with no policies, exactly like the
-- Supabase service role: the API role bypasses RLS and the API itself enforces
-- the signed tenant filter on every query. No superuser, no DDL, no role admin.
alter role seotakatak_app with login nosuperuser nocreatedb nocreaterole noreplication bypassrls connection limit 20;
grant usage on schema public to seotakatak_app;
grant select,insert,update,delete on public.seo_sites to seotakatak_app;
grant select,insert,update on public.seo_opportunities,public.seo_prospects,public.seo_briefs to seotakatak_app;
grant select,insert on public.seo_site_deletion_receipts to seotakatak_app;
grant select,insert,update on public.seo_api_rate_buckets to seotakatak_app;
grant execute on function public.seo_delete_site_with_receipt(uuid,uuid,text,text) to seotakatak_app;
grant execute on function public.seo_consume_api_quota(uuid,text,text) to seotakatak_app;
