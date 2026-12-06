# Model portfolio, four layouts (2026)

- `a.html`: white landscape book (1920×1358), the first portfolio's template.
- `b.html`: black A4 (1240×1754), the template the client sent.
- `c.html`: editorial, warm paper, Bodoni Moda (1600×2000).
- `d.html`: Swiss index, Inter + IBM Plex Mono, 16:9 for screens (1920×1080).
- `e.html`: gallery, warm graphite, Instrument Serif, 4:5 for phones (1080×1350); replaced `d` as the client's fourth option.

`layout.js` frames every photo cell from `meta.js` (head and body boxes from segmentation) so heads are never cut; `node check.js <dir>` lists any cell where the head is cut.

Photos are the developed RAWs (`scripts/model_raw_develop.py`), resized to 2000 px into `img/<frame>.jpg`
next to the HTML; fonts sit in `../fonts/`. Render: `node render.js $PWD/c.html c.pdf shots 1600 2000`.

Current set (client's request: white or black only): `a.html` white book, `b.html` black A4,
`c2.html` white Swiss grid 4:5 (1600×2000), `d2.html` black film 16:9 (1920×1080). Wall marks were removed
first with `scripts/model_remove_spots.py`.
`b2.html`: the black A4 template again with a different photo selection.
`ads.html`: five 1080×1920 story ad concepts (comp card, digitals, face, diptych, range; no slogans); text kept inside the Meta Stories safe zone.
`ads2.html`: five story cards in the client's own ad style (photo on top, light panel, bold headline, outlined facts, Book via DM).
