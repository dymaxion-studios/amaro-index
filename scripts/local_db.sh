#!/bin/sh
# Local development database: a Postgres cluster kept in backend/.pgdata.
#
#   sh scripts/local_db.sh         start it, creating and loading it on first run
#   sh scripts/local_db.sh stop    stop it
#
# It listens on 127.0.0.1:54329 only and trusts local connections, so there is no
# password to manage. Needs Postgres on the PATH (`brew install postgresql@14`).
set -e
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
DATA="$ROOT/backend/.pgdata"
PORT=54329
URL="postgresql://amaro@127.0.0.1:$PORT/amaro"

if [ "$1" = "stop" ]; then
  pg_ctl -D "$DATA" stop -m fast
  exit 0
fi

command -v pg_ctl >/dev/null || { echo "Postgres is not installed: brew install postgresql@14" >&2; exit 1; }

if [ ! -f "$DATA/PG_VERSION" ]; then
  echo "Creating the local database in backend/.pgdata"
  initdb -D "$DATA" -A trust -U amaro -E UTF8 >/dev/null
fi

if ! pg_ctl -D "$DATA" status >/dev/null 2>&1; then
  # TCP on localhost only; no socket file, since the project path can be too long for one.
  pg_ctl -D "$DATA" -l "$DATA/server.log" -w \
    -o "-p $PORT -c listen_addresses=127.0.0.1 -c unix_socket_directories=''" start >/dev/null
fi

if ! psql "$URL" -Atc "select 1" >/dev/null 2>&1; then
  createdb -h 127.0.0.1 -p $PORT -U amaro amaro
fi

# Load the catalog the first time. Later schema changes: npm run db:push.
if [ "$(psql "$URL" -Atc "select to_regclass('public.\"Amaro\"') is not null")" != "t" ]; then
  echo "Loading the catalog"
  (cd "$ROOT" && DATABASE_URL="$URL" DATABASE_URL_UNPOOLED="$URL" npm run --silent db:setup >/dev/null 2>&1) || { echo "Loading failed: run npm run db:setup to see why" >&2; exit 1; }
fi
echo "Local database ready on 127.0.0.1:$PORT"
