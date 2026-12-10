## 2026-12-09 — Le domaine public n'est posé qu'après confirmation de l'IP de vps1

Les notes divergent sur l'IP de vps1 (fichier d'hébergement : 31.220.96.134 ; Coolify : vps1 héberge Coolify, dont le domaine pointe vers 209.145.49.63). Décision : ne pas deviner. L'enregistrement `seo` A n'est posé qu'après lecture de l'IP dans Coolify ou sur le serveur. L'agent ne modifie pas le DNS. — Claude

## 2026-12-08 — Ne pas masquer l'échec du déploiement faute de configuration

Les 4 échecs du 8 décembre viennent de réglages `production` absents, pas du code. Décision : ne pas rendre le workflow « skipped » ou vert quand ces réglages manquent ; l'échec rouge reste le signal honnête que SEOTAKATAK n'est pas en ligne. Le libellé « d96481b » sur deux exécutions `workflow_run` est l'affichage du HEAD de `main` par GitHub ; le SHA réellement extrait (dac4828 puis d96481b) figure dans le journal de chaque job. — Claude

## 2026-12-05 — Real tenant isolation verification requires central read-only JWTs

Do not mint an ad hoc token or hardcode tenant UUIDs from a GitHub pipeline to claim a TAKATAK-authenticated smoke pass. The live script must receive fresh `seo:view` JWTs issued by TAKATAK V1 for two different authorized client workspaces; the SEO backend independently verifies their cryptographic signatures on each request. Parsing untrusted JWT payloads locally is solely a preflight check of expiry, audience, scope and distinct tenancy and never an authentication decision. The smoke uses GET only (production data is never modified), HTTPS without redirect, 256 KiB streaming response bounds and no secrets in logs. It expects at least one preexisting tenant A site to prove that tenant B cannot access that specific site. An empty tenant A fixture is reported as a blocked test, not success. This process does not replace owner-approved schema migrations or Google OAuth, and it must not be wired to CI with long-lived JWT secrets.

## 2026-12-05 — Vérification de production · Codex pour Taktak

Chaque lecture PostgREST attend un tableau JSON. Les lectures de disponibilité avec `limit=0` exigent un tableau vide. Le déploiement vérifie aussi les réponses HTTP du service public après le contrôle du commit Coolify.

## 2026-10-28 — Merchant DataSources and account issues are observations, not activation

Extend read-only Merchant API v1 account/product probe with two fixed GET requests on behalf of the *same signed account*: DataSources (existing feed metadata) and Issues (actual account diagnostics). The two lists have separate pagination tokens. Never return feed fetchSettings, private URLs/credentials or arbitrary unknown provider fields. The account name returned by Google must match the JWT signed Merchant ID; rows whose Google resource name targets another account are rejected. A missing products/dataSources/issues field is a valid empty provider page, never assumed `approved` or `connected`. A real OAuth callback and secure refresh token integration belong to the TAKATAK V1 coordinator, not this separate API; no direct browser OAuth or duplicated customer database. CI tests use **synthetic** Merchant IDs and mocked provider JSON. Issue #2 tracks actual mapping/proof; production deployment remains blocked by issue #1.

## 2026-10-28 — Read-only Merchant API v1 with signed central-account binding

Never accept a Merchant Center ID in a plain client JSON field as proof of authorization. The account ID is an optional, strictly numeric `merchant_account_id` claim in a 60-second HS256 TAKATAK V1 JWT, accepted only alongside `seo:import`. This service verifies tenant-owned site + DNS verification and calls the Merchant API **v1** over a fixed HTTPS origin, first reading the exact account then processed product status. The OAuth bearer must be obtained/stored by the trusted V1 server and sent over private server-to-server HTTPS only for that one read; the SEO API does not persist credentials, account associations, processed products or refresh tokens. It returns only bounded, public-facing provider diagnostics and does not infer Google free-listings approval from missing status. A successful temporary read is not a persistent `connected` status. Google Content API v2.1 is sunset. Merchant owner OAuth and tenant/account mapping in V1 remain a separate coordinator-reviewed task; do not create a separate SEO identity/OAuth database or recreate existing field accounts. Keep local Free Listings engine code unmodified until actual source files become accessible.

## 2026-10-28 — Merchant API replaces sunset Content API

Google's Content API for Shopping reached its sunset on 18 August 2026. New Free Listings integrations use official `merchantapi.googleapis.com` Merchant API v1; references to Content API v2.1 in older field guides are superseded. Source https://developers.google.com/shopping-content/guides/deprecation-and-sunset and https://developers.google.com/merchant/api/reference/rest . Accounts, brand-specific feeds, GBP profiles and master catalogue described in `docs/TAKATAK_FIELD_STATE.md` already exist on the field side; this repository only has documentation until integration code is committed. OAuth must be merchant-specific and server-only, attached to the signed TAKATAK workspace, never a single shared account. No "connected" designation without an actual successful Merchant API response for the matching merchant. Google free listing eligibility and appearance are distinct and never guaranteed. TAKATAK V1 controls identity and deployment to its own main.

# Architecture and operational decisions

| Decision | Reason |
|---|---|
| Identity master = TAKATAK V1 | TAKATAK V1 owns clients, Supabase session, memberships, permissions and active workspace; SEOTAKATAK does not register or authenticate end users. |
| Separate Node 22 API deployed in Coolify | Independent releases and possible standalone resale while preserving TAKATAK customer relationships through API. |
| Signed 60-second server-to-server HS256 JWT | `iss=takatak-v1`, `aud=seotakatak`, strict tenant UUID and least-privilege permissions. Never accept tenant ID directly from browser/form. |
| `seo:view`, `seo:manage`, `seo:import` scopes | Only TAKATAK's server-side verified Google integration may submit Search Console values; ordinary client managers cannot falsify rankings. |
| PostgREST server-side with service role only | No service key or anonymous SQL endpoints exposed in the web app. All API queries include a token-derived tenant filter; DB schema also enforces tenant/site FKs and RLS. |
| Reporting calls out bounded samples | Initial API reads max 200 rows per table; never claim sample aggregations are all-time statistics or an AI ranking. |
| Editorial-only link prospect workflow | Backlinks never marked earned without independent evidence; reject mass link-exchange/purchase schemes. |
| Google Search Console first, real providers next | Use V1's already verified GSC properties, avoid redundant OAuth identity systems. |
| Migration/release gates remain | Owner approves database provisioning/migration; V1 coordinator alone merges/deploys V1. A CI-passing branch isn't live production. |
| No autonomous agent reactivation declared | GitHub CI can run unattended but cannot itself resume open-ended coding; any true agent scheduler needs explicit outside orchestration. |

## Domain ownership verification (2026-10-15)

A registered site is **unverified** by default. Only an authorized TAKATAK V1 integration manager can ask SEOTAKATAK to create a cryptographically random 64-hex-character DNS TXT challenge and check the externally published TXT record. The exact record name is `_seotakatak.<site-domain>` and the value begins `seotakatak-verify=`. Challenge expires after 7 days; regenerating invalidates the previous proof. The verification write requires both the signed workspace and the original challenge token in the database filter to prevent a concurrent rotation from being falsely approved. Challenge secrets never appear in general site listings or read-only API results. Verified ownership is necessary infrastructure for future publishing and must not be conflated with granting any publishing capability today. Database migration needs owner approval.

## API abuse prevention and readiness

Use a small, deterministic, process-local authenticated rate gate with independent read, write and trusted-Google-import budgets. It is testable without network dependencies and fails with HTTP 429 + Retry-After. It is **not** a substitute for global edge or distributed quotas once replicas are deployed. `GET /ready` checks the full required PostgREST schema, including DNS ownership migration 0002, with `limit=0` so it never reads customer records. An incomplete migration returns HTTP 503 and blocks the CI-gated Coolify release instead of appearing healthy.

## Controlled SEO-site erasure and retention boundary (2026-10-15)

An authorized manager may irreversibly remove a single SEO site by submitting `DELETE /v1/sites/{id}` with both `confirmDelete:true` and `confirmDomain` equal to the site's stored hostname. The server derives tenant from a signed TAKATAK token, loads the site under that tenant, and performs an identically scoped SQL DELETE. Existing `ON DELETE CASCADE` references remove SEO opportunity, prospect and editorial-brief rows; TAKATAK V1 retains all master accounts and membership. The browser's typed confirmation is a UX safeguard, never a substitute for server-side role/tenant enforcement. A separate retention and evidence-erasure policy still requires owner approval; do not claim one-site deletion covers the entire ecosystem.

## Public readiness load-shedding

`GET /ready` remains public for infrastructure health checks. Each Node process now caches a successful schema probe for 10 seconds and a failing probe for 5 seconds; overlapping checks share one pending operation. Negative cached checks remain 503. This does not conceal a failing schema indefinitely and prevents untrusted traffic from initiating four PostgREST requests per HTTP request. A separate shared/edge rate limit is still required for multi-instance deployment.

## Human-only editorial review

A content brief starts as an unpublished draft. An authorized workspace manager may issue one signed `PATCH /v1/sites/:siteId/briefs/:briefId/review` transitioning `status=draft` to `approved` or `rejected`. The database stores the signed TAKATAK profile ID, review timestamp and optional decision note; rejection requires a reason. The tenant/site/brief AND draft status appear in the same atomic PostgREST filter. General readers see state and note, not the profile identifier. Review decisions are final unless a future expressly approved amendment workflow is added. Approval is for planning only, with no CMS API, posting, monetization or generated article. Migration 0003 is mandatory and requires owner approval.

### Schema validation without production risk

Before an approved migration is applied, every source change must pass GitHub's disposable PostgreSQL 16 migration smoke. Vanilla Postgres does not provide Supabase's `anon`/`authenticated` roles, so only the throwaway CI container bootstraps them. Database schema tests use a rollback transaction and cover cross-tenant composite FKs, editorial status invariants and cascading data deletion. No release agent executes this script against production. It cannot validate live Supabase configuration or replace owner approval.

## Scoped customer data portability (2026-10-15)

An authorized TAKATAK reader may obtain a bounded JSON snapshot for one SEO site only. The SEO API derives tenant scope exclusively from verified TAKATAK JWT, checks site ownership and explicitly allowlists exported site, opportunity, prospect and brief fields to exclude DNS TXT secret challenges, reviewer internal identifiers and any future unrecognized columns. The V1 signed proxy requires `view_dashboard` + `view_reports` in the active client workspace. The JSON snapshot is capped at 200 rows per collection and ALWAYS reports `guaranteedComplete:false`; a 200-row collection sets `limitReached` to indicate possible omissions. This is **not** a complete GDPR/Quebec privacy-access response or TAKATAK master identity export; a paginated full-workspace export requires separate work and a written retention policy.

## Paginated workspace portability

Provide four separately pageable SEO collections (`sites`, `opportunities`, `prospects`, `briefs`) via `GET /v1/workspace/export`, with `offset` 0–1,000,000 and a fixed 200-row page size. The backend always derives `tenant_id` from a verified TAKATAK JWT and queries only allowlisted fields: site ownership/DNS secrets and reviewer profile identifiers are not exported. PostgREST selects `id.asc` and fetches 201 rows to indicate the next page. Each page is **not transactionally consistent with other pages**; it may differ if records are created or deleted while exporting. This is a data portability feature, not a certified full GDPR/Quebec-law disclosure, backup, or account erasure, and does not modify TAKATAK master identity.

## Database access-control invariants

The SEO backend uses a server-only service role with mandatory tenant filtering; browser-originated `anon`/`authenticated` must not receive table privileges on `seo_sites`, `seo_opportunities`, `seo_prospects` or `seo_briefs`. GitHub CI checks each table's `relrowsecurity` and denies role privileges in a temporary PostgreSQL 16 container. These are preflight tests, not live Supabase permission checks. Existing production security remains unverified until approved deployment and negative access tests.

## 2026-10-16 — Atomic deletion receipts, not a regulatory seal

Site deletion must not succeed unless an operational receipt was inserted in the same PostgreSQL transaction. SQL 0004 defines `seo_site_deletion_receipts` with tenant/site identity, hashed domain, server-verified actor, timestamp and dependent row counts. `seo_delete_site_with_receipt` uses SECURITY INVOKER, tenant/site/domain checks and `FOR UPDATE` site locking; DELETE cascades are atomic with receipt insertion, eliminating a "deleted without audit" window. The public API exposes only receipt UUID, site UUID, timestamp and counts; no actor, DNS secret or original deleted domain. Reads require `seo:manage` and current TAKATAK tenant. SQL restricts RPC EXECUTE to `service_role`, not public, anon or authenticated. The long-term receipt retention, subject-access policy, backups and cross-product erasure rules still require owner/legal review. Neither immutability against database superusers nor regulatory certification is claimed. Migration 0004 is not approved/applied to live DB.

## 2026-10-16 — Defensive API serialization and operational diagnostics

Because the SEO PostgREST service role can see all table columns, external API responses must use explicit public field allowlists on every site, opportunity, prospect and content-brief view/create/update/review route. New privileged columns are private by default. Every HTTP response gets an unguessable request UUID returned in `X-Request-ID`; structured logs include only category-level routing, method, status and elapsed time. We intentionally exclude headers, JWTs, tenant identifiers, source URL/queries, request bodies and client IPs to avoid a new sensitive data store. Unexpected dispatch failures produce safe 503 responses without stack traces. Do not claim that standalone application logs constitute central monitoring, or that operational receipts constitute legal erasure certification.

## Streaming PostgREST response limits and least-data reads (2026-10-16)

Any backend HTTP response body from PostgREST is untrusted until its bytes have been bounded. A 1 MiB cap is enforced **while streaming**, and the reader is cancelled immediately when the threshold is exceeded, even if Content-Length was absent or misleading. This bounds response allocation and prevents UTF-8 multibyte evasion of a JavaScript string-length test. Normal user-visible list functions use explicit SELECT allowlists before data leaves PostgREST. Only the site-specific owner verification path may request sensitive DNS verification fields; these remain omitted from external API responses. Do not infer full dataset completeness from ordinary 200-row lists.

## Shared rate limiting, signed actors and SQL 0005 (2026-10-16)

Rate protection must be correct even if several copies of the SEO API run behind Coolify. Keep the local 120/30/8 per-minute actor/tenant quota to stop immediate bursts, but also require server-only `seo_consume_api_quota` in PostgreSQL for every locally admitted authenticated API operation. The RPC binds the verified TAKATAK `tenant_id`, the hash of the signed JWT profile subject, and read/write/import operation bucket in a unique key with an atomic update and database-timed 60-second window; SQL hardcodes quota sizes, not client input. Failure to reach the shared quota rejects the request with 503, while exhausted quota returns 429 and Retry-After. No secret JWT or raw subject is stored in the counter table. The counter's hashed identifier still needs owner-approved retention controls and does **not** provide a global per-company budget, edge/DDoS protection, billing metering or regulatory identity erasure. RLS and absence of direct browser RPC grants are CI-verified. Migration 0005 requires owner permission; production remains blocked.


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
