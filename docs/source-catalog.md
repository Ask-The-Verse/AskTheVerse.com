# Source Catalog

## Status

Draft during requirements discovery. A source is not approved until its owner,
terms, robots policy, attribution, access method, and rate limits are recorded.

## Authority Policy

1. Official CIG/RSI sources.
2. Curated community sources for facts not available officially.
3. Explicit abstention when accepted sources are absent, stale, or conflicting.

## Candidate Sources

| Source | Category | Access | Intended Use | Status |
| --- | --- | --- | --- | --- |
| UEX | Community | Live web MCP tool | Current in-game economy and commerce data where available | Approved role; legal/access review pending |
| CIG/RSI | Official | TBD | Entity identity, marketing fields, patches, and conflicting evidence | Source family approved; endpoints TBD |
| Extracted Live game files | Extracted | Versioned extraction plugin | Ship/component mechanics, ports, compatibility, and default loadouts | Selected initial provider; legal and operational review pending |
| ccugame.com | Community | TBD | Pledge-store prices and availability | Selected candidate; terms, access, attribution, and quality review pending |

## Required Source Record

Every approved source must define:

- Stable source identifier and owner.
- Base URLs and exact allowed URL patterns.
- Authority class and categories.
- API, crawl, live-fetch, or manual-ingestion access method.
- Terms/license review and attribution requirements.
- robots.txt decision.
- Authentication and secret owner.
- Rate and concurrency limits.
- Freshness target and outage fallback.
- Parser/plugin owner and health signal.
- Applicable game channel and patch extraction method.
- Data deletion and reindex procedure.

## Routing Matrix

| Question/Data Type | Primary | Fallback | Freshness |
| --- | --- | --- | --- |
| Current UEX component price | UEX live web MCP tool | TBD | Request-time |
| Ship mechanical specifications | Extracted Live game files | CIG/RSI or approved community provider | Live patch event |
| Component specifications and compatibility | Extracted Live game files | Approved provider, TBD | Live patch event |
| In-game ship/component commerce | UEX | Approved provider, TBD | Request-time or daily |
| Pledge prices and availability | ccugame.com | Last approved local-database snapshot | Daily or request-time |
| Mining distributions | Disabled pending source approval | None | Patch event or weekly |
| Manufacturing recipes/formulas | Disabled pending source approval | None | Patch event |

## Conflict Policy

For mechanical-field conflicts, compare game patch and source effective time.
Retrieval time is only a final tie-breaker.

## Source Approval

A named OIDC source administrator records and approves legal/terms, robots,
attribution, rate-limit, and data-quality review before production activation.
The decision and supporting metadata are audited.

## Extraction Retention

For every supported Live patch, retain immutable:

- Raw extraction artifact.
- Extractor name and version.
- Content hash.
- Normalized snapshot.
- Validation report.
