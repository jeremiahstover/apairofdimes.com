# apairofdimes.com

A Pair of Dimes, a comic strip in which two dimes work out how the world works. Each strip has its own page at its three-character code, such as `/NHV`, with an archive and an RSS feed.

![The home page of apairofdimes.com](screenshot.webp)

## Files

- `.nojekyll` - tells GitHub Pages to serve the files as they are.
- `CNAME` - the custom domain for GitHub Pages.
- `css/style.css`
- `codes.json` - each strip's code and date.
- `js/strips.js` - the header's code box, the Random link, `404.html`'s redirects from `/nhv` and `/20261226` to `/NHV`, and showing strips once their day comes.
- `404.html` - the page for an address that doesn't exist.
- `favicon.svg` - the tab icon.
- `feed.xml` - the RSS feed, written by `.github/workflows/feed.yml` from `.github/feed/all.xml`.
- `index.html` - the page.
- `<code>.html` - one page per strip, served at `/<code>`.
- `strips/<date>/` - the strips' first addresses, which redirect to the codes.
- `archive/` - the archive page.
- Images: `img/logo.png`, `img/parchment-speckle.jpg`, `img/strips/2026-02-19.png`.

## Serving

GitHub Pages serves the files as they are, on the domain in `CNAME`.

## Upcoming strips

Strips are published ahead of their dates, and each is hidden until its day in New York. The pages do this in the reader's browser. A feed reader runs no scripts, so a daily workflow adds each strip to `feed.xml` instead. The upcoming strips are still in this public repo, in the pages' source and at their image addresses.
