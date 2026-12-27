#!/usr/bin/env python3
"""Join the app into one offline file, dist/Pingala-Shodhana.html.  Run: python3 tools/build_offline.py"""
import base64, pathlib, re
R = pathlib.Path(__file__).resolve().parent.parent
rd = lambda p: (R / p).read_text(encoding="utf-8")
h = rd("index.html")
css = re.sub(r"url\(\.\./(fonts/[^)]+\.woff2)\)", lambda m: "url(data:font/woff2;base64," + base64.b64encode((R / "app" / m[1]).read_bytes()).decode() + ")", rd("app/css/app.css"))
h = re.sub(r'<link rel="stylesheet" href="app/css/app\.css[^>]*>', lambda m: "<style>" + css + "</style>", h)
js = lambda p: "<script>" + rd(p).replace("</script", "<\\/script") + "</script>"
h = h.replace('<script src="data/metres.js', "@@KOSHA@@\n" + '<script src="data/metres.js', 1)
h = re.sub(r'<script src="((?:app|data)/[^"?]+)[^>]*></script>', lambda m: js(m[1]), h)
h = h.replace("@@KOSHA@@", js("data/kosha.js"))
h = h.replace("<title>", "<!-- One-file offline build of github.com/drsathyambolli/pingala-shodhana. MIT licence, (c) Dr Sathyam Bolli. Fonts: SIL Open Font License 1.1. -->\n<title>", 1)
assert not re.search(r'<script src=|<link rel="stylesheet"|url\(\.\.', h)
(R / "dist").mkdir(exist_ok=True)
(R / "dist/Pingala-Shodhana.html").write_text(h, encoding="utf-8", newline="\n")
print("dist/Pingala-Shodhana.html", len(h) // 1024, "KB")
