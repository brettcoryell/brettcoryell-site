# idm-build: the writing section generator

Turns *In Defense of Management* essays into static pages for this site. It runs on Brett's Mac, not on Vercel: its output is committed, and Vercel still serves plain files with no build step (exception approved by Brett on 5 December 2026).

## Publishing an essay

1. In `~/Code/in-defense-of-management`, move the essay to `essays/published/<slug>.md` and commit it. Its figures go in `figures/<slug>/`.
2. Here, run:

   ```bash
   cd tools/idm-build && npm install && npm run publish-writing
   ```

3. Preview with `node serve.mjs` (http://localhost:4242, clean URLs like Vercel), then commit the changed files. Merging to `master` deploys.

The first time an essay is published, also add "Writing" (`/writing`) to the nav and footer in `index.html`. The generated pages add it to their own nav automatically.

## What it reads and writes

| Reads (in-defense-of-management) | Writes (this repo) |
|---|---|
| `design-system/components/bundle.js`: maps, mark, dimension drawings, rendered to SVG unchanged | `map.html` → `/map` |
| `design-system/tokens.json` | `css/writing-tokens.css` |
| `design-system/Framework.md`: dimension names, disciplines, definitions | `writing/index.html`, `writing/<slug>.html` |
| `essays/published/*.md`, `figures/<slug>/*` | `writing/og/<slug>.png` (share images), `writing/figures/<slug>/*` |

The generator owns those output files and rewrites them on every run; don't edit them by hand. Hand-written: `css/writing.css` (layout) and `js/idm-map.js` (cell clicks). `IDM_REPO=/path` points it at another copy of the writing repo.

## Essay format

Front matter as in `docs/TOOLBOX-ESSAY-TEMPLATE.md`: `title`, `summary`, `dimension`, `discipline`, `date` (YYYY-MM-DD) are required; `also_used_in` and `quote` are optional. The dimension and discipline must match `Framework.md` exactly, or the build stops. With `quote`, the share image is the quote card; without it, the title card.

Text before the first `## ` heading is the opening. Each `## Heading` becomes a labelled row. A figure is a fenced block:

````
```figure
src: run-chart.svg          # file in figures/<slug>/
alt: What the chart shows   # required
advice: One italic line of advice.
source: Optional small source note.
wide: true                  # optional: run under the label column too
```
````

## Newsletter (Kit)

```bash
npm run newsletter -- <slug> --issue 3 --date 2026-12-12   # one issue
npm run newsletter -- --welcome                            # the welcome email skeleton
```

Writes the email images to this site's `email/` (commit and deploy them before sending) and the HTML to `in-defense-of-management/newsletter/`. How to send is in that folder's README. Email styles are inline, with colours resolved from `tokens.json`; SVG figures become 2× PNGs because most mail clients do not show SVG.

## Checking templates without a real essay

`npm run preview-fixture` (then `node newsletter.mjs --fixture <slug> --issue 1 --date 2026-12-12` or `--fixture --welcome`) builds the placeholder essays in `fixtures/` into `.preview/` (ignored by git), never into the site. Serve it with `node serve.mjs .preview 4243`.

Share images are captured by the installed Google Chrome through `playwright-core`.
