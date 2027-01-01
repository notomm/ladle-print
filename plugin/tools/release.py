# SPDX-FileCopyrightText: 2027 the Kitchen Suite contributors
# SPDX-License-Identifier: GPL-3.0-or-later
"""Makes the zip for a GitHub Release, next to the plug-in's folder, and prints the entry for kitchen-suite's plugins-registry.json.   python tools/release.py"""
import hashlib, json, zipfile
from pathlib import Path
here = Path(__file__).resolve().parent.parent; p = json.loads((here / "plugin.json").read_text("utf-8")); out = here.parent.parent / f"{p['id']}.zip"
F = [(f, f.relative_to(b).as_posix()) for b, G in ((here, ("plugin.json", "*.js", "*.wasm", "*.icc", "*.md", "*-LICENSE.txt", "fonts/**/*", "hyph/*")), (here.parent, ("README.md", "LICENSE", "docs/*.pdf"))) for g in G for f in sorted(b.glob(g)) if f.is_file()]
with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED, compresslevel=9) as z:
    for f, n in F: z.write(f, n)
e = {k: p[k] for k in ("id", "name", "description", "author", "version", "repository", "min_app_version")}; e["app"] = "ladle"; e["download"] = f"https://github.com/{p['repository']}/releases/download/v{p['version']}/{out.name}"; e["sha256"] = hashlib.sha256(out.read_bytes()).hexdigest()
print(out, f"{out.stat().st_size / 1e6:.1f} MB, {len(F)} files"); print(json.dumps(e, indent=2, ensure_ascii=False))
