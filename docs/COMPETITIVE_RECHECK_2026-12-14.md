# SEOTAKATAK competitor recheck — 2026-12-14

**Scope:** public product documentation only. No competitor accounts, paid trials, API keys or purchases used. Features below are advertised/documented capabilities, not hands-on product verification.

## Comparison

| Product | Publicly documented strengths | Implication for SEOTAKATAK |
|---|---|---|
| Semrush Site Audit | More than 140 technical and AI-search checks; optional JavaScript rendering on higher tiers; exports to Excel, CSV and PDF; exports include crawled pages, pages with issues, issue counts and crawl comparisons; custom branded/scheduled PDF reports. | Strong benchmark for crawl depth, issue inventory, historical comparisons and client-ready reporting. SEOTAKATAK's bounded static sample must not be marketed as equivalent crawl depth or JS coverage. |
| Ahrefs Site Audit | PDF overview export; CSV export of individual issue/page sets; current help article says a single export of all detailed issues with affected pages is not available. Audit data retained for 12 months. | Snapshot-specific CSV with immutable provenance and bounded-coverage metadata is a useful differentiation opportunity; clearly disclose which rows and samples are included. |
| SE Ranking | Agency Pack includes platform/report white-label, 30 client seats, lead generator and unlimited scheduled reports with AI summaries; API documents programmatic access to site audits, rankings, backlinks and AI search visibility. | White-label client portal, scheduled reporting and multi-client operations are agency expectations, not optional polish. |
| AgencyAnalytics | White-label dashboards/reports, custom domain, multiple brand profiles, 90+ integrations, automated reports and cross-client roll-up tables. | Competes more on consolidated client reporting than on a standalone crawler; consider the client-facing reporting experience and agency workflow as a separate benchmark. |
| TAKATAK public SEO page | Advertises a site audit/PDF, speed/Core Web Vitals, history and 15 free tools as live; Search Console opportunities/CSV and reviewed content briefs are labelled early access. | Keep public labels aligned with verified runtime. Search Console/CSV early-access status and API production availability must not be described as fully live without real service evidence. |

## Practical competitive position

1. **Preserve a trustworthy export contract.** Keep each CSV tied to an immutable snapshot ID, captured timestamp, source/provenance and bounded-coverage note. Never imply a complete crawl when the snapshot represents a bounded sample.
2. **Do not claim crawl parity.** Semrush advertises 140+ checks and optional JS rendering; current SEOTAKATAK evidence describes bounded static HTTPS sampling with redirects not followed and no JavaScript rendering. The next honest product gap is broader crawl coverage with strict SSRF/DNS controls, not inflated scoring.
3. **Make client reporting a first-class product.** White-label identity, scheduled reports, custom domains, client seats and roll-up views are prominent in SE Ranking and AgencyAnalytics. Define which of these are V1 scope versus future roadmap before promising them.
4. **Keep historical export tenant-safe.** The new backend CSV route uses signed `seo:view`, tenant-owned site/snapshot lookup and a 2 MB cap. V1 still needs its dedicated raw-CSV server bridge and route-level A/B proof before this is a client-facing feature.
5. **Separate SEO data from unsupported claims.** No ranking, backlink value, AI citation coverage or improvement should be inferred unless an actual authorized source measures it.

## Sources reviewed (official product/help documentation)

- Semrush Site Audit feature/check and export documentation: https://www.semrush.com/knowledge-base/en/articles/18623983-site-audit and https://www.semrush.com/knowledge-base/en/articles/18180164-exporting-site-audit-results
- Ahrefs Site Audit export and retention help: https://help.ahrefs.com/en/articles/2646667-how-to-export-site-audit-report and https://help.ahrefs.com/en/articles/4706556-why-can-t-i-see-my-previous-crawl-reports-in-site-audit
- SE Ranking Agency Pack, white-label and API feature pages: https://seranking.com/faq.html and https://seranking.com/features.html
- AgencyAnalytics white-label and feature pages: https://agencyanalytics.com/features/white-label and https://agencyanalytics.com/features
- TAKATAK public SEO product page: https://takatak.ca/seo (public marketing claims only; no production API availability inferred).

No competitor account, trial, paid API, purchase, email or external message was used.
