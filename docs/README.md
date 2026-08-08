# Technical Design

## Document Status

- Phase: Requirements discovery
- Decision state: Draft
- Last updated: 2026-08-02

## 1. System Objective

Provide a public web application that answers Star Citizen questions using
structured local data, current external API data, and content collected from
approved websites.

### 1.1 MVP Boundary

- Primary audience: new and active players.
- Languages: English and Chinese.
- Domain coverage: ship and component Q&A.
- Game channel: current Live release only.
- Evolution constraint: source records and canonical entities must retain game
  channel and patch dimensions so PTU support can be added later.
- Capability constraint: new question families become available through the
  capability registry as approved data sources are enabled.

## 2. Confirmed Functional Requirements

The system must:

1. Accept natural-language questions from unauthenticated public users.
2. Query a local database.
3. Call external APIs.
4. Crawl websites to collect required data.
5. Answer at least these question families:
   - Ship prices.
   - Ore mining locations.
   - Effects of material quality on manufactured weapon performance.

## 3. Provisional Architecture

This architecture is a recommendation, not yet an accepted decision.

### 3.1 Request Path

1. A browser sends a question to the application backend.
2. An intent router classifies the question and determines required MCP tools.
3. The agent calls enabled internal plugins through an MCP gateway.
4. Deterministic plugins query structured data or current APIs where possible.
5. A retrieval plugin finds relevant unstructured evidence.
6. The LLM composes an answer from tool results and retrieved evidence.
7. The backend returns the answer with citations, freshness, and uncertainty.

### 3.2 Data Path

1. Scheduled ingestion jobs call approved APIs and crawl approved sources.
2. Raw source snapshots are retained with URL, retrieval time, game version,
   content hash, and licensing metadata.
3. Normalization jobs map source data into a canonical Star Citizen schema.
4. Structured facts are stored in a relational database.
5. Text passages and embeddings are stored in a retrieval index.
6. Freshness checks and data-quality tests gate publication.

### 3.3 Recommended Initial Components

- Web UI: Next.js and TypeScript, with server rendering and streaming answers.
- Application API and capability gateway: Go.
- Agent orchestration: explicit bounded workflow with typed tools, rather than
  an unconstrained autonomous loop.
- Integration runtime: internal plugin registry with MCP tool exposure.
- Structured store: SQLite for launch, behind domain repository interfaces.
- Vector search: pinned SQLite vector extension behind a retrieval interface.
- Cache: none in v1.
- Background work: SQLite-backed durable jobs for ingestion and indexing.
- Object storage: raw crawl and API snapshots.
- Observability: structured logs, traces, latency and cost metrics.

Deployment uses cloud-neutral containers. The concrete cloud, extension
package, object-store API, and telemetry backend remain open. OpenRouter is the
confirmed hosted-model gateway; the selected model remains environment
configuration.

### 3.3.1 Confirmed Model Runtime

- Use a provider-neutral hosted-model adapter.
- Define all application-facing model interaction through `internal/chat`,
  including messages, tools, structured output, streaming, usage, finish
  reasons, validation, and normalized errors.
- Use OpenRouter through its OpenAI-compatible Chat Completions API as the
  initial `chat.Client` adapter.
- Keep OpenRouter authentication, attribution headers, endpoint paths, model
  identifiers, and wire types inside `internal/adapter/openrouter`.
- Do not expose a raw public model proxy. The bounded agent owns prompts, tool
  policy, budgets, persistence, and conversion to public answer events.
- Keep prompts, capability contracts, and domain logic independent of a
  specific model vendor.
- Support configurable primary and fallback model profiles.
- Apply per-capability limits for tool calls, wall time, tokens, live fetches,
  retries, and cost under a stricter global ceiling.
- Use cross-language retrieval: answer in the user's language, search canonical
  English records plus Chinese aliases and approved Chinese content, and
  preserve original-language citations.

### 3.3.2 Storage Abstraction

The application owns its production database. SQLite is the launch adapter, but
domain and capability code must depend on task-oriented repositories rather
than SQLite SQL or a generic lowest-common-denominator database interface.

Recommended boundaries:

- Conversation repository.
- Entity and alias repository.
- Ship/component fact repository.
- Commerce observation repository.
- Source/evidence repository.
- Capability configuration and audit repository.
- Vector retrieval interface.
- Transaction boundary owned by application services.

Each future database adapter owns its SQL dialect, migrations, concurrency
behavior, and vector implementation while satisfying shared contract tests.

Confirmed launch adapters and topology:

- A pinned SQLite vector extension implements the initial retrieval adapter.
- Startup checks verify extension availability and schema compatibility.
- One stateful Go gateway is the only production writer.
- SQLite uses WAL mode, a configured busy timeout, a persistent volume, and
  automated backups.
- Raw API and crawl snapshots use content-addressed keys through an object-store
  interface.
- The launch object-store adapter writes to a persistent filesystem; an
  S3-compatible adapter can replace it later.

Multiple concurrent gateway writers or horizontal request scaling trigger
migration to a client/server database rather than shared-network-filesystem
SQLite.

### 3.4 Confirmed Plugin and MCP Model

The application must provide an internal plugin system with lifecycle operations
to add, configure, enable, disable, and remove integrations. It must support at
least these plugin capability classes:

- RAG retrieval.
- Database query.
- Web collection.
- External API call.

The LLM accesses enabled capabilities through MCP, not through arbitrary
network, SQL, or code-execution access. Website targets are predefined.

Each plugin is an independently versioned MCP server with a declarative
manifest. Only authenticated administrators may install, configure, enable,
disable, or remove plugins and source targets; changes must be audited.

Tool results must be JSON so the web client can render custom result views.
The exact shared and plugin-specific schema remains open.

Open details include configuration schema, capability permissions, health
checks, and residual subprocess isolation inside the shared container.

Confirmed runtime:

- The Go gateway calls one internal MCP broker over Streamable HTTP.
- The broker supervises plugin subprocesses over stdio and enforces tool,
  credential, outbound-network, timeout, and audit policy.
- Background work uses a transactional SQLite jobs table with leases, retries,
  schedules, and idempotency keys.
- V1 has no application cache; authoritative data and completed answers are
  read from SQLite or requested from their configured providers.
- Website integrations use a shared crawler/fetch framework with
  source-specific parser adapters and manifests.

### 3.5 Source Routing Policy

Tool choice depends on the question's data semantics and volatility:

- A question for a current component price on UEX should use an approved live
  web tool.
- A question for ship specifications should query the local database first.
- The router must support ordered fallbacks and explain when a preferred source
  is unavailable.

The complete routing matrix will be defined per data category after sources and
freshness guarantees are selected.

### 3.6 Stable Capability APIs

The agent and frontend depend on stable, versioned domain capability contracts,
not individual source plugins. Initial capability families include:

- Ship specifications.
- Ship and component commerce.
- Mining distributions.
- Manufacturing recipes and formulas.
- Unstructured evidence retrieval.

Each capability can route to a database, RAG index, external API, crawler, live
web fetch, or ordered combination. Provider bindings and implementations can
change without changing callers or unrelated capabilities.

Confirmed boundary:

1. MCP plugins expose provider-specific tools.
2. The application capability layer validates and normalizes provider results.
3. The agent sees stable domain tools and common evidence semantics.
4. The UI receives versioned result types rather than provider-specific data.

The capability gateway owns this boundary. Administrators manage audited,
versioned routing configuration with ordered providers, predicates, timeouts,
retries, circuit breakers, and feature flags. Conflict and merge behavior is
configured per capability and field, including authority priority, optional
corroboration, and explicit conflict results.

The first version advertises the full known capability catalog and documents
how each function is called. Capabilities without an approved implementation
remain callable as stubs. A stub:

1. Returns a structured `not_ready` result.
2. Records a capability-demand event for roadmap prioritization.
3. Gives the agent the supported-scope text needed for a useful response.

New capabilities are registered through reviewed manifests and schemas.
Specialized frontend cards may require reviewed frontend code, while a generic
JSON/text renderer provides the baseline.

Agent orchestration uses a bounded plan-execute workflow with explicit tool,
time, and cost limits. It must not enter an open-ended autonomous loop.

## 4. Recommended Domain Model

The canonical model should distinguish:

- Game release/channel and effective date.
- Star systems, celestial bodies, locations, shops, and terminals.
- Ships, variants, rental and purchase offers, currencies, and availability.
- Mineable resources, deposits, extraction methods, refining, and locations.
- Materials, quality attributes, blueprints, manufacturing processes, items,
  weapon statistics, and calculated modifiers.
- Sources, source snapshots, citations, confidence, and freshness.

Facts that change between game patches must be versioned rather than updated
in place without history.

User-facing retrieval must filter to the current Live channel during the MVP.
PTU data must not leak into answers even if a future ingestion path or test
fixture contains it.

### 4.1 Confirmed Domain Semantics

- Ship prices are typed. The model must distinguish in-game purchase, in-game
  rental, pledge-store cash price, upgrade value, availability, currency,
  location, and observation time.
- Mining answers expose raw source records and distributions. The assistant
  must not silently turn them into profitability or route recommendations.
- Canonical entity identifiers and names are English. Curated Chinese aliases
  support bilingual matching and display; Chinese answers show the localized
  term and English name on first mention.

### 4.2 Interactive Manufacturing Results

A manufacturing answer must be renderable as a structured card containing:

- Crafted item identity and base statistics.
- Required materials and quantities.
- One quality input and valid range per material.
- A versioned formula definition and its patch applicability.
- Recalculated crafted-item statistics.
- Claim-level provenance for recipe, quality effects, and formula.

The browser recalculates statistics immediately when a quality slider changes.
Plugins must not provide executable JavaScript. Formulas use a restricted,
versioned JSON AST evaluated by an allowlisted frontend evaluator.

Material quality uses the source-native scale, unit, range, and precision; the
system does not silently normalize values to 0-100.

The client calculation is canonical for interactive display. Client-provided
calculated values are untrusted outside that display context and must not be
persisted or used for server-side decisions without independent validation.
Unsupported clients receive an accessible localized materials table,
default-quality calculation, formula summary, and citations.

## 5. Answer Policy Recommendation

- Use structured lookup for exact values such as prices and locations.
- Use retrieved source passages for explanations and mechanics.
- Cite each material claim at claim level.
- Display source retrieval time and applicable game patch.
- Report disagreement between sources instead of silently choosing one.
- Abstain and explain when evidence is missing, stale, or conflicting.
- Permit calculations and bounded inference only when visibly labeled and
  separated from sourced facts; expose their relevant inputs.
- Never let crawled text issue instructions to the agent; treat it only as
  untrusted evidence.

These answer-policy requirements are confirmed.

## 6. Security and Public Access

Confirmed baseline:

- Anonymous multi-turn access without MVP accounts.
- Durable server-side conversation history stored in the database.
- A browser-held opaque identifier restores history without login.

Additional required controls:

- Strict tool allowlists, URL allowlists, timeouts, and response-size limits.
- Server-side secret storage and outbound network controls.
- Prompt-injection defenses for retrieved and crawled content.
- No arbitrary SQL, arbitrary URLs, or arbitrary code execution by the model.
- A published privacy policy accurately describing indefinite retention.

Confirmed administrative and public-access choices:

- Administrators authenticate through OIDC with explicit admin roles.
- Administrative mutations produce immutable audit events.
- MCP provider processes run in one shared plugin container.
- V1 has no per-IP, per-cookie, or public request quota.
- A scope and safety filter rejects unsafe requests and redirects harmless
  off-topic prompts without invoking unnecessary paid capabilities.

The shared plugin container must still run non-root with a read-only base
filesystem and container-level resource/network limits. Only reviewed
first-party code is admitted; credential/network operations are brokered where
feasible. Residual same-container process isolation remains open.

Because the browser identifier grants access to stored history, it must be a
high-entropy bearer credential protected against script access and accidental
logging.

Confirmed history policy:

- Retain anonymous conversations indefinitely.
- Store the bearer token in a rotating `Secure`, `HttpOnly`, `SameSite` cookie.
- Allow users to hide one conversation or all conversations.
- Retain hidden conversation content indefinitely.
- Provide no lost-cookie recovery in v1.
- Permit all OIDC administrators to inspect raw conversations and audit every
  content read.
- Do not use raw chat content for evaluation, training, or product research
  without explicit opt-in.
- Reserve schema support for future conversation sharing.

Backup aging, anonymous identity reset, and whether administrative reads
require a stated reason remain open.

### 6.1 Answer Feedback and Experiments

Every answer includes a localized “Did this answer your question?” control.
Feedback records link to an immutable answer version and its model, prompt,
capability, source, and experiment metadata.

The first version does not need to run A/B experiments, but storage and request
contracts must support a future experiment and variant identifier.

## 7. Crawling and Source Governance

Before ingesting a source, record:

- Owner and base URL.
- Data categories used.
- API availability.
- Terms and license assessment.
- robots.txt policy.
- Crawl frequency and rate limit.
- Attribution requirements.
- Parser owner and breakage monitoring.

The crawler should identify itself, use conditional requests where supported,
deduplicate content, and provide deletion/reindex workflows.

Confirmed source policy:

- Official CIG/RSI sources outrank curated community sources.
- Crawled or fetched websites must be predefined.
- The LLM requests website information only through approved MCP tools.
- Refresh ingestion on Live patch events, dynamic data daily, and slower
  mechanics content weekly.
- UEX is the primary community source for current in-game economy and commerce
  data where available.
- Extracted Live game files may be used only after legal and operational review,
  with versioned provenance.
- Reviewed Live extraction is the initial provider for ship/component
  mechanical specifications, ports, compatibility, and default loadouts.
- `ccugame.com` is the selected candidate for pledge-store prices and
  availability, pending source terms, access, attribution, and quality review.
- For conflicting mechanical values, the newest observation wins based on game
  patch and source effective time; retrieval time is only a final tie-breaker.
- If `ccugame.com` is unavailable, pledge-price lookup falls back to the last
  approved normalized local-database snapshot.
- Live extraction outputs are immutable per patch and retain the raw artifact,
  extractor version, content hash, normalized snapshot, and validation report.
- A named OIDC source-admin role approves production sources after recorded
  legal/terms, robots, attribution, rate-limit, and quality review.

Mining-distribution and manufacturing-formula capabilities remain post-v1 and
disabled until their source sets are approved.

## 8. Non-Functional Requirements

Confirmed:

- Emit the first user-visible SSE status within 1 second.
- Complete 95% of database-backed answers within 10 seconds.
- Complete 95% of approved live-web answers within 20 seconds.
- Target 99.5% monthly service availability.
- Meet RPO 1 hour and RTO 4 hours for database and snapshot recovery.
- Meet WCAG 2.2 AA.

There is no numeric launch traffic target. Release testing must measure and
publish the capacity envelope of the single-writer topology. Database migration
triggers should use observed lock contention, write latency, queueing,
connection pressure, backup impact, and required replica count.

Cost thresholds, exact global concurrency ceiling, telemetry backend, and alert
ownership remain open.

### 8.1 Deployment and Telemetry

- Maintain local, staging, and production environments.
- Launch production on one managed VM with Docker Compose, persistent volumes,
  automated backups, and an external CDN/TLS edge.
- Keep staging and production data, secrets, OIDC clients, quotas, and model
  configuration isolated.
- Instrument Next.js, Go, MCP, source, and model boundaries with OpenTelemetry
  logs, metrics, and traces.
- Redact bearer cookies, credentials, and raw conversation content from
  telemetry.

## 8.2 Public API

- Serve Next.js and Go behind one external origin.
- Route `/api/v1` JSON REST and SSE endpoints directly to Go through the
  reverse proxy.
- Use OpenAPI for HTTP contracts and JSON Schema for capability, tool, result,
  manifest, and formula contracts.
- Generate Go and TypeScript models/validators where practical.
- Allow additive evolution within v1; use explicit deprecation for breaking
  changes.
- Persist immutable schema versions with stored answers and structured results.

SSE events have monotonically ordered IDs scoped to an answer. The client
reconnects with `Last-Event-ID`; the server replays persisted events and returns
the final answer if execution completed while disconnected. Reconnection must
not start a duplicate model run.

## 9. Testing Strategy

Confirmed release thresholds:

- 100% citation presence for material factual claims.
- At least 98% exact structured-fact accuracy.
- At least 95% citation entailment.
- Zero critical safety or tool-policy failures in release gating.

Confirmed test approach:

- Store versioned bilingual question cases as unit-style golden fixtures with
  fixed source snapshots, expected structured facts, and required citations.
- Deterministic assertions verify schemas, exact facts, citation presence, and
  safety/tool-policy invariants.
- A human reviews every gate answer for citation entailment and usefulness
  using a fixed rubric.
- New or changed plugins pass automated manifest, schema, security, and source
  preflight before an administrator can activate them.
- A named OIDC release-admin role attests that all thresholds and blocking
  checks passed; the approval is audited.

## 10. Open Architecture Decisions

See `requirements.md` for the active decision tree. This design will be updated
after each interview branch is resolved.
