-- OPTIONAL, additive migration. Apply only to the approved SEO database after owner
-- review, backup/restore proof and 0001..0005. No scheduler or network action here.
begin;
alter table public.seo_sites add column audit_dns_proof_hash text check (audit_dns_proof_hash ~ '^[a-f0-9]{64}$'),
 add column audit_dns_proof_at timestamptz,
 add constraint seo_audit_dns_proof_pair check ((audit_dns_proof_hash is null) = (audit_dns_proof_at is null));
create table public.seo_audit_policies (
 tenant_id uuid not null,
 site_id uuid not null,
 retention_days integer not null check (retention_days between 1 and 90),
 cadence_hours integer check (cadence_hours between 24 and 168),
 next_due_at timestamptz,
 updated_at timestamptz not null default now(),
 primary key (tenant_id,site_id),
 foreign key (site_id,tenant_id) references public.seo_sites(id,tenant_id) on delete cascade,
 check ((cadence_hours is null) = (next_due_at is null))
);
create table public.seo_audit_snapshots (
 id uuid primary key default gen_random_uuid(),
 tenant_id uuid not null,
 site_id uuid not null,
 request_id uuid not null,
 captured_at timestamptz not null,
 expires_at timestamptz not null check (expires_at > captured_at and expires_at <= captured_at + interval '90 days'),
 report jsonb not null check (
  jsonb_typeof(report) = 'object' and octet_length(report::text) <= 196608
  and report @> '{"version":1,"coverage":"bounded_page_samples","comparison":null}'::jsonb
  and ((report @> '{"source":"caller_supplied_observations","independentlyFetched":false}'::jsonb and not (report ? 'crawl'))
   or (report @> '{"source":"independent_bounded_https_fetch","independentlyFetched":true}'::jsonb and jsonb_typeof(report->'crawl')='object'))
  and report ?& array['siteDomain','pages','issues','links']
  and jsonb_typeof(report->'siteDomain') = 'string'
  and jsonb_typeof(report->'pages') = 'array' and jsonb_array_length(report->'pages') between 1 and 25
  and jsonb_typeof(report->'issues') = 'array' and jsonb_typeof(report->'links') = 'object'
  and report - array['version','source','coverage','independentlyFetched','siteDomain','pages','issues','links','comparison','note','crawl'] = '{}'::jsonb
 ),
 foreign key (site_id,tenant_id) references public.seo_sites(id,tenant_id) on delete cascade,
 unique (tenant_id,site_id,request_id)
);
create index seo_audit_snapshots_scope_idx on public.seo_audit_snapshots(tenant_id,site_id,captured_at desc,id desc);
create index seo_audit_snapshots_expiry_idx on public.seo_audit_snapshots(tenant_id,site_id,expires_at);
create table public.seo_audit_jobs (
 id uuid primary key default gen_random_uuid(),
 tenant_id uuid not null,
 site_id uuid not null,
 scheduled_for timestamptz not null,
 state text not null check (state in ('leased','succeeded','failed','cancelled')),
 attempts integer not null check (attempts between 1 and 3),
 lease_token uuid,
 lease_until timestamptz,
 finished_at timestamptz,
 foreign key (site_id,tenant_id) references public.seo_sites(id,tenant_id) on delete cascade,
 unique (tenant_id,site_id,scheduled_for),
 check ((state='leased' and lease_token is not null and lease_until is not null and finished_at is null)
   or (state<>'leased' and lease_token is null and lease_until is null and finished_at is not null))
);
create unique index seo_audit_jobs_single_lease on public.seo_audit_jobs(tenant_id,site_id) where state='leased';
create index seo_audit_policies_due_idx on public.seo_audit_policies(next_due_at) where cadence_hours is not null;
alter table public.seo_audit_policies enable row level security;
alter table public.seo_audit_snapshots enable row level security;
alter table public.seo_audit_jobs enable row level security;
revoke all on public.seo_audit_policies,public.seo_audit_snapshots,public.seo_audit_jobs from public,anon,authenticated,service_role;
grant select,insert,update on public.seo_audit_policies to service_role;
grant select,insert,delete on public.seo_audit_snapshots to service_role;
grant select,insert,update,delete on public.seo_audit_jobs to service_role;
-- Database clock is authoritative for visibility. Expired records remain hidden
-- even if a cleanup worker is offline. No direct browser access to this view.
create view public.seo_active_audit_snapshots with (security_invoker=true) as
 select id,tenant_id,site_id,captured_at,expires_at,report
 from public.seo_audit_snapshots where expires_at > now();
revoke all on public.seo_active_audit_snapshots from public,anon,authenticated,service_role;
grant select on public.seo_active_audit_snapshots to service_role;

-- Serialize policy, capture, claim and completion on the existing site row.
-- The trusted signed API supplies tenant/site; DNS verification is rechecked
-- inside the transaction so a concurrent revocation cannot race a write.
create function public.seo_configure_audit_policy(p_tenant_id uuid,p_site_id uuid,p_retention_days integer,p_cadence_hours integer)
returns jsonb language plpgsql security invoker set search_path='' as $fn$
declare v_old public.seo_audit_policies%rowtype; v_new public.seo_audit_policies%rowtype; v_now timestamptz;
begin
 if p_retention_days is null or p_retention_days not between 1 and 90 or
    (p_cadence_hours is not null and p_cadence_hours not between 24 and 168) then
  return jsonb_build_object('outcome','invalid_policy');
 end if;
 perform 1 from public.seo_sites s where s.id=p_site_id and s.tenant_id=p_tenant_id and s.verified_at is not null for update;
 if not found then return jsonb_build_object('outcome','site_unavailable'); end if;
 v_now:=clock_timestamp();
 select * into v_old from public.seo_audit_policies p where p.tenant_id=p_tenant_id and p.site_id=p_site_id;
 if v_old.cadence_hours is distinct from p_cadence_hours then
  update public.seo_audit_jobs j set state='cancelled',lease_token=null,lease_until=null,finished_at=v_now
   where j.tenant_id=p_tenant_id and j.site_id=p_site_id and j.state='leased';
 end if;
 insert into public.seo_audit_policies as p (tenant_id,site_id,retention_days,cadence_hours,next_due_at,updated_at)
 values(p_tenant_id,p_site_id,p_retention_days,p_cadence_hours,
  case when p_cadence_hours is not null then v_now+make_interval(hours=>p_cadence_hours) end,v_now)
 on conflict(tenant_id,site_id) do update set retention_days=excluded.retention_days,
  cadence_hours=excluded.cadence_hours,
  next_due_at=case when p.cadence_hours is not distinct from excluded.cadence_hours then p.next_due_at else excluded.next_due_at end,
  updated_at=excluded.updated_at
 returning * into v_new;
 return jsonb_build_object('outcome','ok','policy',jsonb_build_object(
  'retention_days',v_new.retention_days,'cadence_hours',v_new.cadence_hours,'next_due_at',v_new.next_due_at,'updated_at',v_new.updated_at));
end $fn$;

create function public.seo_capture_audit_snapshot(p_tenant_id uuid,p_site_id uuid,p_request_id uuid,p_report jsonb,p_lease_token uuid default null)
returns jsonb language plpgsql security invoker set search_path='' as $fn$
declare v_site public.seo_sites%rowtype; v_policy public.seo_audit_policies%rowtype;
 v_snapshot public.seo_audit_snapshots%rowtype; v_job public.seo_audit_jobs%rowtype;
 v_now timestamptz; v_outcome text;
begin
 select * into v_site from public.seo_sites s where s.id=p_site_id and s.tenant_id=p_tenant_id and s.verified_at is not null for update;
 if not found then return jsonb_build_object('outcome','site_unavailable'); end if;
 v_now:=clock_timestamp();
 select * into v_policy from public.seo_audit_policies p where p.tenant_id=p_tenant_id and p.site_id=p_site_id;
 if not found then return jsonb_build_object('outcome','policy_required'); end if;
 if p_request_id is null or p_report is null or
  not (p_report @> jsonb_build_object('siteDomain',v_site.domain,'version',1,'source','caller_supplied_observations','coverage','bounded_page_samples','independentlyFetched',false,'comparison',null)) or
  not (p_report ?& array['pages','issues','links']) or
  jsonb_typeof(p_report->'pages') is distinct from 'array' or
  jsonb_typeof(p_report->'issues') is distinct from 'array' or
  jsonb_typeof(p_report->'links') is distinct from 'object' or
  p_report - array['version','source','coverage','independentlyFetched','siteDomain','pages','issues','links','comparison','note'] <> '{}'::jsonb then
  return jsonb_build_object('outcome','invalid_report');
 end if;
 if jsonb_array_length(p_report->'pages') not between 1 and 25 or octet_length(p_report::text)>196608 then
  return jsonb_build_object('outcome','invalid_report');
 end if;
 -- Manual callers cannot impersonate a scheduled job. A future worker must
 -- present the currently valid lease and use the job UUID as its request UUID.
 select * into v_job from public.seo_audit_jobs j where j.id=p_request_id and j.tenant_id=p_tenant_id and j.site_id=p_site_id;
 if found or p_lease_token is not null then
  if v_job.id is null or v_job.state<>'leased' or v_job.lease_token is distinct from p_lease_token or v_job.lease_until<=v_now then
   return jsonb_build_object('outcome','lease_invalid');
  end if;
 end if;
 delete from public.seo_audit_snapshots s where s.tenant_id=p_tenant_id and s.site_id=p_site_id and s.expires_at<=v_now;
 select * into v_snapshot from public.seo_audit_snapshots s where s.tenant_id=p_tenant_id and s.site_id=p_site_id and s.request_id=p_request_id;
 if found then
  if v_snapshot.report is distinct from p_report then return jsonb_build_object('outcome','conflict'); end if;
  v_outcome:='existing';
 else
  if (select count(*) from public.seo_audit_snapshots s where s.tenant_id=p_tenant_id and s.site_id=p_site_id)>=100 then
   return jsonb_build_object('outcome','capacity');
  end if;
  insert into public.seo_audit_snapshots(tenant_id,site_id,request_id,captured_at,expires_at,report)
   values(p_tenant_id,p_site_id,p_request_id,v_now,v_now+make_interval(days=>v_policy.retention_days),p_report)
   returning * into v_snapshot;
  v_outcome:='created';
 end if;
 return jsonb_build_object('outcome',v_outcome,'snapshot',jsonb_build_object(
  'id',v_snapshot.id,'captured_at',v_snapshot.captured_at,'expires_at',v_snapshot.expires_at));
end $fn$;

-- No public route, worker, cron registration or HTTP fetching is installed.
-- An authorized future worker calls this RPC for one verified site at a time.
-- Coalesce missed intervals, one active job per site, 10 minute lease, 3 attempts.
create function public.seo_claim_audit_job(p_tenant_id uuid,p_site_id uuid)
returns jsonb language plpgsql security invoker set search_path='' as $fn$
declare v_policy public.seo_audit_policies%rowtype; v_job public.seo_audit_jobs%rowtype; v_now timestamptz;
begin
 perform 1 from public.seo_sites s where s.id=p_site_id and s.tenant_id=p_tenant_id and s.verified_at is not null for update;
 if not found then return jsonb_build_object('outcome','site_unavailable'); end if;
 v_now:=clock_timestamp();
 select * into v_policy from public.seo_audit_policies p where p.tenant_id=p_tenant_id and p.site_id=p_site_id;
 if not found or v_policy.cadence_hours is null then return jsonb_build_object('outcome','not_planned'); end if;
 delete from public.seo_audit_jobs j where j.tenant_id=p_tenant_id and j.site_id=p_site_id
  and j.state<>'leased' and j.finished_at<=v_now-interval '90 days';
 select * into v_job from public.seo_audit_jobs j where j.tenant_id=p_tenant_id and j.site_id=p_site_id and j.state='leased';
 if found then
  if v_job.lease_until>v_now then return jsonb_build_object('outcome','busy'); end if;
  if v_job.attempts>=3 then
   update public.seo_audit_jobs j set state='failed',lease_token=null,lease_until=null,finished_at=v_now where j.id=v_job.id;
   return jsonb_build_object('outcome','exhausted');
  end if;
  update public.seo_audit_jobs j set attempts=j.attempts+1,lease_token=gen_random_uuid(),lease_until=v_now+interval '10 minutes'
   where j.id=v_job.id returning * into v_job;
 else
  if v_policy.next_due_at>v_now then return jsonb_build_object('outcome','not_due'); end if;
  insert into public.seo_audit_jobs(tenant_id,site_id,scheduled_for,state,attempts,lease_token,lease_until)
   values(p_tenant_id,p_site_id,v_policy.next_due_at,'leased',1,gen_random_uuid(),v_now+interval '10 minutes') returning * into v_job;
  update public.seo_audit_policies p set next_due_at=v_now+make_interval(hours=>p.cadence_hours)
   where p.tenant_id=p_tenant_id and p.site_id=p_site_id;
 end if;
 return jsonb_build_object('outcome','leased','job_id',v_job.id,'lease_token',v_job.lease_token,
  'lease_until',v_job.lease_until,'scheduled_for',v_job.scheduled_for,'attempts',v_job.attempts);
end $fn$;

create function public.seo_finish_audit_job(p_tenant_id uuid,p_site_id uuid,p_job_id uuid,p_lease_token uuid,p_succeeded boolean)
returns jsonb language plpgsql security invoker set search_path='' as $fn$
declare v_job public.seo_audit_jobs%rowtype; v_now timestamptz;
begin
 perform 1 from public.seo_sites s where s.id=p_site_id and s.tenant_id=p_tenant_id and s.verified_at is not null for update;
 if not found then return jsonb_build_object('outcome','site_unavailable'); end if;
 v_now:=clock_timestamp();
 select * into v_job from public.seo_audit_jobs j where j.id=p_job_id and j.tenant_id=p_tenant_id and j.site_id=p_site_id;
 if not found or p_succeeded is null or v_job.state<>'leased' or v_job.lease_token is distinct from p_lease_token or v_job.lease_until<=v_now then
  return jsonb_build_object('outcome','lease_invalid');
 end if;
 if p_succeeded and not exists(select 1 from public.seo_audit_snapshots s
   where s.tenant_id=p_tenant_id and s.site_id=p_site_id and s.request_id=p_job_id and s.expires_at>v_now) then
  return jsonb_build_object('outcome','snapshot_required');
 end if;
 update public.seo_audit_jobs j set state=case when p_succeeded then 'succeeded' else 'failed' end,
  lease_token=null,lease_until=null,finished_at=v_now where j.id=v_job.id;
 return jsonb_build_object('outcome',case when p_succeeded then 'succeeded' else 'failed' end);
end $fn$;

create function public.seo_purge_expired_audit_history(p_tenant_id uuid,p_site_id uuid)
returns integer language plpgsql security invoker set search_path='' as $fn$
declare v_count integer;
begin
 perform 1 from public.seo_sites s where s.id=p_site_id and s.tenant_id=p_tenant_id for update;
 if not found then return 0; end if;
 delete from public.seo_audit_snapshots s where s.tenant_id=p_tenant_id and s.site_id=p_site_id and s.expires_at<=clock_timestamp();
 get diagnostics v_count=row_count;
 return v_count;
end $fn$;
revoke all on function public.seo_configure_audit_policy(uuid,uuid,integer,integer),
 public.seo_capture_audit_snapshot(uuid,uuid,uuid,jsonb,uuid),
 public.seo_claim_audit_job(uuid,uuid),public.seo_finish_audit_job(uuid,uuid,uuid,uuid,boolean),
 public.seo_purge_expired_audit_history(uuid,uuid) from public,anon,authenticated;
grant execute on function public.seo_configure_audit_policy(uuid,uuid,integer,integer),
 public.seo_capture_audit_snapshot(uuid,uuid,uuid,jsonb,uuid),
 public.seo_claim_audit_job(uuid,uuid),public.seo_finish_audit_job(uuid,uuid,uuid,uuid,boolean),
 public.seo_purge_expired_audit_history(uuid,uuid) to service_role;
-- Only the trusted service role may check/commit an independent observation.
create function public.seo_audit_lease_active(p_tenant_id uuid,p_site_id uuid,p_job_id uuid,p_lease_token uuid,p_expected_proof text)
returns boolean language sql volatile security invoker set search_path='' as $fn$
 select exists(select 1 from public.seo_sites s
  join public.seo_audit_jobs j on j.site_id=s.id and j.tenant_id=s.tenant_id
  join public.seo_audit_policies p on p.site_id=s.id and p.tenant_id=s.tenant_id
  where s.id=p_site_id and s.tenant_id=p_tenant_id and s.verified_at is not null
   and s.audit_dns_proof_at=s.verified_at and s.audit_dns_proof_hash=p_expected_proof
   and p.cadence_hours is not null and j.id=p_job_id and j.state='leased'
   and j.lease_token=p_lease_token and j.lease_until>clock_timestamp())
$fn$;
create function public.seo_commit_crawled_audit(p_tenant_id uuid,p_site_id uuid,p_job_id uuid,p_lease_token uuid,p_expected_proof text,p_report jsonb)
returns jsonb language plpgsql security invoker set search_path='' as $fn$
declare v_site public.seo_sites%rowtype; v_policy public.seo_audit_policies%rowtype; v_snapshot public.seo_audit_snapshots%rowtype; v_now timestamptz;
begin
 select * into v_site from public.seo_sites s where s.id=p_site_id and s.tenant_id=p_tenant_id for update;
 if not found or not public.seo_audit_lease_active(p_tenant_id,p_site_id,p_job_id,p_lease_token,p_expected_proof) then
  return jsonb_build_object('outcome','lease_invalid');
 end if;
 v_now:=clock_timestamp();
 select * into v_policy from public.seo_audit_policies p where p.tenant_id=p_tenant_id and p.site_id=p_site_id;
 if p_report is null or not (p_report @> jsonb_build_object('siteDomain',v_site.domain,'version',1,'source','independent_bounded_https_fetch','coverage','bounded_page_samples','independentlyFetched',true,'comparison',null))
  or not (p_report ?& array['pages','issues','links','crawl'])
  or jsonb_typeof(p_report->'pages') is distinct from 'array'
  or jsonb_typeof(p_report->'issues') is distinct from 'array'
  or jsonb_typeof(p_report->'links') is distinct from 'object'
  or jsonb_typeof(p_report->'crawl') is distinct from 'object'
  or p_report - array['version','source','coverage','independentlyFetched','siteDomain','pages','issues','links','comparison','note','crawl'] <> '{}'::jsonb
  then return jsonb_build_object('outcome','invalid_report'); end if;
 if jsonb_array_length(p_report->'pages') not between 1 and 8 or octet_length(p_report::text)>196608
  then return jsonb_build_object('outcome','invalid_report'); end if;
 delete from public.seo_audit_snapshots s where s.tenant_id=p_tenant_id and s.site_id=p_site_id and s.expires_at<=v_now;
 select * into v_snapshot from public.seo_audit_snapshots s where s.tenant_id=p_tenant_id and s.site_id=p_site_id and s.request_id=p_job_id;
 if found then
  if v_snapshot.report is distinct from p_report then return jsonb_build_object('outcome','conflict'); end if;
 else
  if (select count(*) from public.seo_audit_snapshots s where s.tenant_id=p_tenant_id and s.site_id=p_site_id)>=100
   then return jsonb_build_object('outcome','capacity'); end if;
  insert into public.seo_audit_snapshots(tenant_id,site_id,request_id,captured_at,expires_at,report)
   values(p_tenant_id,p_site_id,p_job_id,v_now,v_now+make_interval(days=>v_policy.retention_days),p_report) returning * into v_snapshot;
 end if;
 update public.seo_audit_jobs j set state='succeeded',lease_token=null,lease_until=null,finished_at=v_now
  where j.id=p_job_id and j.tenant_id=p_tenant_id and j.site_id=p_site_id;
 return jsonb_build_object('outcome','succeeded','snapshot_id',v_snapshot.id);
end $fn$;
revoke all on function public.seo_audit_lease_active(uuid,uuid,uuid,uuid,text),
 public.seo_commit_crawled_audit(uuid,uuid,uuid,uuid,text,jsonb) from public,anon,authenticated;
grant execute on function public.seo_audit_lease_active(uuid,uuid,uuid,uuid,text),
 public.seo_commit_crawled_audit(uuid,uuid,uuid,uuid,text,jsonb) to service_role;
commit;
),
 add column audit_dns_proof_at timestamptz,
 add constraint seo_audit_dns_proof_pair check ((audit_dns_proof_hash is null) = (audit_dns_proof_at is null));
create table public.seo_audit_policies (
 tenant_id uuid not null,
 site_id uuid not null,
 retention_days integer not null check (retention_days between 1 and 90),
 cadence_hours integer check (cadence_hours between 24 and 168),
 next_due_at timestamptz,
 updated_at timestamptz not null default now(),
 primary key (tenant_id,site_id),
 foreign key (site_id,tenant_id) references public.seo_sites(id,tenant_id) on delete cascade,
 check ((cadence_hours is null) = (next_due_at is null))
);
create table public.seo_audit_snapshots (
 id uuid primary key default gen_random_uuid(),
 tenant_id uuid not null,
 site_id uuid not null,
 request_id uuid not null,
 captured_at timestamptz not null,
 expires_at timestamptz not null check (expires_at > captured_at and expires_at <= captured_at + interval '90 days'),
 report jsonb not null check (
  jsonb_typeof(report) = 'object' and octet_length(report::text) <= 196608
  and report @> '{"version":1,"source":"caller_supplied_observations","coverage":"bounded_page_samples","independentlyFetched":false,"comparison":null}'::jsonb
  and report ?& array['siteDomain','pages','issues','links']
  and jsonb_typeof(report->'siteDomain') = 'string'
  and jsonb_typeof(report->'pages') = 'array' and jsonb_array_length(report->'pages') between 1 and 25
  and jsonb_typeof(report->'issues') = 'array' and jsonb_typeof(report->'links') = 'object'
  and report - array['version','source','coverage','independentlyFetched','siteDomain','pages','issues','links','comparison','note'] = '{}'::jsonb
 ),
 foreign key (site_id,tenant_id) references public.seo_sites(id,tenant_id) on delete cascade,
 unique (tenant_id,site_id,request_id)
);
create index seo_audit_snapshots_scope_idx on public.seo_audit_snapshots(tenant_id,site_id,captured_at desc,id desc);
create index seo_audit_snapshots_expiry_idx on public.seo_audit_snapshots(tenant_id,site_id,expires_at);
create table public.seo_audit_jobs (
 id uuid primary key default gen_random_uuid(),
 tenant_id uuid not null,
 site_id uuid not null,
 scheduled_for timestamptz not null,
 state text not null check (state in ('leased','succeeded','failed','cancelled')),
 attempts integer not null check (attempts between 1 and 3),
 lease_token uuid,
 lease_until timestamptz,
 finished_at timestamptz,
 foreign key (site_id,tenant_id) references public.seo_sites(id,tenant_id) on delete cascade,
 unique (tenant_id,site_id,scheduled_for),
 check ((state='leased' and lease_token is not null and lease_until is not null and finished_at is null)
   or (state<>'leased' and lease_token is null and lease_until is null and finished_at is not null))
);
create unique index seo_audit_jobs_single_lease on public.seo_audit_jobs(tenant_id,site_id) where state='leased';
create index seo_audit_policies_due_idx on public.seo_audit_policies(next_due_at) where cadence_hours is not null;
alter table public.seo_audit_policies enable row level security;
alter table public.seo_audit_snapshots enable row level security;
alter table public.seo_audit_jobs enable row level security;
revoke all on public.seo_audit_policies,public.seo_audit_snapshots,public.seo_audit_jobs from public,anon,authenticated,service_role;
grant select,insert,update on public.seo_audit_policies to service_role;
grant select,insert,delete on public.seo_audit_snapshots to service_role;
grant select,insert,update,delete on public.seo_audit_jobs to service_role;
-- Database clock is authoritative for visibility. Expired records remain hidden
-- even if a cleanup worker is offline. No direct browser access to this view.
create view public.seo_active_audit_snapshots with (security_invoker=true) as
 select id,tenant_id,site_id,captured_at,expires_at,report
 from public.seo_audit_snapshots where expires_at > now();
revoke all on public.seo_active_audit_snapshots from public,anon,authenticated,service_role;
grant select on public.seo_active_audit_snapshots to service_role;

-- Serialize policy, capture, claim and completion on the existing site row.
-- The trusted signed API supplies tenant/site; DNS verification is rechecked
-- inside the transaction so a concurrent revocation cannot race a write.
create function public.seo_configure_audit_policy(p_tenant_id uuid,p_site_id uuid,p_retention_days integer,p_cadence_hours integer)
returns jsonb language plpgsql security invoker set search_path='' as $fn$
declare v_old public.seo_audit_policies%rowtype; v_new public.seo_audit_policies%rowtype; v_now timestamptz;
begin
 if p_retention_days is null or p_retention_days not between 1 and 90 or
    (p_cadence_hours is not null and p_cadence_hours not between 24 and 168) then
  return jsonb_build_object('outcome','invalid_policy');
 end if;
 perform 1 from public.seo_sites s where s.id=p_site_id and s.tenant_id=p_tenant_id and s.verified_at is not null for update;
 if not found then return jsonb_build_object('outcome','site_unavailable'); end if;
 v_now:=clock_timestamp();
 select * into v_old from public.seo_audit_policies p where p.tenant_id=p_tenant_id and p.site_id=p_site_id;
 if v_old.cadence_hours is distinct from p_cadence_hours then
  update public.seo_audit_jobs j set state='cancelled',lease_token=null,lease_until=null,finished_at=v_now
   where j.tenant_id=p_tenant_id and j.site_id=p_site_id and j.state='leased';
 end if;
 insert into public.seo_audit_policies as p (tenant_id,site_id,retention_days,cadence_hours,next_due_at,updated_at)
 values(p_tenant_id,p_site_id,p_retention_days,p_cadence_hours,
  case when p_cadence_hours is not null then v_now+make_interval(hours=>p_cadence_hours) end,v_now)
 on conflict(tenant_id,site_id) do update set retention_days=excluded.retention_days,
  cadence_hours=excluded.cadence_hours,
  next_due_at=case when p.cadence_hours is not distinct from excluded.cadence_hours then p.next_due_at else excluded.next_due_at end,
  updated_at=excluded.updated_at
 returning * into v_new;
 return jsonb_build_object('outcome','ok','policy',jsonb_build_object(
  'retention_days',v_new.retention_days,'cadence_hours',v_new.cadence_hours,'next_due_at',v_new.next_due_at,'updated_at',v_new.updated_at));
end $fn$;

create function public.seo_capture_audit_snapshot(p_tenant_id uuid,p_site_id uuid,p_request_id uuid,p_report jsonb,p_lease_token uuid default null)
returns jsonb language plpgsql security invoker set search_path='' as $fn$
declare v_site public.seo_sites%rowtype; v_policy public.seo_audit_policies%rowtype;
 v_snapshot public.seo_audit_snapshots%rowtype; v_job public.seo_audit_jobs%rowtype;
 v_now timestamptz; v_outcome text;
begin
 select * into v_site from public.seo_sites s where s.id=p_site_id and s.tenant_id=p_tenant_id and s.verified_at is not null for update;
 if not found then return jsonb_build_object('outcome','site_unavailable'); end if;
 v_now:=clock_timestamp();
 select * into v_policy from public.seo_audit_policies p where p.tenant_id=p_tenant_id and p.site_id=p_site_id;
 if not found then return jsonb_build_object('outcome','policy_required'); end if;
 if p_request_id is null or p_report is null or
  not (p_report @> jsonb_build_object('siteDomain',v_site.domain,'version',1,'source','caller_supplied_observations','coverage','bounded_page_samples','independentlyFetched',false,'comparison',null)) or
  not (p_report ?& array['pages','issues','links']) or
  jsonb_typeof(p_report->'pages') is distinct from 'array' or
  jsonb_typeof(p_report->'issues') is distinct from 'array' or
  jsonb_typeof(p_report->'links') is distinct from 'object' or
  p_report - array['version','source','coverage','independentlyFetched','siteDomain','pages','issues','links','comparison','note'] <> '{}'::jsonb then
  return jsonb_build_object('outcome','invalid_report');
 end if;
 if jsonb_array_length(p_report->'pages') not between 1 and 25 or octet_length(p_report::text)>196608 then
  return jsonb_build_object('outcome','invalid_report');
 end if;
 -- Manual callers cannot impersonate a scheduled job. A future worker must
 -- present the currently valid lease and use the job UUID as its request UUID.
 select * into v_job from public.seo_audit_jobs j where j.id=p_request_id and j.tenant_id=p_tenant_id and j.site_id=p_site_id;
 if found or p_lease_token is not null then
  if v_job.id is null or v_job.state<>'leased' or v_job.lease_token is distinct from p_lease_token or v_job.lease_until<=v_now then
   return jsonb_build_object('outcome','lease_invalid');
  end if;
 end if;
 delete from public.seo_audit_snapshots s where s.tenant_id=p_tenant_id and s.site_id=p_site_id and s.expires_at<=v_now;
 select * into v_snapshot from public.seo_audit_snapshots s where s.tenant_id=p_tenant_id and s.site_id=p_site_id and s.request_id=p_request_id;
 if found then
  if v_snapshot.report is distinct from p_report then return jsonb_build_object('outcome','conflict'); end if;
  v_outcome:='existing';
 else
  if (select count(*) from public.seo_audit_snapshots s where s.tenant_id=p_tenant_id and s.site_id=p_site_id)>=100 then
   return jsonb_build_object('outcome','capacity');
  end if;
  insert into public.seo_audit_snapshots(tenant_id,site_id,request_id,captured_at,expires_at,report)
   values(p_tenant_id,p_site_id,p_request_id,v_now,v_now+make_interval(days=>v_policy.retention_days),p_report)
   returning * into v_snapshot;
  v_outcome:='created';
 end if;
 return jsonb_build_object('outcome',v_outcome,'snapshot',jsonb_build_object(
  'id',v_snapshot.id,'captured_at',v_snapshot.captured_at,'expires_at',v_snapshot.expires_at));
end $fn$;

-- No public route, worker, cron registration or HTTP fetching is installed.
-- An authorized future worker calls this RPC for one verified site at a time.
-- Coalesce missed intervals, one active job per site, 10 minute lease, 3 attempts.
create function public.seo_claim_audit_job(p_tenant_id uuid,p_site_id uuid)
returns jsonb language plpgsql security invoker set search_path='' as $fn$
declare v_policy public.seo_audit_policies%rowtype; v_job public.seo_audit_jobs%rowtype; v_now timestamptz;
begin
 perform 1 from public.seo_sites s where s.id=p_site_id and s.tenant_id=p_tenant_id and s.verified_at is not null for update;
 if not found then return jsonb_build_object('outcome','site_unavailable'); end if;
 v_now:=clock_timestamp();
 select * into v_policy from public.seo_audit_policies p where p.tenant_id=p_tenant_id and p.site_id=p_site_id;
 if not found or v_policy.cadence_hours is null then return jsonb_build_object('outcome','not_planned'); end if;
 delete from public.seo_audit_jobs j where j.tenant_id=p_tenant_id and j.site_id=p_site_id
  and j.state<>'leased' and j.finished_at<=v_now-interval '90 days';
 select * into v_job from public.seo_audit_jobs j where j.tenant_id=p_tenant_id and j.site_id=p_site_id and j.state='leased';
 if found then
  if v_job.lease_until>v_now then return jsonb_build_object('outcome','busy'); end if;
  if v_job.attempts>=3 then
   update public.seo_audit_jobs j set state='failed',lease_token=null,lease_until=null,finished_at=v_now where j.id=v_job.id;
   return jsonb_build_object('outcome','exhausted');
  end if;
  update public.seo_audit_jobs j set attempts=j.attempts+1,lease_token=gen_random_uuid(),lease_until=v_now+interval '10 minutes'
   where j.id=v_job.id returning * into v_job;
 else
  if v_policy.next_due_at>v_now then return jsonb_build_object('outcome','not_due'); end if;
  insert into public.seo_audit_jobs(tenant_id,site_id,scheduled_for,state,attempts,lease_token,lease_until)
   values(p_tenant_id,p_site_id,v_policy.next_due_at,'leased',1,gen_random_uuid(),v_now+interval '10 minutes') returning * into v_job;
  update public.seo_audit_policies p set next_due_at=v_now+make_interval(hours=>p.cadence_hours)
   where p.tenant_id=p_tenant_id and p.site_id=p_site_id;
 end if;
 return jsonb_build_object('outcome','leased','job_id',v_job.id,'lease_token',v_job.lease_token,
  'lease_until',v_job.lease_until,'scheduled_for',v_job.scheduled_for,'attempts',v_job.attempts);
end $fn$;

create function public.seo_finish_audit_job(p_tenant_id uuid,p_site_id uuid,p_job_id uuid,p_lease_token uuid,p_succeeded boolean)
returns jsonb language plpgsql security invoker set search_path='' as $fn$
declare v_job public.seo_audit_jobs%rowtype; v_now timestamptz;
begin
 perform 1 from public.seo_sites s where s.id=p_site_id and s.tenant_id=p_tenant_id and s.verified_at is not null for update;
 if not found then return jsonb_build_object('outcome','site_unavailable'); end if;
 v_now:=clock_timestamp();
 select * into v_job from public.seo_audit_jobs j where j.id=p_job_id and j.tenant_id=p_tenant_id and j.site_id=p_site_id;
 if not found or p_succeeded is null or v_job.state<>'leased' or v_job.lease_token is distinct from p_lease_token or v_job.lease_until<=v_now then
  return jsonb_build_object('outcome','lease_invalid');
 end if;
 if p_succeeded and not exists(select 1 from public.seo_audit_snapshots s
   where s.tenant_id=p_tenant_id and s.site_id=p_site_id and s.request_id=p_job_id and s.expires_at>v_now) then
  return jsonb_build_object('outcome','snapshot_required');
 end if;
 update public.seo_audit_jobs j set state=case when p_succeeded then 'succeeded' else 'failed' end,
  lease_token=null,lease_until=null,finished_at=v_now where j.id=v_job.id;
 return jsonb_build_object('outcome',case when p_succeeded then 'succeeded' else 'failed' end);
end $fn$;

create function public.seo_purge_expired_audit_history(p_tenant_id uuid,p_site_id uuid)
returns integer language plpgsql security invoker set search_path='' as $fn$
declare v_count integer;
begin
 perform 1 from public.seo_sites s where s.id=p_site_id and s.tenant_id=p_tenant_id for update;
 if not found then return 0; end if;
 delete from public.seo_audit_snapshots s where s.tenant_id=p_tenant_id and s.site_id=p_site_id and s.expires_at<=clock_timestamp();
 get diagnostics v_count=row_count;
 return v_count;
end $fn$;
revoke all on function public.seo_configure_audit_policy(uuid,uuid,integer,integer),
 public.seo_capture_audit_snapshot(uuid,uuid,uuid,jsonb,uuid),
 public.seo_claim_audit_job(uuid,uuid),public.seo_finish_audit_job(uuid,uuid,uuid,uuid,boolean),
 public.seo_purge_expired_audit_history(uuid,uuid) from public,anon,authenticated;
grant execute on function public.seo_configure_audit_policy(uuid,uuid,integer,integer),
 public.seo_capture_audit_snapshot(uuid,uuid,uuid,jsonb,uuid),
 public.seo_claim_audit_job(uuid,uuid),public.seo_finish_audit_job(uuid,uuid,uuid,uuid,boolean),
 public.seo_purge_expired_audit_history(uuid,uuid) to service_role;
commit;
