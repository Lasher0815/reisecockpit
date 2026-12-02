# ReiseCockpit auf dem iPhone nutzen (Offline-PWA)

Dieser Ordner (`ReiseCockpitPWA/`) enthält das komplette, sofort startbereite Web-App-Paket für das iPhone (inkl. App-Icon, Web-Manifest und Offline-Service-Worker).

## Enthaltene Dateien
- `index.html` – ReiseCockpit (identisch zu `ReiseCockpit.html`, ergänzt um iOS-PWA-Meta-Tags & Service Worker)
- `manifest.json` – App-Name, Farben und Icons für den Home-Bildschirm
- `sw.js` – Offline-Service-Worker (cached die App sowie nach dem 1. Scan auch die OCR-Sprachdaten)
- `apple-touch-icon.png` (180×180), `icon-192.png`, `icon-512.png`, `icon.svg` – App-Symbole
- `sync_pwa.sh` – Aktualisiert `index.html` und `sw.js` nach späteren Änderungen an `ReiseCockpit.html`

---

## Schritt 1: Einmalig kostenlos per HTTPS bereitstellen

Wähle eine der drei einfachen Möglichkeiten:

### Option A: Netlify Drop (am schnellsten – 1 Minute)
1. Im Browser am PC [https://app.netlify.com/drop](https://app.netlify.com/drop) öffnen.
2. Den gesamten Ordner **`ReiseCockpitPWA`** einfach per Drag & Drop ins Fenster ziehen.
3. Du erhältst sofort eine feste `https://...netlify.app`-Adresse (kostenloses Netlify-Konto anlegen, damit die Seite dauerhaft online bleibt).

### Option B: GitHub Pages (kostenlos & dauerhaft)
1. Neues Repository bei GitHub anlegen (z. B. `reisecockpit`).
2. Alle Dateien aus `ReiseCockpitPWA/` (`index.html`, `manifest.json`, `sw.js`, `*.png`, `icon.svg`) hochladen.
3. Unter **Settings → Pages** als Quelle `Deploy from a branch` (`main` / `/root`) wählen.
4. Nach ca. 1 Minute ist die App unter `https://<dein-name>.github.io/reisecockpit/` erreichbar.

### Option C: Cloudflare Pages oder eigener Webspace mit HTTPS
- Einfach den Inhalt von `ReiseCockpitPWA/` in einen HTTPS-Ordner hochladen.

---

## Schritt 2: Auf dem iPhone als App installieren
1. Die HTTPS-Adresse auf dem iPhone in **Safari** öffnen *(wichtig: Safari nutzen, nicht Chrome)*.
2. Unten in Safari auf das **Teilen-Symbol** (`□↑`) tippen.
3. Nach unten scrollen und **„Zum Home-Bildschirm“** wählen → **„Hinzufügen“**.
4. ReiseCockpit über das neue Icon starten:
   - Läuft im **Vollbild ohne Browserleiste**.
   - Funktioniert nach dem ersten Öffnen **komplett offline** (z. B. im Ausland oder auf dem Boot).
   - **Tipp für OCR offline:** Einmal kurz bei bestehender Internetverbindung einen Beleg scannen, damit der Service Worker das OCR-Sprachpaket dauerhaft im Offline-Cache ablegt.

---

## Spätere Updates einspielen
Wenn `ReiseCockpit.html` geändert wurde, einfach im Terminal ausführen:
```bash
./ReiseCockpitPWA/sync_pwa.sh
```
Anschließend die aktualisierten Dateien aus `ReiseCockpitPWA/` erneut hochladen – Safari lädt beim nächsten Start mit Internet automatisch die neue Version (alle gespeicherten Reisedaten auf dem iPhone bleiben erhalten).
