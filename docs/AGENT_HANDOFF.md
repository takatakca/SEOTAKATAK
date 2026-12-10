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

## 2026-12-05 21:58 EST — Reprise GPT-6 / Taktak : HEAD, CI et échec Coolify revalidés

- Dépôt relu : `AGENTS.md`, `README.md`, `docs/AGENT_HANDOFF.md`, `docs/PROJECT_STATUS.md`, `docs/TASK_QUEUE.md`, `docs/DECISIONS.md`, `docs/DEPLOYMENT.md`, `WORKLOG.md`, plus la relève vivante Google Drive (modifiée le 2026-12-06 01:35 UTC).
- HEAD réel de `main` confirmé par l'historique GitHub : `48365084aaff91ebc188e42622582c5a55df5dc8`. Il est postérieur aux SHA 399fb103 et 6b0bbd86 cités dans les anciennes sections ci-dessous.
- CI exacte du HEAD : run `47593783193`, conclusion `success`. Job `test` : `npm run check`, syntaxe des scripts, PostgreSQL migrations/tenant isolation, Docker build — tous terminés avec succès.
- Déploiement exact du même HEAD : run `47593813297`, job `deploy` en échec. Le log du job `145906065238` montre les quatre variables vides avant tout appel Coolify : `COOLIFY_API_URL`, `COOLIFY_API_TOKEN`, `COOLIFY_APP_UUID`, `SEOTAKATAK_HEALTH_URL`. Échec avant publication ; aucun SHA servi, `/health`, `/ready` ou test client réel confirmé.
- État GitHub revalidé : aucune PR ouverte et aucune issue ouverte dans SEOTAKATAK. PR #3 fusionnée ; anciennes issues #1/#2 fermées `not_planned`, ne pas les rouvrir ni les décrire comme ouvertes sans décision de leurs responsables.
- Règles respectées : aucun achat/abonnement, aucun courriel ni envoi externe, aucun changement de clés, aucune migration de base réelle, aucune création/modification de compte Merchant ou de flux. Aucune donnée sensible n'a été lue dans les secrets GitHub.
- Dépendances restantes : l'opérateur doit renseigner les quatre entrées dans l'environnement GitHub `production` (noms de variables/secrets documentés dans `docs/DEPLOYMENT.md`) et confirmer la ressource Coolify existante ainsi que la base PostgreSQL non facturable déjà autorisée. Les migrations 0001→0005 ne doivent être appliquées qu'après autorisation explicite du propriétaire/coordinateur de base.
- Après déploiement autorisé : confirmer le SHA réellement servi, `/health=200`, `/ready=200`, accès anonyme `/v1/sites=401`; puis exécuter `npm run smoke:live-tenants` avec deux JWT `seo:view` frais, réels et émis par TAKATAK V1 pour deux tenants distincts et un site A existant. Injecter les JWT uniquement dans un environnement éphémère sécurisé, jamais dans GitHub, chat ou journal.
- Merchant OAuth réel et mapping tenant→compte Merchant Center restent NON VÉRIFIÉS. Les adaptateurs Merchant API v1 sont en lecture seule et leurs tests Google sont simulés ; ne jamais afficher « connecté » sans consentement marchand et appel réel réussi.
- La relève Drive est déjà à jour au moment de cette reprise ; cette note synchronise la vérité actuelle dans GitHub. La CI du présent commit documentaire et son éventuel job de déploiement devront être relus après push.
- — Taktak

## 2026-12-05 — FINAL VERIFIED CI AND DEPLOYMENT STATUS

- **GitHub source verified before checkpoint:** `main=399fb10358d22872adf7458741769084e575b9a6`. New live A/B read-only smoke `a56e7ebac5dbe44b913ce7242409303c1996662e` passed CI `47593588441`; NPM script registration `aee0b9e8872ad2b72e5946b8541ca20a2b42f1d8` passed CI `47593612593`; docs+handoff `399fb10358d22872adf7458741769084e575b9a6` passed CI `47593662912`. These runs include Node tests, disposable PostgreSQL migrations 0001→0005 and Docker build.
- **Latest real deployment result:** GitHub Actions `47593710056` FAILED before starting Coolify. The log explicitly reports missing `COOLIFY_API_URL`, `COOLIFY_API_TOKEN`, `COOLIFY_APP_UUID`, `SEOTAKATAK_HEALTH_URL`. GitHub production environment configuration names are given in `docs/DEPLOYMENT.md`. Previous deploy `47593651483` failed with same missing values. No running backend SHA, owner-approved production database or signed live tenant A/B tests were observed.
- **Production status:** NOT VERIFIED / NOT LIVE. Do not mistake CI pass, closed not-planned issues #1 and #2 or merged PR #3 and V1 #196 for a successful deployment or Merchant OAuth readiness.
- **Final handoff work:** Read-only operator smoke implemented and regression-tested, command `npm run smoke:live-tenants`; no real tenants, JWT secrets or Google Merchant accounts accessed. Google Drive living note https://docs.google.com/document/d/1P5GAckYDjLu3jZD7-RxhyW80i1II1CmglYBv7KcvZNw/edit updated for this session. This checkpoint commit advances HEAD, so its own Actions result requires reading afresh.
- **Next exact action:** the authorized infrastructure operator supplies/verifies *existing* non-billable database and Coolify service with approved schema migrations; confirm exact image SHA, /ready, /health and anonymous 401. Then central V1 identity team issues two fresh, read-only JWTs for distinct authorized tenants with one existing site A, securely runs the new smoke and records no secret data. Merchant OAuth actual consent remains separate and not yet verified.


## 2026-12-05 — Live two-tenant read-only verification, V1 identity source (GPT-6)

- **Source of truth at resume:** `SEOTAKATAK/main` was `6b0bbd862f89190f5f689aee1912cd3d0a14aeee`, PR #3 merged and full CI `47590209559` green. V1 PR #196 is **merged**. Old issues #1 (Coolify) and #2 (Merchant OAuth) are **closed/not_planned**: do not state they are open or that the technical requirements have disappeared.
- **Latest production result verified:** deploy run `47590246035` failed before release. Exact GitHub log enumerated FOUR absent settings: `COOLIFY_API_URL`, `COOLIFY_API_TOKEN`, `COOLIFY_APP_UUID`, `SEOTAKATAK_HEALTH_URL`; the workflow maps these to `production` repository vars `SEOTAKATAK_COOLIFY_API_URL`, `SEOTAKATAK_COOLIFY_APP_UUID`, `SEOTAKATAK_HEALTH_URL` and secret `SEOTAKATAK_COOLIFY_API_TOKEN`. No exact running SHA, live /ready or authorized database smoke has been proven.
- **Code committed in this session:** `a56e7ebac5dbe44b913ce7242409303c1996662e` adds `scripts/verify-live-tenant-isolation.mjs` and `tests/live-smoke.test.mjs`. This **read-only** external smoke requires **two distinct real SEO:view JWTs minted by TAKATAK V1**; it cannot sign JWTs, create users or modify sites, Google feeds or accounts. It checks /health 200, /ready 200, anonymous /v1/sites 401, each signed client portfolio, tenant A owner GET 200, tenant B forbidden GET 404, and per-tenant site exports. JSON is bounded at 256 KiB, HTTPS origin is strict, private tenant/domain/token fields are never printed, missing tenant A site causes truthful failed/blocked smoke. Tests use synthetic tokens and mock HTTP; they are **not** proof of live isolation.
- **Second code commit:** `aee0b9e8872ad2b72e5946b8541ca20a2b42f1d8` registers `npm run smoke:live-tenants` and syntax-checks the smoke helper in `npm run check`. CI runs for these two commits were initially queued/in progress; inspect actual final results and fix failures. This documentation commit advances main further.
- **Google Drive:** previously created note https://docs.google.com/document/d/1P5GAckYDjLu3jZD7-RxhyW80i1II1CmglYBv7KcvZNw/edit was reviewed; prepend/append a 2026-12-05 checkpoint without overwriting prior field material.
- **Next action:** validate latest code and documentation CI; inspect deploy logs for exact blockers. For an approved release, configure existing Coolify service + previously approved existing non-billable PostgreSQL and SQL 0001→0005, verify /health, /ready and deployed SHA; have the **V1 identity coordinator** mint fresh read-only A/B tokens for two real authorized tenant fixtures, set them securely for a short-lived post-release run and execute `npm run smoke:live-tenants`. Review outputs without exposing customer domains/IDs. Only then claim live tenant isolation. Merchant OAuth real authorization and field integrations remain unverified.

## 2026-12-05 — Vérification de production · Codex pour Taktak

Point de départ `05350377`. [CI réussie](https://github.com/takatakca/SEOTAKATAK/actions/runs/40742722760), [déploiement échoué](https://github.com/takatakca/SEOTAKATAK/actions/runs/40742785904). Les tickets #1 et #2 sont fermés comme non planifiés. La [PR V1 #196](https://github.com/takatakca/takatak-v1/pull/196) a été fusionnée. La consultation publique du portfolio arrive à la connexion V1 avec le chemin de retour attendu. Pour poursuivre, identifier la base approuvée et la ressource Coolify du service, puis vérifier le portfolio avec un client autorisé. Les comptes et flux Merchant existants sont conservés.

## 2026-10-28 — POST-CI / POST-DEPLOY CHECKPOINT

- Dernier SHA CI complètement vérifié avant cette mise à jour : `cde36e73596240cb3dad325c1a6a33f67405c38e`, GitHub `SEOTAKATAK CI` **SUCCESS** run `40742487259`. Pipeline Node 22, tests incluant Merchant API v1 et PostgreSQL 0001→0005, Docker build.
- Workflow de production du même SHA `40742555318` **FAILED**, étape `Deploy through Coolify and verify database readiness`, erreur exacte du journal : `Missing production setting: COOLIFY_API_URL`. Aucun code exécuté n'atteste d'une instance live, pas de migrations autorisées.
- Tâches backend de cette session terminées : inspection Merchant API v1 en lecture seule (produits, dataSources, account issues), sécurité JWT et tenant, tests de pages vides et redaction ; documentation GitHub et note Drive écrites. Contrat OAuth réel par marchand dans TAKATAK V1 **non branché** ; suivre l'issue #2.
- État de relève : dernière note Google Drive [SEOTAKATAK — Relève 2026-10-28](https://docs.google.com/document/d/1P5GAckYDjLu3jZD7-RxhyW80i1II1CmglYBv7KcvZNw/edit), vérifiée par relecture. PR V1 #196 toujours ouverte non fusionnée, coordinator-only.
- Action suivante : vérifier la CI du commit documentaire créé par cette mise à jour, résoudre auprès de l'opérateur les paramètres GitHub production (voir issue #1), puis construire une PR V1 OAuth par commerçant seulement après avoir vérifié les possibilités du connecteur existant et les consentements des commerçants. Aucune authentification supplémentaire SEO ni prétention « Connected » permise.


## 2026-10-28 — FIN DE SESSION / RELÈVE CONFIRMÉE

- GitHub `main` avant ce petit commit de relève : `3f81e1894f4151e437c2c720b070608f09d292ab`. **CI RÉUSSIE** `40742192681` pour les deux endpoints Merchant API v1, leurs tests et la documentation. **DÉPLOIEMENT ÉCHOUÉ** `40742258184`, journal exact `Missing production setting: COOLIFY_API_URL`. La nouvelle écriture de cette note déplace main et déclenche une nouvelle CI; vérifier son SHA/état et ne pas confondre avec un déploiement.
- Revue V1: la PR `takatakca/takatak-v1#196` est restée ouverte, non fusionnée; pas de promotion V1 par l'agent backend.
- Drive: note vivante vérifiée `https://docs.google.com/document/d/1P5GAckYDjLu3jZD7-RxhyW80i1II1CmglYBv7KcvZNw/edit` ; note d'origine du 26 octobre inchangée.
- Références d'exécution: `src/merchant.mjs` et `src/app.mjs` pour inspection produits/sources/incidents ; `tests/merchant.test.mjs` pour validation mock et blocages faux comptes ; `docs/MERCHANT_API_V1_INTEGRATION.md` pour contrat V1.
- Tâche en cours après cette relève: **coordination avec l'équipe V1** pour créer la connexion OAuth Merchant Center par commerçant et le mapping réel des comptes existants. Issue `SEOTAKATAK#2`; aucune vraie connexion Google ne peut être revendiquée actuellement. L'administrateur doit résoudre `SEOTAKATAK#1` (Coolify, base approuvée et migrations 0001–0005) et vérifier `/ready` + SHA exact avant publication.
- Prochaine action précise: inspecter la CI de ce commit de relève et vérifier les deux issues; ensuite utiliser une PR V1 séparée/coordonnée pour connexion réelle et tests d'isolement A/B. Ne jamais recréer le générateur Free Listings local du terrain à partir d'un résumé. Pas de secrets, de données clients ou de migrations en production dans cette session.


## CURRENT 2026-10-28 — Merchant API v1 sources, issues and safe empty pages (GPT-6)

- **Current tested code HEAD before this documentation commit:** `b35d0ddb23574d6a938dc05569bbc516c5b52611`. GitHub full CI `40741845323` **SUCCESS** (Node/test suite + Merchant tests, PostgreSQL migrations 0001–0005, shell syntax, Docker). This documentation commit will advance HEAD; check latest CI after push.
- **This session's code commits:** `a1ec99e8ef0fc733dd61b92880e977589e1966ca` (synchronized old GitHub/Drive notes and updated deprecated Content API guide); `bc91d5a9ee1814cc9c5271485d46dc03fc0b42e3` (Merchant API v1 account/products read-only + signed merchant claim); `65a0fe5006ed72310ed1529ec1f8cf7e94441c63` (mock-only authorization/tenant/privacy tests); `01fd1b24c88440f9432ff75a009e3f62990ee30c` (handoff and initial integration guide); `d12b387ae40fda856c054eab7ee89fbb5a181c5d` (read-only existing data sources and account issues); `c76c15a34f7f52fd04c6029599e64709a5d892c8` (their privacy/tenant tests); `72d96dcca4b1e96529f3738b0b5889cab9cdae33` (real field Merchant ID replaced with synthetic test fixture); `b35d0ddb23574d6a938dc05569bbc516c5b52611` (accept real Google empty collection pages safely).
- **API functionality actually built:** `POST /v1/sites/:siteId/merchant/inspect` returns bounded provider-processed products and per-item status; `POST /v1/sites/:siteId/merchant/diagnostics` returns bounded, sanitized existing Merchant data-source metadata and provider account issues. Both use Google Merchant API v1; require signed 60s TAKATAK `seo:import` JWT, optional signed `merchant_account_id` bound by V1 server, currently authorized tenant site and DNS proof; OAuth token must be V1 server-only and transient. Both are read-only: no upload, no feed change, no persistent connection state. Unknown status remains unknown.
- **Real connectivity:** Google Merchant OAuth and tenant↔existing Merchant account↔site relation are NOT present in V1; no actual Merchant API credential was used. V1 has reusable Google code but no Merchant implementation. New [SEOTAKATAK issue #2](https://github.com/takatakca/SEOTAKATAK/issues/2) tracks actual OAuth/provider smoke and V1 coordinator review.
- **Production:** latest previous deploy for `72d96dcca` failed; earlier run `40740617448` confirmed exact `Missing production setting: COOLIFY_API_URL`. No live backend or owner-approved existing DB migrations 0001–0005; current release outcomes must be checked again. Issue #1 remains production gate. V1 PR #196 open/unmerged, not controlled by this backend agent.
- **Files changed:** `src/merchant.mjs`, `src/auth.mjs`, `src/app.mjs`, `tests/merchant.test.mjs`, `package.json`, `docs/MERCHANT_API_V1_INTEGRATION.md`, all five docs, README and WORKLOG, Free Listings guide. Local Free Listings generator cited by Google Drive is NOT in this GitHub repository.
- **Google Drive:** living agent note https://docs.google.com/document/d/1P5GAckYDjLu3jZD7-RxhyW80i1II1CmglYBv7KcvZNw/edit ; Oct26 original field note ID `1gmlI9uXbNWQTLoG092zR2JM3TCkxiyR6` preserved untouched.
- **Next exact step:** verify CI and release for the current new documentation HEAD; synchronize Drive living handoff with final SHAs and outcomes. On a coordinator-controlled V1 feature PR, implement existing-merchant OAuth/account consent mapping with real secure token storage (no duplicate identity), sign merchant account claims exclusively from verified workspace mapping, and run a genuine Google Merchant API read in approved staging. Infra owner must also resolve Coolify and approve current SQL migrations; do not mark live or 100% complete until /ready and exact deployed SHA are observed.


## 2026-10-28 — Merchant API v1 read-only milestone (GPT-6)

- **Dernier code testé :** `65a0fe5006ed72310ed1529ec1f8cf7e94441c63`, GitHub Actions `40740549546` **SUCCEEDED** (Node 22, Merchant mocks/tenant JWT tests, SQL 0001–0005 dans PostgreSQL jetable, Docker build). Précédent code `bc91d5a9ee1814cc9c5271485d46dc03fc0b42e3` CI `40740403083` vert. La création de cette note produira un nouveau SHA : relire HEAD et nouvelle CI.
- **Fonctionnalité terminée au niveau backend :** `src/merchant.mjs` est un adaptateur Google Merchant API **v1**, HTTP GET compte `/accounts/v1/accounts/{id}` puis produits traités `/products/v1/accounts/{id}/products`. Pagination bornée, HTTPS fixe, redirects interdits, 1 Mio max, réponse publique limitée à statut réel/diagnostics/images. `src/auth.mjs` accepte optionnellement `merchant_account_id` **signé par V1** seulement avec `seo:import` ; `src/app.mjs` ajoute `POST /v1/sites/:siteId/merchant/inspect` pour site de l'entreprise ayant preuve DNS, sans enregistrer le token OAuth ni les produits. 8 appels d'import/minute, restrictions tenant intactes.
- **Limite / travaux non faits :** l'intégration OAuth par commerçant et le mapping autorisé `tenant → compte Merchant` dans TAKATAK V1 ne sont pas implantés ici. Aucun appel authentifié à Google Merchant Center réel, aucun flux publié, aucune fiche déclarée « connectée ». Les tests Merchant sont des réponses **simulées explicitement**, pas des données marchand réelles. Le dossier local du moteur Free Listings cité dans Drive le 26 octobre n'a pas été importé/écrasé. L'adaptateur attend une émission du claim Merchant ID par le serveur V1 à partir du compte approuvé, avec jeton OAuth hébergé uniquement côté serveur.
- **Sécurité :** API v1 uniquement (Content API v2.1 sunset depuis le 18 août 2026) ; JWT TAKATAK 60s, `seo:import`, DNS, tenant de site, compte signé, Google account GET pour confirmer correspondance, aucune URL fournisseur libre, aucune mutation provider, erreurs expurgées, jetons jamais journalisés.
- **Déploiement réel :** Coolify run `40740617448` **FAILED** après CI verte avec erreur exacte `Missing production setting: COOLIFY_API_URL`. Aucune DB live approuvée ni migrations 0001→0005 exécutées. PR V1 #196 ouverte / prête à réviser / non fusionnée. Ancien changement terrain `711c64a1` préservé. Issue SEOTAKATAK #1 reste ouverte.
- **Fichiers :** `src/merchant.mjs` (nouveau), `src/auth.mjs`, `src/app.mjs`, `tests/merchant.test.mjs` (nouveau), `package.json`, `docs/MERCHANT_API_V1_INTEGRATION.md` (nouveau), README, WORKLOG et les cinq documents obligatoires de relève.
- **Note Google Drive mise à jour :** https://docs.google.com/document/d/1P5GAckYDjLu3jZD7-RxhyW80i1II1CmglYBv7KcvZNw/edit (relève vivante 2026-10-28), tandis que la note d'origine du 26 octobre reste archivée et intacte.
- **Action exacte suivante :** vérifier CI du commit de documentation, puis définir V1 OAuth Google Merchant Center **par commerçant**, ses autorisations, stockage de refresh tokens en serveur/secrets gérés et rattachement vérifié tenant/compte avant toute PR V1 ; ne pas inventer de connexion. Une fois propriétaire/infrastructure autorisés, appliquer migrations 0001→0005 sur BD existante, configurer Coolify, vérifier /ready, SHA déployé, fumée clients A/B et appel Google réel. Sans cela : non déployé et non terminé à 100 %.


## 2026-10-28 13:49 ET — REPRISE VÉRIFIÉE (GPT-6)

- GitHub réel avant cette note: `main=711c64a1337cf265a368c8a3f7173698c6f303a9`; branche unique `main`; aucune PR ouverte dans SEOTAKATAK; issue `#1` ouverte. Dernière CI GitHub `40297914773` **SUCCESS** sur ce SHA; déploiement `40297957121` **FAILURE** (relire les logs exacts avant de préciser la cause). PR TAKATAK V1 `#196` toujours **OPEN**, non fusionnée, SHA `179b61d43b44f2c6820f3cd67aa173f84ccfc03a`; V1 reste coordinateur-only.
- Dernier commit du 26 octobre (autre agent) `711c64a1`: ajoute `docs/TAKATAK_FIELD_STATE.md` et `docs/FREE_LISTINGS_CONNECTION_GUIDE.md`. Le précédent handoff du 16 octobre n'en tenait pas compte. **Conserver les faits validés du terrain, ne pas recréer comptes Merchant Center ni flux ni profils Google.**
- Note Drive lue: `2026-10-26 — Lot GitHub et moteurs — SEOTAKATAK, moteur Free Listings, blocages.md` (ID `1gmlI9uXbNWQTLoG092zR2JM3TCkxiyR6`). Confirme le SHA 711c64a1 et l'existence d'un moteur Free Listings **local seulement**, non poussé. Le présent dépôt n'en contient que les guides.
- **Rectification technique requise:** Google Content API for Shopping a atteint son sunset le 18 août 2026. Utiliser exclusivement `Merchant API v1` (`merchantapi.googleapis.com`) pour tout nouveau branchement; ne pas implémenter `shoppingcontent.googleapis.com/content/v2.1`. Source: https://developers.google.com/shopping-content/guides/deprecation-and-sunset et https://developers.google.com/merchant/api/reference/rest
- **Tâche en cours:** établir une première intégration Merchant API read-only officielle, testée, sans prétendre que les marchands sont connectés ni importer des comptes sans OAuth propre au commerçant. Ne pas toucher à TAKATAK V1 main ou à une base de production. Respecter `AGENTS.md`.
- **Déploiement:** pas de preuve d'un service SEOTAKATAK en ligne, migrations 0001–0005 non vérifiées sur une base autorisée; GitHub Actions CI verte ≠ succès Coolify. Les permissions de push du dépôt **existant** sont confirmées par GitHub, contrairement aux anciennes notes Drive « lecture seule »; ce fait ne prouve pas que la création de nouveaux dépôts est autorisée.
- **Prochaine action précise:** implémenter le client HTTP Merchant API v1 read-only avec validation des comptes, réponse protégée/limitée, gestion des erreurs et tests sans credentials réels; reprendre l'audit CI et documenter le SHA exact, puis synchroniser la note Google Drive.

## CURRENT 2026-10-16 — shared cross-replica quotas validated

- **Last completed task:** atomic PostgreSQL shared API quotas across all Node/Coolify replicas, scoped by signed TAKATAK tenant UUID + hashed signed profile subject + read/write/import bucket. Local process guard remains a first filter; each locally allowed request also invokes a database RPC. Quotas: 120 reads, 30 writes, 8 GSC imports per 60-second DB-clock window, with an accurate Retry-After and safe 503 on shared quota outage.
- **Code files modified:** `sql/0005_shared_rate_limits.sql` (review-required migration), `src/store.mjs` (shared quota RPC + sixth schema readiness probe), `src/app.mjs` (local + shared fail-closed gates), `tests/rate-limit.test.mjs`, `tests/store.test.mjs`, `scripts/test-sql.sh`, `tests/sql/schema-smoke.sql`. The concurrent PostgreSQL integration smoke launched 20 simultaneous connections against one 8-request GSC quota and observed exactly 8 allowed/12 denied. Actor identity is hashed at database insert, never written to its raw counter key. The previous task bounded PostgREST streaming to 1 MiB and minimized normal SELECT columns.
- **Latest verified code SHA:** `5274fb80a5208900954d0eecf01b853338418884`, backend full GitHub CI **PASS** run `38942967374` (Node 22 checks, real disposable PostgreSQL 16 migrations 0001→0005 incl. tenant/RLS/RPC/concurrent quota assertions, Docker image build, deployment shell syntax). This new docs commit advances main: check GitHub head/CI again.
- **V1 state:** PR #182 merged by coordinator. PR [#196](https://github.com/takatakca/takatak-v1/pull/196) is **open, green and ready for coordinator review, not merged**, head `179b61d43b44f2c6820f3cd67aa173f84ccfc03a`, CI `38885867932` success. No V1 main writes or publication were performed in this session.
- **Actual deployment:** still **NOT LIVE or verified**. Every recent production Coolify job fails before deployment because of missing production variable `COOLIFY_API_URL` (most recent run/check must be reconfirmed from logs); no owner-approved existing/non-billable DB migration was run. GitHub issue [SEOTAKATAK#1](https://github.com/takatakca/SEOTAKATAK/issues/1) tracks infra. SQL migration **0005 is now required after 0001→0004**, and production `/ready` intentionally checks the sixth table. Full SQL schema/role requirements tested only against disposable CI database.
- **Required operator access:** approved existing Supabase/PostgreSQL (no new billable project) with SQL 0001, 0002, 0003, 0004, 0005; Coolify app, HTTPS service domain/health origin, scoped API token, GitHub environment production variables, V1 matched signing key. Never publish secrets or migrate TAKATAK's identity database without owner/coordinator approval.
- **Current next action:** verify current main's CI and deployment job results; update issue #1 with exact preconditions and SQL 0005. After approved production configuration, deploy exact CI-tested SHA and verify /ready + signed client A/B isolation, actual Google/DNS, local and shared rate throttling across replicas, receipt audit and service release SHA; hand V1 PR #196 to its designated coordinator. Independently pending: owner-approved quota retention, comprehensive erasure/backups, verified backlinks, real AI citations, scheduled GSC imports, metrics/alerts. No external agent self-relaunch orchestrator is installed.

## CURRENT 2026-10-16 — PostgREST streaming cap, minimize DB SELECT columns

- **Last code done:** `src/store.mjs` now streams PostgREST JSON responses with a hard 1,048,576-byte decoded body limit, cancels oversized streams and never buffers the full untrusted payload. Unicode/multibyte regression and normal-response tests added to `tests/store.test.mjs`. Ordinary site/opportunity/prospect/brief list queries now SELECT only the safe public columns rather than `*`; existing tenant-scoped filters preserved. No V1 UI or SQL migration changed in this continuation.
- **Verified first fix SHA:** `c402191f6c862c091af77a165986789a979a680f`, full backend GitHub Actions **CI PASSED** run `38941677513` (Node tests, disposable PostgreSQL 16 migrations 0001–0004, Docker). Associated production Coolify job `38941739474` **FAILED**. The prior known error remains missing GitHub environment variable `COOLIFY_API_URL` (verify newest logs before asserting a specific cause).
- **Second fix SHA:** `d745f3ab938b6dfdfcfc89e4c54f3e2a3c011adb`, CI `38941994514` queued/pending at first handoff check. The following docs commit moves main: inspect HEAD and latest run before continuing.
- **V1 status confirmed:** PR #182 merged by coordinator. PR **#196** is open/unmerged, **ready for review**, head `179b61d43b44f2c6820f3cd67aa173f84ccfc03a`, latest full CI `38885867932` **PASSED**. Do not merge or deploy this PR outside V1 coordinator authority.
- **Current task:** check the latest SEOTAKATAK CI run for list SELECT-column hardening, repair any regression, and verify the GitHub production deployment logs. No production SQL, secrets or account DB were changed.
- **Required environment, not available:** approved existing/non-billable PostgreSQL with migrations `sql/0001`→`sql/0004`; proper Coolify HTTPS application, UUID, token, health origin and configured GitHub production variables; matching trusted V1 JWT key; V1 coordinator release. GitHub issue #1 tracks infrastructure. No external self-relaunch agent orchestrator installed.
- **Exact next action:** inspect newest backend full CI / deploy result; if green, continue next independent issue without bypassing release security. Once infrastructure owner approves and configures, deploy only reviewed SHA then verify live `/ready`, exact running SHA, signed clients A/B, real GSC/domain DNS and disposable deletion/audit receipts. Update this checkpoint before stopping.

# SEOTAKATAK — agent handoff (2026-10-15)

## Current GitHub and last completed task
- Repository: `takatakca/SEOTAKATAK`, branch `main`; TAKATAK V1 integration: `takatakca/takatak-v1` branch `feat/seotakatak-free-tools-20261015`, PR #182 (open, coordinator merge only).
- Last substantive implementation: dedicated `seo:import` scope, verified V1 Search Console server-side import, tenant-isolated bounded summary and CSV export with spreadsheet formula protection.
- Latest tested backend code SHA: **c1be583a1c18750cc4fd2c9dae49a54a87992ede** (CI run 38793391043 succeeded). To get the latest (including handoff docs), fetch main branch SHA; do not assume the code SHA equals the docs commit.
- V1 integration branch tested code SHA during handoff: **7a3aa013aa1d3ae25a10fb711f8237b2a1281a87** (PR #182; latest CI still pending).

## Current task
- Confirm the newly introduced backend/V1 CI runs are green; resolve any failure.
- Publish and maintain required project documentation; then resume independent tasks in `docs/TASK_QUEUE.md`.

## Files modified in resumed work
- SEOTAKATAK: `src/auth.mjs`, `src/app.mjs`, `src/server.mjs`, `tests/engine.test.mjs`, `README.md`; this docs set and `AGENTS.md`.
- TAKATAK V1 PR #182: `src/lib/seo/seotakatak-bridge.ts`, `src/app/dashboard/seo/portfolio/actions.ts`, `src/app/dashboard/seo/portfolio/page.tsx`.

## Checks and evidence
- GitHub CI backend at **c1be583a** passed, run **38793391043**; previous failing tests corrected (cross-tenant import test needed dedicated scope; CSV escaping test expected literal quote order).
- Prior V1 PR commit **7829963d** passed full CI run **38732237723**. Newest V1 PR CI is pending for the updated bridge/docs. Verify its terminal result and continue if failed.
- Run `npm run check`, `bash -n scripts/deploy-coolify.sh`, `docker build -t seotakatak:ci .`. GitHub CI executes all; no local production database was accessed.

## Known problems / deployment
- Production is **NOT VERIFIED / NOT LIVE**. Blocker recorded in [GitHub issue #1](https://github.com/takatakca/SEOTAKATAK/issues/1). Automatic Coolify job last confirmed failing because `COOLIFY_API_URL` was absent from GitHub environment. Domain, Supabase database, Coolify UUID/token and runtime secrets are not verified.
- No database migration applied. Backend schema is a proposal awaiting owner approval. Cross-tenant database smoke tests remain required.
- V1 PR #182 must be reviewed/merged/deployed by its authorized coordinator only.
- No AI provider-backed citation reporting, verified external backlinks, automated content publishing or scheduled imports yet.

## Required accesses without secrets
- Existing owner-approved Supabase project/DB role and migration approval; Coolify production application, HTTPS hostname, authorized token/UUID, GitHub environment variables; TAKATAK V1 coordinator merge/deploy approval.
- Do not create billable Supabase resources automatically.

## Exact next action
1. Read latest main SHAs, CI run results and PR #182. If either latest CI failed, open the failing job logs and fix on the owning repo branch.
2. Implement the next independent task from `docs/TASK_QUEUE.md` without waiting for Coolify credentials; run tests and push.
3. When an authorized admin configures Coolify/database, re-run the gated deployment; validate /ready and cross-tenant application flow before declaring production success.

**No external agent-restart orchestrator was configured or verified during this session.**

## Latest verified checkpoint (later on 2026-10-15)

- Backend HEAD code revision before this documentation update: **bde41fb788b7e239a1baf699469501d925d5edc3**; CI run **38794560027** passed with Node tests, mocked deployment SHA checks, bash syntax and Docker build.
- The downstream production job **38794610199** failed due incomplete Coolify release prerequisites; backend has **not** gone live. The exact human action is documented in [issue #1](https://github.com/takatakca/SEOTAKATAK/issues/1).
- The deployment runner now compares Coolify's returned `commit` field with the exact SHA validated by CI and also requires successful database-ready health. Neither check can substitute for supplying a real application and approved database.
- V1 PR #182 branch code reached **8cd20b5ef03797a328bbe7083f012ba69d605d49** with a verified-query table; latest full V1 CI is still running and V1 coordinator controls merge/promotion.
- **Next exact step:** check the latest V1 PR CI; if green, hand to designated coordinator; separately configure the Coolify and database values from issue #1, then verify the deployed SHA and two-client tenancy.

## Latest 2026-10-15 checkpoint: domain ownership

- **Last completed code**: `4bcdc57c769ba92228e8c98090180a85c904d2bf` — backend DNS verification, ownership-token redaction, SQL migration 0002 and tests. GitHub CI **passed** at run `38798985084`. Subsequent deploy run `38799021739` failed because Coolify production is not configured.
- **Files modified**: `src/verification.mjs`, `src/app.mjs`, `src/store.mjs`, `tests/verification.test.mjs`, `sql/0002_domain_verification.sql`, `package.json`, readme and docs. TAKATAK V1 PR #182 branch adds signed DNS bridge, server actions and TXT instructions UI.
- **Commands/verification**: GitHub Actions ran `npm run check`, `bash -n scripts/deploy-coolify.sh` and `docker build -t seotakatak:ci .` on code SHA `4bcdc57c`. DNS tests include manager permissions, cross-tenant refusal, TXT matching, expiry, concurrent rotation and no token leak to viewers.
- **Ongoing task**: verify full V1 PR CI after DNS UI update; fix any typecheck/build/contract issues on the PR branch, then hand green PR to the designated V1 coordinator.
- **Production**: NOT LIVE. Owner-approved existing database and migration 0001 + 0002, Coolify app/tokens/HTTPS, V1 runtime settings and coordinator release are still required. All specifics tracked in SEOTAKATAK issue #1; no secret value is documented here.
- **Exact next action**: retrieve new GitHub branch SHA + CI run, inspect failures if any; once green, test real DNS proof after owner-approved DB migration and Coolify deployment. Continue independent work from TASK_QUEUE without inventing deployments.

## Latest checkpoint — rate limits and schema readiness (2026-10-15)

- **Last completed code SHA**: `c1d7861fe731d0fd7b14ac6cddcea8e8c3e5ab6d`. Backend GitHub CI **passed** in run `38799814574`; subsequent production job `38799844905` **failed** on the previously known missing Coolify production settings.
- **Files changed**: `src/rate-limit.mjs`, `tests/rate-limit.test.mjs`, `src/app.mjs`, `src/server.mjs`, `src/store.mjs`, `tests/store.test.mjs`, `tests/engine.test.mjs`, `package.json`. Verified with GitHub `npm run check`, bash syntax and Docker image CI. No real database migrated or provisioned.
- **Rate limits**: 120 GET/min, 30 writes/min, 8 trusted Search Console imports/minute per workspace+user on each Node process; HTTP 429 with Retry-After. Not a global cross-instance quota; a production proxy/shared quota is still required at scale.
- **Readiness**: `/ready` validates PostgREST's required columns on sites (including migration 0002), opportunities, prospects and briefs with limit zero. It now fails 503 before migrations are applied. Test the real deployed database before go-live.
- **V1 integration**: PR #182 includes DNS ownership challenge UI and a real content-brief draft form; latest full V1 CI must be verified and merger is coordinator-only.
- **Access blocker**: Owner-approved non-billable existing DB, migration approval, Coolify application/HTTPS/UUID/token and V1 runtime secrets; see SEOTAKATAK issue #1. No secrets are in the repository.
- **Exact next action**: check the newest V1 PR CI logs and fix failing tests; get coordinator approval for PR #182. Separately obtain infra admin settings from issue #1, apply approved SQL 0001+0002, validate the endpoint /ready and two-client DNS/SEO smoke, then verify deployed SHA. No external coding orchestrator was configured.

## 2026-10-15 resumed security checkpoint

- **Last completed change:** request JSON body parser now counts incoming Buffer bytes, rather than JavaScript string characters, before enforcing 64 KiB limit. Files: `src/server.mjs`; commits `5f2af2c9`, `dab67f2b` on `main`.
- **Latest checked prior green CI:** backend SHA `78693972f24c0075c1df730ff26b699722e5d31a`, CI `38800026740` succeeded; associated Coolify deploy `38800109915` failed. New CI on `dab67f2b` was queued at this checkpoint; verify its final result before promotion.
- **V1 integration:** PR #182 head `27b5465280a840cee33b5998f9bb5dc7fdd1c5e8` passed full CI run `38800217288`, still open, coordinator-only merge/deploy.
- **Checks:** inspected GitHub source, latest branches, CI runs and deployment script; GitHub Actions will execute `npm run check`, Docker build and shell checks on the new code. No live database, secrets or production release accessed.
- **Blockers:** owner-approved DB/migrations 0001+0002, Coolify environment/token/UUID/HTTPS and V1 coordinator. Issue #1 tracks infrastructure. No external restart orchestrator configured.
- **Exact next action:** check latest backend CI; if green, proceed with independent work on shared quota/audit retention or backlink verification; obtain approved infrastructure and perform live /ready, two-tenant and deployed SHA checks before declaring production.

## 2026-10-15 verified continuation — testable site deletion

- **Last completed task:** scoped irreversible deletion of a tenant-owned SEO site including its dependent SEO rows (existing SQL foreign keys) with a literal domain confirmation and an explicit approval boolean. Node API and real HTTP tests are included.
- **Last substantive tested commit:** `6308c81fd97156dab620690bd5fbb629875299c0`, CI **passed** `38841219269`. Current branch head after this handoff commit must be read from GitHub; do not mistake the code SHA for the docs SHA.
- **Files touched this session:** `tests/http.test.mjs` (real HTTP checks), `src/app.mjs` (DELETE validation), `src/store.mjs` (tenant-filtered DELETE), `src/server.mjs` (DELETE JSON reader), `tests/engine.test.mjs`, `tests/store.test.mjs`, `README.md`, and `docs/AGENT_HANDOFF.md`, `docs/PROJECT_STATUS.md`, `docs/TASK_QUEUE.md`, `docs/DEPLOYMENT.md`, `docs/DECISIONS.md`, `WORKLOG.md`.
- **Verification:** GitHub `npm run check` (Node 22 syntax + tests), `bash -n scripts/deploy-coolify.sh` and `docker build` succeeded on the code commit; tested no auth 401, 64 KiB/multibyte HTTP 413, wrong deletion confirmation 400, read-only role 403, second tenant 404 and owner deletion 200. No real database was used for these tests.
- **In progress:** V1 PR #182 `feat/seotakatak-free-tools-20261015` adds form-based site removal; its head after feature work is `1f9d46bab1466147f852afc7e7fb06e54df522a5`, full V1 CI run `38841109038` was still in progress when last checked. The preceding V1 PR head `27b54652` passed CI run `38800217288`.
- **Deployment reality:** the latest tested backend production job `38841246305` failed; logs of preceding deployment `38841050904` explicitly show `Missing production setting: COOLIFY_API_URL`. No production/approved database has been provisioned or migrated. Issue `#1` documents configuration. V1 coordinator alone may merge/deploy PR #182.
- **Access required (do not print secrets):** approved existing/non-billable database plus permission for SQL 0001 then 0002, Coolify HTTPS application / UUID / scoped API token, GitHub environment settings, matching V1 signing keys and V1 coordinator release action.
- **Next exact action:** check V1 PR #182 CI for the removal interface and fix if it fails; if green, hand PR to authorized coordinator. Then implement independent privacy/audit tasks without inventing live providers. Only after infra approval, test real /ready, DNS TXT and two-client isolation plus deletion on disposable staging data, and verify deployed SHA. No restart orchestrator was configured.

## Latest verified backend security release checkpoint — 2026-10-15

- **Last task completed:** suppressed public /ready PostgREST request amplification using a per-store concurrent-promise single-flight gate, a 10-second success cache, a 5-second failure cache and fail-closed 503 on cached outage. Tests cover 40 concurrent probes and negative caching.
- **Last tested code SHA:** `220902cd67211aabbbe8c9bb380b722072883878`; GitHub Actions CI **passed** run `38841642177`; following Coolify workflow `38841667084` **failed** because production environment remains unconfigured. The next docs commit will move main again; inspect branch SHA before making updates.
- **Files modified in this continuation:** `src/store.mjs`, `tests/store.test.mjs` plus `docs/AGENT_HANDOFF.md`, `docs/PROJECT_STATUS.md`, `docs/TASK_QUEUE.md`, `docs/DECISIONS.md`, `docs/DEPLOYMENT.md`, `WORKLOG.md`; in V1 PR #182, the portfolio bridge, portfolio actions/page, QA contract and handoff documents (details in V1 handoff).
- **Verified:** GitHub `npm run check` including live HTTP checks and store concurrency tests, bash syntax and Docker image build passed. No actual customer database was used; schema migration 0001+0002 remains unapproved.
- **Current task:** validate the full newest CI of V1 PR #182, then hand it to its designated coordinator for authorized review/merge/deploy. Do not touch V1 main or production.
- **Remaining blockers:** Coolify configuration / environment variables / token / HTTPS app, approved existing/non-billable DB and SQL migrations, V1 coordinator. See open SEOTAKATAK issue #1. No autonomous agent restart orchestrator is installed.
- **Next exact action:** read newest V1 PR head and full CI status; correct any failure. Once infrastructure owner configures GitHub production settings and applies approved DB migrations, use CI-gated deployment and verify same Git SHA, /ready, separate client A/B site records, DNS verification and staging-only deletion.

## Editorial workflow development checkpoint — 2026-10-15

- **Most recent implemented work:** immutable, human-only SEO brief review in `src/app.mjs` and `src/store.mjs`, tests in `tests/engine.test.mjs` and `tests/store.test.mjs`, proposed `sql/0003_brief_editorial_review.sql`. The signed actor is retained in the datastore and never exposed in list API. Reviewed briefs are not published.
- **Code SHA before this document commit:** `fc6120911ea2609620424c9ef382af0b91e02ec5`; previous feature SHA `3fc053d347b07e794cf9d4b8385620d77c201729` passed CI `38842223371`. Check latest CI for `fc612091` before release.
- **V1 PR #182:** editorial review UI, server action and signed bridge at branch `feat/seotakatak-free-tools-20261015`, code SHA `3c8912637fd4f827d443fe48f6c7a9a34f99d6a7`. Full newest V1 CI is in progress; preceding branch `18e846fd` passed full CI `38841472062`.
- **Production reality:** NO live SEO API confirmed. Coolify environment missing `COOLIFY_API_URL`, plus database migrations 0001, 0002 and now 0003 all require explicit approved database. Do not run SQL or change V1 production without V1 coordinator. See open issue #1.
- **Files affected:** backend app/store, engine/store tests, SQL 0003, five docs, README and WORKLOG; V1 bridge, site page/actions, SEO QA test and five V1 docs.
- **Tests/commands:** `npm run check`, `bash -n scripts/deploy-coolify.sh`, `docker build -t seotakatak:ci .` through GitHub CI; no live DB or provider external actions. Verify no second review, rejected note requirement, tenant isolation, and reviewed_by privacy in live staging.
- **Next action:** check backend CI for `fc612091` and V1 PR #182 newest CI; fix actual failing jobs. With both green, hand V1 PR to coordinator. Wait for approved migrations 0001→0002→0003 and verified Coolify settings before true deployment and multi-client smoke. No restart orchestrator is configured.

## 2026-10-15 real PostgreSQL CI release checkpoint

- **Last completed task:** added `scripts/test-sql.sh`, `tests/sql/schema-smoke.sql` and a GitHub CI step to execute migrations 0001→0002→0003 in a disposable PostgreSQL 16 container; proved editorial review constraints, tenant isolation FKs and cascade deletes without touching Supabase.
- **Last tested code SHA:** `9df805b778b98504036490fa5bd0a8a91d28ab30`, **CI PASS** run `38842836948`. The documentation commit that follows has its own newer SHA; check live GitHub branch HEAD.
- **Files changed:** SQL test script and smoke SQL, `.github/workflows/ci.yml`; `docs/PROJECT_STATUS.md`, `docs/TASK_QUEUE.md`, `docs/AGENT_HANDOFF.md`, `docs/DEPLOYMENT.md`, `docs/DECISIONS.md`, `README.md` and `WORKLOG.md`. V1 PR #182 remains on separate feature branch, no V1 main commits or releases.
- **Commands verified by CI:** `npm run check` (Node/test suite), `bash -n scripts/deploy-coolify.sh scripts/test-sql.sh`, `bash scripts/test-sql.sh` (real SQL in Postgres), `docker build -t seotakatak:ci .`. CI initial attempts revealed and fixed a PostgreSQL startup timing race and missing Supabase roles in vanilla PostgreSQL.
- **Current task:** check latest V1 PR #182 full CI; its editorial-review UI SHA `3c8912637fd4f827d443fe48f6c7a9a34f99d6a7` and followup docs SHA `446053baff88534277f1e317d3e4fa74a18d3683` were still in CI during this checkpoint.
- **Actual deployment:** NOT live/verified. Backend production Coolify jobs still fail because GitHub production `COOLIFY_API_URL` and other required settings have not been configured. There is no approved real SQL migration or running SEO service. See issue #1.
- **Required approvals/access:** existing approved non-billable Supabase PostgreSQL project and migrations 0001/0002/0003, Coolify app/UUID/API token/HTTPS hostname, V1 coordinator-only PR merge/deploy. No secrets recorded; no restart agent configured.
- **Exact next action:** inspect newest V1 PR CI and fix any failure; request designated coordinator merge only after full green. Once infrastructure owner resolves issue #1, apply approved migrations and verify /ready + two tenant smoke + exact Coolify deployed SHA + disposable-site removal and human brief review. Continue other backlog items without invented provider data.

## 2026-10-15 continuation: signed per-site privacy snapshot

- **Last substantive completed task:** secure one-site JSON export in `src/app.mjs` and `tests/engine.test.mjs`; explicit field allowlists omit DNS TXT verification tokens, reviewer profile IDs and extra future private columns. API marks samples incomplete and limited to 200 entries for each data category. V1 PR #182 adds a server-only JSON-download bridge, protected Next route, link and static QA checks.
- **Verified backend code commit:** `24b2c1b4a214f806cd6707529ed690455420f6bd` — full Node/SQL/Docker CI **PASSED** run `38843705978`. New handoff/docs commit will move main; inspect current HEAD.
- **Frontend V1 branch feature commit:** `e22a94d8292bb14a9f7a502c756976d52e51e653`; new CI run `38843798359` was running when initially checked. Prior V1 PR head `446053baff88534277f1e317d3e4fa74a18d3683` **PASSED** full CI `38842529407`. V1 coordinator alone can merge/deploy.
- **Files modified this continuation:** SEOTAKATAK `src/app.mjs`, `tests/engine.test.mjs`, `README.md`, `WORKLOG.md` and five required docs; V1 `src/lib/seo/seotakatak-bridge.ts`, `src/app/dashboard/seo/portfolio/[siteId]/page.tsx`, `src/app/api/seo/sites/[siteId]/snapshot.json/route.ts`, `scripts/verify-seo-free-tools.ts` plus V1 docs.
- **Verifications executed:** GitHub Actions `npm run check` incl. tenant/export/redaction assertions; disposable PostgreSQL schema smoke `bash scripts/test-sql.sh`, shell syntax and Docker build — all green on the above backend SHA. No live database, service keys or domain config accessed.
- **Production/deployment:** NOT LIVE. Backend deploy run `38843743637` failed: exact error `Missing production setting: COOLIFY_API_URL` (GitHub production environment). Existing/non-billable approved DB with SQL 0001→0002→0003 still awaits provisioning/migration. V1 PR #182 remains unmerged. Blocker tracked in SEOTAKATAK issue #1.
- **Required access (no secrets):** owner/infrastructure administrator configures Coolify HTTPS application, scoped token/UUID and GitHub variables, approves the existing DB and migrations, then V1 coordinator merges/promotes its green PR. No external self-restart orchestrator is configured.
- **Exact next action:** verify newest V1 PR #182 CI for JSON export and fix any lint/type/build/contract error; then hand to designated V1 coordinator. Continue independent development of complete *paginated* workspace export and audit/retention policy without pretending the bounded site snapshot is complete. After owner enables Coolify and database, smoke two client workspaces, DNS, imports, export redaction, human reviews and exact deployed SHA.

## 2026-10-15 continuation: paginated workspace data portability

- **Last substantive completed task:** `GET /v1/workspace/export?collection=...&offset=...` signed API with per-tenant PostgREST filtering, explicit safe SELECT lists, 200 records/page, stable ID sort and `nextOffset` navigation. Files: `src/app.mjs`, `src/store.mjs`, `src/server.mjs`, `tests/workspace-export.test.mjs`, `tests/store.test.mjs`. TAKATAK V1 PR #182 adds `/dashboard/seo/exports`, signed bridge, per-collection private JSON download route, QA contracts and portfolio navigation.
- **Latest tested backend feature SHA:** `fd0ff79f82fd29277a0c3c968c67ea0f50f5a498` — full Node/isolated Postgres/Docker CI **PASSED** run `38844277527`. An initial CI failure was a wrongly categorized valid test case (no product failure); fixed at this SHA. Current main after this handoff commit will be newer.
- **Frontend V1 feature SHAs:** `a80f193e35b85f9ab0b8d59a949a329e0559f795` plus null-safe continuation fix `d7fe6506cde934959dbc516a94198a4c5cf139fe`; full V1 CI was still running after these changes. Earlier V1 PR `446053baff88534277f1e317d3e4fa74a18d3683` passed CI `38842529407`. No V1 main merge was attempted.
- **Files updated for documentation:** `README.md`, `WORKLOG.md` and five required `docs/*` handoff files. Previous per-site partial JSON export at backend SHA `24b2c1b4` passed CI `38843705978`; privacy scope is unchanged.
- **Verification commands:** GitHub `npm run check` including signed tenant/pagination/SELECT allowlist tests; Docker build; `bash scripts/test-sql.sh` on disposable PostgreSQL 16; shell syntax. No production database access.
- **Deployment reality:** NOT LIVE / NO verified release. Latest CI-gated Coolify deployment for `fd0ff79f` failed, with exact missing GitHub production setting `COOLIFY_API_URL` previously confirmed. Required owner-approved existing/non-billable PostgreSQL and migrations 0001→0002→0003, Coolify HTTPS app/UUID/scoped token, and designated V1 coordinator release. See open `SEOTAKATAK#1`. No autonomous agent orchestrator configured.
- **Next exact action:** check newest TAKATAK V1 PR #182 CI for export dashboard typecheck, lint, SEO contract checks and webpack; fix any real error on its feature branch. Update V1 docs/handoff. After V1 coordinator approves merge and owner configures Coolify/database, deploy the precise reviewed SHA, verify /ready, workspace A/B isolation, export paging, real GSC imports, DNS and controlled deletion on staging. Remaining independent work: data retention policy and audit/erasure receipts; do not claim transactionally consistent full export.

## 2026-10-15 latest SQL security and pagination checkpoint

- **Last completed task:** strengthened `tests/sql/schema-smoke.sql` to verify RLS enabled and lack of browser-role SEO grants in disposable PostgreSQL 16; added signed malformed workspace-pagination query to real HTTP server test `tests/http.test.mjs`.
- **Code commits:** `fc4600310fc7e09773d7582c4122909484867046` (fixed PostgreSQL test quoting), `c6f65e803edb1d96aede633b2edd848fc84c85d3` (HTTP validation); latest backend CI `38844898256` **PASSED**, including `npm run check`, `bash -n scripts/deploy-coolify.sh scripts/test-sql.sh`, `bash scripts/test-sql.sh` and Docker image build. Current main SHA after this documentation commit will be newer; verify GitHub.
- **Files modified since prior handoff:** `tests/sql/schema-smoke.sql`, `tests/http.test.mjs`, `README.md`, `deploy/COOLIFY.md`, `WORKLOG.md` plus five required docs. Existing paginated workspace export code and V1 PR #182 integration remain intact.
- **V1 status:** PR #182 branch `feat/seotakatak-free-tools-20261015`, latest reviewed feature/docs SHA `ad8a2ffbffd91946b46fa65ceefca53717ea398f`. Its full CI is still in progress; earlier signed per-site export feature commit `e22a94d8` passed CI `38843798359`, and V1 preceding PR head `446053ba` passed `38842529407`. Check latest V1 export workspace CI, fix if failing, coordinator-only merge/deploy.
- **Production deployment:** NOT LIVE. CI-gated Coolify job after latest code was queued, prior runs failed with `Missing production setting: COOLIFY_API_URL`. Infrastructure owner must provide trusted Coolify HTTPS app URL/UUID/API token and GitHub environment variables; owner-approved existing/non-billable DB migrations 0001→0002→0003; matching server-only V1 key and designated coordinator promotion. No production SQL or secrets touched. GitHub issue `takatakca/SEOTAKATAK#1` remains open.
- **Exact next action:** inspect newest SEOTAKATAK and V1 PR #182 CI runs; record terminal conclusions. Review/export feature with V1 coordinator. Once owner configures approved DB/Coolify, deploy only CI-tested SHA and test real /ready, cross-tenant isolation, valid/invalid GSC, DNS proof, paginated workspace export and site deletion with disposable staging data. Remaining independent task: owner-approved retention/erasure audit policy, not imaginary provider measurements. No automatic agent-relaunch orchestrator configured.

## 2026-10-16 — current continuation: atomic SEO deletion receipts and TAKATAK V1 PR #196

- **Last code delivered:** `sql/0004_site_deletion_receipts.sql` creates a tenant-owned operational deletion receipt table and one SECURITY INVOKER PostgreSQL RPC combining receipt+site DELETE and FK cascades in one transaction. `src/store.mjs` calls this RPC with the verified JWT tenant, exact site domain and authenticated actor, and lists sanitized tenant-filtered receipts. `src/app.mjs` returns receipt metadata on successful deletion, provides `GET /v1/workspace/deletion-receipts` to `seo:manage` operators only, and explicit-allowlists normal public site fields. Regression tests in `tests/engine.test.mjs`, `tests/store.test.mjs`, `tests/sql/schema-smoke.sql`, `scripts/test-sql.sh`. README, deployment and all five docs updated.
- **Latest confirmed backend SQL CI:** SHA `02f2c0120f495a52b8ab42612676b8559ebb53d8`, GitHub run `38883517261` **PASS**, including SQL 0001→0004 applied to disposable PostgreSQL, conditional RPC deletion and role privileges, Node tests and Docker. After that, public-site field allowlist was committed at `b550b5700639ecfbf62df98649eca9b2843f856a`; check latest CI of current HEAD and fix if red. The docs commit after this paragraph moves main forward again; query its actual SHA.
- **TAKATAK V1:** Prior PR #182 was **merged** 2026-10-16 at merge SHA `8fdf8041ca45973f9e261e3935e9fa2d5256c4c9`; its branch CI `38844695036` PASS. New draft PR #196 (branch `feat/seotakatak-deletion-receipts-20261016`, code SHA `d691f021dc4ea9b5ba660415c962f543f87ee956`) exposes a manager-only deletion receipt view and list link. Its Typecheck had passed and rest of CI was still running at first handoff check. The designated V1 coordinator alone can merge or deploy. Update V1 five handoff docs separately on PR branch.
- **Production:** BACKEND NOT LIVE. SEOTAKATAK deploy job `38883611575` failed after green CI, matching previous error `Missing production setting: COOLIFY_API_URL`. DB owner has NOT approved/provisioned/applied 0001→0004. No live API URL, secrets or actual data smoke verified. Issue `takatakca/SEOTAKATAK#1` tracks Coolify and DB. TAKATAK V1 main CI passing does not imply SEO backend operational. No autonomous agent relaunch orchestrator has been configured.
- **Current task:** verify code SHA `b550b570` CI and V1 PR #196 CI; correct any real CI failures, then preserve up-to-date handoff and do not bypass V1 merge gate.
- **Remaining independent work:** planned retention limits/backup-erasure policy needs owner/legal approval; verified backlink evidence, provider-backed AI observation, scheduled real GSC imports, shared/edge rate limits, operational production validation.
- **Next exact action:** (1) check latest GitHub CI conclusions and fix regressions; (2) get coordinator review of V1 PR #196; (3) await owner-configured Coolify secrets/app and an already-owned non-billable database approved for SQL 0001→0004; (4) verify `/ready`, exact running SHA, two-company isolation, actual DNS/Google imports and disposable-site receipt smoke before any production claim.

## 2026-10-16 — latest completed privacy and error-boundary checkpoint

- **Last task completed:** explicit read/write API serializer allowlists for sites, opportunities, prospects and content briefs in `src/app.mjs` with leak checks in `tests/engine.test.mjs`. Added unique `X-Request-ID`, privacy-minimized JSON request logs and a safe unexpected-dispatch error boundary in `src/server.mjs`; real HTTP regression tests in `tests/http.test.mjs`.
- **Latest verified code SHA:** `216b205b5096f1dcb424af8d6129f813f861d448`, GitHub CI **PASS** `38885007096` (`npm run check`, PostgreSQL SQL 0001→0004 staging container with receipts/RLS/RPC assertions, shell syntax and Docker build). This handoff documentation commit moves main; check branch SHA and latest CI.
- **V1 integration:** previous SEO PR #182 **merged** by authorized coordinator. New draft manager receipt UI PR **#196** branch `feat/seotakatak-deletion-receipts-20261016`, latest docs SHA `90f8fdeef6ea499e99f796c3563cefa4f6c8a6e9`. Feature SHA `d691f021` full V1 CI **PASS** `38883949951`. Docs SHA full V1 CI `38884438610` was still running when checked. V1 coordinator alone may approve/merge/deploy it; do not touch V1 main or production.
- **Files touched last:** `src/app.mjs`, `tests/engine.test.mjs`, `src/server.mjs`, `tests/http.test.mjs`, `README.md`, `WORKLOG.md` and five required docs. Earlier in this session: SQL 0004, store RPC, SQL audit checks, 5-table readiness and site receipt API.
- **Production reality:** SEO Coolify job `38884788584` (prior code SHA) **failed**; initial and repeated logs say `Missing production setting: COOLIFY_API_URL`. Database owner has not approved/applied SQL 0001→0004 to a running Supabase/PostgreSQL database. /ready and deployed SHA unverified, no real provider imports or external monitors. Open issue `takatakca/SEOTAKATAK#1` documents exactly what an operator must configure.
- **Security limits:** receipts are operational PostgreSQL records, not legally certified erasure or immutable cryptographic evidence; caller identity stored DB-side but omitted from tenant API. Domain hash may be recoverable with a dictionary; never treat it as irreversibly anonymous. Backup deletion/retention requires owner approval. Logs include request UUID but no secrets or raw customer routing data.
- **Current task / next exact action:** check latest backend and V1 #196 CI (repair any regression); update draft PR status for coordinator review when completely green. Then continue independent work such as detailed provider integration designs without fabricating data. Production depends on owner-approved existing/non-billable DB with 0001→0004 and trusted Coolify UUID/API URL/token/HTTPS, V1 coordinator release, and staging two-tenant deletion/receipt smoke. Never mark as live without verifying exact SHA and /ready. No agent relaunch orchestrator is installed.

## 2026-10-16 — final verified CI and PR readiness update

- **Most recent backend code+docs HEAD before this entry:** `b41eae7f4981f325668065ce4fc4e7e3a5860710`. Full `SEOTAKATAK CI` run `38885243320` **PASS**: Node tests/HTTP, disposable PostgreSQL SQL 0001→0004 with tenant/receipt/RLS RPC checks, shell checks and Docker build. The production deploy `38885295728` **FAILED** because the required `COOLIFY_API_URL` GitHub production setting is still missing. This handoff update advances main to a later SHA; use GitHub to verify it.
- **V1 PR #196 now ready for coordinator review:** branch code+docs SHA `90f8fdeef6ea499e99f796c3563cefa4f6c8a6e9` passed full V1 CI `38884438610`. Draft status was changed to ready for review without merging or deploying. A further docs-only V1 SHA `179b61d43b44f2c6820f3cd67aa173f84ccfc03a` is pending CI at this checkpoint. V1 main remains coordinator-owned; previous PR #182 already merged.
- **Current work:** awaiting coordinator approval of V1 PR #196 and infrastructure owner authorization of existing non-billable DB/migrations 0001→0004 + Coolify deploy credentials. Continue other independent tasks, but never invent provider data or production proof.
- **Security and privacy:** SEO HTTP logs are sanitized and emit request IDs; public API uses explicit field allowlists. Deletion receipt stores server actor in protected DB but does not expose it via API. The operational receipt is not evidence of global or backup data erasure; retention decisions require owner approval.
- **Next exact action:** read CI for newest V1 PR SHA `179b61d4` and latest backend docs SHA. If both green, present PR for coordinator-only review. Once infra issue #1 is actually resolved, verify deployed exact SHA, HTTPS /ready, signed two-tenant isolation, DNS, GSC import and disposable-site deletion/receipt. No external agent restart orchestrator was configured.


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


2026-12-08 14:46 EST | GPT-6 / Taktak | Workflow deployment guard corrected at 927e01f69131aa738510f6afd03bc5fde5f91f32: removed comparison to github.sha from workflow_run condition; checkout remains pinned to workflow_run.head_sha and deploy script enforces EXPECTED_COMMIT_SHA. CI 48145834679 SUCCESS. Deploy 48145922289 FAILURE before Coolify: all four production values still blank (COOLIFY_API_URL, COOLIFY_API_TOKEN, COOLIFY_APP_UUID, SEOTAKATAK_HEALTH_URL). No release, DB, migration, health/readiness, or live tenant verification. Drive living handoff updated. Owner configuration/approval remains blocking. No Resend/SMTP integration exists in this repo; no email send. — Taktak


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
