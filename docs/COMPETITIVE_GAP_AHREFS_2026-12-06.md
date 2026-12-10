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
