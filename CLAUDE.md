# TeleRadiVex Multipage Website

Static marketing site for TeleRadiVex — a teleradiology reporting company (MRI, CT, X-ray, ultrasound reads for hospitals and imaging centres, 24×7). Owned by Aaquib.

## Facts an agent must know

- **No build step.** Plain HTML + one CSS file + one JS file. No npm, no framework, no bundler. Edit files directly.
- **Live URL:** https://aaqshu.github.io/teleradivex/
- **Repo:** https://github.com/Aaqshu/teleradivex (branch `main`, GitHub Pages from root)
- **Deploy = `git push` to `main`.** Nothing else. Pages rebuilds in 30–60s. Never introduce a CI/build step.
- **Hosted at a subpath** (`/teleradivex/`), so **all links and asset paths must be relative** (`assets/css/styles.css`, `scans.html`). Never use leading-slash absolute paths (`/assets/...` or `href="/"`) — they break in production while still looking fine locally.
- **Copy source of truth:** `TeleRadiVex-Website-Content.txt`. Approved wording lives there; do not invent medical claims, certification names, turnaround SLAs, client counts, or phone numbers that are not in it.

## Pages

| File | Page |
|---|---|
| `index.html` | Home |
| `scans.html` | Scans we read (modalities) |
| `why-us.html` | Why TeleRadiVex |
| `how-it-works.html` | Scan to report workflow |
| `faq.html` | FAQ |
| `careers.html` | Careers |
| `contact.html` | Contact |

Extra: `scan_to_report.html`, `global_reporting.html`.

## Structure

- `assets/css/styles.css` — single stylesheet, ~60 KB, design tokens in `:root` (brand blue/teal, navy, amber accents). All styling changes go here, not inline.
- `assets/js/main.js` — nav toggle, scroll-reveal (`.reveal` → `.is-in` via IntersectionObserver), counters, smooth anchor scroll.
- `assets/images/` — JPGs, credits in `assets/images/CREDITS.md`. Favicons: `assets/favicon.ico`, `assets/favicon-16.png`, `assets/favicon-32.png`, `assets/favicon-192.png`, `assets/apple-touch-icon.png` (generated from `logo-mark.png`).

## Conventions

- Each page duplicates the header/footer markup. When changing nav or footer, **edit every HTML file** — there is no templating.
- Scroll-reveal elements need class `reveal`; they start at `opacity:0` and are made visible by `main.js`. Do not nest reveal wrappers inside reveal wrappers (second one may never fire).
- Keep the existing class naming (`stat`, `card`, `hero`, `reveal`, `wrap`, `eyebrow`, etc.). Don't rename for style.
- Accessibility already in place: skip link, `aria-*` on nav, alt text on images. Preserve it.
- Mobile breakpoints exist — always check 390px width after layout changes.

## Git

```
git add -A && git -c user.name="Aaqshu" -c user.email="aaquib4u@gmail.com" commit -m "<msg>" && git push
```

Do not commit `.DS_Store`.
