# SEOTAKATAK — relance LOT S–T — 2026-12-21 01:43 EST

Statut : NO-GO / NOT LIVE. Aucun SHA de production servi n'a été prouvé.

## Périmètre et règles
- Lot S–T; priorité SEOTAKATAK. FoodHub exclu.
- Aucun courriel, reset, déconnexion, achat ou paiement.
- Aucun secret lu, exposé ou modifié.
- Aucun DNS, Coolify, DB ou déploiement modifié dans cette passe.
- Aucun merge effectué.

## État GitHub revalidé
- Dépôt : https://github.com/takatakca/SEOTAKATAK
- Branche principale : main
- SHA main : 6219e05ab7f6d6dde6ed433ae3118a6da461fa30
- CI main, run #208 / 50668169628 : COMPLETED / SUCCESS sur le SHA exact.
- Jobs CI : tests, shell syntax, release-gate mock, Coolify queue regression, PostgreSQL disposable, PostgREST disposable, Docker build et vérification HTTP de révision : SUCCESS.
- PR #19 : OPEN / DRAFT / UNMERGED, head 8a6d24eec7e9b435d0132a0b9fafbfa2132929fb; documentation WORKLOG.md seulement (+8/-0). Son texte dit explicitement « Not for merge; owner decides ». CI exact-head run #209 / 50738498624 : SUCCESS. Ne pas fusionner cette note documentaire comme correctif de production.
- PR #17 : désormais CLOSED / MERGED le 2026-12-20 18:58:06Z; ne pas reprendre les anciens checkpoints qui l'indiquent ouverte.
- Déploiement run #203 / 50663847472 sur SHA 1027fc22b3efe796efb0058cb32bd03ab6110252 : COMPLETED / FAILURE. Le job « Deploy through Coolify and verify database readiness » a échoué. Aucun nouveau déploiement lancé.
- Workflow de déploiement actuel : workflow_dispatch uniquement, main uniquement, SHA exact obligatoire, CI push successful obligatoire, approbation environment production, puis variables/secrets Coolify. Aucun dispatch lancé.

## Diagnostic infrastructure
- Preuves publiques historiques du probe DNS/SNI : parent .ca délègue à latte.ns.mochahost.com et mocha.ns.mochahost.com, tandis que la zone enfant annonce ns1–ns4.mysecurecloudhost.com. Les deux autorités déléguées avaient répondu NXDOMAIN pour seo.takatak.ca A/AAAA/CNAME.
- Les deux IP historiques testées 31.220.96.134 et 209.145.49.63 présentaient le certificat TRAEFIK DEFAULT CERT; HTTPS strict échouait. Ces IP ne sont PAS certifiées comme l'IP publique actuelle de vps1.
- Diagnostic antérieur sur 31.220.96.134 : /health 200, /ready 503, /v1/sites 401 en mode diagnostic TLS non vérifié. Ceci n'est pas une preuve LIVE actuelle ni un SHA servi.
- Le journal Drive du 2026-12-08 documente des déploiements échoués faute de configuration d'environnement GitHub production : SEOTAKATAK_COOLIFY_API_URL, SEOTAKATAK_COOLIFY_APP_UUID, SEOTAKATAK_HEALTH_URL et secret SEOTAKATAK_COOLIFY_API_TOKEN. À revalider par l'administrateur sans révéler les valeurs; ne pas présumer que cet état n'a pas changé.
- Le run #203 échoue dans l'étape Coolify/readiness; les métadonnées de job ne fournissent pas la cause détaillée de la sortie. Ne pas attribuer une cause plus précise sans logs.

## Actions restantes — propriétaires requis
1. DNS owner : confirmer quel fournisseur est autoritaire et corriger la délégation parent/enfant pour qu'elles correspondent; préserver les autres enregistrements.
2. Coolify/vps1 owner : confirmer l'IPv4 publique réellement affectée à l'application SEOTAKATAK sur vps1, UUID/serveur, image et SHA actuellement en cours, routage du hostname, certificat TLS de confiance et rollback.
3. DB owner : diagnostiquer /ready 503; confirmer base PostgreSQL/PostgREST approuvée, backup/restore, migrations 0001–0005 et grants. Aucun accès/secret DB utilisé.
4. GitHub environment admin : vérifier que les variables et le secret requis existent et sont corrects, sans révéler leurs valeurs.
5. V1 coordinator : fournir la preuve d'intégration du bridge, des permissions, de l'isolation tenant A/B et des liaisons Merchant/GSC.
6. Repo admin : main reste non protégé selon les derniers checkpoints; activer et vérifier une règle de protection/CI requis.

## Séquence de sortie sûre
- Confirmer DNS autoritaire et IP vps1.
- Corriger DNS par son propriétaire, puis re-sonder A/AAAA/NS.
- Faire corriger hostname/TLS par Coolify owner.
- Corriger la readiness DB par DB owner.
- Confirmer les variables d'environnement requises.
- Seulement ensuite, avec approbation production, déclencher le workflow manuel sur SHA main exact et vérifier /health, /ready, /v1/sites (401 anonyme attendu), release SHA et isolation tenant.
- Merged != LIVE. Ne pas déclarer terminé avant la preuve HTTP + SHA servi.

## Résultat de cette relance
- Fait : inventaire ciblé SEOTAKATAK, relecture de PR #19/#17, vérification du SHA main et de la CI, identification des gates DNS/TLS/DB/Coolify.
- Non fait : correctif d'infrastructure, merge, déploiement, preuve LIVE, TAKTAK_DONE.
- Signé : ChatGPT — GPT-6.2 — 2026-12-21 01:43 EST.
