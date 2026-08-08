# Capability and Plugin System

## Status

Draft during requirements discovery.

## 1. Design Goals

- Keep agent and UI contracts independent of data providers.
- Add or replace providers without changing unrelated capabilities.
- Register new question families through manifests and schemas.
- Expose ready and planned capabilities to the agent.
- Measure demand for planned capabilities without fabricating answers.

## 2. Layers

### Capability Gateway

Exposes stable domain functions to the agent, validates requests and results,
selects providers, applies conflict policy, and emits typed result envelopes.

### Provider Plugins

Independently versioned MCP servers. A plugin can provide RAG retrieval,
database queries, web collection, external API calls, or a combination.

The shared plugin container exposes one MCP broker over Streamable HTTP. The
broker supervises individual plugin subprocesses over stdio and enforces
credentials, outbound targets, timeouts, budgets, and audit policy.

### Capability Registry

Stores capability schemas, examples, readiness, provider bindings, permissions,
routing policy, result types, and localized scope messages.

## 3. Capability States

- `ready`: At least one approved route can serve production requests.
- `degraded`: A fallback route is active or freshness is outside target.
- `not_ready`: The contract exists but no approved implementation is enabled.
- `disabled`: An administrator intentionally blocks invocation.

The distinction between `not_ready` and `disabled` must remain visible in
operations, even if both produce a user-facing scope explanation.

## 4. Planned-Capability Flow

1. The agent receives the full capability catalog and invocation schemas.
2. It may invoke a capability whose state is `not_ready`.
3. The gateway validates the request and records a demand event.
4. The gateway returns a structured `not_ready` result.
5. The agent explains that the feature is unavailable and lists supported
   ship/component topics.

## 5. Recommended Manifest Fields

- Capability ID, version, localized name, and description.
- Input and output JSON Schemas.
- Readiness and feature flag.
- Invocation examples in English and Chinese.
- Required permissions and data classifications.
- Provider routes and ordered fallback policy.
- Timeout, retry, circuit-breaker, and budget settings.
- Freshness and game-channel constraints.
- Conflict, corroboration, and field merge rules.
- Generic result renderer and optional specialized card type.
- Owner, audit metadata, and deprecation policy.

The exact schema is not yet confirmed.

## 6. Demand Telemetry

Recommended event fields:

- Capability ID and version.
- Event time.
- Input language.
- Coarse intent/entity category.
- Anonymous session correlation ID.
- Request outcome.

Raw user text should not be retained in demand events by default. Final
privacy, retention, aggregation, and reporting requirements remain open.

## 7. Orchestration

The agent follows a bounded plan-execute workflow:

1. Classify the question and detect language.
2. Resolve candidate capabilities.
3. Build a short plan under tool, time, and cost budgets.
4. Invoke capability tools.
5. Validate result status, evidence, patch, and freshness.
6. Perform an allowed fallback or abstain.
7. Compose a cited answer and structured result blocks.

## 8. Web Collection

Predefined websites use a shared reviewed crawler/fetch framework. Each source
adapter supplies parsing, URL patterns, data mapping, and source-specific
limits through code and manifest configuration. The LLM does not receive a
generic browser or arbitrary URL-fetch tool.
