#!/usr/bin/env python3
"""Gera dist/table-to-csv-<versao>.zip pronto para a Chrome Web Store."""
import json
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
FILES = ["manifest.json", "background.js", "content.js"]
DIRS = ["icons"]

manifest = json.loads((ROOT / "manifest.json").read_text(encoding="utf-8"))
version = manifest["version"]

paths = [ROOT / f for f in FILES]
for d in DIRS:
    paths += sorted(p for p in (ROOT / d).rglob("*") if p.is_file())

missing = [p for p in paths if not p.exists()]
if missing:
    raise SystemExit(f"Arquivos ausentes: {[str(p.relative_to(ROOT)) for p in missing]}")

dist = ROOT / "dist"
dist.mkdir(exist_ok=True)
out = dist / f"table-to-csv-{version}.zip"
with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED) as z:
    for p in paths:
        z.write(p, p.relative_to(ROOT).as_posix())
        print("+", p.relative_to(ROOT).as_posix())
print(f"\nGerado: {out.relative_to(ROOT)}")
