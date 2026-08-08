# Operations and Service Objectives

## Status

Draft during requirements discovery.

## 1. Service Objectives

- First user-visible SSE status: within 1 second.
- Database-backed answer completion: P95 within 10 seconds.
- Approved live-web answer completion: P95 within 20 seconds.
- Monthly availability: 99.5%.
- Recovery point objective: 1 hour.
- Recovery time objective: 4 hours.

Latency excludes client/network failures but includes application queueing,
tool execution, model execution, validation, and final persistence.

## 2. Capacity

No numeric traffic forecast is set for launch. Before public release:

1. Run representative database, vector, UEX live-web, and mixed-workload tests.
2. Include concurrent SSE streams, conversation writes, ingestion, backup, and
   feedback writes.
3. Publish sustainable throughput, concurrency, and latency percentiles.
4. Confirm global concurrency and spend-breaker thresholds below saturation.

Recommended database migration signals:

- Sustained SQLite lock contention or busy retries.
- Write latency threatens answer SLOs.
- Backups or ingestion materially degrade serving.
- More than one write-capable gateway is needed.
- Storage growth makes local vector or backup operations impractical.

## 3. Recovery

- Keep backup frequency sufficient for RPO 1 hour.
- Back up SQLite, content-addressed snapshot metadata, and required
  configuration/audit data.
- Verify restores automatically at least daily.
- Document full restore and integrity-check procedures.
- Measure restore time against RTO 4 hours.

## 4. Runtime Controls

- Global concurrent-execution ceiling.
- Hourly and daily hosted-model spend breakers.
- Independent kill switches for public intake, model calls, live web, plugins,
  and capabilities.
- Graceful user-facing degraded/unavailable responses.

## 5. Open Decisions

- Hosting provider and region.
- Alert destinations and on-call owner.
- Budget and cost thresholds.
- Deployment promotion details.
- Maintenance window and status-page policy.

## 6. Deployment Baseline

- Environments: local, staging, and production.
- Isolate data, secrets, OIDC clients, source quotas, and model configuration
  between staging and production.
- Production shape: one managed VM running Next.js, Go, and the shared plugin
  container under Docker Compose.
- Use persistent volumes, automated backups, and an external CDN/TLS edge.
- Keep container images and data interfaces portable to another provider.

## 7. Observability

Instrument the stack with OpenTelemetry:

- Structured logs with trace and answer correlation IDs.
- Distributed traces across Next.js, Go, MCP calls, source requests, and model
  requests.
- Metrics for latency, status, capability, model profile, source, freshness,
  retries, circuit breakers, cost, SQLite contention, queueing, and SSE health.
- Redaction rules for cookies, secrets, raw prompts, and conversation content.

The concrete telemetry backend remains open.
