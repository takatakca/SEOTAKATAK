begin;
do $fleet$
declare
 tenant uuid; site uuid; i integer; r jsonb;
 first_tenant uuid; first_site uuid; first_job uuid; first_token uuid;
 second_site uuid; fifth_tenant uuid; fifth_site uuid;
begin
 for i in 1..5 loop
  tenant:=gen_random_uuid();site:=gen_random_uuid();
  insert into public.seo_sites(id,tenant_id,domain,niche,market,verified_at) values(site,tenant,'ci-'||i||'.test','SEO','Canada',now());
  perform public.seo_configure_audit_policy(tenant,site,30,24);
  update public.seo_audit_policies p set next_due_at=now()-interval '1 minute' where p.site_id=site;
  r:=public.seo_claim_audit_job(tenant,site);
  if i<=4 and r->>'outcome'<>'leased' then raise exception 'Fleet admitted too few %',r; end if;
  if i=1 then
   first_tenant:=tenant;first_site:=site;first_job:=(r->>'job_id')::uuid;first_token:=(r->>'lease_token')::uuid;
   second_site:=gen_random_uuid();
   insert into public.seo_sites(id,tenant_id,domain,niche,market,verified_at) values(second_site,tenant,'ci-other.test','SEO','Canada',now());
   perform public.seo_configure_audit_policy(tenant,second_site,30,24);
   update public.seo_audit_policies p set next_due_at=now()-interval '1 minute' where p.site_id=second_site;
   if public.seo_claim_audit_job(tenant,second_site)->>'outcome'<>'tenant_busy' then raise exception 'Tenant cap bypassed'; end if;
  end if;
  if i=5 then
   fifth_tenant:=tenant;fifth_site:=site;
   if r->>'outcome'<>'fleet_busy' then raise exception 'Fleet cap bypassed'; end if;
  end if;
 end loop;
 if (select count(*) from public.seo_audit_jobs where state='leased' and lease_until>clock_timestamp())<>4 then raise exception 'Fleet active count wrong'; end if;
 if public.seo_finish_audit_job(first_tenant,first_site,first_job,first_token,false)->>'outcome'<>'failed' then raise exception 'Lease release failed'; end if;
 if public.seo_claim_audit_job(fifth_tenant,fifth_site)->>'outcome'<>'leased' then raise exception 'Released slot not reused'; end if;
end $fleet$;
rollback;
