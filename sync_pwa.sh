#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(dirname "$SCRIPT_DIR")"
SRC_HTML="$ROOT_DIR/ReiseCockpit.html"
DST_HTML="$SCRIPT_DIR/index.html"
SW_FILE="$SCRIPT_DIR/sw.js"

if [ ! -f "$SRC_HTML" ]; then
  echo "Fehler: $SRC_HTML nicht gefunden!" >&2
  exit 1
fi

echo "1. Synchronisiere ReiseCockpit.html -> ReiseCockpitPWA/index.html (inkl. iOS-PWA-Tags & Service Worker) ..."
python3 - "$SRC_HTML" "$DST_HTML" << 'PY'
import sys, pathlib

src_path = pathlib.Path(sys.argv[1])
dst_path = pathlib.Path(sys.argv[2])
html = src_path.read_text(encoding="utf-8")

pwa_head = """  <meta name="mobile-web-app-capable" content="yes">
  <meta name="apple-mobile-web-app-title" content="ReiseCockpit">
  <link rel="manifest" href="./manifest.json">
  <link rel="apple-touch-icon" sizes="180x180" href="./apple-touch-icon.png">
  <link rel="icon" type="image/png" sizes="192x192" href="./icon-192.png">
  <link rel="icon" type="image/svg+xml" href="./icon.svg">"""

anchor_head = '  <meta name="theme-color" content="#0284c7">'
if 'rel="manifest"' not in html:
    if anchor_head in html:
        html = html.replace(anchor_head, anchor_head + "\n" + pwa_head, 1)
    else:
        html = html.replace("</head>", pwa_head + "\n</head>", 1)

sw_snippet = """<script>
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
  window.addEventListener('load', function () {
    navigator.serviceWorker.register('./sw.js').catch(function () {});
  });
}
</script>
</body>"""

if "navigator.serviceWorker.register('./sw.js')" not in html:
    idx = html.rfind("</body>")
    if idx != -1:
        html = html[:idx] + sw_snippet + html[idx + len("</body>"):]

dst_path.write_text(html, encoding="utf-8")
PY

echo "2. Aktualisiere Service-Worker-Cache-Version ..."
STAMP="$(date +%Y%m%d%H%M%S)"
python3 - "$SW_FILE" "$STAMP" << 'PY'
import sys, re, pathlib
p = pathlib.Path(sys.argv[1])
stamp = sys.argv[2]
txt = p.read_text(encoding="utf-8")
txt = re.sub(r"const CACHE_NAME = 'reisecockpit-pwa-[^']+';", f"const CACHE_NAME = 'reisecockpit-pwa-{stamp}';", txt, count=1)
p.write_text(txt, encoding="utf-8")
PY

echo "Fertig! Der Ordner $SCRIPT_DIR ist bereit zum Hochladen (z. B. Netlify Drop, GitHub Pages, Cloudflare Pages)."
