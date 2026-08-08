# LLM Chat Boundary

## Status

- Decision state: Confirmed
- Last updated: 2026-08-02

## 1. Decision

Application and agent code use the provider-neutral `internal/chat` package for
all hosted-model interaction. The initial infrastructure implementation is
`internal/adapter/openrouter`, which calls OpenRouter through the
OpenAI-compatible `POST /chat/completions` API.

No OpenRouter request type, header, model identifier, API key, or HTTP behavior
may enter the domain, capability, agent, or public HTTP contracts.

## 2. Package Ownership

```text
internal/
├── chat/                   # Application port and shared model semantics
│   ├── chat.go             # Messages, tools, responses, usage, and streaming
│   ├── error.go            # Provider-independent error categories
│   └── validate.go         # Request validation
└── adapter/
    └── openrouter/         # OpenAI-compatible wire format and HTTP transport
```

`chat.Client` provides:

- Synchronous completion.
- Incremental streaming with cancellation through `context.Context`.
- System, developer, user, assistant, and tool messages.
- Function-tool definitions and tool-call round trips.
- Text, JSON object, and strict JSON Schema response formats.
- Temperature, top-p, output-token, and stop controls.
- Normalized finish reasons, token usage, and retry classification.

The stream exposes content and tool-call argument fragments. The agent is
responsible for assembling fragments, validating complete tool arguments, and
enforcing capability budgets before execution.

## 3. Runtime Flow

1. The agent builds a validated `chat.Request` from its prompt and stable
   capability tools.
2. The OpenRouter adapter maps the request to the OpenAI Chat Completions wire
   format.
3. The adapter authenticates with OpenRouter and adds optional application
   attribution headers.
4. OpenRouter routes the configured model request to its upstream provider.
5. The adapter maps the response, stream events, token usage, tool calls, and
   errors back to provider-neutral chat types.
6. The agent validates evidence and creates product answer events. Provider
   stream chunks are never forwarded directly as the public API contract.

There is intentionally no public raw LLM proxy. Public chat must pass through
the future conversation service and bounded agent so persistence, tool policy,
citations, budgets, and resumable SSE behavior remain enforceable.

## 4. Configuration

| Environment variable | Required | Default | Purpose |
| --- | --- | --- | --- |
| `OPENROUTER_API_KEY` | Yes | None | OpenRouter bearer credential |
| `OPENROUTER_MODEL` | Yes | None | OpenRouter model identifier |
| `OPENROUTER_BASE_URL` | No | `https://openrouter.ai/api/v1` | OpenAI-compatible API root |
| `OPENROUTER_HTTP_REFERER` | No | Empty | OpenRouter application attribution URL |
| `OPENROUTER_APP_NAME` | No | `Ask The Verse` | OpenRouter application title |
| `LLM_REQUEST_TIMEOUT_SECONDS` | No | `30` | Total completion or stream deadline |
   | `APP_STREAM_CHAT` | No | `true` | Stream assistant text; warn and use synchronous chat when unsupported |

Configuration is validated before the gateway starts listening. Secrets must
come from the deployment secret store, must never be committed, and must not be
logged.

## 5. Error Contract

The chat boundary normalizes failures into:

- Invalid request.
- Authentication failure.
- Rate limiting.
- Provider unavailable.
- Provider rejection.
- Invalid provider response.

Rate limits, request timeouts, network failures, server failures, and malformed
provider responses are marked retryable where another bounded attempt may be
safe. Retry count, fallback model selection, cost ceilings, and stream restart
semantics remain owned by the agent orchestration policy.

## 6. Security and Privacy

- Only the backend holds the OpenRouter API key.
- Raw provider payloads and credentials are excluded from public contracts.
- Tool definitions expose stable capability functions, never arbitrary SQL,
  URLs, shell commands, or provider controls.
- Conversation content sent to OpenRouter is subject to the configured
  OpenRouter and upstream-model data policies.
- Logging and tracing must record model profile, latency, token usage, status,
  and correlation identifiers without raw prompts, responses, cookies, or
  secrets by default.
- Model and live-tool kill switches, spend breakers, and global concurrency
  controls remain required before public chat is enabled.
