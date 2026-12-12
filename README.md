# StreamSphere — OTT Streaming Platform

A runnable educational OTT platform scaffold aligned to the 15-assessment StreamSphere handbook. It includes a Next.js UI, Express API, PostgreSQL schema and demo seed data, Redis, a BullMQ worker, a FastAPI media/recommendation service, a local MP4 playback test asset, API collection, CI workflow, and operating documentation.

> **Important scope statement:** This is a local educational implementation, not a production OTT service. Transcoding is simulated by the worker; thumbnails are placeholders; media is stored in a local Docker volume; payment, email, object storage, and CDN integrations are sandbox/not connected. Review `docs/ASSESSMENT-MATRIX.md` for implemented, simulated, and outstanding work. Do not represent all 15 assessments as production-complete.

## 1. Requirements
- Docker Desktop with Docker Compose v2
- 8 GB RAM recommended
- Windows 10/11 PowerShell, macOS, or Linux

## 2. First-time setup (Windows PowerShell)
Open PowerShell in the extracted `14_StreamSphere_Project_Complete` folder:

```powershell
Copy-Item .env.example .env
# Start all containers and build images
docker compose up --build -d
# Check container status
docker compose ps
```

Wait until PostgreSQL and Redis are healthy. Then open:
- Web UI: http://localhost:3031
- API health: http://localhost:4031/api/v1/health
- API docs: http://localhost:4031/api-docs
- Media/recommendations docs: http://localhost:8031/docs
- Local demo MP4: http://localhost:4031/media/demo.mp4

**Demo accounts**
- Viewer: `viewer@streamsphere.test` / `StreamSphere123!`
- Admin: `admin@streamsphere.test` / `StreamSphere123!`

The demo password is only for local evaluation. Change secrets and credentials before any shared or deployed environment.

## 3. Useful PowerShell commands
```powershell
# Follow logs
docker compose logs -f api
# Check services
docker compose ps
# Rebuild selected services
docker compose up -d --build api web worker media
# Stop containers without deleting database data
docker compose down
# Run the bundled smoke checks
.\scripts\verify-playback.ps1
```

Do not run `docker compose down -v` unless you intentionally want to delete the PostgreSQL and Redis volumes.

## 4. Host ports
| Component | Host URL / port | Container port |
|---|---:|---:|
| Web | `http://localhost:3031` | 3000 |
| Express API | `http://localhost:4031` | 4030 |
| FastAPI media | `http://localhost:8031` | 8000 |
| PostgreSQL | `localhost:5461` | 5432 |
| Redis | `localhost:6411` | 6379 |

These ports are intentionally separated from common local development ports and from the other projects you have been running.

## 5. Tests and checks
```powershell
# API tests
Set-Location apps/api; npm install; npm test; Set-Location ../..
# Python service tests
Set-Location services/media; python -m pip install -r requirements.txt; python -m pytest; Set-Location ../..
# Web production build (requires npm install)
Set-Location apps/web; npm install; npm run build; Set-Location ../..
```

Docker Compose builds the web app as part of the normal startup. If a build fails, inspect the first failing service with `docker compose logs <service>` and share the complete error output.

## 6. Repository map
- `apps/web` — Next.js App Router frontend
- `apps/api` — Express REST API, auth, catalog, subscriptions, playlists, playback grants, demo video
- `apps/worker` — BullMQ background media-job worker (sandbox simulation)
- `services/media` — FastAPI media inspection, recommendation fallback, watch summary
- `db/init.sql` — PostgreSQL schema, indexes, synthetic seed records
- `postman` — Postman collection
- `.github/workflows` — CI workflow
- `docs` — architecture, assessment matrix, deployment and incident runbook
- `scripts` — PowerShell smoke check

## 7. Data reset
To reset the local database only when you are comfortable losing demo data:
```powershell
docker compose down -v
docker compose up --build -d
```
This deletes named volumes. Normal stop/start should use `docker compose down` and `docker compose up -d` instead.

## 8. Production hardening still required
Use a real secrets manager, HTTPS reverse proxy, managed PostgreSQL/Redis, private object storage, signed CDN URLs, real transcoding pipeline, verified payment/email sandbox adapters, observability, backup/restore drills, and expanded automated security/E2E tests before production use.
