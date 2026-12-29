#!/usr/bin/env python3
"""Add lat/lon to frontend/src/data/bars.json using OpenStreetMap's Nominatim.

Tries the street address first and falls back to the city, marking which was used
in `located` ("address" or "city"). Needs `pip install requests`. One request a second, per Nominatim's usage policy.
"""
import json, time
from pathlib import Path

import requests

FILE = Path(__file__).resolve().parent.parent / "frontend" / "src" / "data" / "bars.json"


def lookup(q):
    r = requests.get("https://nominatim.openstreetmap.org/search", params={"q": q, "format": "json", "limit": 1}, headers={"User-Agent": "amaro-index-bars-guide/1.0"}, timeout=20)
    r.raise_for_status()
    hits = r.json()
    time.sleep(1.1)
    return (round(float(hits[0]["lat"]), 5), round(float(hits[0]["lon"]), 5)) if hits else None


bars = json.loads(FILE.read_text())
for b in bars:
    if b.get("lat") is not None:
        continue
    place = ", ".join(x for x in (b["city"], b.get("region"), b["country"]) if x)
    hit = how = None
    if b.get("address"):
        addr = b["address"] if b["city"].lower() in b["address"].lower() else f'{b["address"]}, {place}'
        hit, how = lookup(addr), "address"
    if not hit:
        hit, how = lookup(place), "city"
    if hit:
        b["lat"], b["lon"], b["located"] = hit[0], hit[1], how
    print(f'{how if hit else "MISSING":8} {b["name"]} ({b["city"]}) {hit}')
FILE.write_text(json.dumps(bars, indent=2, ensure_ascii=False) + "\n")
