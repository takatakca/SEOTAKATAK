# SEOTAKATAK → Coolify production

Deploy repository takatakca/SEOTAKATAK `main` using the root Dockerfile (Node 22, port 3000). TAKATAK V1 retains login, authorization and the central dashboard.

Provision an approved PostgreSQL/Supabase database and apply `sql/0001_seo_core.sql`, then `sql/0002_domain_verification.sql`, then `sql/0003_brief_editorial_review.sql`, then `sql/0004_site_deletion_receipts.sql`, then `sql/0005_shared_rate_limits.sql`, in that order after database-owner approval. In Coolify set runtime secrets `SEO_SUPABASE_URL`, `SEO_SUPABASE_SERVICE_ROLE_KEY` and `SEOTAKATAK_SIGNING_KEY`. Never expose service keys in a browser or commit them.

For the SEOTAKATAK GitHub repository, Settings > Environments > production: set secret `SEOTAKATAK_COOLIFY_API_TOKEN` (Coolify deploy-scoped API token), and variables `SEOTAKATAK_COOLIFY_API_URL` (HTTPS origin), `SEOTAKATAK_COOLIFY_APP_UUID`, `SEOTAKATAK_HEALTH_URL` (SEO application HTTPS origin).

Candidate release workflow: a successful push CI on the exact current main SHA is required, then an explicitly authorized main-only workflow dispatch queues the deployment, checks the Coolify deployment record, and verifies the public revision and database readiness. Do not merge or dispatch on the basis of PR CI. Turn off parallel auto-deploy on push in Coolify; don't bypass CI.

Image provenance requirement (candidate, not applied to production): in Coolify Advanced > Build, set Source commit availability to Available during build, and manage build arguments manually in the Dockerfile if required to avoid duplicate injected ARG instructions. Coolify's predefined SOURCE_COMMIT must be the actual selected full Git SHA, not a manually typed revision. The build validates and writes a root-owned read-only revision marker and OCI label. Production health/readiness expose that baked SHA only if a supplied runtime SOURCE_COMMIT agrees. Missing/invalid markers or mismatched runtime metadata cannot pass the public release gate. The runtime metadata is not a substitute for checking the actual image digest and operator routing. CI builds with its checked-out revision and exercises the image without a network. For local Docker builds use `docker build --build-arg SOURCE_COMMIT="$(git rev-parse HEAD)" -t seotakatak:ci .` from a clean checkout. See https://coolify.io/docs/applications/builds/dockerfile and https://coolify.io/docs/applications/configuration/advanced .

Configure V1 runtime `SEOTAKATAK_API_URL` (SEO app HTTPS origin) and the matching `SEOTAKATAK_SIGNING_KEY`. Test unauthorized GET /v1/sites → 401; approved TAKATAK client in /dashboard/seo/portfolio can list own sites; cross-tenant denied.

This pipeline does not auto-provision applications, domains, the database or secrets. These need administrator configuration before the first successful deployment.
