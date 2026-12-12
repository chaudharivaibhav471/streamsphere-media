# Assessment Coverage and Honest Status

The handbook defines 15 assessments and requires evidence, tests, and a working demonstration for each. This repository is a substantial runnable learning baseline, but it does **not** claim all 1,500 points or all 15 assessments are complete.

| Assessment | Current baseline in this repository | Remaining work before claiming complete |
|---|---|---|
| 01 Frontend | Catalog/player/account-oriented UI baseline | Complete responsive detail, admin, playlist, history, accessibility and E2E flows |
| 02 Backend APIs | Express auth/catalog/playback/subscription/playlist/progress endpoints | Complete upload lifecycle, pagination, consistent schemas and broader API tests |
| 03 Database | PostgreSQL core entities, constraints and indexes | Renditions/devices/complete migration history and ERD validation |
| 04 Security | JWT auth, role middleware, subscription check, short playback grant | Refresh/revocation, resource-level checks, device race control, token replay/security suite |
| 05 Python processing | FastAPI upload inspection and sandbox metadata response | Real FFmpeg pipeline, thumbnails, bounded streaming upload and retry integration |
| 06 Recommendations | Genre affinity with popular fallback | Persisted feature engineering, evaluation, cold-start tests and benchmark |
| 07 Playback engine | Subscription-gated sessions, expiry and demo MP4 | Atomic device limits, session revoke/heartbeat and progress sync integration tests |
| 08 Integrations | Local media and simulated processing | Object storage/CDN/payment/email sandbox adapters with webhook/idempotency tests |
| 09 Docker | Compose for web/API/worker/media/Postgres/Redis | Resource limits, non-root hardening, production profiles and volume backup tests |
| 10 Git workflow | GitHub Actions starter and repository structure | Branch protection, PR review evidence, release tags and security review records |
| 11 CI/CD | CI workflow starter | Complete matrix, image publishing and a real staging deployment |
| 12 Testing | Starter API and Python tests | Full unit/API/integration/E2E/security/failure-path coverage |
| 13 API docs | Swagger UI starter and Postman collection | Full OpenAPI schemas and endpoint-by-endpoint examples |
| 14 Deployment | Deployment notes | Actual HTTPS/cloud deployment, secrets, monitoring, CDN, backup/restore evidence |
| 15 Incident simulation | Incident runbook | Reproducible fault injection, logs, regression tests and recorded exercise evidence |

## Important capstone control
The playback validation endpoint re-checks the session and active subscription on each validation request. The demo MP4 URL itself is intentionally a local public test asset and is not a production signed-CDN implementation. A production system must proxy or gate media delivery so an expired user cannot reuse a previously obtained media URL.
