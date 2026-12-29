#!/usr/bin/env python3
"""Copy every row from the bundled SQLite catalog into a Postgres database.

Run once after `prisma db push` has created the empty tables:
    python scripts/sqlite_to_postgres.py "$DATABASE_URL_UNPOOLED"

Tables are loaded parents first so foreign keys hold. Refuses to run if the
target already has bottles, so it cannot double-load. Needs `psql` on the PATH.
"""
import sqlite3, subprocess, sys, tempfile
from pathlib import Path

SRC = Path(__file__).resolve().parent.parent / "backend" / "prisma" / "dev.db"
url = sys.argv[1]


def psql(sql=None, file=None):
    cmd = ["psql", url, "-v", "ON_ERROR_STOP=1", "-At"] + (["-c", sql] if sql else ["-f", file])
    return subprocess.run(cmd, check=True, capture_output=True, text=True).stdout


if int(psql('select count(*) from "Amaro"').strip()):
    sys.exit("The target already has bottles; nothing copied.")

db = sqlite3.connect(SRC)
tables = [r[0] for r in db.execute("select name from sqlite_master where type='table' and name not like 'sqlite_%' and name != '_prisma_migrations'")]

# Parents before children.
deps = {t: {r[2] for r in db.execute(f'pragma foreign_key_list("{t}")')} - {t} for t in tables}
order = []
while deps:
    ready = sorted(t for t, d in deps.items() if not d - set(order))
    if not ready:
        sys.exit(f"circular foreign keys: {deps}")
    order += ready
    for t in ready:
        del deps[t]

types = {}
for line in psql("select table_name, column_name, data_type from information_schema.columns where table_schema = 'public'").splitlines():
    t, c, d = line.split("|")
    types[(t, c)] = d


def lit(v, kind):
    if v is None:
        return "NULL"
    if kind.startswith("timestamp"):  # Prisma stores SQLite dates as epoch milliseconds
        return f"to_timestamp({int(v) / 1000.0})" if isinstance(v, (int, float)) else "'" + str(v).replace("'", "''") + "'"
    if kind == "boolean":
        return "true" if v else "false"
    if isinstance(v, (int, float)):
        return repr(v)
    return "'" + str(v).replace("'", "''") + "'"


with tempfile.NamedTemporaryFile("w", suffix=".sql", delete=False) as f:
    f.write("begin;\n")
    for t in order:
        cols = [r[1] for r in db.execute(f'pragma table_info("{t}")')]
        n = 0
        for row in db.execute(f'select * from "{t}"'):
            vals = ", ".join(lit(v, types[(t, c)]) for c, v in zip(cols, row))
            f.write(f'insert into "{t}" ({", ".join(chr(34) + c + chr(34) for c in cols)}) values ({vals});\n')
            n += 1
        print(f"{t}: {n}")
    f.write("commit;\n")
psql(file=f.name)
print("copied")
