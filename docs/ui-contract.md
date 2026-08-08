# Structured Answer and UI Contract

## Status

Draft during requirements discovery.

## 1. Purpose

Chat answers can include structured JSON blocks that the web client renders as
custom cards. Text remains available for explanation, accessibility, and
clients that do not support a card type.

## 1.1 Primary Layout

The public interface is a responsive chat workspace with:

- Anonymous conversation history.
- A message composer.
- Streamed assistant text.
- Inline claim citations.
- Typed result cards and tables.
- Per-answer feedback.
- Mobile and desktop layouts.

## 1.2 Streaming Protocol

Use Server-Sent Events for ordered lifecycle and answer events. User-facing
states include concise localized equivalents of:

- Planning.
- Searching approved sources.
- Validating evidence.
- Composing the answer.

The final event includes the immutable answer ID/version and complete structured
result blocks.

Events have ordered IDs scoped to an answer and are persisted. A reconnecting
client sends `Last-Event-ID`, receives missing events, and fetches the final
answer if generation completed. Reconnection does not start a second agent run.
Cancellation, timeout, and partial-answer semantics remain open.

## 2. Confirmed Card Types

### 2.1 Manufacturing Card

The card must show:

- Crafted item and applicable Live patch.
- Required materials and quantities.
- One slider for each material's quality.
- Base and recalculated item statistics.
- Formula provenance and claim-level citations.

Changing a slider recalculates statistics without another LLM call.

## 3. Formula Safety

Plugins must never send JavaScript or another executable program to the
browser. Formulas use a restricted, versioned JSON AST:

- Allowlisted arithmetic operations and named functions only.
- Explicit input variables, units, ranges, and rounding rules.
- No property traversal, network access, loops, reflection, or dynamic code.
- Deterministic frontend evaluation with golden test vectors.

The client result is canonical for interactive display. It is untrusted input
from the server's perspective and cannot be persisted or used for server-side
decisions without independent validation.

Material quality uses the source-native scale, unit, range, and precision. No
implicit percentage normalization is allowed.

## 4. Recommended Result Envelope

Every MCP tool returns JSON with a common base and a typed payload:

```json
{
  "schema_version": "1.0",
  "result_type": "manufacturing_card",
  "status": "ok",
  "data": {},
  "evidence": [],
  "freshness": {
    "retrieved_at": "ISO-8601 timestamp",
    "game_channel": "LIVE",
    "game_patch": "string"
  },
  "warnings": [],
  "error": null
}
```

This envelope is recommended but not yet confirmed. The `data` schema is
specific to each result type; evidence and error behavior remain consistent.

## 5. Localization

Entities use stable canonical English identifiers. Display objects can include
English names and curated Chinese aliases. A Chinese response shows the Chinese
name with the English name on first mention.

## 6. Accessibility

Clients that cannot render the card receive a localized materials table,
default-quality calculation, formula summary, and citations.

The release target is WCAG 2.2 AA. Requirements include keyboard control for
sliders, numeric input alternatives, screen-reader announcements for streamed
and recalculated values, focus management, color contrast, reduced motion, and
mobile card behavior.

## 7. Evidence Drawer

Opening a claim citation shows:

- Source title and authority class.
- Relevant excerpt or structured source record.
- Direct source URL.
- Retrieval or observation time.
- Applicable Live patch.
- Freshness, conflict, and inference warnings.

The drawer must preserve keyboard focus and provide an accessible external-link
path.
