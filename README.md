# Chanted Mysteries of the Rosary

A static, installable guide to twenty mysteries, each with a Scripture excerpt, a recording, a Spotify link and a QR code. The four sets each have a playlist link. There are no build steps, API keys or tracking scripts.

## Run and publish

Run `python3 -m http.server 8000` from the repository and open http://localhost:8000/. On GitHub Pages, serve the root of main at https://mbaldwinsmith.github.io/rosary/. If moving the site, change the canonical and Open Graph URLs in index.html. Use HTTPS for installation outside localhost.

Select **Install guide** or use the browser’s install menu. Wait for **Ready offline**. After this, the readings, type, covers, navigation and codes work offline. The browser may evict stored data. Opening Spotify or using its player requires a connection. Embeds are loaded only when the player is opened. Playback and previews depend on Spotify and the browser.

## Maintenance and checks

- Edit the static chapters in index.html. Keep each track URL, data-song ID and QR code in sync. Each canvas stores a base64-encoded 33×33 QR matrix, packed in row order from the high bit with zero padding at the end. The renderer supplies the quiet zone.
- Bump the cache version in sw.js after changing any cached resource. List any new offline assets there. Close all tabs to let a waiting update activate.
- Check Chromium's Application panel for manifest and worker errors. Reload offline, verify the four images and 20 readings, scan each QR, then reconnect and open the players. Direct links work without JavaScript.
- Scripture excerpts from the public-domain World English Bible, Catholic Edition, with light punctuation and capitalisation edits. Local Lora subsets are distributed under the SIL Open Font License in assets/OFL.txt. Spotify recordings are hosted by Spotify and are outside this repository's licence.
