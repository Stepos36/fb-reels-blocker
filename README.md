# fb-reels-blocker

Tampermonkey userscript that strips Reels, Meta AI widgets, Video/Gaming nav buttons, and post action panels from Facebook.

---

## What it removes

| Target | How it's identified |
|---|---|
| Reels (feed + pages) | `aria-label`, `data-ft` JSON, `/reels` hrefs, text labels |
| Meta AI widgets | Image fingerprints (`gen-ai-ring`, asset hash), SVG `aria-label` |
| Video nav button | `aria-label="Video"`, `href="/watch"` |
| Gaming nav button | `aria-label="Gaming"`, `href="/gaming"` |
| Post action panels | Container holding both the `⋯` menu and any injected `.hidepostlink` overlay |
| `/reels`, `/watch`, `/gaming` pages | Redirected to home on navigation |

---

## Install

1. Install [Tampermonkey](https://www.tampermonkey.net/) for your browser.
2. Go to **Dashboard → Scripts → +** (or click the extension icon → Create a new script).
3. Paste the full contents of `fb-reels-blocker.user.js` into the editor, replacing everything that's already there.
4. Save with **Ctrl+S**.
5. Visit facebook.com — blocked elements are removed automatically.

---

## Deploy to GitHub

```bash
git clone https://github.com/YOUR_USERNAME/fb-reels-blocker.git
cd fb-reels-blocker
```

Place files so the repo root looks like this:

```
fb-reels-blocker/
├── fb-reels-blocker.user.js
└── README.md
```

```bash
git add .
git commit -m "initial commit"
git push origin main
```

Once pushed, the raw script URL will be:

```
https://raw.githubusercontent.com/YOUR_USERNAME/fb-reels-blocker/main/fb-reels-blocker.user.js
```

Anyone can install it by opening that URL directly in a browser with Tampermonkey active — Tampermonkey will intercept `.user.js` URLs and offer to install automatically.

---

## Configuration

All toggles are at the top of the script:

| Variable | Default | Effect |
|---|---|---|
| `INTERVAL_MS` | `800` | How often (ms) the script polls the DOM for new elements |
| `LOG` | `false` | Set `true` to log every removal to the browser console |

### Adding or removing block targets

Each category has a corresponding array near the top:

- **`ARIA_BLOCK`** — regex list matched against `aria-label` attributes.
- **`TEXT_BLOCK`** — regex list matched against short text content in `<span>` / heading elements.
- **`HREF_BLOCK`** — regex list matched against `href` attributes on `<a>` tags.
- **`META_AI_IMG`** — regex list matched against `src` / `xlink:href` on images and SVGs specific to Meta AI widgets.

Add or remove a pattern from any of these arrays to control what gets blocked.

---

## Troubleshooting

**Elements reappearing.** Facebook deploys DOM changes frequently. Enable `LOG = true`, reload, and check the console. If nothing is logging for a particular element, inspect it in DevTools and add the relevant identifier to the appropriate array.

**Page redirects not firing.** The `interceptNavigation()` function only matches paths starting with `/reels`, `/watch`, or `/gaming`. If Facebook routes these differently in your region, update the regex in that function.

**Post action panel not removed.** This targets elements that contain both the native `⋯` button (`aria-label="Actions for this post"`) and an injected `<a class="hidepostlink">`. If another extension injects a different class or structure, update `cleanPostPanels()` accordingly.

---

## License

MIT
