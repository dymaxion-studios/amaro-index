#!/usr/bin/env python3
"""Fetch a bottle image from the producer's page, cut out the background, and square it.

For each entry in scripts/bottle-sources.json:
  Optional per entry: `trim_bottom`, a fraction of the image height to cut off (a mirror reflection).
  1. take `image` if given, otherwise find the most bottle-like image on `page`
  2. remove the background (skipped when the file already has a transparent one)
  3. trim to the bottle, centre it on a transparent square, save an 800px WebP
  4. record the path and source page on the Amaro row

Usage: python scripts/bottle_images.py [--only "name fragment"] [--force] [--dry]
Needs: pip install "rembg[cpu]" pillow requests
"""
import argparse, io, json, re, sqlite3, sys, unicodedata
from pathlib import Path
from urllib.parse import urljoin

import requests
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SOURCES = ROOT / "scripts" / "bottle-sources.json"
OUT = ROOT / "frontend" / "public" / "bottles"
DB = ROOT / "backend" / "prisma" / "dev.db"
UA = {"User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126 Safari/537.36"}
SIZE, MARGIN = 800, 0.07
GOOD = ("bottle", "bottiglia", "bottiglie", "packshot", "pack", "product", "prodotto", "flasche", "bouteille", "70cl", "100cl", "1l")
BAD = ("logo", "icon", "banner", "hero", "cocktail", "social", "facebook", "instagram", "flag", "sprite", "favicon", "background", "bg-", "avatar", "award", "agegate", "age-gate", "age_gate", "cover", "slider", "share", "mobile", "retailer")
_session = None


def slug(name):
    s = unicodedata.normalize("NFKD", name).encode("ascii", "ignore").decode()
    return re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")


def get(url):
    """Some sites refuse a browser User-Agent and some refuse anything else, so try a few."""
    err = None
    for agent in (UA["User-Agent"], "curl/8.6.0", "Mozilla/5.0 (Macintosh; Intel Mac OS X 10.15; rv:127.0) Gecko/20100101 Firefox/127.0"):
        try:
            r = requests.get(url, headers={"User-Agent": agent, "Accept": "image/png,image/jpeg,image/*;q=0.9,text/html;q=0.8,*/*;q=0.5"}, timeout=30)
            r.raise_for_status()
            return r
        except Exception as e:
            err = e
    raise err


def candidates(page, name):
    """Image URLs on the page, most bottle-like file names first."""
    html = get(page).text
    urls = set(re.findall(r"""(?:src|data-src|data-lazy-src|href|content)=["']([^"']+\.(?:png|webp|jpe?g|avif)(?:\?[^"']*)?)["']""", html, re.I))
    for srcset in re.findall(r"""srcset=["']([^"']+)["']""", html, re.I):
        urls.update(part.strip().split(" ")[0] for part in srcset.split(","))
    urls.update(u.replace("\\/", "/") for u in re.findall(r"""https?:\\?/\\?/[^"'\s)]+?\.(?:png|webp|jpe?g)""", html, re.I))
    tokens = [t for t in slug(name).split("-") if len(t) > 3]
    scored = []
    for u in urls:
        low = u.lower()
        if not re.search(r"\.(png|webp|jpe?g|avif)", low):
            continue
        score = sum(3 for g in GOOD if g in low) + sum(2 for t in tokens if t in low) - sum(5 for b in BAD if b in low)
        score += 2 if ".png" in low or ".webp" in low else 0
        if score > 0:  # the file name has to suggest a bottle or carry the product's name
            scored.append((score, urljoin(page, u)))
    return [u for _, u in sorted(scored, reverse=True)]


def pick(page, name, tries=10):
    """Download the top candidates and keep the tallest reasonably large one."""
    best = None
    for url in candidates(page, name)[:tries]:
        try:
            raw = get(url).content
            im = Image.open(io.BytesIO(raw))
            w, h = im.size
        except Exception:
            continue
        if h < 350 or w < 90:
            continue
        ratio = h / w
        rank = (min(ratio, 4.0) if ratio >= 1.3 else 0) * 10 + min(h, 2000) / 400
        if best is None or rank > best[0]:
            best = (rank, url, raw)
    if not best or best[0] < 10:
        raise RuntimeError("no bottle-shaped image found on the page")
    return best[1], best[2]


def cut_out(raw):
    im = Image.open(io.BytesIO(raw)).convert("RGBA")
    alpha = im.getchannel("A")
    clear = sum(1 for v in alpha.resize((64, 64)).tobytes() if v < 16) / 4096
    if clear < 0.12:  # opaque background: remove it
        global _session
        from rembg import new_session, remove
        _session = _session or new_session("isnet-general-use")
        im = remove(im, session=_session, post_process_mask=True)
    return im


def square(im):
    box = im.getchannel("A").point(lambda v: 255 if v > 12 else 0).getbbox()
    if not box:
        raise RuntimeError("nothing left after background removal")
    im = im.crop(box)
    if im.height / im.width < 2.0:  # a lone bottle is tall; anything wider is a scene, a crop or has extras attached
        raise RuntimeError(f"cutout is not bottle-shaped ({im.width}x{im.height}); give a direct `image` URL of a packshot")
    inner = int(SIZE * (1 - 2 * MARGIN))
    scale = inner / max(im.size)
    im = im.resize((max(1, round(im.width * scale)), max(1, round(im.height * scale))), Image.LANCZOS)
    canvas = Image.new("RGBA", (SIZE, SIZE), (0, 0, 0, 0))
    canvas.paste(im, ((SIZE - im.width) // 2, (SIZE - im.height) // 2), im)
    return canvas


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--only")
    ap.add_argument("--force", action="store_true")
    ap.add_argument("--dry", action="store_true", help="find the image and report it, write nothing")
    args = ap.parse_args()
    db = sqlite3.connect(DB)
    OUT.mkdir(parents=True, exist_ok=True)
    ok = fail = 0
    for src in json.loads(SOURCES.read_text()):
        name = src["name"]
        if args.only and args.only.lower() not in name.lower():
            continue
        row = db.execute("select id from Amaro where name = ?", (name,)).fetchone()
        if not row:
            print(f"SKIP  {name}: not in the catalog"); fail += 1; continue
        dest = OUT / f"{slug(name)}.webp"
        if dest.exists() and not args.force and not args.dry:
            ok += 1; continue
        try:
            if src.get("image"):
                url, raw = src["image"], get(src["image"]).content
            else:
                url, raw = pick(src["page"], name)
            if args.dry:
                print(f"FOUND {name}: {url}"); ok += 1; continue
            im = cut_out(raw)
            if src.get("trim_bottom"):  # fraction of the height to drop, for a reflection under the bottle
                im = im.crop((0, 0, im.width, round(im.height * (1 - src["trim_bottom"]))))
            square(im).save(dest, "WEBP", quality=88, method=6)
            db.execute("update Amaro set imageUrl = ?, imageSource = ? where id = ?", (f"/bottles/{dest.name}", src.get("page") or url, row[0]))
            db.commit()
            print(f"OK    {name}  <- {url}"); ok += 1
        except Exception as e:  # keep going; one bad page should not stop the batch
            print(f"FAIL  {name}: {e}"); fail += 1
    print(f"{ok} done, {fail} failed")


if __name__ == "__main__":
    sys.exit(main())
