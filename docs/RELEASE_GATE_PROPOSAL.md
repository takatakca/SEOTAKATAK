# Release gate proposal — 2026-12-12
The draft changes automatic workflow_run deployment to explicit workflow_dispatch on main with exact SHA and successful push CI. This is a proposed operational policy, not active on main. Owner must confirm production environment required reviewers and external Coolify auto-deploy settings before merging; a merge with the old workflow active may itself trigger deployment. Never dispatch without owner approval. Documentation-only changes do not automatically deploy. If a docs commit skips CI, exact-SHA qualification refuses it; use a reviewed release commit with successful CI instead. No production tests or deployment performed. Existing public DNS/TLS/readiness blockers remain.
Post-release acceptance: authoritative and recursive DNS agreement; trusted HTTPS; exact running SHA via release evidence; health 200, readiness 200, anonymous 401; approved migrations 0001–0005 and real V1 tenant A/B read-only smoke; verified Search Console and Merchant account mapping. No customer data in logs.
— ChatGPT, technical attribution only.

## Verify the responding revision without deploying

The draft reads [Coolify's predefined SOURCE_COMMIT](https://coolify.io/docs/applications/configuration/environment-variables#predefined-application-variables) from the server process. Keep the platform value dynamic. Never copy the desired SHA into a static variable. Verify the running image against the Coolify deployment record independently. A runtime label alone cannot identify the image.

Only a 40-digit hexadecimal revision is published as `release_sha` on the health and readiness responses. A missing or malformed value becomes JSON null. This leaves liveness independent of release qualification. After checking the approved main SHA, run the following from that checkout with Bash, curl and jq. It performs anonymous GETs and needs no deployment credentials.

```bash
SEOTAKATAK_HEALTH_URL=https://seo.takatak.ca \
EXPECTED_COMMIT_SHA="$(git rev-parse HEAD)" \
bash scripts/verify-origin.sh
```

The check requires normal hostname and certificate verification, /health 200 for SEOTAKATAK and /ready 200 with database reachable and schema verified. Both must report the expected SHA. The last check requires /v1/sites 401 with the expected anonymous error. Failure stops the pass. The deployment job uses this same check after verifying the exact Coolify record. This command does not test a signed V1 session, Merchant or Search Console.
