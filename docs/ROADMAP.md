# Roadmap & release gates

## P0 foundation
- [x] Repository and TAKATAK V1 SEO inventory
- [x] Signed scoped service API; tenant-separated sites, opportunities, prospects and briefs
- [x] PostgreSQL migration, Docker, CI and tests
- [ ] Add TAKATAK V1 portfolio dashboard via PR (owner-coordinator merge)
- [ ] Provision authorized existing non-billable Supabase/PostgreSQL, Coolify runtime secrets and real end-to-end persistence tests; merged PR #3 adds deploy contract checks but production remains unverified.
- [x] Add read-only V1-signed tenant A/B production smoke command with synthetic CI tests (2026-12-05).
- [ ] Execute smoke on real authorized V1-issued tokens after approved production deploy; verify the actual running SHA.

## P1
- [ ] Reuse TAKATAK V1 Google Search Console authorization and connector status
- [ ] Automated scheduled Search Console imports with quotas/idempotent jobs
- [ ] Verified backlink data provider integration and distinguishing earned links from prospects
- [ ] Original article editorial approval, CMS connections, language localization
- [ ] SEO report export using TAKATAK V1 reporting capability
- [ ] Server logs, uptime probes, admin audit trails

## P2
- [ ] AI answer citation observation with recorded sources and limitations
- [ ] Compliant editorial outreach queue with recipient opt-outs
- [ ] Dashboard subscription/entitlement and TAKATAK billing
- [ ] Priority scheduling across approved client sites and safe rollback
