# Requirements and Interview Log

## Document Status

- Phase: Active interview
- Last updated: 2026-08-02
- Convention:
  - **Confirmed** means explicitly required or accepted by the project owner.
  - **Recommended** is a proposed default awaiting confirmation.
  - **Open** requires a decision.

## Confirmed Requirements

### Product

- **Confirmed:** The product is a public-facing website.
- **Confirmed:** Anyone can visit and ask questions about Star Citizen.
- **Confirmed:** The MVP is a focused vertical assistant for ships and
  components.
- **Confirmed:** The primary audience is new and active players.
- **Confirmed:** The MVP supports English and Chinese.
- **Confirmed:** The MVP answers from the current Live game channel only.
- **Confirmed:** The architecture must allow PTU support to be added later.
- **Confirmed:** MVP usage is anonymous and supports multi-turn conversation.
- **Confirmed:** All conversation turns are stored in the database.
- **Confirmed:** The browser stores an opaque session or conversation
  identifier used to restore history without login.

### Agent Capabilities

- **Confirmed:** Query a local database.
- **Confirmed:** Make external API calls for up-to-date information.
- **Confirmed:** Crawl websites to collect required data.

### Initial Question Families

- **Confirmed:** Ship prices across in-game purchase, rental, pledge, upgrade,
  availability, currency, location, and observation time.
- **Planned:** Raw source data for mining locations and ore distributions.
- **Planned:** Interactive manufacturing results showing required materials,
  material-quality sliders, a frontend formula, and real-time crafted-item stat
  calculation.

## Decision Tree

### A. Product Scope and Audience

- **Confirmed:** Primary users are new and active players.
- **Confirmed:** Initial languages are English and Chinese.
- **Confirmed:** Anonymous access is sufficient; accounts are not part of MVP.
- **Confirmed:** The first release is a focused domain assistant.
- **Confirmed:** First-version domain coverage is ship and component Q&A.
- **Confirmed:** V1 intent groups are facts/specifications, commerce,
  compatibility, and comparisons.
- **Confirmed:** V1 does not provide subjective recommendations or “best”
  rankings.
- **Confirmed:** Only current Live data is user-facing in the MVP.
- **Confirmed:** The data and retrieval design must be channel-aware so PTU
  support can be introduced later.
- **Confirmed:** Success and uncertainty are governed by the evidence,
  abstention, latency, and release-quality thresholds below.

### B. Answer Experience

- **Confirmed:** Support multi-turn chat with durable anonymous history.
- **Confirmed:** Material claims require claim-level citations including source
  date, applicable Live patch, and direct link.
- **Confirmed:** Answers are concise first, with expandable evidence, caveats,
  and detail.
- **Confirmed:** Ask a follow-up for ambiguity that would materially change the
  answer; otherwise state the interpretation.
- **Confirmed:** Calculated and inferred results are allowed when visibly
  labeled, separated from sourced facts, and based on exposed inputs.
- **Confirmed:** Abstain and explain when evidence is missing, stale, or
  conflicting.
- **Open:** Negative-feedback reason codes and correction/escalation workflow.
- **Confirmed:** Every answer includes a localized binary “Did this answer your
  question?” feedback control.
- **Confirmed:** Answer and feedback schemas support future A/B variants.
- **Confirmed:** Use a responsive chat workspace with typed result cards and
  tables.
- **Confirmed:** Stream lifecycle status and answer events using SSE.
- **Confirmed:** Open claim citations in an evidence drawer with source detail,
  timestamp, Live patch, authority, and warnings.
- **Confirmed:** Public UI targets WCAG 2.2 AA.
- **Confirmed:** Manufacturing answers use a custom interactive card rather
  than text alone when that post-v1 capability is enabled.

### C. Data and Knowledge

- **Confirmed:** Official CIG/RSI sources outrank curated community sources.
- **Open:** Named authoritative and fallback sources for each question family.
- **Confirmed:** UEX is authoritative for current in-game economy and commerce
  data where available.
- **Confirmed:** Reviewed Live game-file extraction is the initial provider for
  ship/component mechanics, ports, compatibility, and default loadouts.
- **Confirmed:** `ccugame.com` is the selected candidate provider for
  pledge-store prices and availability, pending source approval.
- **Open:** Approved external APIs and their terms, quotas, and credentials.
- **Confirmed:** Website targets are predefined; the LLM cannot discover or
  fetch arbitrary sites.
- **Open:** Named website allowlist and legal/robots constraints.
- **Confirmed:** Ingest on Live patch events, refresh dynamic data daily, and
  refresh slower mechanics content weekly.
- **Open:** Canonical schema and patch/version model.
- **Confirmed:** Canonical entity identifiers and names are English; curated
  Chinese aliases are maintained, and localized answers show English on first
  mention.
- **Confirmed:** Conflict precedence, corroboration, and merge rules are
  configured per capability and field.
- **Confirmed:** The selected default for mechanical-field conflicts is newest
  observation wins.
- **Confirmed:** Determine newest by game patch and source effective time, with
  retrieval time only as a final tie-breaker.
- **Confirmed:** Retain immutable raw and normalized Live extraction artifacts,
  extractor version, content hash, and validation report per patch.
- **Confirmed:** If `ccugame.com` is unavailable, use its last approved
  normalized local-database snapshot.
- **Open:** Maximum acceptable age for that pledge-price fallback.
- **Open:** Initial seed data and historical-data requirements.

### D. Agent and Retrieval

- **Confirmed:** Use a provider-neutral hosted-model adapter.
- **Confirmed:** The application-facing LLM boundary is the provider-neutral
  Go `chat.Client` contract.
- **Confirmed:** The initial implementation calls OpenRouter through its
  OpenAI-compatible Chat Completions API.
- **Confirmed:** OpenRouter credentials, endpoint details, model identifiers,
  attribution headers, and wire types remain isolated in its adapter.
- **Confirmed:** The public API does not expose a raw hosted-model proxy; model
  calls run through bounded agent orchestration.
- **Confirmed:** The LLM accesses integrations as MCP tools.
- **Confirmed:** An internal plugin system supports adding, configuring,
  enabling, disabling, and removing integrations.
- **Confirmed:** Plugin capability classes include RAG, database query, web
  collection, and API calls.
- **Confirmed:** The agent and UI consume stable, versioned APIs per domain data
  type; provider implementations and access modes can be replaced independently.
- **Confirmed:** Each installable plugin is an independently versioned MCP
  server with a declarative manifest.
- **Confirmed:** Tool results are JSON to support custom UI presentation.
- **Confirmed:** Tool selection depends on question semantics and data
  volatility.
- **Confirmed:** Current UEX component-price questions use an approved live web
  tool.
- **Confirmed:** Ship-specification questions query the local database first.
- **Open:** Shared JSON evidence envelope and plugin-specific payload schema.
- **Open:** Residual shared-container isolation, capability permissions, health
  checks, and complete routing/fallback matrix.
- **Confirmed:** The gateway uses one internal MCP broker over Streamable HTTP;
  the broker supervises plugin subprocesses over stdio.
- **Confirmed:** Website sources share a reviewed crawler/fetch framework with
  source-specific adapters and manifests; no generic browser tool is exposed.
- **Confirmed:** New capability families are added through manifests and
  schemas; specialized cards may add reviewed frontend code.
- **Confirmed:** The first version exposes the full known capability catalog,
  including callable `not_ready` stubs.
- **Confirmed:** Calls to `not_ready` capabilities are logged as demand signals
  for roadmap prioritization.
- **Confirmed:** Agent orchestration is a bounded plan-execute workflow.
- **Open:** Retrieval strategy and embedding model.
- **Open:** Exact context, token, tool-call, latency, and cost budget values.
- **Confirmed:** Apply configurable per-capability execution budgets under a
  global ceiling.
- **Confirmed:** Use cross-language retrieval and answer in the user's language
  while preserving original-language citations.
- **Open:** Conversation context-window summarization and truncation policy.
- **Confirmed:** Durable-history retention, hiding, recovery, administrative
  access, and opt-in analytics policies are defined in section F.
- **Confirmed:** Evaluation fixtures and acceptance thresholds are defined in
  section H.

### E. Application Architecture

- **Confirmed:** Next.js/TypeScript frontend and Go backend/capability gateway.
- **Confirmed:** Application-owned SQLite is the launch relational database.
- **Confirmed:** Database access and vector retrieval are abstracted so other
  implementations can be introduced later.
- **Open:** Exact SQLite vector extension and object-store interface.
- **Confirmed:** Use a pinned SQLite vector extension for launch.
- **Confirmed:** Run a single stateful Go writer with SQLite WAL mode,
  persistent storage, busy timeout, and automated backups.
- **Confirmed:** Use task-specific Go domain repositories with adapter contract
  tests rather than a generic database abstraction.
- **Confirmed:** Store raw snapshots through an object-store interface, using a
  content-addressed persistent-filesystem adapter at launch.
- **Confirmed:** Use SQLite-backed durable jobs with leases, retries, schedules,
  and idempotency keys.
- **Confirmed:** V1 has no application cache.
- **Confirmed:** Deploy as cloud-neutral containers.
- **Open:** Hosting provider and regions.
- **Confirmed:** Streaming, availability, and initial scaling requirements are
  defined; SSE cancellation and partial-result behavior remain open.
- **Confirmed:** Use same-origin versioned REST plus resumable SSE; future
  non-web client scope remains open.

### F. Security, Privacy, and Governance

- **Confirmed:** Administrators authenticate through OIDC with explicit roles
  and audited mutations.
- **Confirmed:** MCP provider plugins run in a shared plugin container.
- **Confirmed:** V1 applies no per-IP, per-cookie, or public usage quota.
- **Confirmed:** Apply a scope and safety filter before expensive agent work.
- **Open:** Exact request-size and global concurrency thresholds.
- **Confirmed:** Enforce global concurrency and hourly/daily hosted-model spend
  circuit breakers.
- **Confirmed:** Provide runtime switches for model calls, live web access,
  individual plugins, individual capabilities, and all new public requests.
- **Confirmed:** Allow only reviewed first-party plugin code built, scanned,
  pinned, and signed through CI.
- **Confirmed:** Broker credentials and authenticated outbound operations where
  feasible so plugins do not receive reusable raw secrets.
- **Open:** Maximum prompt size, bot incident response, and residual
  shared-container isolation.
- **Open:** IP/log retention and aggregate analytics retention.
- **Confirmed:** Conversations are retained indefinitely.
- **Confirmed:** Users can view and soft-delete their conversations.
- **Confirmed:** Soft-deleted conversations are hidden from history but their
  full content is retained indefinitely.
- **Confirmed:** Users can hide one conversation or all conversations.
- **Confirmed:** Lost anonymous cookies are not recoverable in v1.
- **Confirmed:** All OIDC administrators may inspect raw conversation content;
  every access is audited.
- **Confirmed:** Raw chat content is used for evaluation, training, or product
  research only after explicit opt-in.
- **Confirmed:** Anonymous history access uses a rotating high-entropy token in
  a `Secure`, `HttpOnly`, `SameSite` cookie.
- **Planned:** Conversation sharing.
- **Open:** Backup aging, identity reset, and whether raw-content access
  requires a stated reason.
- **Open:** Privacy and retention policy for capability-demand telemetry.
- **Confirmed:** Apply scope and safety filtering; exact policy categories and
  appeals are open.
- **Open:** Source licensing and attribution policy.
- **Confirmed:** OIDC roles and immutable administrative mutation/content-read
  audits are required.
- **Confirmed:** Only authenticated administrators can manage plugins, source
  targets, credentials, and permissions; all such changes are audited.
- **Confirmed:** A named OIDC source-admin role performs and records final
  legal/terms, robots, attribution, rate-limit, and quality approval.

### G. Operations and Delivery

- **Open:** Budget and target launch date.
- **Confirmed:** No numeric traffic forecast is required; measure and publish
  the launch topology's capacity envelope.
- **Confirmed:** First SSE status within 1 second.
- **Confirmed:** P95 completion within 10 seconds for database-backed answers
  and 20 seconds for live-web answers.
- **Confirmed:** 99.5% monthly availability objective.
- **Confirmed:** RPO 1 hour and RTO 4 hours.
- **Confirmed:** Maintain isolated local, staging, and production environments.
- **Confirmed:** Launch on a single managed VM using Docker Compose, persistent
  volumes, automated backups, and an external CDN/TLS edge.
- **Confirmed:** Use OpenTelemetry for structured logs, metrics, and traces.
- **Open:** CI/CD promotion details, telemetry backend, alerting, and incident
  ownership.
- **Confirmed:** V1 boundary is ship/component facts, commerce, compatibility,
  and comparisons; milestone sequencing remains open.
- **Confirmed:** Set budget and schedule after architecture and acceptance
  criteria are complete.

### H. Testing and Evaluation

- **Confirmed:** Use versioned bilingual unit-style golden fixtures with fixed
  source snapshots, expected structured facts, and required citations.
- **Confirmed:** Release thresholds require 100% citation presence for material
  factual claims, at least 98% structured-fact accuracy, at least 95% citation
  entailment, and zero critical safety/tool-policy failures.
- **Confirmed:** A human reviews every gate answer with a fixed citation and
  usefulness rubric; deterministic assertions verify exact fields and policy.
- **Confirmed:** Plugins pass automated preflight before manual administrator
  activation.
- **Confirmed:** A named release-admin role approves production releases and
  plugin activation with an audit record.

## Interview History

### Round 1: Product Scope and Success Criteria

Status: In progress.

Confirmed:

- Focused verticals rather than a general assistant.
- Current Live release only for MVP answers.
- PTU-ready architecture for later expansion.
- New and active players as the primary audience.
- English and Chinese support at launch.
- Claim-level citation requirements.
- Explicit abstention for missing, stale, or conflicting evidence.
- Visibly labeled calculations and bounded inference.
- Anonymous multi-turn interaction without MVP accounts.

Product scope is resolved. Tone, response depth, and correction workflows will
be finalized with the user-interface branch.

### Round 2: Data Authority and Integration Model

Status: In progress.

Confirmed:

- Official sources outrank curated community sources.
- Data refreshes are triggered by Live patches, daily for dynamic data, and
  weekly for slower mechanics content.
- Website targets are predefined.
- The model uses MCP tools to request website information.
- An internal plugin system supports RAG, database, crawler, and API
  integrations.
- Plugins are independently versioned MCP servers with manifests.
- Tool outputs are JSON for custom rendering.
- Routing is based on question semantics and data volatility: current UEX
  component prices use live web access, while ship specifications prefer the
  local database.
- Plugin and source administration is restricted to audited administrators.

Remaining questions must define source-specific semantics, the JSON evidence
contract, plugin isolation, and source admission rules.

### Round 3: Domain Semantics and Structured Results

Status: In progress.

Confirmed:

- Ship pricing covers all major price classes as distinct values.
- Mining-location answers expose raw source data rather than synthesized route
  or profit recommendations.
- Manufacturing answers render a card with required materials, quality sliders,
  and real-time item-stat calculation.
- The backend/tool response provides the formula needed by the frontend.
- English identifiers are canonical and curated Chinese aliases provide
  bilingual matching and display.

Open:

- Exact card and common evidence JSON schemas.
- Named sources and routing for every field.

Confirmed after follow-up:

- Manufacturing formulas use a restricted, versioned JSON AST.
- Client calculation is canonical for interactive display.
- Client-calculated values remain untrusted by the server.
- Material quality retains its source-native scale and precision.
- Unsupported clients receive an accessible text/table fallback.

### Round 4: Provider Independence and Source Gating

Status: In progress.

Confirmed:

- UEX covers current in-game economy and commerce where available.
- Each data type has a stable domain API independent of how its data is
  gathered.
- Database, online API, crawler, and other provider implementations can be
  replaced without affecting unrelated capabilities or callers.
- Extracted Live game files are eligible only after legal and operational
  review.
- Mining and manufacturing are post-v1 and disabled until exact sources are
  approved.
- The capability gateway exposes stable domain tools and hides providers.
- Provider routing uses audited, versioned configuration.
- Conflict, corroboration, and merge policy is configured per capability and
  field.

Open:

- Exact capability manifest, result, and error schemas.
- Demand-telemetry dimensions, privacy, retention, and reporting.

Confirmed after follow-up:

- New capabilities use manifests and schemas with generic rendering by default.
- The full capability list and invocation guidance are available in v1.
- Unready functions return a structured status and log demand.
- Unsupported questions produce a clear scope explanation rather than an
  unsourced general-model answer.
- Agent tool use follows bounded plan-execute orchestration.
