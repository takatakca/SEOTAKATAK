## 2026-12-09 18:50 EST — Claude (Opus 5.5)

- [x] Réglages GitHub `production` présents ; Coolify a déployé 9a41e2b (déploiement 48369023911, commit exact vérifié par le script).
- [x] Application Coolify `seotakatak` : Running / Healthy (HEALTHCHECK /health interne), serveur vps1, domaine https://seo.takatak.ca.
- [ ] **PROPRIÉTAIRE :** confirmer l'IP publique de vps1 (31.220.96.134 ou 209.145.49.63, notes contradictoires), puis poser `seo` A `<IP>` dans la zone takatak.ca (MochaHost).
- [ ] **AGENT :** après DNS, relancer le déploiement et vérifier /health 200, /ready 200, /v1/sites 401, certificat TLS ; puis smoke A/B.

## 2026-12-08 16:15 EST — Claude (Opus 5.5)

- [x] Cause des 4 déploiements échoués du 8 déc. 14 h 45–14 h 47 identifiée dans les journaux : 4 réglages `production` absents (voir `docs/AGENT_HANDOFF.md`). Aucun défaut de code.
- [ ] **PROPRIÉTAIRE :** créer/désigner l'application Coolify SEOTAKATAK + domaine HTTPS ; renseigner `SEOTAKATAK_COOLIFY_API_URL`, `SEOTAKATAK_COOLIFY_APP_UUID`, `SEOTAKATAK_HEALTH_URL` (variables) et `SEOTAKATAK_COOLIFY_API_TOKEN` (secret) dans l'environnement GitHub `production`.
- [ ] **PROPRIÉTAIRE :** base PostgreSQL existante approuvée et migrations 0001→0005 autorisées.
- [ ] **AGENT :** relancer le déploiement, vérifier SHA servi, /health, /ready, 401 anonyme, puis smoke A/B avec JWT V1 frais.

## 2026-12-05 — Addendum GPT-6

- [x] Validate current main `6b0bbd86` and PR #3 (merged), PR V1 #196 (merged), full CI `47590209559` succeeded; inspect deployed run `47590246035` and its four missing environment inputs.
- [x] Implement an isolated read-only two-tenant production smoke script using genuine `seo:view` JWTs issued by TAKATAK V1; automated mocked CI for HTTPS, schema contract, 401/404, tenant portfolio/export isolation, secret protection and oversized responses. Commits `a56e7eba`, `aee0b9e8`.
- [ ] Once Coolify/database and V1 permissions are authorized, execute the read-only live smoke with two **fresh real V1-issued** JWTs and an existing site of tenant A; record exact deployed SHA and outcome. Mock CI alone does not meet this item.
- [ ] Re-evaluate actual Merchant OAuth work without treating closed/not-planned issue #2 as completed. No account is connected merely because backend Merchant code exists.
- [ ] Keep old issues #1/#2 closed as per their recorded status unless their owners elect to reopen them; track unresolved infra and OAuth dependencies in handoff.

## 2026-12-05 — Vérification de production · Codex pour Taktak

- [x] Vérifier la baseline et le parcours anonyme, corriger le contrôle des réponses PostgREST et du déploiement.
- [ ] Valider la ressource Coolify et la base destinées à SEOTAKATAK. Après le déploiement, relever le SHA, les trois réponses HTTP et une preuve de lecture et d’export du bon espace dans le portfolio.

# SEOTAKATAK executable task queue

- [x] Reconcile current GitHub main/CI/PR state with Oct26 Drive field notes; keep pre-existing Merchant accounts and feeds untouched.
- [x] Implement and test read-only Google Merchant API v1 account/products AND existing data-source/account-issue inspection with signed merchant ID, DNS/tenant checks, sanitized private fields and truthful empty-page/unknown status handling; mock-only CI, no real Google account connected.
- [ ] Add approved TAKATAK V1 merchant-specific OAuth/account mapping and signed bridge on coordinator-reviewed feature branch (tracked in SEOTAKATAK issue #2); V1 issues `merchant_account_id` only from verified mapped account; perform actual read-only Google Merchant API call in staging and store connection evidence separately.
- [ ] Connect existing Merchant Center brand accounts and feeds through owner-authorized OAuth + real successful API call; never recreate accounts or assume production data.
- [ ] Review separate local Free Listings engine artifact and master catalogue when it is actually available in the connected workspace; do not reproduce its algorithms from a summary.


Order by security and operational dependencies. Do not duplicate completed work.

- [x] Baseline Node.js backend, tenant-isolated REST API and schema.
- [x] Differentiate `seo:import` from `seo:manage`; bind import action to verified TAKATAK V1 Search Console source (PR #182).
- [x] Add bounded, honest SEO summary and safe CSV export.
- [x] Add per-process, per-tenant/request-type API quotas and Retry-After responses; tests pass.
- [x] Strengthen /ready to validate four tables and migration 0002 verification columns without leaking data.
- [x] Correct JSON request-size guard to count raw bytes, including multibyte input.
- [x] Implement manager-only dual-confirmation deletion of one tenant's SEO website and cascade records; verified via API and HTTP tests.
- [x] Add tenant-scoped single-site JSON snapshot with sensitive field allowlists and truthful partial-result labels; V1 authenticated download route.
- [x] Add tenant-scoped paginated workspace SEO data export, one collection at a time, with signed access, safe SQL selects and continuation metadata; V1 dashboard download UI.
- [x] Add atomic operational SEO-site deletion receipts (SQL 0004) with tenant-scoped manager-only receipt listing and V1 UI PR; do not claim legal compliance.
- [ ] Add owner-approved retention/subject-access policy, backup-erasure lifecycle and independently verifiable regulatory receipts across TAKATAK products; operational SEO receipts are not a certified system-wide erasure.
- [x] Prevent public /ready request amplification with bounded per-store success/failure probe caching and concurrent-call coalescing.
- [x] Add atomic PostgreSQL shared cross-instance quota for signed tenant/profile read/write/import, with concurrent CI and restricted RPC grants (SQL 0005).
- [ ] Add separate approved edge-level controls, owner-approved operational counter retention/purge policy, and real multi-replica load smoke.
- [x] Build server-validated DNS TXT ownership proof, short-lived challenge, secret redaction, anti-rotation guard and tests.
- [x] Add real PostgreSQL 16 CI migration execution with 0001→0002→0003, FK/review/cascade assertions, RLS enabled, and anon/authenticated privilege-denial checks.
- [ ] Owner approves/applies `sql/0002_domain_verification.sql` after `0001` in the authorized project, and live-verifies TXT challenge through V1.
- [x] Confirm backend code CI run 38793391043 passed; fixed initial regression test expectations.
- [x] Harden PostgREST reads with a streaming 1 MiB UTF-8 byte cap and cancel oversized responses before memory accumulation.
- [x] Minimize normal SEO site/evidence SELECT columns so private database fields are never fetched for listing.
- [x] Confirm TAKATAK V1 PR #196 full CI: SHA 179b61d4 passed run 38885867932, PR ready for coordinator review.
- [x] Confirm TAKATAK V1 PR #182 full CI: SHA ad8a2ffb succeeded (38844695036), PR merged 2026-10-16.
- [x] Confirm latest V1 PR #196 deletion-receipts full CI; designated V1 coordinator must still review/merge.
- [x] TAKATAK V1 PR #182 merged by its coordinator on 2026-10-16; SEO-specific live integration remains unverified.
- [ ] Coordinator reviews/merges new TAKATAK V1 PR #196 only after full CI; coordinator alone handles V1 production release.
- [ ] Owner approves a **non-billable / already-owned** Supabase project and schema migration. Verify DB roles/grants, tenant FKs, RLS, real PostgREST reads/writes, and negative tests.
- [ ] Owner/admin configures SEOTAKATAK Coolify app and GitHub production environment values documented in `docs/DEPLOYMENT.md`; automated deployment then runs.
- [ ] Verify running /health and /ready, actual database connectivity and signed V1 service integration for separate client workspaces.
- [ ] Add reliable official backlink verification with evidence snapshots, quality review and broken-link alerts.
- [ ] Add per-client scheduled Search Console imports (quota, deduplication, rate limits, audit receipts, verified-domain mapping).
- [x] Add one-time manager-controlled editorial approval or rejection of unpublished content briefs with reviewer attribution and no auto-publishing.
- [ ] Obtain database owner approval for `sql/0003_brief_editorial_review.sql` after 0001+0002; verify schema and real review transition.
- [ ] Add multilingual original content creation, explicit CMS connection and separate verified-domain publishing consent (not part of editorial approval).
- [ ] Add evidence-based AI answer citation observation through approved provider/API; no synthetic positions presented as observed.
- [x] Apply explicit API field allowlists and privacy-minimized HTTP request IDs, logs and controlled 503 error boundaries.
- [ ] Add approved central log aggregation/metrics/alerts, distributed rate controls, client usage entitlements, legal retention/backup erase flow, performance/load tests and optional automation service.
- [ ] Verify actual deployed git SHA; document rollback rehearsal and owner sign-off.

Run locally: `npm run check` (Node 22), `docker build -t seotakatak:ci .` and `bash -n scripts/deploy-coolify.sh`.

- [ ] Database owner reviews and approves `sql/0004_site_deletion_receipts.sql` after 0001→0003, including restricted service-role RPC grants and protected receipt retention.

- [ ] DB owner approves and applies `sql/0005_shared_rate_limits.sql` after 0001–0004, verifies RPC roles and real 429/Retry-After behavior across running Coolify replicas.


## 2026-12-08 — Reprise Chat / vérification des workflows LIVE

- HEAD réel de `main` relu via GitHub : `123d74b53ca2643b9a80bbe265f096f9c4399665` (commit du 2026-12-06, documentation de l'écart concurrentiel Ahrefs). CI exacte `47682685480` : SUCCESS; étapes vérifiées : `npm run check`, syntaxe shell, migrations PostgreSQL dans conteneur jetable, tests d'isolation et build Docker.
- Déploiement correspondant `47682738664`, job `146187294211` : FAILURE avant tout appel Coolify. Journal : `COOLIFY_API_URL`, `COOLIFY_API_TOKEN`, `COOLIFY_APP_UUID`, `SEOTAKATAK_HEALTH_URL` sont vides. Les variables attendues dans GitHub Environment `production` sont `SEOTAKATAK_COOLIFY_API_URL`, `SEOTAKATAK_COOLIFY_APP_UUID`, `SEOTAKATAK_HEALTH_URL`; secret attendu `SEOTAKATAK_COOLIFY_API_TOKEN`. Aucun SHA de conteneur en production, /health, /ready ni smoke A/B réel n'est prouvé.
- Relève Drive relue intégralement : document « SEOTAKATAK — Relève GitHub et Merchant API v1 — 2026-10-28 », modifié 2026-12-06 01:35 UTC. Elle confirme que les comptes/flux Merchant préexistants ne doivent pas être recréés et que les accès OAuth et migrations réelles sont des dépendances d'autorisation.
- Recherche code GitHub sur `Resend`, `resend`, `SMTP`, `nodemailer` : aucun résultat dans le dépôt. `package.json` ne déclare aucune dépendance runtime d'email; `.env.example` ne définit aucun paramètre SMTP. Conclusion limitée : aucun envoi email ni intégration Resend/SMTP n'est implémenté dans ce dépôt; aucun remplacement SMTP n'est requis tant qu'aucune fonctionnalité email n'est ajoutée. Ne pas prétendre que SMTP est configuré.
- Aucun code métier modifié : pas de modification sûre possible pour contourner des paramètres secrets absents, une ressource Coolify non identifiée, une base PostgreSQL non autorisée ou des JWT V1 non fournis. Pas de secret consulté, généré ou changé; pas de migration réelle; pas de mutation Merchant; pas d'envoi externe.
- Le backlog Ahrefs du commit `123d74b` est une analyse/documentation seulement, pas une fonction livrée. Audit technique, backlinks vérifiés, imports GSC planifiés et citations IA restent non implémentés.
- Actions exactes bloquées par propriétaire/coordinateur : renseigner les 4 paramètres dans l'environnement GitHub production depuis la ressource Coolify déjà autorisée; confirmer la base PostgreSQL Coolify existante, son éventuelle passerelle PostgREST compatible et autoriser les migrations 0001→0005 avec sauvegarde; configurer le secret de signature commun côté V1; obtenir deux JWT courts `seo:view` de tenants distincts et un site existant A; obtenir OAuth Merchant individuel par V1. Ne pas créer de service/base payants ou de nouvelle identité.
- Résultat : dépôt CI-vert, déploiement LIVE échoué. Le projet n'est PAS finalisé à 100 %. Courriel final non envoyé volontairement.

— Taktak / reprise Chat, 2026-12-08


## 2026-12-10 14:10 EST — Audit technique + vérification backlinks livrés en code · Chat

- Baseline fonctionnelle vérifiée : `af5eabd8c69dc7e9c5b60d42f75b6cb6ebf55b30`.
- CI `48624751672` : **SUCCESS**. `npm run check`, syntaxe shell, migrations/isolation PostgreSQL en conteneur et build Docker ont tous réussi.
- Audit technique : `POST /v1/sites/:siteId/audit/technical` exige un JWT V1 `seo:manage`, un site appartenant au tenant et un site DNS vérifié. L'URL auditée doit rester sur le domaine enregistré (ou un sous-domaine). Le moteur conserve une provenance explicite `caller_supplied_observations` et ne prétend ni indexation ni classement.
- Backlinks, preuve fournie : `POST /v1/sites/:siteId/backlinks/verify-observation` valide une observation bornée (200 liens maximum), exige source HTTPS externe et cible HTTPS du site vérifié, expose `nofollow`/`sponsored`/`ugc`, et garde `earnedBacklinkVerified=false`.
- Backlinks, vérification indépendante : `POST /v1/sites/:siteId/backlinks/verify` effectue un GET HTTPS borné avec résolution DNS contrôlée et adresse épinglée au transport, refuse les IP loopback/privées/link-local/documentation, refuse HTTP/crédentials/ports non standards, limite à 3 redirections et 512 KiB, et revalide chaque destination de redirection. `backlinkVerified=true` signifie seulement que le lien cible a été observé sur la page source au moment du contrôle; `earnedBacklinkVerified` reste toujours faux et aucun impact SEO n'est inféré.
- Isolation/sécurité testées : autre tenant => 404; `seo:view` => 403 sur les routes POST; site non vérifié => 409; cible hors site => 400; DNS privé/redirection privée => refus avant transport; preuves surdimensionnées bornées.
- Fichiers code concernés : `src/app.mjs`, `src/technical-audit.mjs`, `src/backlink-verification.mjs`, `tests/technical-audit.test.mjs`, `tests/backlink-verification.test.mjs`, `tests/engine.test.mjs`, `package.json`.
- Aucun changement de schéma/base, aucune migration réelle, aucune mutation Merchant/OAuth, aucun achat, aucun secret lu/modifié et aucun accès Coolify forcé.
- Production : ne pas réutiliser comme état actuel les anciens messages du 8 déc. disant que les quatre réglages GitHub étaient absents. Les notes autoritaires du 9 déc. indiquent qu'ils sont maintenant présents et que Coolify a exécuté le SHA 9a41e2b; le blocage LIVE restant documenté est le DNS public `seo.takatak.ca`/IP vps1 à confirmer, puis `/ready`, 401 anonyme, smoke A/B avec deux JWT V1 réels, PostgreSQL/migrations autorisées et OAuth Merchant.
- La lecture du document Drive a été tentée à nouveau avant le code via `get_document_text`, `fetch` et `search`; le connecteur Google Drive a retourné une erreur interne à chaque tentative. Aucune instruction Drive n'a été inventée. Une écriture de relève Drive doit encore être tentée; si elle échoue, ce défaut connecteur reste un blocage documentaire séparé.
- Prochaine étape après synchronisation Drive : vérifier le déploiement déclenché par ce SHA sans modifier Coolify, puis, après actions propriétaire, exécuter les contrôles LIVE. Une éventuelle persistance/historique des preuves backlink devra utiliser une migration PostgreSQL explicitement approuvée.

— Taktak / Chat


## 2026-12-10 — Résultat définitif du déploiement 48625055669 · Chat

- Workflow GitHub `48625055669` pour le SHA exact `7a77b05b9fc1f9c2a6168b714402d1ad1b575b70` : **FAILURE**.
- Le checkout du SHA exact a réussi. Le script de déploiement a passé la phase Coolify : il n'entre dans les sondes publiques qu'après un statut Coolify `finished|success` et après égalité stricte du commit déployé avec `EXPECTED_COMMIT_SHA`. Donc Coolify a terminé le déploiement du SHA attendu; l'échec GitHub est post-déploiement.
- Cause vérifiée dans le job `149434629367` : après la fin Coolify, les 12 tentatives de sondes publiques ont toutes échoué sur `curl: (6) Could not resolve host: seo.takatak.ca`. Le workflow termine ensuite par `The production origin failed its health, database readiness or anonymous-access check.`
- Contrôle externe supplémentaire depuis cette session : `https://seo.takatak.ca/health`, `/ready` et `/v1/sites` ne sont toujours pas résolvables. Aucun test LIVE des nouvelles routes audit/backlink n'a donc pu être exécuté sans contourner le DNS.
- Aucune donnée client réelle utilisée. Aucun JWT V1 réel forgé ou demandé. L'isolation tenant reste prouvée par la CI `48624934853` / code testé, mais **pas encore certifiée LIVE** : le smoke A/B exige deux JWT V1 frais de tenants distincts conformément à `docs/DECISIONS.md`.
- Le commit code livré reste `af5eabd8c69dc7e9c5b60d42f75b6cb6ebf55b30`; le HEAD documentaire déployé est `7a77b05...`. CI `48624934853` : SUCCESS.
- Google Drive : nouvelle tentative de lecture via `get_document_text`, `fetch` et `get_document` sur le document de relève; les trois appels ont encore retourné une erreur interne du connecteur. Aucune synchronisation Drive n'est certifiée.
- Aucune mutation Coolify, DNS ou PostgreSQL effectuée. Aucun redéploiement forcé. Pour respecter cette contrainte, cette relève GitHub est enregistrée sur la branche `agent/seotakatak-live-diagnosis-20261210` et n'est pas poussée sur `main`, car tout push sur `main` déclenche automatiquement la CI puis le workflow de déploiement.
- Blocage propriétaire inchangé et désormais confirmé : résoudre `seo.takatak.ca` vers l'IP publique correcte de vps1, sans deviner entre les valeurs contradictoires historiques; ensuite seulement vérifier `/health=200`, `/ready=200`, `/v1/sites=401`, puis les routes audit/backlink et l'isolation LIVE avec identités de test autorisées ou deux JWT V1 réels distincts.

— Taktak / Chat


## 2026-12-10 17:09+ EST — Reprise Matt : AEO concurrentiel intégré, CI verte, LIVE DNS toujours bloqué

- `main` a avancé par deux commits non destructifs : `055bf440011487b820e6e58d4c863c4658f89934` (observations AI Discoverability bornées) puis `db1dfb5527cf7b542e20415a9209052ced15b524` (tests).
- CI du HEAD `db1dfb55`, run `48659930403` : **SUCCESS**. Étapes explicitement vertes : `npm run check`, syntaxe shell, migrations + isolation PostgreSQL jetables, Docker build.
- Benchmark Ahrefs revalidé : Site Audit annonce maintenant 180+ contrôles SEO/AEO et une catégorie AI Discoverability (accès bots IA, poids/lenteur, politiques robots incohérentes, dépendance JavaScript, structured data). SEOTAKATAK couvre désormais les observations sûres/autonomes correspondantes sans inventer de score : `aiDiscoverability.score=null`, provenance `caller_supplied_observations`, aucun crawl ou ranking prétendu.
- Déploiements automatiques déclenchés par les deux commits : run `48660003436` en cours et `48660018742` en attente au dernier contrôle de ce checkpoint. Leur verdict final doit être relu avant toute conclusion LIVE.
- Le dernier déploiement déjà terminé (`48625055669`, SHA `7a77b05`) avait bien franchi Coolify et la vérification de SHA, puis échoué sur les 12 sondes publiques avec `Could not resolve host: seo.takatak.ca`. Une résolution réseau directe de cette session échoue encore sur le même hôte.
- Recoupement GitHub : une note TAKATAK V1 du 7 nov. nomme VPS1 = `209.145.49.63`, alors que d'autres dépôts historiques nomment `31.220.96.134` vps1. Aucun artefact propre à l'UUID SEOTAKATAK ne donne l'IP publique du serveur; conformément à la décision du 9 déc., aucun A record n'est deviné/modifié.
- Google Drive est volontairement entièrement contourné sur ordre Matt; aucune reconnexion ni lecture/écriture Drive n'est tentée.
- Aucun achat/paiement, aucune déconnexion, aucun secret, aucune migration réelle, aucune mutation DNS/Coolify/PostgreSQL/OAuth.

— Taktak / Chat


## 2026-12-10 — Déploiement AEO 48660003436 : Coolify resté queued

- Workflow `48660003436` pour le commit `055bf440011487b820e6e58d4c863c4658f89934` : **FAILURE** après checkout exact réussi.
- Le script a bien appelé l'API Coolify avec l'UUID SEOTAKATAK existant, mais le déploiement est resté `queued` pendant les 35 contrôles. Plusieurs lectures API ont expiré après 25 s et une a retourné HTTP 504; aucune phase de probe `seo.takatak.ca` n'a été atteinte dans ce run.
- Conclusion : ce run ne démontre pas une régression applicative; il démontre une saturation/indisponibilité de la file ou API Coolify pendant sa fenêtre de vérification. Le commit reste CI-vert.
- Le workflow suivant `48660018742`, associé au HEAD testé `db1dfb5527cf7b542e20415a9209052ced15b524`, est encore `in_progress` au dernier contrôle; ne pas lancer de troisième déploiement concurrent.
- En parallèle, `seo.takatak.ca` reste non résolu depuis cette session; `/health` et `/ready` échouent sur `curl: (6) Could not resolve host`.

— Taktak / Chat


## 2026-12-10 22:46 UTC — HEAD db1dfb55 : second déploiement également bloqué queued

- Workflow `48660018742`, commit exact `db1dfb5527cf7b542e20415a9209052ced15b524` : **FAILURE**.
- Checkout exact réussi. L'appel `POST /api/v1/deploy` Coolify a été accepté; le déploiement est resté `queued` du contrôle 1 au contrôle 35. Plusieurs GET de statut ont expiré après 25 s. Fin exacte : `Coolify did not complete within verification window.`
- Donc les deux commits AEO sont **CI-verts mais non déployés/certifiés LIVE** dans ces runs. Aucun des deux runs `48660003436` / `48660018742` n'a atteint les probes publiques.
- Contexte infra indépendant : le WORKLOG de TAKATAK-Intelligence-OS consigne un incident réel du proxy Coolify à 22:02:45 UTC (page 503 publique), rétabli vers 22:04–22:05, ainsi que d'autres timeouts/readiness aujourd'hui. Cela soutient un problème de contrôle-plane/hôte/queue, sans prouver sa cause précise pour SEOTAKATAK.
- Le blocage DNS reste séparé et toujours présent : `seo.takatak.ca` ne résout pas; même après récupération de la file Coolify, la certification /health, /ready, 401 et tenant A/B restera impossible jusqu'au DNS correct.
- Aucun nouveau déploiement n'est lancé depuis ce constat afin de ne pas empiler davantage la file.

— Taktak / Chat


## 2026-12-10 — Concurrent PR #5 merged; deploy queue final; PR #6 prepared

- `main = 5f24ddbb56ca362e60c0a59129f2aaba588fca88` after concurrent PR #5 merge (page-set audit comparison, safer external-link verification, bounded Search Console opportunity insights). Official CI `48666336167` is **queued** at this checkpoint; do not substitute local test reports for GitHub CI.
- Final AEO deployment `48660018742` for `db1dfb5527cf7b542e20415a9209052ced15b524`: **FAILURE before public probes**. Coolify accepted the request but stayed `queued` for 35/35 polls with repeated status API timeouts. Same class as `48660003436`.
- Independent TAKATAK infra journal records an actual Coolify proxy 503 on takatak.ca at 22:02:45 UTC, recovered around 22:04–22:05; this is context for control-plane/host instability, not proof of SEOTAKATAK root cause.
- Draft PR #6, `agent/seotakatak-coolify-queue-20261210`, rebased exactly on current main; head `c1d9b1254e4f888ac25135cc35676171a3b4e760`, CI `48666888205` **queued**. Scope only: cancel stale queued Coolify deploys when supported with legacy fallback, extend polling, cancel stale GitHub deploy checks, synthetic regression. Do not merge merely to retry while DNS is unresolved.
- Public `seo.takatak.ca` remains unresolved and therefore /health, /ready, 401 and tenant A/B are not LIVE-certifiable. No A record is guessed because exact app-host public IP is still not proven unambiguously from available GitHub evidence.
- Drive and Chrome are bypassed entirely per Matt. No purchase/payment, disconnect, production DB migration, DNS/Coolify mutation, OAuth/Merchant mutation or completion email.

— Taktak / Chat
