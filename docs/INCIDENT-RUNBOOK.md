# Incident runbook
## Failed media processing
Check worker logs and processing_jobs.status/error. Verify Redis and media volume availability. Retry only after confirming the job idempotency key; preserve the failed record.
## Playback denied
Check subscription status/ends_at, content.required_plan, playback session expiry/revocation and API request ID. Do not bypass entitlement checks to restore service.
## Playback interruption / high latency
Inspect API and CDN latency, service health, active session counts and dependency availability. Use synthetic test content. Roll back the last deployment if a release caused the incident.
## Storage outage
Stop accepting new uploads, preserve metadata, restore object storage access, verify checksums, then resume queued jobs.
Record timeline, impact, root cause, corrective action and regression test.
