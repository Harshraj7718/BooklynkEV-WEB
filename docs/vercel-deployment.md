# Deploying the frontend to Vercel — 5 portal links

There are **5 fully independent Next.js apps**, one per role, each in its
own top-level folder — no shared middleware, no per-project env-var switch,
no monorepo Root Directory guesswork:

```
frontend/portals/
├── super-admin/    → e.g. bookly-super-admin.vercel.app
├── admin/          → e.g. bookly-admin.vercel.app
├── investor/       → e.g. bookly-investor.vercel.app
├── rider/          → e.g. bookly-rider.vercel.app
└── business/       → e.g. bookly-business.vercel.app
```

Each is a complete, self-contained Next.js project (its own `package.json`,
`next.config.ts`, `src/`, etc.) — deploying one is exactly as simple as
deploying any single-app repo. `frontend/` (the original combined app,
serving all 5 role trees under `/super-admin`, `/admin`, `/investor`,
`/rider`, `/business`) still exists separately and is what Docker Compose
/ local dev uses — it is **not** meant to be deployed to Vercel; these 5
`frontend/portals/*` folders are.

## Why separate folders instead of one shared codebase

An earlier version of this setup used one shared Next.js app plus a
`NEXT_PUBLIC_PORTAL` env var and middleware to restrict each deployment to
one role's routes. That worked, but needed exact Root Directory + env var
configuration per Vercel project, which is easy to get wrong (e.g.
importing the repo root and having Vercel misdetect the `backend/` FastAPI
project instead of the frontend). Physically separate folders remove that
whole class of mistake: point Vercel at `frontend/portals/investor`,
nothing else to configure, nothing to get wrong.

## Route layout inside each portal

Root `/` is the same public marketing homepage in all 5 (unchanged from
`frontend/`'s homepage). `/login` and `/register` are shared auth pages,
also unchanged. After login, every portal redirects to `/dashboard` —
which is that portal's own role-gated area:

| Portal | `/dashboard` and siblings map to (was, in `frontend/`) |
|---|---|
| `frontend/portals/investor` | `/dashboard`, `/investments`, `/assets`, `/portfolio`, `/earnings`, `/transactions`, `/payouts`, `/kyc`, `/documents`, `/profile` (was `/investor/*`) |
| `frontend/portals/rider` | `/dashboard`, `/vehicles`, `/bookings`, `/current-vehicle`, `/trips`, `/jobs`, `/earnings`, `/payments`, `/kyc`, `/documents`, `/profile`, `/support` (was `/rider/*`) |
| `frontend/portals/business` | `/dashboard`, `/profile`, `/fleets`, `/vehicles`, `/riders`, `/assignments`, `/trips`, `/revenue`, `/analytics`, `/documents`, `/settings` (was `/business/*`) |
| `frontend/portals/admin` | `/dashboard` (Overview), `/users`, `/investors`, `/riders`, `/businesses`, `/vehicles`, `/fleets`, `/trips`, `/payments`, `/kyc`, `/analytics` (was `/admin/*`) |
| `frontend/portals/super-admin` | `/dashboard` (Overview), `/users`, `/investors`, `/riders`, `/businesses`, `/vehicles`, `/fleets`, `/trips`, `/payments`, `/kyc`, `/rbac`, `/audit-logs`, `/analytics`, `/settings` (was `/super-admin/*`) |

Each `/dashboard` route (and its siblings) is wrapped in that portal's own
`(portal)/layout.tsx`, which gates on the matching role via
`<ProtectedRoute roles={[...]}>` — identical logic to `frontend/`'s
`investor/layout.tsx` / `admin/layout.tsx` / etc., just relocated. **This
is still not the real security boundary** — the backend independently
re-derives role/permissions from the database on every `/api/*` request,
regardless of which portal's frontend called it (see
[authorization.md](authorization.md)). A user with the wrong role for a
given portal can still load `/dashboard` there, but every API call it
makes gets 403'd server-side, same as always.

## Prerequisites

- This repo pushed to GitHub.
- The backend already deployed somewhere with a public HTTPS URL (see
  [deployment.md](deployment.md) for Render). Vercel only hosts the
  frontend; it needs a live backend to call.
- A Vercel account, with the GitHub repo connected/importable.

## Step 1 — Create 5 Vercel projects

Repeat this 5 times. In the Vercel dashboard: **Add New → Project →
Import** the same GitHub repo each time (Vercel allows importing one repo
into multiple projects).

| Setting | Value |
|---|---|
| Project name | e.g. `bookly-super-admin`, `bookly-admin`, `bookly-investor`, `bookly-rider`, `bookly-business` — pick your own if taken; becomes `<name>.vercel.app` |
| **Root Directory** | `frontend/portals/super-admin` / `frontend/portals/admin` / `frontend/portals/investor` / `frontend/portals/rider` / `frontend/portals/business` — matching this project |
| Framework Preset | Next.js (auto-detected once Root Directory is set correctly) |
| Environment Variable | `NEXT_PUBLIC_API_BASE_URL` = your backend's public URL (e.g. `https://booklynk-ev-backend.onrender.com`) |

That's the only env var needed — no `NEXT_PUBLIC_PORTAL`, since each
project's folder already only contains that one role's routes.

Deploy each. You'll end up with 5 URLs, e.g.:

- `https://bookly-super-admin.vercel.app`
- `https://bookly-admin.vercel.app`
- `https://bookly-investor.vercel.app`
- `https://bookly-rider.vercel.app`
- `https://bookly-business.vercel.app`

## Step 2 — Point the backend's CORS at all 5

The backend only accepts browser requests from origins listed in
`CORS_ORIGINS` (comma-separated — see `app/core/config.py`). Update it on
Render (or wherever the backend runs) to include all 5:

```
CORS_ORIGINS=https://bookly-super-admin.vercel.app,https://bookly-admin.vercel.app,https://bookly-investor.vercel.app,https://bookly-rider.vercel.app,https://bookly-business.vercel.app
```

Redeploy the backend for the change to take effect. Until this is done,
every portal's login/API calls will fail with a CORS error in the browser
console — expected, not a bug, if you deploy the frontends first.

## Step 3 — Verify each portal

For each of the 5 URLs:

- `/`, `/login`, `/register` load (shared pages, identical on every portal).
- Logging in with an account of the matching role reaches `/dashboard`
  with that role's own sidebar and content.
- The sidebar's links are all relative to that portal's own root (e.g.
  `/investments`, not `/investor/investments`) — confirmed during
  development by inspecting each portal's rendered nav.

## Keeping the 5 portals and `frontend/` in sync

These are physically separate copies of the shared code (auth, API
client, Header/Footer, ProtectedRoute, the relevant lib/component
folders) — there is currently **no shared package**, so a change to
`frontend/src/lib/auth/*` or `frontend/src/components/layout/Header.tsx`
does not automatically propagate to `frontend/portals/*`. If you change
shared code in `frontend/`, copy the same change into each
`frontend/portals/<role>` that uses it. This trades DRYness for
zero-configuration deploys, which is
the whole point of this structure — a small monorepo tooling setup
(npm/pnpm workspaces, Turborepo) would remove the duplication at the cost
of the Vercel setup being no longer "just point Root Directory at a
folder," which is what this guide is built around.

## What this doesn't set up

- **Custom domains / subdomains.** These are plain `*.vercel.app` URLs.
  Attaching a real domain later is a Vercel project setting (Settings →
  Domains) — no code change needed.
- **Per-portal branding.** The `/` marketing homepage is identical across
  all 5; it isn't re-skinned per role.
- **A shared package for the duplicated code** (see above).
