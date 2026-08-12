# GlyphTrace

GlyphTrace is a private, browser-based hidden text inspector. It scans pasted text for observable Unicode and formatting signals without uploading the content.

## Supported checks

- Zero-width, invisible, tag and variation characters
- Mixed-script homoglyph patterns (Latin, Cyrillic and Greek)
- Unusual Unicode whitespace
- Bidirectional control characters
- NFC / NFKC normalization differences
- Experimental two-symbol zero-width binary payload decoding

GlyphTrace does **not** claim to identify every AI-generated text or every provider-specific statistical watermark. A clean result only means that no supported text-layer signal was found.

## Search and social metadata

The app ships with localized titles and descriptions, canonical and `hreflang` links, Open Graph and Twitter cards, Schema.org `WebApplication` structured data, a web manifest, favicon, and crawler rules. English is canonical at `/`; the crawlable Chinese version uses `/?lang=zh`.

On first visit, the interface follows the browser's preferred language. An explicit `?lang=en` or `?lang=zh` URL takes priority, and manual language changes update the URL so the choice survives refreshes.

Canonical and social URLs resolve from the current origin at runtime. The static fallback metadata and sitemap use the production GitHub Pages URL so search and social crawlers receive absolute URLs before JavaScript runs.

## Local development

```bash
npm install
npm run dev
```

Run the checks with:

```bash
npm test
npm run build
```

## Deploy to GitHub Pages

The production build uses the `/GlyphTrace/` base path required by this repository's GitHub Pages URL.

```bash
npm run deploy
```

The command builds the app and publishes `dist/` to the `gh-pages` branch. The public site is available at `https://aiomni.github.io/GlyphTrace/` after GitHub finishes the Pages deployment.
