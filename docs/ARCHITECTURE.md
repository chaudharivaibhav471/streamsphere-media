# Architecture
Browser -> Next.js UI -> Express REST API -> PostgreSQL (authoritative business records).
Express delegates media inspection/recommendation work to FastAPI. Redis is the queue/cache broker; the worker consumes media-processing jobs. Test media is stored in a Docker named volume. Production deployment should replace local volume storage with private object storage and CDN signed URLs.

## Entity ownership
- PostgreSQL: users, subscriptions, content, assets, jobs, playlists, playback sessions, watch progress, audit logs.
- FastAPI: stateless media inspection, recommendation ranking, watch analytics.
- Redis: ephemeral queues and cache only; not authoritative business data.

## Playback security
API checks active subscription and plan before issuing a five-minute JWT grant. Validation checks signature, expiry, session row, revocation and current active subscription. Production delivery must put this check at the CDN/origin edge too.
