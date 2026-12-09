# TeleRadiVex Multipage Website

Static marketing site for TeleRadiVex — a teleradiology reporting company (MRI, CT, X-ray, ultrasound reads for hospitals and imaging centres, 24×7). Owned by Aaquib.

## Facts an agent must know

- **No build step.** Plain HTML + one CSS file + one JS file. No npm, no framework, no bundler. Edit files directly.
- **Live URL:** https://teleradivex.com/ (custom domain, apex + `www`, HTTPS enforced). `aaqshu.github.io/teleradivex/` 301s here.
- **Repo:** https://github.com/Aaqshu/teleradivex (branch `main`, GitHub Pages from root)
- **Deploy = `git push` to `main`.** Nothing else. Pages rebuilds in 30–60s. Never introduce a CI/build step.
- **SEO is domain-absolute:** canonical, `og:url`, `og:image`, sitemap and JSON-LD `@id`s all use `https://teleradivex.com/...`. Changing the domain means updating those in every page plus `sitemap.xml` and `robots.txt`.
- **All links and asset paths must still be relative** (`assets/css/styles.css`, `scans.html`); never leading-slash absolute paths (`/assets/...` or `href="/"`). Relative paths keep local preview and production identical.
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

Extra: `scan_to_report.html`, `global_reporting.html` (both `noindex, nofollow` — keep them out of search), and `404.html` (served automatically by GitHub Pages for unknown paths).

## SEO files

- `robots.txt` — allow all, points at the sitemap.
- `sitemap.xml` — the seven public pages; update `lastmod` when a page's content changes and add any new public page.
- `assets/images/og-image.jpg` — 1200×630 social preview used by every page's `og:image`/`twitter:image`.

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
