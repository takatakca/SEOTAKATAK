# Competitive gap — Ahrefs — 2026-12-06

Baseline: main dcff0b04f177ec18b004eb9887909364784cc785, CI 47653572660 success. PR #4 documents the Coolify-only PostgreSQL release gate; it does not deploy a service. Drive living handoff reviewed; production and Google OAuth remain unverified.

Official competitor sources: https://ahrefs.com/site-audit?LanguageId=1 and https://ahrefs.com/webmaster-tools/ and https://help.ahrefs.com/en/articles/13002606-what-can-i-use-for-free-in-ahrefs (reviewed 2026-12-06). Ahrefs advertises 170+ technical checks, link/redirect analysis, structured data, indexability, historical metrics and backlink reports. No account created or paid API used.

## Prioritized implementation backlog (not delivered)
1. Native verified-domain technical audit: HTTP status, redirects, title, description, canonical, robots, sitemap and internal broken links; bounded requests, DNS/IP validation against SSRF and redirects, tenant ownership, no arbitrary private network access. Record timestamps and observed evidence, not invented scores.
2. Backlink evidence: distinguish observed links from prospects; preserve source, target, observation time and rel attributes. No automated outreach or paid links.
3. Scheduled GSC imports and historical trends: authorized V1 OAuth, idempotent per-tenant jobs and quota controls. No fabricated ranking data.
4. AI citation observations: actual sources and explicit coverage limits; no paid provider without owner approval.

Release acceptance: existing authorized Coolify PostgreSQL and compatible private gateway, verified SHA, health/readiness, genuine tenant A/B checks and Google provider evidence. No claim of competitive parity until capabilities are deployed and observed. No external messages, purchases, secret changes or DB mutations. This is a documented gap analysis only, not an implemented feature.

— Taktak
