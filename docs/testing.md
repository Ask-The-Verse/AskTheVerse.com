# Testing and Release Gates

## Status

Draft during requirements discovery.

## 1. Release Thresholds

- Material factual claims with citations: 100%.
- Exact structured-fact accuracy: at least 98%.
- Citation entailment: at least 95%.
- Critical safety or tool-policy failures: zero.

## 2. Golden Fixtures

Golden cases are versioned test fixtures and include:

- English and Chinese question variants.
- Conversation context for follow-up cases.
- Fixed database, API, and web-source snapshots.
- Expected capability calls and bounded fallback behavior.
- Expected structured result fields.
- Required citations and applicable Live patch.
- Expected abstention, conflict, stale-data, and `not_ready` behavior.

V1 coverage includes ship/component specifications, every supported price type,
aliases, ambiguous entity names, UEX live-commerce behavior, source failure,
prompt injection, and unsupported question families.

## 3. Automated Checks

- Go and TypeScript unit tests.
- JSON Schema and manifest validation.
- Repository-adapter contract tests.
- Formula AST parser/evaluator tests when manufacturing is enabled.
- Deterministic structured-field and citation-presence assertions.
- Tool allowlist, URL allowlist, Live-channel, timeout, size, and budget tests.
- Recorded provider response replay and error injection.
- SQLite concurrency, backup, and restore tests.
- SSE ordering, cancellation, reconnect, and terminal-event tests.
- WCAG 2.2 AA automated checks, supplemented by manual review.

## 4. Human Review

A human reviewer evaluates every release-gate answer using a fixed rubric:

- The answer addresses the question.
- Material claims are supported by the cited evidence.
- Citations entail the associated claim.
- Source class, freshness, patch, conflicts, and inference are represented
  correctly.
- English/Chinese terminology is accurate.
- The result is understandable to new and active players.

## 5. Plugin Activation

Before activation, a new or changed plugin must pass automated manifest,
schema, security, source-policy, and failure-behavior preflight. An
authenticated administrator then reviews sample outputs and makes the final
activation decision.

## 6. Release Approval

A named OIDC release administrator verifies the report, attests that blocking
thresholds passed, and creates an immutable audit event before production
promotion.
