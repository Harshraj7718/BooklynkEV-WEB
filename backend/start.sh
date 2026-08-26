#!/bin/sh
# Boots the backend: migrate the schema, seed baseline data (roles,
# permissions, EV assets, jobs), then hand off to uvicorn. Both steps are
# idempotent, so this is safe to run on every deploy/restart, not just the
# first one. Used as the Railway "Custom Start Command" (`sh start.sh`) —
# a real file instead of an inline `sh -c "a && b && c"` string, because
# some platforms' start-command fields don't do quote-aware whitespace
# splitting and will mis-tokenize a long quoted one-liner (that's what
# happened here: the field split on every space, `sh -c` got a mangled
# first argument, and it ran bare `alembic` with no subcommand — see
# docs/railway-deployment.md). `set -e` stops the boot if either step
# fails, rather than starting uvicorn against a half-migrated database.
set -e
alembic upgrade head
python -m app.seed
exec uvicorn app.main:app --host 0.0.0.0 --port "${PORT:-8000}"
