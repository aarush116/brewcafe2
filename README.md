# Brewn Café — website

A hand-built, single-page website for **Brewn Café**, 276/3 Vishnupuri, Purana Kanpur, Kanpur 208002 — the specialty-coffee café at Company Bagh Chauraha.

No frameworks, no build step, no dependencies. Open `index.html` and it runs.

```
brewn-cafe/
├── index.html                 all content & markup
├── robots.txt
├── assets/
│   ├── css/styles.css         design system + layout
│   ├── js/main.js             nav, open/closed clock, filters, lightbox, carousel, marquee
│   ├── img/                   18 photographs from the café's Google listing
│   └── video/
│       ├── hero-loop.mp4      12s silent interior loop for the hero (1920×1080)
│       ├── brewn-reel.mp4     34s vertical reel (1080×1350)
│       └── *-poster.jpg       poster frames
└── tools/build-reel.py        regenerates both videos from the photos with ffmpeg
```

## Run it

- **Simplest:** double-click `index.html`.
- **Local server** (recommended, so the map iframe and video behave like production):

  ```powershell
  cd brewn-cafe
  python -m http.server 8123
  # then open http://127.0.0.1:8123
  ```

- **Deploy:** drag the `brewn-cafe` folder into Netlify Drop, or push it to GitHub Pages / Vercel. Nothing needs compiling. Once a domain exists, add a `Sitemap:` line to `robots.txt`.

## Where the content came from

Everything factual is from the café's public listings (Google Business profile, EazyDiner, Novovibe), read on 12 Dec 2026:

| Fact | Value used |
| --- | --- |
| Name | Brewn Café ("Brewn Cafe") |
| Address | 276/3, Vishnupuri, Purana Kanpur, Kanpur, UP 208002 (also listed 3/13-A, Vishnupuri, Company Bagh Chauraha) |
| Coordinates | 26.4911452, 80.3164134 |
| Rating | 4.4 ★ from 293 Google reviews |
| Hours | 11:00 AM – 12:00 AM, all seven days |
| Average bill | ₹800 for two (range ₹400–₹1,400) |
| Cuisines | Café, Italian, Pan Asian, North Eastern specials |
| Amenities | AC, valet parking, takeaway, outdoor smoking area, kids allowed, live sports, wheelchair accessible |
| Instagram | [@brewn.cafe](https://www.instagram.com/brewn.cafe/) |

**Menu:** the café publishes its menu as photos, not text, so the "What to order" section lists dishes that are actually referenced in its listings and guest reviews (specialty coffee, shakes, dessert case, gelafi mushroom kebabs, Italian/Pan-Asian/North Eastern plates). No prices are invented — only the published ₹800-for-two average. Swap in the real card when the owner provides it.

**Phone:** no number is published on the listing, so the site links to "Call via Google listing" rather than inventing one.

## Media notes

- **Photos** are the café's own Google Business photos, taken from the public listing's image mirrors (EazyDiner and Novovibe both index the Google gallery). They remain the property of their owners.
- **Videos:** Google listings don't expose downloadable video files, so both videos are cut *from* the listing photos with ffmpeg — a slow-zoom hero loop and a 34-second reel. Replace them with the café's own footage when available.
- The footer states plainly that this is not an official website. Get the owner's permission before publishing.

## Editing guide

| Change | Where |
| --- | --- |
| Hours text in the table / status logic | `.hours` list in `index.html`, and `OPEN_HOUR` / `CLOSE_HOUR` in `assets/js/main.js` |
| Open/closed clock | `renderStatus()` in `main.js` — uses `Asia/Kolkata` time |
| Address, Instagram, Google links | search for `maps/dir`, `instagram.com/brewn.cafe` in `index.html` |
| Menu cards | the `.dish-grid` block in `index.html` (`data-cat` = `coffee` / `kitchen` / `sweet`) |
| Reviews | the `.review` articles; keep them verbatim and attributed |
| Gallery | `.shot` buttons — `data-full` is the large image, `<img alt>` is the caption |
| Colours, type, spacing | CSS custom properties at the top of `styles.css` |

## Rebuilding the videos

With ffmpeg on the PATH:

```powershell
python tools/build-reel.py
```

It re-reads `assets/img`, writes `assets/video/brewn-reel.mp4` and `hero-loop.mp4` and refreshes the poster frames.
