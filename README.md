# URL Shortener

A TypeScript URL shortener backend built with Express, PostgreSQL, Prisma, Redis, and BullMQ. The project explores cache-aside reads, Bloom filters, distributed locks, background click analytics, and scheduled cache warming.

This repository includes an Express backend, local infrastructure, and a Next.js frontend with authentication, a link dashboard, and a one-time Razorpay Pro upgrade. Free accounts can create 5 URLs; Pro accounts can create unlimited URLs. See [payment setup](backend/src/modules/payment/README.md).

## Features

- User registration and login with bcrypt password hashing and JWT access tokens.
- Authenticated short URL creation, destination updates, and cursor-paginated URL listings.
- Public redirects with Redis caching and database fallback.
- Bloom filter membership checks before cache/database reads.
- Per-short-code Redis locks to coordinate cache rebuilding.
- Cache expiration with jitter and sliding expiration on reads.
- Background click analytics with BullMQ, exponential-backoff retries, and a dead-letter queue.
- Scheduled cache warming based on total click counts.
- Redis-backed global and login rate limits, plus a per-user token bucket for URL creation.
- Health endpoints, structured Pino logs, query timing, and shutdown handlers.

## Architecture

```mermaid
flowchart LR
    Client --> API[Express API]
    API --> Redis[Redis Stack]
    API --> DB[(PostgreSQL)]
    API --> Queue[BullMQ analytics queue]
    Queue --> Analytics[Analytics worker]
    Analytics --> DB
    Schedule[BullMQ scheduler] --> Warmer[Cache warmer worker]
    Warmer --> DB
    Warmer --> Redis
```

BullMQ stores queue and scheduler data in Redis. The API and workers run as separate Node.js processes; Docker Compose runs PostgreSQL, Redis Stack, and pgAdmin.

| Component           | Responsibility                                                    |
| ------------------- | ----------------------------------------------------------------- |
| Express API         | Authentication, URL management, redirects, and analytics reads    |
| PostgreSQL          | Source of truth for users, short URLs, and click records          |
| Redis Stack         | URL cache, Bloom filter, locks, rate-limit state, and BullMQ data |
| Analytics worker    | Persists click records and increments URL click counts            |
| Cache warmer worker | Refreshes cache entries for the most-clicked URLs                 |

## Local setup

### 1. Prerequisites

- Node.js 24 or a compatible version supported by the installed dependencies.
- npm.
- Docker with Docker Compose.

Run the following commands from the repository root unless specified otherwise.

### 2. Start infrastructure

```bash
docker compose up -d
docker compose ps
```

| Service     | Local address           |
| ----------- | ----------------------- |
| PostgreSQL  | `localhost:5433`        |
| Redis Stack | `localhost:6379`        |
| pgAdmin     | `http://localhost:8080` |

The Compose file includes local development credentials. Use the values in that file for local connections; replace them before exposing the services outside your development machine.

Redis must support `BF.*` commands. The configured `redis/redis-stack-server` image includes Bloom support.

### 3. Install dependencies and configure the environment

```bash
cd backend
npm ci
cp .env.sample .env
```

In PowerShell, use `Copy-Item .env.sample .env` instead of `cp` if preferred. If `.env` already exists, edit it rather than replacing it.

Set these values in `backend/.env`:

```dotenv
NODE_ENV=development
PORT=4000
FRONTEND_URL=http://localhost:3000
DATABASE_URL="postgresql://postgres:YOUR_POSTGRES_PASSWORD@localhost:5433/url_shortener?schema=public"
REDIS_URL=redis://localhost:6379
ACCESS_TOKEN_SECRET=replace-with-a-random-secret
REFRESH_TOKEN_SECRET=replace-with-a-different-random-secret
```

Replace `YOUR_POSTGRES_PASSWORD` with the PostgreSQL password in `docker-compose.yml`. URL-encode special characters in connection-string credentials. Keep the other required values from `.env.sample`, and replace its sample JWT secrets.

**Redis connections:** the cache client, BullMQ queues, and workers share connection settings parsed from `REDIS_URL`, including credentials, port, database index, and TLS when the URL uses `rediss://`. Set the hosted database eviction policy to `noeviction` for BullMQ.

### 4. Generate Prisma Client and apply migrations

From `backend`:

```bash
npx prisma generate --config prisma7.config.ts
npm run db:deploy
```

The explicit config matters because the repository uses `prisma7.config.ts`. Applying migrations creates the database tables; generating the client alone does not.

For Prisma Studio:

```bash
npm run prisma:studio
```

### 5. Reserve the Bloom filter on a fresh Redis database

```bash
docker exec my-redis redis-cli BF.RESERVE bloom:short-urls 0.001 1000000
```

Run this once for a new filter. An existing filter returns an item-exists error; inspect it with:

```bash
docker exec my-redis redis-cli BF.INFO bloom:short-urls
```

The application has an `initialize()` method, but startup does not currently call it. Reserving the filter explicitly applies the intended initial capacity of one million items and a 0.1% false-positive rate. It does **not** load existing PostgreSQL short codes. See [Bloom filter recovery](#bloom-filter-recovery) when reusing an existing database.

### 6. Start the API and workers

Use two terminals, both in `backend`.

```bash
# Terminal 1: HTTP API with restart-on-edit
npm run dev
```

```bash
# Terminal 2: analytics and cache warmer workers
npm run worker
```

The sample API address is `http://localhost:4000`. Starting the API alone does not start the workers. Analytics jobs can wait in Redis while the worker is offline; scheduled cache warming needs a running worker.

## API

Protected routes require:

```http
Authorization: Bearer <accessToken>
```

Registration and login return the access token in `data.accessToken` and set HTTP-only access and refresh cookies. Protected endpoints accept a Bearer token or the access cookie. `POST /api/v1/auth/logout` clears both cookies. A refresh endpoint is not currently registered.

The frontend sends credentialed Axios requests to `/api/v1` on its own origin. A Next.js rewrite forwards these to Express without any `app/api` handlers, so HTTP-only cookies belong to the frontend domain and its Proxy can read them.

Locally, set frontend `BACKEND_URL=http://localhost:4000` and `NEXT_PUBLIC_API_URL=http://localhost:4000/api/v1`; set backend `FRONTEND_URL=http://localhost:3000` and `NODE_ENV=development`. Use `localhost` consistently and leave backend `COOKIE_DOMAIN` unset.

On Vercel, set frontend `BACKEND_URL=https://YOUR-BACKEND.onrender.com` and `NEXT_PUBLIC_API_URL=https://YOUR-BACKEND.onrender.com/api/v1`. The public variable supplies shareable short-link URLs; Axios uses the relative rewrite path. On Render, set `FRONTEND_URL=https://shortly-pi-sooty.vercel.app` and `NODE_ENV=production`, and leave `COOKIE_DOMAIN` unset. Redeploy after changing frontend variables (rewrite destinations are resolved during the build), then log in again to obtain cookies on the frontend domain. Preview domains need their own matching backend origin configuration.

| Method | Route                       | Authentication           | Purpose                                 |
| ------ | --------------------------- | ------------------------ | --------------------------------------- |
| POST   | `/api/v1/auth/register`     | Public                   | Register a user                         |
| POST   | `/api/v1/auth/login`        | Public                   | Log in                                  |
| GET    | `/api/v1/auth/me`           | Bearer token             | Get current user                        |
| POST   | `/api/v1/url`               | Bearer token             | Create a short URL                      |
| GET    | `/api/v1/url`               | Bearer token             | List the current user's URLs            |
| GET    | `/api/v1/url/:shortCode`    | Public                   | Redirect to the destination             |
| PATCH  | `/api/v1/url/:shortCode`    | Bearer token, owner only | Update the destination                  |
| GET    | `/api/v1/url/:id/analytics` | Bearer token, owner only | List click records                      |
| GET    | `/health/live`              | Public                   | Check that the API responds             |
| GET    | `/health/ready`             | Public                   | Check PostgreSQL and Redis connectivity |
| GET    | `/health`                   | Public                   | Get dependency health                   |

The URL prefix is **`/api/v1/url`**, singular. The analytics `:id` is the URL's database ID, not its short code.

### Example requests

Register or log in using JSON:

```json
{
  "name": "Example User",
  "email": "user@example.com",
  "password": "example-password"
}
```

For login, send only `email` and `password`; both request schemas reject extra fields.

Create a URL with `POST /api/v1/url` and a Bearer token:

```json
{
  "originalUrl": "https://example.com"
}
```

The response includes the database record, including `id` and `shortCode`. Open `http://localhost:4000/api/v1/url/<shortCode>` to exercise the redirect and analytics flow. Opening the original destination directly does not create an analytics job.

Update a destination with `PATCH /api/v1/url/<shortCode>`:

```json
{
  "updatedOriginalUrl": "https://example.com/updated"
}
```

Only HTTP and HTTPS destinations are accepted. Updating a destination keeps the same short code and refreshes its URL cache entry.

### Pagination

URL listing and analytics accept `limit` and `cursor` query parameters:

```text
GET /api/v1/url?limit=10
GET /api/v1/url/<database-id>/analytics?limit=10
```

Both return `data.items`, `data.nextCursor`, and `data.hasMore`. Pass the returned cursor as a URL-encoded `cursor` parameter for the next page. The default limit is 2; valid numeric limits are clamped to 1–100.

## Redirect and analytics flow

```text
GET /api/v1/url/:shortCode
    → Bloom membership check
        → Absent: 404
        → Possibly present: check URL cache
            → Hit: use cached destination
            → Miss: attempt a Redis lock for this code
                → Lock acquired: query PostgreSQL, populate cache, release lock
                → Lock busy: wait 100 ms and recheck cache once
                    → Still absent: 503, retry shortly
    → Enqueue record-analytics job
    → Return HTTP redirect
```

The API awaits queue insertion before redirecting, but does not wait for the worker's database write. A positive Bloom result is only a possible match; a missing database record still returns 404.

The analytics worker inserts a click record and increments `clickCount` in one PostgreSQL transaction. Jobs carry the URL ID, request IP, user agent, and optional referrer.

- Up to **5 total processing attempts**, with exponential backoff starting at 2 seconds.
- Worker concurrency: **5**; queue processing limit: **10 jobs per second**.
- Completed analytics job retention: up to **1,000**; failed job retention: up to **5,000**.
- Each caught processing failure is also copied to the dead-letter queue. This happens on each failed attempt, not only after retries are exhausted. No automatic dead-letter replay worker is included.

## Caching and cache warming

URL cache keys use `shortCode:<shortCode>` and store `{ shortUrlId, originalUrl }`.

| Mechanism          | Behavior                                                                  |
| ------------------ | ------------------------------------------------------------------------- |
| Bloom filter       | Rejects codes absent from `bloom:short-urls` before cache/database lookup |
| Cache-aside reads  | Load a missing destination from PostgreSQL and cache it                   |
| Distributed lock   | Uses Redis `SET ... NX EX` and an owner-checked Lua release               |
| TTL jitter         | Randomizes expiry for ordinary cache writes                               |
| Sliding expiration | Resets expiry to `URL_CACHE_TTL` when a cached entry is read              |
| Cache warmer       | Periodically caches the top URLs by lifetime `clickCount`                 |

The worker entry point upserts the `cache-warmer` scheduler, which produces `warm-cache` jobs. Each job fetches up to `WARM_HOT_URLS_LIMIT` records and pipelines their cache writes. Warmer writes use `HOT_URL_CACHE_TTL` without jitter. A subsequent cache read replaces that expiry with `URL_CACHE_TTL`.

### Configuration units

The following values come from `.env.sample`; they are examples for local development.

| Variable                          | Sample value | Unit / interpretation                        |
| --------------------------------- | ------------ | -------------------------------------------- |
| `SALT_ROUNDS`                     | `12`         | bcrypt cost factor                           |
| `ACCESS_TOKEN_EXPIRES_IN`         | `15m`        | JWT duration string                          |
| `REFRESH_TOKEN_EXPIRES_IN`        | `7d`         | JWT duration string                          |
| `URL_SHORTCODE_LENGTH`            | `8`          | Alphanumeric characters                      |
| `GLOBAL_RATE_LIMIT_WINDOW_MS`     | `1`          | **Minutes**, despite the name                |
| `GLOBAL_RATE_LIMIT_SIZE`          | `50`         | Requests per global window per IP            |
| `LOGIN_RATE_LIMIT_WINDOW_MS`      | `1`          | **Minutes**, despite the name                |
| `LOGIN_RATE_LIMIT_SIZE`           | `5`          | Login requests per window per IP             |
| `SHORT_URL_RATE_LIMIT_WINDOW_MS`  | `1`          | Minutes; alternative fixed-window middleware |
| `SHORT_URL_RATE_LIMIT_SIZE`       | `20`         | Alternative fixed-window request limit       |
| `SHORT_URL_TOKEN_BUCKET_CAPACITY` | `5`          | Per-user creation burst capacity             |
| `SHORT_URL_TOKEN_REFILL_RATE`     | `1`          | Tokens added per refill interval             |
| `SHORT_URL_TOKEN_REFILL_INTERVAL` | `5000`       | Milliseconds                                 |
| `URL_CACHE_TTL`                   | `1800`       | Seconds: 30 minutes                          |
| `HOT_URL_CACHE_TTL`               | `60`         | **Hours: 60 hours**, not 60 minutes          |
| `CACHE_WARMER_TIME_EVERY`         | `15`         | Minutes                                      |
| `WARM_HOT_URLS_LIMIT`             | `100`        | Maximum URLs per warmer run                  |
| `LOCK_TTL_SECONDS`                | `5`          | Seconds                                      |
| `JITTER_PERCENT`                  | `0.1`        | Fraction: approximately ±10%                 |

The active URL-creation route uses the token bucket. The alternative fixed-window URL limiter and sliding-window login limiter exist in source but are not wired into the current routes. Their configured environment fields are still required by validation. `REDIS_PORT` appears in the sample but is not consumed by the current Redis connection code.

## Bloom filter recovery

**URL cache rebuilding and Bloom rebuilding are different operations.** The redirect service and cache warmer rebuild destination cache entries. Neither reloads all database codes into the Bloom filter.

After Redis is cleared, valid PostgreSQL URLs can return `404` because their membership is missing. Recovery requires reading the existing short codes from PostgreSQL and adding them to the filter, in batches, before trusting negative answers again. This is not automated in application startup.

For a single code confirmed to exist in PostgreSQL:

```bash
docker exec my-redis redis-cli BF.ADD bloom:short-urls <shortCode>
docker exec my-redis redis-cli BF.EXISTS bloom:short-urls <shortCode>
```

Replace `<shortCode>` before running. `BF.EXISTS` returns `1` for possibly present and `0` for absent. `BF.MADD` accepts multiple short codes. These commands do not populate destination cache entries.

## Project structure

```text
backend/
  prisma/                 Database schema and migrations
  prisma7.config.ts       Prisma CLI configuration
  src/
    app.ts                Middleware and route registration
    index.ts              API entry point and shutdown handling
    starter-worker.ts     Worker startup and cache-warmer scheduler
    config/               Environment validation and logging
    lib/                  Prisma and Redis clients
    middlewares/          Authentication, validation, logging, rate limits
    modules/
      auth/               Authentication controllers, services, repositories
      url/                URL management, redirects, cache, and warmer
      analytics/          Click persistence and paginated analytics
      bloom/              Bloom filter commands
      lock/               Distributed cache-rebuild locks
      health-check/       Liveness, readiness, and health routes
    queues/               Analytics, cache warmer, and dead-letter queues
    workers/              Background job processors
docker-compose.yml        Local PostgreSQL, Redis Stack, and pgAdmin
```

## Development commands

Run these from `backend`:

| Command                                                           | Purpose                                       |
| ----------------------------------------------------------------- | --------------------------------------------- |
| `npm run dev`                                                     | Start the API with file watching              |
| `npm run worker`                                                  | Start analytics and cache warmer workers      |
| `npm run build`                                                   | Compile TypeScript                            |
| `npx tsc --noEmit`                                                | Check TypeScript without writing build output |
| `npm run format:check`                                            | Check formatting                              |
| `npm run format`                                                  | Format files with Prettier                    |
| `npm run db:deploy`                                               | Apply committed database migrations           |
| `npx prisma generate --config prisma7.config.ts`                  | Generate Prisma Client                        |
| `npx prisma migrate dev --config prisma7.config.ts --name <name>` | Create/apply a development migration          |
| `npm run prisma:studio`                                           | Open Prisma Studio                            |

The current `npm start` script targets `dist/index.js`, while `rootDir: "."` places the API entry point at `dist/src/index.js`. After a successful build, run `node dist/src/index.js` for the API and `node dist/src/starter-worker.js` for the worker, from `backend`. Both processes still need the environment configuration.

No automated test script is currently configured in `package.json`.

## Restarting and troubleshooting

- **`public.User` does not exist:** verify `DATABASE_URL`, then run `npm run db:deploy` from `backend`.
- **`401` on a protected route:** supply the access token using the Bearer header.
- **Bloom negative for a known URL:** check membership and restore it from PostgreSQL. Restarting the worker or warming the URL cache does not restore membership.
- **No click analytics:** keep `npm run worker` running and visit the short URL endpoint, not the original destination. Check the worker logs for database/job errors. Jobs created with invalid payloads are not repaired by restarting a worker.
- **`ERR unknown command 'BF.*'`:** verify the running container uses the configured Redis Stack image; apply Compose changes with `docker compose up -d redis`.
- **Health checks:** `/health/live` only confirms the HTTP process responds. `/health/ready` and `/health` query PostgreSQL and ping Redis; the current implementation returns `504` on a caught dependency error and has no explicit overall check timeout.

`docker compose down` keeps named volumes; `docker compose up -d` reuses them. `docker compose down -v` removes the Compose-managed data volumes. Redis recovery also depends on its persistence settings, and cached entries may expire while the services are offline. Restart the API and worker processes separately after starting infrastructure.

## Current limitations

- Bloom initialization is not wired into startup, and automatic membership rebuild/readiness handling is not implemented. A failed Bloom addition is logged while URL creation still succeeds.
- A cache rebuild can outlive its lock TTL. Lock waiters recheck once after 100 ms and can receive `503`.
- Cache warmer writes are not coordinated with destination updates and can overwrite a newer cached destination with an older snapshot. Per-command pipeline errors are not inspected before reporting a successful run.
- Analytics processing has no idempotency key; duplicate job delivery can double-count a click. There is no scheduled cache-warmer retry policy configured.
- A refresh route and automatic payment reconciliation are not included. Payment confirmation uses the Checkout callback and backend verification without webhooks. Deployment-specific proxy and monitoring configuration must be supplied separately.

These are areas for further development; the repository demonstrates the mechanisms without claiming measured production throughput or availability.
