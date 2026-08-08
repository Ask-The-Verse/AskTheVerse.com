# API and Schema Contract

## Status

Draft during requirements discovery.

## 1. Transport

- One public origin for Next.js and Go.
- `/api/v1/*` for JSON REST commands and resources.
- SSE for answer lifecycle and content events.
- Browser credentials use the anonymous Secure HttpOnly cookie.
- No raw OpenAI-compatible proxy is exposed. Public chat commands invoke the
  conversation service and bounded agent, which use the internal `chat.Client`.

## 2. Schema Sources

- OpenAPI: public HTTP resources, commands, errors, and SSE endpoint metadata.
- JSON Schema: capability inputs/results, evidence envelopes, plugin manifests,
  structured cards, stream event data, and formula AST.
- Generate Go and TypeScript models and validators where practical.
- Persist contract/schema versions with every immutable answer version.

## 3. Candidate Resources

- Conversations and messages.
- Answers and answer versions.
- Answer stream/events.
- Feedback.
- Evidence and source snapshots.
- Capability catalog and readiness.
- User-visible conversation deletion.
- Administrative plugins, sources, routes, audits, and kill switches.

Exact routes and request models remain open.

## 4. SSE Requirements

- Ordered event IDs scoped to an answer.
- Persist events before or atomically with publication.
- Resume from `Last-Event-ID`.
- Return a terminal event exactly once logically, despite reconnects.
- Do not duplicate agent execution on reconnect.
- Support final-answer fetch independent of the stream.
- Redact internal chain-of-thought; expose only concise product lifecycle
  statuses, tool result summaries allowed by policy, answer deltas, typed result
  blocks, warnings, errors, and completion metadata.

## 5. Compatibility

- Base path begins at `/api/v1`.
- Additive fields are allowed within v1.
- Clients ignore unknown fields where safe.
- Breaking changes require a new version and deprecation period.
- Stored historical answers remain renderable using their recorded schema
  version or an explicit migration.

## 6. Error Model

The common JSON error/result status set should distinguish:

- Invalid request.
- Out of scope.
- Capability not ready.
- Capability disabled.
- Evidence missing, stale, or conflicting.
- Source unavailable or rate-limited.
- Budget or global circuit breaker reached.
- Execution timeout or cancellation.
- Internal error with a non-sensitive correlation ID.

Exact codes and localization ownership remain open.
