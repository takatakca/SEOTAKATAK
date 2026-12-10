## 2026-12-09 18:50 EST — Santé Coolify vérifiée, domaine seo.takatak.ca à poser · Claude (Opus 5.5)

- **HEAD :** `main = 9a41e2b` (« Add offline technical SEO audit engine »). CI `48368941930` SUCCESS.
- **Déploiement GitHub `48369023911` (9a41e2b) :** les réglages `production` sont maintenant présents (COOLIFY_API_URL = https://coolify.takatak.ca, APP_UUID = fclefk1pcb8syvkwljmpmkka, HEALTH_URL = https://seo.takatak.ca, jeton masqué). Coolify a mis le déploiement en file puis l'a terminé avec le commit exact 9a41e2b (contrôle du script réussi). **Seul échec restant :** `curl: (6) Could not resolve host: seo.takatak.ca` sur les 12 sondes /health, /ready, /v1/sites.
- **Coolify (lecture seule, navigateur du propriétaire) :** application `seotakatak`, projet GROUPE TAKATAK, serveur `vps1` (hôte de Coolify), Dockerfile, port 3000, domaine unique `https://seo.takatak.ca`. Statut **Running / Healthy**. Historique : 9a41e2b Success (API, 6 min 34 s) ; 9b90377 Success (manuel). « Healthy » = HEALTHCHECK Docker sur `http://127.0.0.1:3000/health` dans le conteneur : prouve /health, **pas** /ready (base) ni le 401 anonyme.
- **FQDN interne** relevé dans le journal Drive : `seotakatak.efzgyaemf2vaw.vps1.takatak.ca`. Non joignable depuis cette session (proxy : hôte non autorisé) : non vérifié.
- **DNS public (Google DNS, 9 déc.) :** `seo.takatak.ca` = NXDOMAIN. Zone `takatak.ca` servie par ns1–ns4.mysecurecloudhost.com (MochaHost), SOA série 2026120900. `takatak.ca` A = 31.220.96.134 ; `coolify.takatak.ca` A = 209.145.49.63.
- **Contradiction IP à trancher avant de poser l'enregistrement :** le fichier d'hébergement Drive dit vps1 = 31.220.96.134 et vps2 = 209.145.49.63, mais Coolify dit que vps1 est le serveur qui fait tourner Coolify, et `coolify.takatak.ca` pointe vers 209.145.49.63. L'IP publique de vps1 n'a pas pu être lue (champ masqué, navigateur devenu muet).
- **Aucun DNS modifié, aucun réglage Coolify modifié, aucun redéploiement lancé.**

### Réglages domaine exacts à poser (propriétaire)
1. Confirmer l'IP publique de vps1 : Coolify → Settings → « Instance's public IPv4 », ou `curl -4 ifconfig.me` sur vps1. Attendu : 31.220.96.134 ou 209.145.49.63.
2. Zone `takatak.ca` (cPanel MochaHost bolonca → Zone Editor) : ajouter **`seo` A `<IP vps1 confirmée>` TTL 3600**. Pas de AAAA (aucune IPv6 confirmée). Ne rien changer d'autre dans la zone (courriel, takatak.ca, www).
3. Vérifier qu'aucun CNAME ou A `seo` ne existe déjà.
4. Ports 80 et 443 de vps1 ouverts (Let's Encrypt HTTP-01 par le proxy Coolify). Le serveur vps1 affiche « Attention required » dans Coolify : à regarder.
5. Rien à changer dans Coolify : le domaine `https://seo.takatak.ca` y est déjà posé.
6. Après propagation : relancer « Re-run jobs » du déploiement `48369023911` (ou pousser un commit). Il doit afficher « SEOTAKATAK production ready. Verified /health (200), /ready (200) and anonymous /v1/sites (401). »
7. Vérifier que `SEOTAKATAK_API_URL` côté takatak-v1 vaut `https://seo.takatak.ca`.

### Prochaine action agent
Après DNS : relire le déploiement, confirmer /health, /ready, 401 et le certificat ; puis `npm run smoke:live-tenants` avec deux JWT V1 frais. — Claude

## 2026-12-08 16:15 EST — Enquête sur les 4 déploiements échoués de 14 h 45–14 h 47 · Claude (Opus 5.5)

- **HEAD vérifié :** `main = d96481be4def2aff3a3fb9baf5542adadfd64de4`. CI verte sur chaque commit : 3e62a35 (`48145628355`), 927e01f (`48145834679`), dac4828 (`48146009232`), d96481b (`48146016777`).
- **Déploiements échoués relus un par un (journaux GitHub) :** `48145717793` (3e62a35), `48145922289` (927e01f), `48146090914` et `48146092446` (affichés « d96481b »). Les quatre s'arrêtent à l'étape `Deploy through Coolify and verify database readiness`, **avant tout appel à Coolify**, avec exactement : `Missing production setting: COOLIFY_API_URL`, `COOLIFY_API_TOKEN`, `COOLIFY_APP_UUID`, `SEOTAKATAK_HEALTH_URL`.
- **Cause unique :** l'environnement GitHub `production` de SEOTAKATAK ne fournit pas les variables `SEOTAKATAK_COOLIFY_API_URL`, `SEOTAKATAK_COOLIFY_APP_UUID`, `SEOTAKATAK_HEALTH_URL` ni le secret `SEOTAKATAK_COOLIFY_API_TOKEN`. Le code, la CI et le workflow ne sont pas en cause : le script échoue volontairement (fail-closed) quand ces réglages manquent.
- **« d96481b deux fois » n'est pas un doublon :** pour un déclencheur `workflow_run`, GitHub affiche le HEAD de `main` au moment du lancement. Les journaux montrent que le job `147760437277` a extrait **dac4828** et le job `147760344388` **d96481b** — un déploiement par commit poussé, comme prévu par le correctif 927e01f. Les 4 exécutions « skipped » de 3e62a35 sont des fins d'autres workflows, filtrées par la condition `if` : comportement normal.
- **Aucune modification de code :** rien à corriger dans le dépôt. Rendre le workflow « vert » sans configuration masquerait l'absence de production (interdit par AGENTS.md, règle 7).
- **Redéploiement et vérification en direct : impossibles dans cette session.** Aucune application SEOTAKATAK n'est inscrite dans le fichier principal d'hébergement Coolify (Drive, « 2026-11-04 — TAKATAK hosting… ») ; aucun domaine public connu (seo.takatak.ca, seotakatak.takatak.ca, api.seo.takatak.ca : aucune réponse). Le jeton `gh` de la session est invalide et l'API des environnements répond 403 : l'agent ne peut ni lire ni écrire les réglages `production`. Le jeton Coolify est un secret réservé au propriétaire.
- **Ce commit de notes** déclenchera une CI puis un nouveau déploiement qui échouera pour la même raison tant que les réglages manquent. Attendu.
- **Gestes propriétaire (Matt), dans l'ordre :** (1) créer ou désigner l'application SEOTAKATAK dans Coolify (vps1 ou vps2) avec un domaine HTTPS ; (2) GitHub → SEOTAKATAK → Settings → Environments → production : variables `SEOTAKATAK_COOLIFY_API_URL`, `SEOTAKATAK_COOLIFY_APP_UUID`, `SEOTAKATAK_HEALTH_URL`, secret `SEOTAKATAK_COOLIFY_API_TOKEN` (jeton Coolify à portée minimale) ; (3) base PostgreSQL existante non facturable approuvée + migrations 0001→0005 autorisées ; (4) relancer « Re-run jobs » du dernier déploiement.
- **Prochaine action agent :** après ces gestes, relire le déploiement, confirmer le SHA servi, `/health=200`, `/ready=200`, `/v1/sites` anonyme = 401 ; puis `npm run smoke:live-tenants` avec deux JWT `seo:view` V1 frais.
- Aucun secret lu ou écrit, aucune migration, aucune mutation Merchant. — Claude

## 2026-12-05 — Dernière confirmation de déploiement

GitHub CI `47593662912` **SUCCESS** pour `399fb103`, qui inclut le nouveau smoke A/B en lecture seule. Déploiement automatique `47593710056` **FAILED** sur `Missing production setting: COOLIFY_API_URL`, `COOLIFY_API_TOKEN`, `COOLIFY_APP_UUID` et `SEOTAKATAK_HEALTH_URL`, confirmés depuis le journal GitHub. Aucune validation réelle de la base client ni des jetons V1 A/B n'a été exécutée. La compilation ne prouve pas la disponibilité. Ne pas modifier les anciens tickets #1/#2 fermés « not_planned » sans décision de leurs responsables.

## 2026-12-05 — Read-only authenticated tenant A/B production smoke

A new operator-only smoke script (`scripts/verify-live-tenant-isolation.mjs`) is available through `npm run smoke:live-tenants`. It makes **only GET requests**, never creates accounts, tokens, sites, feeds or other data, and is **not enabled in automatic GitHub Actions production deploy**: real authorized tenants are required and short-lived V1 tokens cannot be safely stored as durable CI secrets.

Prerequisites, **after** owner-approved Coolify resource, authorized existing non-billable DB migrations 0001→0005 and confirmed production /ready:
1. The centralized TAKATAK V1 identity authority issues two separate fresh, signed 60-second JWTs with **only** `seo:view` permission, for two distinct real client tenant IDs A and B; use existing permitted test users and one existing SEO site for A. Never generate SEO-client JWTs in this script or paste bearer values into GitHub issues, terminal transcripts or documents.
2. Securely inject `SEOTAKATAK_HEALTH_URL` (exact HTTPS origin without path/port/credentials), `SEO_SMOKE_V1_VIEW_TOKEN_A`, and `SEO_SMOKE_V1_VIEW_TOKEN_B` through an operator-controlled ephemeral environment, then run `npm run smoke:live-tenants`. Tokens need more than 20 seconds left before expiry. No token values are printed. Avoid secrets in shell history.
3. The script validates /health 200, /ready 200, anonymous /v1/sites 401, both client portfolios, owner A GET /v1/sites/{id} 200, client B GET the same site 404, and each separate /v1/workspace/export?collection=sites&offset=0. It rejects private database columns in public site responses and caps every JSON body at 256 KiB while streaming. If A has no existing site, it reports that the fixture is missing rather than falsely claiming tenant isolation.
4. Its only success output is a minimal pass flag/check names and non-sensitive visible row counts. It does **not** prove a certified privacy erasure, complete multi-page export, Google Merchant OAuth or the exact image SHA. The operator must still inspect Coolify's matching deployment SHA and real provider consent separately. Complete the task queue/handoff only after genuine live evidence.

Verified preconditions on resume: GitHub SHA `6b0bbd86` CI success `47590209559` but deploy `47590246035` failed. All four mandatory GitHub production parameters missing: repository environment vars `SEOTAKATAK_COOLIFY_API_URL`, `SEOTAKATAK_COOLIFY_APP_UUID`, `SEOTAKATAK_HEALTH_URL`; environment secret `SEOTAKATAK_COOLIFY_API_TOKEN`. No database migration, secret, DNS or Coolify resource was created or changed during this work.

## 2026-12-05 — Vérification de production · Codex pour Taktak

Le script indique tous les noms des paramètres absents en une exécution. Après confirmation du SHA déployé, il exige les réponses JSON attendues à trois requêtes sur la même origine HTTPS : `/health` (200, service seotakatak), `/ready` (200, base joignable et schéma vérifié) et `/v1/sites` sans jeton (401). La validation du portfolio et des données Google exige ensuite une session client autorisée.

## Dernier état Coolify vérifié le 28 octobre 2026

CI `40742192681` du commit `3f81e189` réussie; workflow de déploiement `40742258184` échoué avant la publication réelle: `Missing production setting: COOLIFY_API_URL`. Le nom de la variable GitHub attendue est `SEOTAKATAK_COOLIFY_API_URL` dans l'environnement `production`, injectée par le workflow dans `COOLIFY_API_URL` pendant l'exécution. Les autres paramètres nécessaires sont décrits plus bas. Ne pas activer Coolify sans vérification de l'application existante et du projet PostgreSQL autorisé ; aucune migration réelle autorisée en cette session.

## 2026-10-28 — Merchant diagnostics staging acceptance (new extension)

Separate existing backend endpoints: `/v1/sites/{siteId}/merchant/inspect` (processed products) and `/v1/sites/{siteId}/merchant/diagnostics` (data sources and account issues), **both POST, service-to-service only**. Each requires a 60-second signed V1 JWT containing an account ID bound by an owner-approved merchant connection, `seo:import`, current tenant site and DNS ownership. The request carries an ephemeral server-side V1 OAuth access token (never browser-accessible), `pageSize` 1–50, and optional provider-specific page tokens (`pageToken` for products, `sourcePageToken` / `issuePageToken` for diagnostics). No provider mutations or persistence. A test with mock JSON is not provider authentication evidence. Before release, verify actual Google GET account/product/data-source/issue calls for the merchant-specific consented account, no feed fetch passwords in results, wrong-account and second-tenant denial, and accurate `UNKNOWN` when product status is missing.

As of this session, backend latest full mock CI `40741845323` passed at code `b35d0ddb`. A future docs HEAD requires recheck. Production GitHub deploy still fails without configured Coolify `COOLIFY_API_URL`; no approved live SQL migrations 0001–0005 and no live backend/merchant connection. See issues #1 and #2.

## 2026-10-28 — Merchant API v1 staged release gate

The backend now contains `POST /v1/sites/:siteId/merchant/inspect`, which is **not accessible** to regular V1 JWTs: only `seo:import` with an additional signed `merchant_account_id` bound to a proven-ownership SEO site is eligible. Its `oauthAccessToken` must be retrieved by TAKATAK V1 **server-side** through the merchant's own authorized OAuth connection, not from the browser. Request shape: JSON `{"oauthAccessToken":"<ephemeral-server-token>","pageSize":25,"pageToken":"<optional-google-page-token>"}`. Never print token values in logs, examples or GitHub actions.

Merchant API v1 account GET and products GET only. Google OAuth scope is `https://www.googleapis.com/auth/content`; every account and feed preexisting per `docs/TAKATAK_FIELD_STATE.md` must remain untouched. A verified provider response is not by itself a persistent V1 merchant connection, and FREE_LISTINGS country approval is neither guaranteed appearance nor guaranteed business outcome. Before marking any account `connected`: V1 mapping, owner OAuth, genuine provider account-product diagnostics, tenant A/B isolation, staging smoke, and approval by V1 release coordinator are mandatory.

Latest backend code CI `40740549546` SUCCESS; Coolify `40740617448` FAILURE `Missing production setting: COOLIFY_API_URL`. SQL migrations 0001–0005 still require DB owner approval. Do not release this module or new schema to customer production until those gates are actually satisfied.

## 2026-10-28 — Current verified release block

The latest GitHub code before handoff was `711c64a1337cf265a368c8a3f7173698c6f303a9`, CI `40297914773` successful, Coolify deployment `40297957121` failed; verify current logs and do not claim production live. Migrations `0001` through `0005` require database-owner approval. No Google Merchant Center OAuth/provider live verification was performed. Merchant API v1 (not sunset Content API v2.1) is the only approved new adapter target. Existing field-side Merchant accounts/feeds remain untouched; see `docs/TAKATAK_FIELD_STATE.md` and the original Drive lot note.

# Deployment and verification — SEOTAKATAK

Source of truth: `takatakca/SEOTAKATAK` main. Read `deploy/COOLIFY.md` for the GitHub Action details.

## Prerequisites (currently not all configured)
1. Obtain owner approval to use an **existing or approved non-billable Supabase PostgreSQL** project; take a backup and review `sql/0001_seo_core.sql` then `sql/0002_domain_verification.sql`, then `sql/0003_brief_editorial_review.sql`, then `sql/0004_site_deletion_receipts.sql`, then `sql/0005_shared_rate_limits.sql`, in that order. Do not apply to TAKATAK V1's live database without its release coordinator.
2. In Coolify (Contabo instance only after verifying its active hostname), configure one SEOTAKATAK Dockerfile application pointing to this GitHub repository `main`, Node 22 port 3000, HTTPS/valid TLS. Runtime env: `NODE_ENV=production`, `SEO_SUPABASE_URL`, `SEO_SUPABASE_SERVICE_ROLE_KEY`, `SEOTAKATAK_SIGNING_KEY` (random >=32 bytes; same shared secret in V1). Never put secrets in Git.
3. In SEOTAKATAK GitHub **Settings → Environments → production**, variable `SEOTAKATAK_COOLIFY_API_URL` (trusted Coolify HTTPS origin), variable `SEOTAKATAK_COOLIFY_APP_UUID`, variable `SEOTAKATAK_HEALTH_URL` (service HTTPS origin), secret `SEOTAKATAK_COOLIFY_API_TOKEN` (least-privilege API token).
4. In TAKATAK V1 runtime configure `SEOTAKATAK_API_URL` (service HTTPS origin) and matching `SEOTAKATAK_SIGNING_KEY`. GSC imports additionally require verified domain-linked Google service account access.

## Release / smoke
- Push to SEOTAKATAK main → SEOTAKATAK CI → only green CI triggers `.github/workflows/deploy.yml`. Coolify must not simultaneously auto-deploy before this gate.
- Script posts to Coolify /api/v1/deploy, polls exact deployment until success and checks `/ready` for `{ok:true,status:"ready",database:"reachable"}`. A missing variable or failed probe marks the deployment failed, **not skipped success**.
- `curl -fsS https://<approved-service-host>/health` should return ok/service.
- `curl -fsS https://<approved-service-host>/ready` must prove DB reads, not just TCP up.
- Unauthorized `GET /v1/sites` must respond **401**; with signed scoped V1 token, authorized current workspace should see only its records; second workspace must see **no** first-workspace rows.
- In TAKATAK V1 `/dashboard/seo/portfolio`, add site for a permitted client, ensure isolation, link a *verified* Search Console domain, perform one real import and validate values.
- Verify exact running release SHA through your container/image metadata and Coolify deployment record. The CI-gated deployment script now rejects a Coolify deployment whose reported \`commit\` differs from the exact verified GitHub Actions SHA. Confirm the container is healthy and cross-tenant tests pass as well; API metadata alone does not prove application behavior.

## Latest known deployment failure
CI for previous backend revisions passed. Coolify deployment job for SHA `9488b43e` failed on **missing production setting COOLIFY_API_URL**; subsequent jobs also cannot launch without administrator configuration. No actual service deployment or database migration has been verified. Do not invent hostnames, secret values or availability.

## Rollback
Use Coolify's previously verified image/commit if available; never roll back DB blindly. Protect database with a backup and migration approval. Verify /ready, API permissions and TAKATAK V1 bridge after rollback.

### Immutable-release SHA guard

The workflow supplies `EXPECTED_COMMIT_SHA` from its successful CI run to `scripts/deploy-coolify.sh`. The script checks Coolify `GET /api/v1/deployments/{deployment_uuid}` and requires the returned `commit` field to equal that exact SHA before considering the release successful. Missing or different metadata fails closed. API contract: https://coolify.io/docs/api/endpoints/deployments/get-deployment-by-uuid.

### DNS verification acceptance test (after database approval)

For a domain you control, register it under the authorized TAKATAK client workspace and start a DNS challenge in `/dashboard/seo/portfolio/{siteId}`. Publish the exact TXT host/value in your DNS provider. Before propagation, `/verification/check` must fail without recording proof. After TXT propagation, the API should return `verified:true` with `verifiedAt`, redact `verification_token` in `GET /v1/sites` and deny all challenge mutations to users without `seo:manage`. A second TAKATAK workspace must receive 404 for the first workspace site. The initial database (0001) alone is insufficient for these new endpoints; missing columns are an operator-visible 503, never silently treated as verification.

### New readiness and quota acceptance

The SEO application's `/ready` now requires both migrations 0001 and 0002 and all four data tables. Apply these only after documented owner/DB-coordinator approval. Before enabling public traffic, verify a missing column produces HTTP 503, while the fully migrated database produces HTTP 200 with `{ok:true,status:"ready",database:"reachable",schema:"verified"}`. Confirm real client A and client B remain isolated and repeated authenticated requests return HTTP 429 with Retry-After; configure shared edge limits separately for multi-instance deployments.

### Controlled deletion smoke on an approved staging workspace

After migration approval and a **live** SEO service deploy, create a disposable domain/site under staging tenant A and add a draft, a prospect and a query import. First confirm a viewer's `DELETE` returns 403, another tenant's manager gets 404, and a wrong domain or unchecked acknowledgment returns 400. With the correct typed hostname and independent acknowledgment, verify a manager's `DELETE` returns `{ok:true,deleted:true}`; subsequent reads show no site and no child SEO records. Confirm that the central TAKATAK client account still exists. Do not perform this destructive smoke on a customer's production website.

### Readiness probe concurrency acceptance

The backend now collapses many simultaneous `GET /ready` calls to one set of four PostgREST schema requests. It caches ready for 10 seconds and unavailable for 5 seconds, per running instance. After migrations are applied, confirm a valid /ready response and that an intentionally unreachable PostgREST host causes 503 (and recovers after the short failure TTL). This is load-shedding, not a distributed rate limiter.

### Migration 0003 and editorial review smoke (owner-approved staging only)

Review and apply `sql/0003_brief_editorial_review.sql` strictly after 0001 and 0002. Back up the database before changes; validate that existing draft records satisfy the new constraints. A 200 /ready now requires `reviewed_at`, `reviewed_by` and `review_note` columns on `seo_briefs`. Create an original draft in a disposable client workspace; a manager can approve it or reject it with at least 10 characters of explanation, and only one decision can succeed because the PostgREST PATCH contains `status=eq.draft`. A second decision must return 409. A read-only client or manager of another workspace cannot review the draft. Confirm a draft becomes a reviewed editorial plan, **never a published CMS article**, and that list responses do not leak the reviewer profile ID.

### Tested SQL migration chain (GitHub CI)

The non-production `scripts/test-sql.sh` boots `postgres:16-alpine` on the GitHub runner and provisions the standard Supabase-specific `anon`/`authenticated` roles **inside this disposable container only**. CI then executes migrations `0001`, `0002`, `0003` and a transactional `tests/sql/schema-smoke.sql` to validate foreign keys, review constraints and SEO-site deletion cascading. This test passed as part of `38842836948`. It does not provision/alter the owner database, and cannot substitute for real migrated PostgREST `/ready`, RLS, auth and two-client smoke checks.

### Private SEO JSON export acceptance (approved staging only)

On a disposable client A site with at least one content draft, prospective backlink and Search Console import, verify `GET /v1/sites/{id}/export` yields a `format:seotakatak-site-snapshot` JSON object, no `verification_token`, `verification_issued_at`, `reviewed_by` or service secret fields, and `coverage.guaranteedComplete:false`. A signed client B token must get 404; an import-only token must get 403. Via V1 `/dashboard/seo/portfolio/{siteId}`, download the `snapshot.json` attachment, with `Cache-Control: private, no-store` and no browser-visible backend signing secret. Records are bounded at 200 per collection and are NOT a complete account backup. No production customer records were exported in CI.

### Paginated workspace export smoke (approved staging only)

With approved database migrations, create two distinct clients A/B with sites, briefs, prospects and opportunities. Request `GET /v1/workspace/export?collection=sites&offset=0` under a signed client A view token; data must contain only A records, `pageSize=200`, `hasMore` and `nextOffset`. Repeat independently for the other three collections, changing `offset` until `hasMore=false`. Client B must never receive A records. Unknown collections, malformed offsets and import-only scopes must fail; exported JSON must omit verification-token and reviewer-ID fields. V1 `/dashboard/seo/exports` must require the active client and `view_reports`, offer per-page private/no-store attachment downloads, and show the nontransactional warning. This validation is **not completed on live production**.

### Database privilege smoke checks

Isolated SQL CI asserts that every SEO table has PostgreSQL row-level security enabled and that temporary `anon`/`authenticated` roles cannot directly SELECT/INSERT/UPDATE SEO data. These assertions pass on a disposable PostgreSQL 16 schema; they **do not prove permissions of the owner-approved real Supabase project**. After approval and migration 0001→0002→0003, repeat `pg_class.relrowsecurity` and `has_table_privilege` checks against live deployment under authorized DB admin, then run real client A/B negative tests. Do not share service-role credentials in logs.

### SQL migration 0004 + deletion receipt verification (approved staging only)

After the DB owner approves and applies 0001→0002→0003, review/backup then apply 0004. The container CI applies all four SQL files and checks privileged function EXECUTE grants, tenant isolation, invalid-domain negative attempts, same-transaction receipt+delete, child-row counts and no duplicate receipt. The production `/ready` now requires the fifth SEO table (`seo_site_deletion_receipts`), so a pre-0004 DB intentionally fails readiness. On disposable staging data, test that a manager deletion returns an operational receipt identifier, counts match child SEO rows, subsequent site reads return 404, duplicate deletes do not create receipts, another client's manager cannot see receipts, and read-only users receive 403 at `GET /v1/workspace/deletion-receipts`. Also inspect real SQL RPC grants and verify anon/authenticated cannot execute it; keep the authenticated actor only in restricted DB rows. Never perform destructive acceptance testing against a customer's production site. V1 draft PR #196 displays the manager's own receipts after authorization, but must not be merged/deployed by this agent.

### Operational diagnostics acceptance (after approved Coolify rollout)

Request `GET /health`, `GET /ready` and a signed tenant API operation; each should emit a distinct `X-Request-ID` UUID. Inspect Coolify logs to ensure there are corresponding `http_request` JSON records containing only `routeGroup`, `method`, `status`, `durationMs` and the request ID. No JWT, raw URL/Google query, customer identifier, request body or IP address should be logged. Unexpected handler failures should result in 503 `service_unavailable` without stack traces in client responses. Tests validate the logger in CI, but central monitoring and alert routing require separate approved infrastructure. Existing SEO production deployment is still **not verified**.

### PostgREST memory guard acceptance

CI regression tests now prove oversized UTF-8 JSON responses and endless upstream streams are stopped/cancelled after a hard 1 MiB boundary, with normal bounded JSON responses unaffected. In approved staging, monitor container memory and error response when the database/API returns an unexpectedly large collection; prefer paginated routes for complete exports, as ordinary collection reads remain capped at 200 rows. Normal site/opportunity/prospect/brief reads request only public SELECT fields; DNS verification uses privileged site-specific fields separately. These tests are not proof of a running SEO production deployment.

### Migration 0005: shared cross-instance rate limits (owner-approved deployment only)

After approved migrations 0001→0004, back up and review `sql/0005_shared_rate_limits.sql` before applying it to the existing authorized database. The schema adds a tenant/hashed-subject/bucket quota row and a `service_role`-only SECURITY INVOKER RPC; all browser roles are denied. The API `/ready` now checks six tables and correctly fails on an unmigrated schema. Disposable CI executes all five migrations and verifies restricted RPC grants, 8-per-minute import quota, separate tenants/subjects, and exactly 8 admits/12 rejects under **20 simultaneous PostgreSQL sessions**. On approved staging, verify one signed V1 import identity reaches 429 after 8 attempts within a minute even with two running SEO replicas; Retry-After must be positive, and a DB quota outage must give 503. A 60-second window should recover after expiry. Confirm that the quota table retains no plain profile IDs. Stale hashed quota counters require an owner-approved cleanup and retention policy before mass client rollout; local in-process limits alone are insufficient. No live migration or active replicas were exercised in this session.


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
