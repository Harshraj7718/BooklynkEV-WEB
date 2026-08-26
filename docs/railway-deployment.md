# Deploying the backend to Railway

Covers deploying `backend/` as a Railway service, backed by Railway's
managed Postgres. The frontend isn't covered here — see
[vercel-deployment.md](vercel-deployment.md) for the 5 portal apps. This
doc and [deployment.md](deployment.md) (Render) can coexist — nothing in
the app is host-specific, this is just a choice of where to run it.

## Prerequisite: a Git repository

Railway deploys from a Git repo (GitHub, GitLab) it can pull from on
every push. This project's repo already exists and is pushed — if
you're starting fresh elsewhere:

```bash
cd "C:\Users\HASH\OneDrive\Desktop\booklyEV"
git init
git add .
git commit -m "Initial commit"
# then create a repo on GitHub and:
git remote add origin <your-repo-url>
git push -u origin main
```

## Deploying the backend (dashboard setup)

Railway's config-as-code (`railway.json`/`railway.toml` — the natural
analog to this repo's `render.yaml`) can't be used for a brand-new
service right now — see [the note below](#a-note-on-config-as-code). So
this is entirely dashboard-driven instead of one file you commit:

1. **New Project → Deploy from GitHub repo** — select this repo.
2. **Add PostgreSQL**: in the same project, **New → Database → Add
   PostgreSQL**. Leave its default service name, `Postgres` — step 4
   below references it by that name.
3. **Configure the backend service** Railway created from the repo —
   its **Settings** tab. This is the step most likely to be gotten
   wrong (same class of mistake as a misconfigured Vercel Root
   Directory: the platform silently builds the wrong thing), so set
   these explicitly rather than trusting auto-detection:

   | Setting | Value |
   |---|---|
   | Root Directory | `backend` |
   | Builder | Docker — confirm explicitly, don't assume it auto-detected correctly |
   | Custom Start Command | `sh start.sh` |
   | Healthcheck Path | `/api/health` |

   `backend/` is fully self-contained (its own `requirements.txt`, no
   imports from sibling `frontend/`/`portals/*`), so pointing Root
   Directory at it is safe — Railway then only pulls that subtree and
   uses it as both the source and the Docker build context, which is
   what `backend/Dockerfile`'s `COPY . .` already assumes.

   The start command runs `backend/start.sh` — a real script file,
   **not** an inline `sh -c "a && b && c"` string. Railway's Custom
   Start Command field does not do quote-aware whitespace splitting: a
   long quoted one-liner gets tokenized on every space, `sh -c` ends up
   with extra stray arguments instead of one script, and it silently
   runs bare `alembic` with no subcommand — `alembic: error: too few
   arguments`, crash-looping forever. A checked-in script sidesteps the
   field's parsing entirely; there's nothing left in it to mis-tokenize.

4. **Environment variables** — the backend service's **Variables** tab:

   | Key | Value |
   |---|---|
   | `ENVIRONMENT` | `production` |
   | `DEBUG` | `false` |
   | `LOG_LEVEL` | `INFO` |
   | `SECRET_KEY` | a real random 32+ char value — `openssl rand -hex 32`, or `python -c "import secrets; print(secrets.token_hex(32))"` on Windows without openssl — **not** the `.env.example` placeholder, see below |
   | `DATABASE_URL` | `${{Postgres.DATABASE_URL}}` — Railway's reference-variable syntax; resolves automatically once both services exist in the same project |
   | `CORS_ORIGINS` | leave unset for now — you'll fill this in after deploying the 5 Vercel portals, see [the combined process](#the-combined-process) |

5. Deploy. First boot runs `alembic upgrade head && python -m app.seed`
   ahead of starting the server, so the schema and baseline seed data
   (roles, permissions, EV assets, jobs) are ready the moment it's live.
   Both are idempotent, so this also runs safely on every later
   deploy/restart — same guarantee as the Render setup, same code.

## A note on Config as Code

Railway's own docs state plainly: *"New services cannot opt into Config
as Code."* Existing `railway.json`/`railway.toml` files elsewhere keep
working only until a hard cutoff on **2026-12-01**. Committing one for
this deploy would be silently ignored — so unlike `render.yaml` (which
Render still reads as a Blueprint), there's no equivalent file to check
in here; the Settings/Variables tabs above are the stable mechanism.
Railway's newer `.railway/railway.ts` Infrastructure-as-Code SDK is the
forward-looking replacement if you want config-as-code later — see
[Railway's Config as Code docs](https://docs.railway.com/config-as-code)
for details; it's out of scope here.

## Two things that would otherwise break a first deploy

Both are already fixed in this codebase (verified by
`backend/tests/test_config.py`) — the same fixes that make Render work
apply unmodified here, since neither is Render-specific:

- **Railway assigns `$PORT` dynamically per service** — the app must
  bind to whatever it is, not a hardcoded port. `backend/Dockerfile`'s
  default `CMD` reads `${PORT:-8000}` (shell form, so the expansion
  actually happens); the Custom Start Command above does the same.
- **Railway's Postgres connection string has no driver suffix**
  (`postgresql://...`), but this app's SQLAlchemy engine needs the
  `+psycopg` dialect it actually ships (only `psycopg` v3 is installed,
  not `psycopg2`). `Settings` normalizes `postgres://`/`postgresql://`
  to `postgresql+psycopg://` automatically on load
  (`app/core/config.py::_normalize_database_url_driver`), so
  `${{Postgres.DATABASE_URL}}` just works unmodified.

## Verifying the deploy

Copy your service's generated public domain from **Settings →
Networking** (don't guess the URL — Railway assigns it per-service):

```bash
curl https://<your-service>.up.railway.app/api/health
# {"status":"ok","service":"booklynk-ev"}
```

Then register a user, confirm the response includes a real token pair
and the account defaults to `RIDER` — the same smoke test used in local
verification throughout this project (see [testing.md](testing.md)).

If you need a `SUPER_ADMIN` account, there's no bootstrap endpoint for
that by design (see [admin.md](admin.md)) — register normally, then
promote the account directly in the database. Railway's Postgres
service has its own **Data** tab with a query editor for exactly this:

```sql
UPDATE users SET role_id = (SELECT id FROM roles WHERE name = 'SUPER_ADMIN')
WHERE email = 'you@example.com';
```

## The combined process

Deploying both halves together, in order (the two hosts need each
other's URLs, so this order matters):

1. Deploy the backend to Railway (above) → note its public domain.
   Leave `CORS_ORIGINS` unset for now.
2. Deploy the 5 `portals/*` to Vercel — see
   [vercel-deployment.md](vercel-deployment.md) — each with
   `NEXT_PUBLIC_API_BASE_URL` set to the Railway domain from step 1.
3. Collect the 5 resulting `*.vercel.app` URLs.
4. Set Railway's `CORS_ORIGINS` variable to all 5, comma-separated:
   ```
   CORS_ORIGINS=https://bookly-super-admin.vercel.app,https://bookly-admin.vercel.app,https://bookly-investor.vercel.app,https://bookly-rider.vercel.app,https://bookly-business.vercel.app
   ```
5. Manually trigger a redeploy from Railway's **Deployments** tab so the
   new value takes effect.
6. Verify: log in on each of the 5 portals against the live backend.

## What this doesn't set up

- **The frontend.** Deployed separately — see step 2 above.
- **Redis.** `REDIS_URL` is reserved for future use (rate limiting,
  caching) and nothing in the app calls it yet — no Redis service is
  needed to run this backend today. Add one later if/when that lands.
- **A custom domain, autoscaling, or a paid plan.** Railway's free tier
  has usage limits and no SLA — fine for a demo, not for production
  traffic at scale.
- **CI.** Railway redeploys automatically on every push to the connected
  branch; there's no separate test/lint gate before that happens. Run
  `pytest` / `ruff check .` / `mypy app` locally (or wire up a CI
  workflow) before pushing if you want that gate.
