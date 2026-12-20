## 2026-12-13 — targeted crawler comparison

[Ahrefs Site Audit](https://ahrefs.com/site-audit) advertises 180+ checks, JavaScript rendering and large-scale discovery. Its [settings guide](https://help.ahrefs.com/en/articles/9082329-how-should-i-configure-my-site-audit-settings) documents scheduling, crawl bounds and robots controls; [URL exclusions](https://help.ahrefs.com/en/articles/1399389-how-to-avoid-crawling-specific-pages-in-site-audit) provide pattern-based scope. SEOTAKATAK's draft collector applies an intentionally tighter model: exact hostname and explicit public paths, query/redirect refusal, robots enforcement, pinned public DNS, hard page/byte/time limits, static evidence with separate provenance and durable leases. No rendered crawl, whole-site coverage, proprietary index, real production or feature parity claimed. No signup, purchase or external service invocation.

## 2026-12-13 20:21 EST — competitive assessment and product implications

### Competitive position
Ahrefs is a mature all-in-one search-intelligence suite, not just a site crawler. Its current Site Audit page advertises 180+ SEO/AEO checks, JS rendering, up to 170k URLs/minute (vendor claim), 5k pages/month on the free tier, 250+ per-page data points, severity-based issue grouping, bulk exports, IndexNow and Patches that publish fixes. Always-on Audit adds prioritized 24/7 recrawling and day-by-day page/issue history. Brand Radar adds custom prompt tracking, AI mentions/citations/sentiment, offsite-source discovery and a 600M+ prompt index. Public plan pricing is Lite $129, Standard $249 and Advanced $449 per month (USD, tax extra); the pricing page lists 100k/500k/1.5M crawl credits and 150/300/600 AI prompt checks. Brand Radar prompt tracking starts at $50/mo and AI Visibility Index at $199/mo. These are vendor-published claims and prices, not independent performance tests.

### What users report
A May 2026 r/SEO discussion (47 votes) includes anecdotal reports that some third-party keyword recrawls lagged by months after search-result changes; replies recommend GSC/GA4 for owned-site performance and describe Ahrefs as useful for opportunity/backlink research. A July 2026 alternatives thread (24 votes) raises credit/cost concerns. These are self-selected discussions, not representative evidence that Ahrefs is generally inaccurate. Links: [keyword freshness and GSC discussion](https://www.reddit.com/r/SEO/comments/1tczetd/anyone_finding_ahrefs_for_seo_visibility/), [alternatives and credit costs](https://www.reddit.com/r/SEO_tools_reviews/comments/1v1kbsk/i_tested_7_ahrefs_alternatives_over_6_months_so/).

### SEOTAKATAK gap and strategy
SEOTAKATAK's codebase contains tenant-scoped owned-site operations, DNS ownership challenges, a technical audit surface, evidence-aware backlink prospects, GSC import paths, read-only Merchant API v1 inspection, draft/editorial review, exports, deletion receipts and shared quotas. These are implementation/CI capabilities, not live production proof. It does not currently have Ahrefs' broad proprietary keyword/backlink index, continuous crawl history or verified AI citation monitoring. It must not claim parity.

The defensible differentiation is **TAKATAK-native SEO operations with first-party evidence**:
1. Once production is ready, add scheduled incremental crawls and immutable page snapshots; track issue states as new, resolved or regressed with exact URL, timestamp and evidence.
2. Build a client issue queue with severity, affected URLs, remediation, accountable owner and verified before/after evidence. Keep website changes behind explicit approval; do not auto-publish.
3. Add opt-in custom AEO prompt observations per tenant with platform, locale, prompt, response snapshot, cited source URLs, timestamp and coverage limits. Do not infer citations or imitate a proprietary prompt corpus.
4. Finish actual V1-authorized GSC and per-merchant Merchant API v1 connections; use GSC for owned-site clicks/impressions/positions and label third-party estimates separately.
5. Keep backlink prospects distinct from independently observed/verified links; record source, target, time, HTTP result and rel attributes. Do not compete on raw index size or buy links.

**Recommendation:** position SEOTAKATAK as the evidence-backed, tenant-scoped operating layer inside TAKATAK V1—not an Ahrefs clone. Ship crawl history and issue lifecycle before expanding into AI visibility. All roadmap items above remain future work behind the live release and V1/provider gates.

## 2026-12-13 — source refinement for refreshed Ahrefs review

The current public Site Audit page states 180+ SEO/AEO issues, up to 170k URLs crawled per minute (vendor claim), a free tier up to 5k pages/month, JS rendering, 250+ Page Explorer/Link Explorer data points, issue priority groups, bulk exports, IndexNow and Patches. Ahrefs' Always-on Audit help page describes 24/7 prioritized recrawling and day-by-day issue/page history. Brand Radar currently states 618 million prompts on its product page; the pricing page states 621 million+ on its index card, so record this as a changing 600M+ scale claim, not a fixed guarantee. Public prices remain Lite $129, Standard $249 and Advanced $449/month (USD, tax extra); Brand Radar prompt tracking starts at $50/month and AI Visibility Index at $199/month.

Updated official sources: [Site Audit](https://ahrefs.com/site-audit), [Always-on Audit](https://help.ahrefs.com/en/articles/10957674-how-always-on-audit-works), [Brand Radar](https://ahrefs.com/brand-radar), [pricing](https://ahrefs.com/pricing).

Community evidence is anecdotal, not a general accuracy verdict. The May 2026 r/SEO discussion (47 votes) contains user reports of long intervals between third-party keyword recrawls and comments recommending GSC/GA4 for owned-site performance while retaining Ahrefs for opportunity/backlink research: [thread](https://www.reddit.com/r/SEO/comments/1tczetd/anyone_finding_ahrefs_for_seo_visibility/). A July 2026 alternatives discussion (24 votes) raises credit-cost concerns and compares alternatives: [thread](https://www.reddit.com/r/SEO_tools_reviews/comments/1v1kbsk/i_tested_7_ahrefs_alternatives_over_6_months_so/). Do not treat either thread as a controlled benchmark.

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

## 2026-12-14 — Free backlink authority baseline (Ahrefs)

- Ahrefs free Domain Rating endpoint returned: `takatak.ca=34`, `www.takatak.ca=34`, `seo.takatak.ca=0`; competitor reference points: `ahrefs.com=91`, `semrush.com=92`, `seranking.com=86`. API response reported 0 units consumed. DR is a logarithmic backlink-profile strength metric, not a backlink count, traffic estimate or editorial-quality score.
- Search engine query `site:takatak.ca/seo` surfaced the public SEO page (search snapshot says crawled last month); it labels Site Audit, Core Web Vitals and 15 free tools as live; portfolio/Search Console opportunities as Early access; Backlinks as Planned; AI citation measurement as requiring a connected data source. This is a historical search snapshot, not a fresh origin read. Source: https://takatak.ca/seo .
- A separate `site:seo.takatak.ca` search returned no results. This is not proof of DNS failure or definitive non-indexation. Current public direct opens of SEO API routes remain inaccessible at the web-tool layer; no new HTTP/TLS/DNS evidence.
- No unit-bearing Ahrefs referring-domain/backlink inventory endpoint was called. The documented referring-domain endpoint has a minimum 50-unit cost and requires Lite+; no API units were spent on it. No paid backlink product, link package, outreach or purchase.
- Safe recommendation: preserve the no-bought-links policy. Prioritize earned local/editorial citations (Québec/Montréal business and industry associations, relevant partner/vendor directories, local media and genuine customer/partner case studies). Do not claim backlinks verified until source pages are independently fetched and the backlink verification route is deployed and tested.
- This research does not change the release gate: backend remains NO-GO / NOT LIVE; DR does not certify API health, indexation, ranking or live deployment.
