<h1 align="center">Chanted Mysteries of the Rosary</h1>

<p align="center"><em>A verse of Scripture, a sacred song, a little silence before each decade.</em></p>

<p align="center">
  <a href="https://mbaldwinsmith.github.io/rosary/"><img alt="Rosary · 20 mysteries" src="https://img.shields.io/badge/Rosary-20%20mysteries-17466C"></a>
  <a href="#listening"><img alt="Spotify · 20 recordings" src="https://img.shields.io/badge/Spotify-20%20recordings-006360"></a>
  <a href="#offline"><img alt="PWA · offline guide" src="https://img.shields.io/badge/PWA-offline%20guide-882C44"></a>
  <a href="LICENSE"><img alt="Licence · MIT" src="https://img.shields.io/badge/licence-MIT-235A40"></a>
</p>

<p align="center">
  <a href="https://mbaldwinsmith.github.io/rosary/#s0"><img width="23%" src="assets/1.webp" alt="Joyful Mysteries — Mary holding the infant Jesus"></a>
  <a href="https://mbaldwinsmith.github.io/rosary/#s1"><img width="23%" src="assets/2.webp" alt="Luminous Mysteries — a chalice, bread and grapes"></a>
  <a href="https://mbaldwinsmith.github.io/rosary/#s2"><img width="23%" src="assets/3.webp" alt="Sorrowful Mysteries — the Cross and crown of thorns"></a>
  <a href="https://mbaldwinsmith.github.io/rosary/#s3"><img width="23%" src="assets/4.webp" alt="Glorious Mysteries — a golden crown above a white rose"></a>
</p>

<p align="center"><strong><a href="https://mbaldwinsmith.github.io/rosary/">Open the Rosary</a></strong></p>

Contemplate the life of Christ through the eyes of his mother. Each mystery pairs a short Scripture reading with a recording in English, drawing on Orthodox chant, Anglican psalmody and Catholic hymnody.

Select any of the twenty Scripture references to open that verse in [Empyreum](https://www.empyreum.live/) in a new tab. The guide keeps your place and its original Catholic Edition excerpts. Empyreum opens the WEB British text in context.

## Choose a set

- [**Joyful · The Hidden God**](https://mbaldwinsmith.github.io/rosary/#s0) — From the Annunciation to the finding of Jesus in the Temple.
- [**Luminous · The Lord of the Feast**](https://mbaldwinsmith.github.io/rosary/#s1) — From the waters of the Jordan to the table of the Last Supper.
- [**Sorrowful · The Cruciform King**](https://mbaldwinsmith.github.io/rosary/#s2) — From the garden of Gethsemane to the foot of the Cross.
- [**Glorious · The Radiant Garden**](https://mbaldwinsmith.github.io/rosary/#s3) — From the empty tomb to the Queen of Heaven.

## Listening

Read the verse slowly. Tap **▶** beside the song to open the Spotify player. When the last note fades, close the player with **×** and take up your beads.

Each set has a playlist. You can also scan a QR code to open a single recording or the whole set on another device.

## Offline

Choose **Install guide** and wait for **Ready offline**. The readings, artwork and QR codes travel with you. Spotify needs an internet connection and may offer previews. Players load only when opened.

<details>
<summary><strong>Running and maintaining the guide</strong></summary>

Serve the repository root with `python3 -m http.server 8000` and open [localhost:8000](http://localhost:8000/). No build step or API key is needed.

GitHub Pages serves the root of `main`. If you move the guide, use HTTPS and update the canonical and Open Graph URLs in [index.html](index.html).

- Keep each track URL, `data-song` ID and QR code in sync. Each `data-bits` value encodes a 33 × 33 QR matrix in Base64, packed row by row, high bit first, with zero padding at the end. [app.js](app.js) adds the quiet zone.
- Update the asset list and bump the cache version in [sw.js](sw.js) when cached files change. Close all open copies of the guide before testing the update.
- Check installation, reload offline, scan the 24 codes and test the players after reconnecting.

</details>

---

Scripture excerpts from the [World English Bible, Catholic Edition](https://ebible.org/eng-web-c/) are lightly punctuated and capitalised for reading aloud. The guide uses [Lora](assets/OFL.txt) under the SIL Open Font License. The [MIT licence](LICENSE) covers the code. Spotify recordings remain with their respective rights holders.
