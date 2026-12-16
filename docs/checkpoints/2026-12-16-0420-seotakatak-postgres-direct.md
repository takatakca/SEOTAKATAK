# SEOTAKATAK — PostgreSQL direct (PR #18) : relève signée AVANT / PENDANT / APRÈS — 2026-12-16 04:20 EST · Claude

Périmètre : `takatakca/SEOTAKATAK` seulement. Aucun autre dépôt, application ni serveur touché.

Consignes appliquées : **aucune fusion** (consigne du 2026-12-15 13:10 EST, non levée depuis), aucun déploiement, aucun courriel ni envoi externe, aucun achat ni paiement, **reset interdit**, aucun secret lu, affiché ou écrit, aucune action DNS, Coolify ou base réelle. Écritures GitHub limitées aux notes (`docs/`, `WORKLOG.md`, commits `[skip ci]`) et à la description de la PR #18.

## AVANT — 2026-12-16 04:20 EST (09:20 UTC) — Claude

Première relecture le 15 déc. à 23:20 EST ; la passe a été interrompue par un redémarrage du poste de travail avant tout commit. Relecture refaite à 04:20 EST : rien n'a changé entre les deux.

### Relu avant d'agir

- `main` = `da05f63ec9cb68250f64fe0b9f52ee0750338bcd`, inchangé depuis le 14 déc. 08:45 EST. Relus : `AGENTS.md`, `docs/AGENT_HANDOFF.md`, `docs/PROJECT_STATUS.md`, `docs/TASK_QUEUE.md`, `docs/DECISIONS.md`, `docs/DEPLOYMENT.md`, `WORKLOG.md` (dernières entrées : 14 déc. 08:37 EST).
- [PR #18](https://github.com/takatakca/SEOTAKATAK/pull/18) : ouverte, non brouillon, **non fusionnée**, `mergeable_state=clean`, tête `e626e8b47a9fc34034b56a760bc7da4c60b035ec`, base `da05f63`. CI #198 ([run 49549424084](https://github.com/takatakca/SEOTAKATAK/actions/runs/49549424084)) **SUCCESS** sur la tête exacte. 0 revue. Deux commentaires de vérification (15 déc. 17:33 et 17:39 UTC) : candidat vert, production NO-GO, ne pas publier d'enregistrement A avant que le propriétaire de l'infrastructure confirme l'IP.
- PR #13 à #17 : brouillons ouverts, **non touchés** (#17 tête `b1483573`, base `da05f63`).
- GitHub Actions : aucune exécution depuis le 15 déc. 13:19 UTC (vérifié à 09:20 UTC) ; les déclenchements « Deploy SEOTAKATAK production » sur `main@da05f63` sont `skipped` (aucun déploiement).
- Drive : dossier SEOTAKATAK, aucune nouvelle note depuis le 14 déc. Journal « 00 — JOURNAL — État en direct » : ligne SEOTAKATAK inchangée (« seo.takatak.ca toujours NXDOMAIN (DNS absent, geste Matt) ») ; vps1 en panne de 14:18 à 14:43 EST le 15 déc., stable ensuite (dernier rapport horaire vps1 du journal : 18:33 EST, relu à 04:20 EST). Runbook Coolify vps1/vps2 (addendum F, 15 déc. 05:45 UTC) : vps1 = 31.220.96.134 porte `seotakatak` (carte marquée « à confirmer »), plan de contrôle Coolify revenu.
- **Aucune décision de Matt** sur : la fusion de la PR #18, l'IP de vps1 et l'enregistrement DNS `seo`, la base PostgreSQL Coolify, le secret `SEO_DATABASE_URL`, les jetons V1.

### Plan de cette passe

1. PENDANT : sondes LIVE fraîches (DNS, vps1 et vps2 avec l'en-tête `Host: seo.takatak.ca`, `/health`, `/ready`, `/v1/sites`, port 80, `takatak.ca/seo`) et état PR/CI.
2. APRÈS : procédure propriétaire « 2026-12-15 — Base PostgreSQL Coolify directe » dans `docs/DEPLOYMENT.md` (référencée par le README de la PR #18), sections courtes dans les cinq notes et `WORKLOG.md`, note Drive, relecture.
3. Arrêt sur les blocages réservés à Matt, sans contournement.

## Contexte — livré le 2026-12-15 (PR #18, branche `claude/admiring-shannon-rq4uji`, commit `e626e8b`)

| Fichier | Rôle |
|---|---|
| `src/pg-store.mjs` | Adaptateur node-postgres (`pg` 8.23.1 exact, `package-lock.json`), même contrat que l'adaptateur PostgREST, choisi par `SEO_DATABASE_URL` ; sinon rien ne change. Locataire toujours lié en `$1` depuis le JWT vérifié ; listes blanches de colonnes ; pool de 5 connexions, délais 5 s / 8 s / 9 s. |
| `/ready` (même adaptateur) | Vérifie colonnes, droits tables et fonctions, `BYPASSRLS`, et **refuse une connexion superutilisateur**. Une ligne `{"event":"datastore_readiness","state":…,"code":…}` par changement d'état : code SQLSTATE/errno seulement, jamais d'URL, d'hôte ni de mot de passe. |
| `scripts/db-provision.mjs`, `sql/provision/*.sql` | Script réservé au propriétaire. Simulation par défaut ; `--apply --confirm-database=<nom>` applique en **une transaction** les rôles de compatibilité, les migrations 0001→0005 et le rôle `seotakatak_app` (login, non superutilisateur, `BYPASSRLS`, DML sur les 6 tables SEO, EXECUTE sur les 2 fonctions). Refuse une base qui contient des tables non SEO (protège TAKATAK V1) et un nom de confirmation faux. N'affiche jamais d'URL ni de mot de passe. |
| `Dockerfile`, `.dockerignore` | `npm ci --omit=dev` ; l'image contient `sql/` et le script, lançable depuis le terminal Coolify de l'app. |
| `.github/workflows/ci.yml`, `scripts/test-pg-direct.sh` | `npm ci` puis étape séparée sur PostgreSQL 16 jetable : simulation, garde, deux applications (idempotence), 4 tests d'intégration sous `seotakatak_app`. `scripts/test-sql.sh` non modifié (la PR #17 le réécrit). |
| `README.md`, `.env.example` | Option `SEO_DATABASE_URL` documentée ; l'option PostgREST reste prise en charge. |

Preuve LIVE précédente (15 déc. 13:15–13:19 UTC, même méthode que ci-dessous) : `seo.takatak.ca` NXDOMAIN ; vps1 31.220.96.134 avec `Host: seo.takatak.ca` → `/health` 200 `service: seotakatak`, `/ready` 503 `database_unavailable`, `/v1/sites` 401 ; vps2 209.145.49.63 → 503 générique Coolify.

Vérifications déjà faites : `npm run check` 115/115 en local ; 4/4 tests d'intégration sur PostgreSQL 16 réel créé par le script ; CI #198 verte sur la tête exacte (npm ci, check, syntaxe shell, régression file Coolify, `test-sql.sh`, étape PostgreSQL direct, build Docker).

## PENDANT — 2026-12-16 04:21 EST (09:21 UTC) — Claude — sondes LIVE, passe 1

Méthode : lecture seule (GET). DNS par `https://dns.google/resolve`. HTTP : HTTPS vers un nom existant de chaque serveur avec l'en-tête `Host: seo.takatak.ca` (Traefik route sur l'en-tête Host). Cela ne prouve pas le certificat de `seo.takatak.ca`, qui ne peut pas être émis tant que le nom ne résout pas.

| Contrôle (09:21:06–09:21:12 UTC) | Résultat |
|---|---|
| `seo.takatak.ca` A et AAAA | **NXDOMAIN** (Status 3), SOA `ns1.mysecurecloudhost.com`, série `2026121001` (inchangée depuis le 10 déc.) |
| NS de la zone `takatak.ca` | `ns1–ns4.mysecurecloudhost.com` |
| `takatak.ca`, `www.takatak.ca`, `mimt.ca` | 31.220.96.134 (vps1) |
| `coolify.takatak.ca`, `ocarinaspa.ca` | 209.145.49.63 (vps2) |
| vps1, `Host: seo.takatak.ca`, `/health` | **200** `{"ok":true,"status":"ok","service":"seotakatak"}` |
| vps1, `Host: seo.takatak.ca`, `/ready` | **503** `{"ok":false,"error":"database_unavailable"}` |
| vps1, `Host: seo.takatak.ca`, `/v1/sites` | **401** `{"ok":false,"error":"unauthorized"}` (refus anonyme attendu) |
| vps2, `Host: seo.takatak.ca`, `/health` | 503, page générique Coolify (3 684 o) : l'app n'est pas routée sur vps2 |
| `http://mimt.ca/` (port 80 de vps1) | 302 vers HTTPS : port 80 ouvert (nécessaire au certificat Let's Encrypt) |
| `https://takatak.ca/seo` | 200 (113 685 o) |
| `https://coolify.takatak.ca/api/health` | 200 `OK` |
| `https://seo.takatak.ca/health` en direct | échec : le proxy de sortie de cette session ne résout pas le nom (CONNECT 502), cohérent avec NXDOMAIN |

Lecture : l'application SEOTAKATAK tourne et est routée sur vps1 (31.220.96.134), refuse l'anonyme et n'a pas de base (`/ready` 503). Rien n'a changé depuis la preuve du 15 déc. 13:15 UTC. Le SHA exact servi n'est pas exposé par le code de `main` (aucune route de révision) : non prouvé.

GitHub pendant la passe : PR #18 inchangée (tête `e626e8b`, CI #198 SUCCESS, non fusionnée) ; note AVANT `5106ff3` sur `main` avec `[skip ci]` : 0 exécution d'Actions pour ce commit.

## APRÈS

_À compléter à la fin de la passe._
