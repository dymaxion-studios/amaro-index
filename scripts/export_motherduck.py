#!/usr/bin/env python3
"""Copy the Amaro Index catalog from Postgres into MotherDuck.

Reads the Postgres database with DuckDB's postgres extension and replaces the
tables in a MotherDuck database. Each run is a full refresh inside one
transaction, so the MotherDuck copy is never left half written.

  MOTHERDUCK_TOKEN=... python3 scripts/export_motherduck.py

Source: DATABASE_URL_UNPOOLED, then DATABASE_URL, then the local dev database.
Target: the MotherDuck database named by MOTHERDUCK_DATABASE (default
amaro_index). Pass --dry-run to write to a local DuckDB file instead, which
needs no token.

Only public catalog data is exported. Accounts and pending or rejected
submissions stay in Postgres.
"""
import argparse
import json
import os
import sys
from pathlib import Path

import duckdb

ROOT = Path(__file__).resolve().parent.parent
LOCAL_PG = "postgresql://amaro@127.0.0.1:54329/amaro"

# Postgres table -> MotherDuck table. Copied whole.
TABLES = {
    "Amaro": "amaros",
    "Manufacturer": "manufacturers",
    "Location": "locations",
    "AmaroManufacturer": "amaro_manufacturers",
    "AmaroLocation": "amaro_locations",
    "StyleCategory": "style_categories",
    "FlavorDescriptor": "flavor_descriptors",
    "StyleFlavorIntensity": "style_flavor_intensities",
    "FlavorProfile": "flavor_profiles",
    "TastingNote": "tasting_notes",
    "Reviewer": "reviewers",
}


def load_env_file():
    """Pick up backend/.env for local runs without adding a dependency."""
    env = ROOT / "backend" / ".env"
    if not env.exists():
        return
    for line in env.read_text().splitlines():
        line = line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, value = line.split("=", 1)
        os.environ.setdefault(key.strip(), value.strip().strip('"').strip("'"))


def main():
    parser = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    parser.add_argument("--dry-run", metavar="FILE", nargs="?", const="amaro_index.duckdb",
                        help="write to a local DuckDB file instead of MotherDuck")
    args = parser.parse_args()

    load_env_file()
    pg_url = (os.environ.get("DATABASE_URL_UNPOOLED")
              or os.environ.get("DATABASE_URL") or LOCAL_PG)
    database = os.environ.get("MOTHERDUCK_DATABASE", "amaro_index")

    if args.dry_run:
        con = duckdb.connect(args.dry_run)
        target = f"local file {args.dry_run}"
    else:
        if not os.environ.get("MOTHERDUCK_TOKEN") and not os.environ.get("motherduck_token"):
            sys.exit("MOTHERDUCK_TOKEN is not set. Create a token in MotherDuck settings, "
                     "or use --dry-run to write a local file.")
        con = duckdb.connect("md:")
        con.execute(f'CREATE DATABASE IF NOT EXISTS "{database}"')
        con.execute(f'USE "{database}"')
        target = f"MotherDuck database {database}"

    con.execute("INSTALL postgres")
    con.execute("LOAD postgres")
    # ATTACH takes no bound parameters, so the URL goes in as a quoted literal.
    quoted_url = pg_url.replace("'", "''")
    con.execute(f"ATTACH '{quoted_url}' AS pg (TYPE postgres, READ_ONLY)")

    histories = json.loads((ROOT / "frontend/src/data/histories.json").read_text())
    history_rows = [
        (name, h["history"], h.get("curios", []),
         [{"title": s["title"], "url": s["url"]} for s in h.get("sources", [])])
        for name, h in histories.items()
    ]
    bars_path = str(ROOT / "frontend/src/data/bars.json")

    counts = {}
    con.execute("BEGIN")
    try:
        for source, dest in TABLES.items():
            con.execute(f'CREATE OR REPLACE TABLE {dest} AS SELECT * FROM pg.public."{source}"')

        # Recipes: approved only, and only the links that belong to them.
        con.execute("""CREATE OR REPLACE TABLE recipes AS
            SELECT * EXCLUDE (status) FROM pg.public."Recipe" WHERE status = 'approved'""")
        con.execute("""CREATE OR REPLACE TABLE recipe_amaros AS
            SELECT ra.* FROM pg.public."RecipeAmaro" ra
            WHERE ra."recipeId" IN (SELECT id FROM recipes)""")

        # Data that lives in the repo as JSON, not in Postgres.
        con.execute("""CREATE OR REPLACE TABLE bottle_histories (
            amaro_name VARCHAR, history VARCHAR, curios VARCHAR[],
            sources STRUCT(title VARCHAR, url VARCHAR)[])""")
        con.executemany("INSERT INTO bottle_histories VALUES (?, ?, ?, ?)", history_rows)
        con.execute("CREATE OR REPLACE TABLE bars AS SELECT * FROM read_json_auto(?)", [bars_path])

        con.execute("""CREATE OR REPLACE TABLE export_log AS
            SELECT now() AS exported_at""")

        for dest in [*TABLES.values(), "recipes", "recipe_amaros", "bottle_histories", "bars"]:
            counts[dest] = con.execute(f"SELECT count(*) FROM {dest}").fetchone()[0]
        if counts["amaros"] == 0:
            raise RuntimeError("source has no bottles; refusing to replace the export")
        con.execute("COMMIT")
    except Exception:
        con.execute("ROLLBACK")
        raise

    print(f"Exported to {target}:")
    for dest, n in counts.items():
        print(f"  {dest:28} {n}")


if __name__ == "__main__":
    main()
