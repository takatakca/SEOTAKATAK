## 2026-12-13 — refreshed direct-competitor review: Ahrefs

### Current Ahrefs capability set (public product documentation)
Ahrefs is now broader than a conventional crawler:
- **Site Audit:** 180+ SEO/AEO issue checks, JavaScript rendering, issue severity groups, bulk exports, internal-link suggestions, redirect/indexability/schema/robots/sitemap checks, and Page Explorer/Link Explorer with 250+ data points. The public product page also advertises IndexNow, automated fixes ("Patches"), and always-on crawling.
- **History and monitoring:** scheduled crawls, a crawl history, daily change tracking, page-level HTML/text snapshots, new/resolved issue views and time comparisons. Always-on Audit prioritizes important pages and records daily changes.
- **AI visibility:** Brand Radar tracks custom prompts and an AI Visibility Index across 600M+ modeled prompts/five AI indexes; public metrics include mentions, citations, impressions, AI Share of Voice and sentiment, with offsite sources such as YouTube, Reddit and TikTok.
- **Pricing snapshot:** Ahrefs public pricing currently lists Lite $129/mo, Standard $249/mo and Advanced $449/mo (USD, tax extra), with 100k/500k/1.5M monthly crawl credits and 150/300/600 Brand Radar prompt checks respectively. Brand Radar custom prompt tracking is advertised from $50/mo and AI Visibility Index from $199/mo. Verify pricing before any commercial comparison.
- **Sources:** [Site Audit](https://ahrefs.com/site-audit), [Site Audit introduction/history](https://ahrefs.com/academy/how-to-use-ahrefs/site-audit/introduction/), [Always-on Audit](https://help.ahrefs.com/en/articles/10957674-how-always-on-audit-works), [Page Explorer](https://ahrefs.com/academy/how-to-use-ahrefs/site-audit/page-explorer/), [Brand Radar](https://ahrefs.com/brand-radar), [AI Visibility Index](https://ahrefs.com/ai-visibility-index), [pricing](https://ahrefs.com/pricing).

### Community signal (anecdotal, not a benchmark)
Recent Reddit discussions mention concerns about credit limits/pricing and stale third-party keyword recrawls; other users emphasize that Ahrefs' strongest differentiator is its backlink/competitor index, while Google Search Console is preferable for first-party clicks/impressions/positions on owned sites. These are individual reports, not evidence that Ahrefs data is generally inaccurate: [keyword freshness discussion](https://www.reddit.com/r/SEO/comments/1tczetd/anyone_finding_ahrefs_for_seo_visibility/), [2026 tool-switch comparison](https://www.reddit.com/r/TechSEO/comments/1y10zhj/thinking_of_not_renewing_ahrefs_lite_whos/), [alternatives/pricing discussion](https://www.reddit.com/r/SEO_tools_reviews/comments/1v1kbsk/i_tested_7_ahrefs_alternatives_over_6_months_so/).

### SEOTAKATAK assessment and recommended differentiation
SEOTAKATAK's codebase has tenant-scoped owned-site technical checks, bounded backlink evidence verification, GSC import paths, read-only Merchant API v1 inspection, editorial briefs/review, exports, deletion receipts and shared quotas. These are CI/code capabilities, not currently live production services. It does **not** have Ahrefs-scale keyword/backlink indexes, scheduled/always-on crawl history or verified AI citation monitoring. Do not claim parity.

Recommended sequence after the production and V1 gates:
1. Build scheduled incremental crawls with persisted page snapshots and issue lifecycle (new/resolved/regressed), each tied to timestamp, exact URL and evidence.
2. Add an issue work queue with severity, affected URLs, accountable owner, remediation guidance and verified before/after evidence. Keep site mutations approval-gated; do not auto-publish.
3. Add opt-in custom AEO prompt observations for each tenant: platform, locale, prompt, timestamp, raw response/source URL evidence, mention/citation and coverage limits. Do not attempt to reproduce a proprietary prompt corpus or infer citations.
4. Complete first-party GSC and Merchant API v1 connections through TAKATAK V1, with actual account/tenant binding and honest provider statuses.
5. Keep backlink prospects distinct from observed/verified links; record source, target, time, HTTP result and rel attributes. Do not compete on raw index size or buy links.

**Positioning:** a TAKATAK-native SEO operations workspace built around each client's verified domain and first-party evidence—not an Ahrefs clone. No Ahrefs account, paid API, purchase or competitor data export was used.

## 2026-12-10 17:42 EST — SEOTAKATAK · PR #5

The [Ahrefs overview](https://ahrefs.com/academy/how-to-use-ahrefs/site-audit/overview) groups issues by severity and affected URLs. [Page Explorer](https://docs.ahrefs.com/en/api/reference/site-audit/get-page-explorer) distinguishes missing URLs from resolved issues. PR #5 adds grouped actions, duplicate titles and descriptions, in-sample link errors and comparison of two supplied samples. SEOTAKATAK still lacks scheduled crawling, persisted history and verified AI citation coverage. These samples do not establish parity or public availability.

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


## Mise à jour d'implémentation — 2026-12-10

Les deux premiers écarts sont désormais **livrés en code et couverts par CI**, mais pas encore certifiés LIVE.

1. Audit technique : moteur hors-ligne + route tenant-scoped pour site DNS vérifié, contrôles URL/statut/title/description/canonical/robots/H1/alt/viewport, provenance explicite et aucune revendication de ranking.
2. Backlinks : validation d'observation bornée + vérification indépendante HTTPS bornée avec résolution DNS/IP épinglée, blocage SSRF des réseaux privés/réservés, redirections revalidées, cible limitée au site vérifié et attributs rel capturés. L'existence du lien peut être vérifiée; le caractère « earned », la permanence et l'effet SEO ne sont jamais inférés.

Baseline : `af5eabd8c69dc7e9c5b60d42f75b6cb6ebf55b30`, CI `48624751672` SUCCESS. L'acceptation production reste inchangée : DNS public, readiness PostgreSQL, vrais tenants V1 et OAuth Merchant doivent encore être vérifiés.
