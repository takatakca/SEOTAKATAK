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


## Revalidation concurrentielle — 2026-12-10 17:09+ EST

Source officielle Ahrefs revalidée le 2026-12-10 : Site Audit annonce désormais **180+ problèmes SEO & AEO** et une catégorie **AI Discoverability** couvrant notamment accès des bots IA, pages lentes/lourdes, politiques robots incohérentes, dépendance au rendu JavaScript et lisibilité machine/structured data. Cette évolution remplace la référence historique « 170+ » pour le benchmark courant.

Amélioration intégrée dans SEOTAKATAK sur `main` :
- `055bf440011487b820e6e58d4c863c4658f89934` ajoute des observations AEO bornées dans le moteur d'audit existant : dépendance JS, HTML > 1 MiB, types de données structurées observés, politiques explicites pour GPTBot/ChatGPT-User/ClaudeBot/Claude-User/PerplexityBot/Google-Extended/CCBot.
- `db1dfb5527cf7b542e20415a9209052ced15b524` ajoute les tests de validation/bornage. CI `48659930403` : **SUCCESS**.
- Le résultat expose volontairement `aiDiscoverability.score = null` et `claim = advisory_observations_only` : aucune visibilité/citation IA réelle n'est inventée, aucun crawl supplémentaire n'est lancé et aucune donnée de ranking n'est prétendue.

Le gap autonome restant face à Ahrefs est surtout le crawl/suivi historique multi-pages et les citations IA mesurées. Ces fonctions exigent soit une stratégie de crawl autorisée/persistée, soit de vrais fournisseurs/OAuth; elles ne sont pas déclarées livrées par ce checkpoint.

— Taktak / Chat
