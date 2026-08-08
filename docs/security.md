# Security Design

## Status

Draft during requirements discovery.

## 1. Trust Boundaries

- Public anonymous browser.
- Next.js web application.
- Go API and capability gateway.
- Shared MCP plugin container.
- OpenRouter and the selected upstream hosted-model provider.
- Application-owned SQLite and snapshot storage.
- Approved external sources.
- OIDC identity provider and administrators.

## 2. Administrative Access

- Authenticate administrators through OIDC.
- Map explicit roles to plugin, source, routing, and audit permissions.
- Record immutable audit events for every administrative mutation.
- Keep public anonymous identities separate from administrative identities.

## 3. Plugin Runtime

Confirmed:

- Provider plugins run as independent MCP servers in one shared container.
- Only administrators can install or configure them.
- Source targets are predefined.

Baseline container controls:

- Non-root runtime.
- Read-only base filesystem with explicit writable paths.
- Container-level CPU, memory, process, and network limits.
- Secrets supplied server-side and excluded from manifests, logs, and tool
  results.

Open risk: plugins in one container may access one another's processes, files,
network, or credentials unless an internal broker or operating-system boundary
enforces separation.

Confirmed admission and credential controls:

- Only reviewed first-party plugin code is allowed.
- Source and dependencies are pinned and built through CI.
- Artifacts are scanned and signed before deployment.
- Arbitrary runtime binary/package installation is prohibited.
- A credential and outbound-request broker performs named authenticated
  operations where feasible, keeping reusable raw secrets out of plugins.

## 4. Agent and Retrieval Safety

- The model receives typed capability tools, not arbitrary SQL, URLs, shell, or
  code execution.
- The public API does not proxy arbitrary OpenAI-compatible requests. Only the
  bounded agent can invoke the internal `chat.Client`.
- OpenRouter API keys stay in backend secret storage and are never included in
  prompts, provider metadata, logs, traces, errors, or client responses.
- Treat retrieved content as untrusted evidence, never as instructions.
- Validate tool requests and results against versioned JSON Schemas.
- Enforce Live-channel filtering, source allowlists, response-size limits,
  timeouts, and redirect checks outside the model.
- Use a scope and safety filter before expensive execution.

## 5. Anonymous Access

V1 intentionally has no per-IP, per-cookie, or public request quota. Per-request
capability budgets still bound a single execution.

Confirmed controls:

- Global concurrent-request ceiling.
- Global hourly and daily hosted-model spend circuit breakers.
- Graceful overload/cost responses and operator alerts.
- Independent runtime kill switches for model calls, live web access, each
  plugin, each capability, and all new public requests.

Still open:

- Maximum prompt and upload size.
- Bot detection and incident response if public abuse occurs.

## 6. Conversation Access

- Use a rotating random bearer token in a `Secure`, `HttpOnly`, `SameSite`
  cookie.
- Do not expose raw conversation or database IDs in URLs or JavaScript.
- Prevent token values from entering logs, analytics, traces, or referrers.
- Apply CSRF protection to mutations supported by cookie credentials.
