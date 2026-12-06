// Generates the writing section of brettcoryell.com.
//
//   npm run publish-writing   essays from in-defense-of-management/essays/published → site root
//   npm run preview-fixture   the placeholder essay in fixtures/ → .preview/ (never the site)
//
// IDM_REPO overrides the location of the in-defense-of-management repo.
// Files this script owns (it rewrites or deletes them): map.html, writing/,
// css/writing-tokens.css. Everything else in the site is hand-written.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadDesignSystem, tokensCss } from './lib/idm.mjs';
import { readEssays } from './lib/essays.mjs';
import { mapPage, indexPage, articlePage, shareCard } from './lib/templates.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const siteRoot = path.resolve(here, '../..');
const idmRepo = process.env.IDM_REPO || path.join(os.homedir(), 'Code/in-defense-of-management');
const fixture = process.argv.includes('--fixture');

const essaysDir = fixture ? path.join(here, 'fixtures/essays') : path.join(idmRepo, 'essays/published');
const figuresDir = fixture ? path.join(here, 'fixtures/figures') : path.join(idmRepo, 'figures');
const out = fixture ? path.join(here, '.preview') : siteRoot;

const write = (rel, content) => {
  const f = path.join(out, rel);
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, content);
};

const ds = loadDesignSystem(idmRepo);
const essays = readEssays(essaysDir, ds.framework);
const ctx = { ...ds, essays, mark38: ds.draw('HoneycombMark', { size: 38 }) };
const tcss = tokensCss(ds.tokens);

if (fixture) {
  fs.rmSync(out, { recursive: true, force: true });
  for (const p of ['themes', 'css', 'js', 'favicon.svg', 'favicon-32.png', 'apple-touch-icon.png', 'index.html', 'xingchen-yan-lYBDJP9oSEk-unsplash.jpg'])
    fs.cpSync(path.join(siteRoot, p), path.join(out, p), { recursive: true });
}

write('css/writing-tokens.css', tcss);
write('map.html', mapPage(ctx));

fs.rmSync(path.join(out, 'writing'), { recursive: true, force: true });
if (essays.length) {
  write('writing/index.html', indexPage(ctx));
  for (const e of essays) {
    write(`writing/${e.slug}.html`, articlePage(ctx, e));
    for (const src of e.figures) {
      const from = path.join(figuresDir, e.slug, src);
      if (!fs.existsSync(from)) throw new Error(`${e.slug}: figure not found: ${from}`);
      fs.mkdirSync(path.join(out, 'writing/figures', e.slug), { recursive: true });
      fs.copyFileSync(from, path.join(out, 'writing/figures', e.slug, src));
    }
  }
  await renderShareImages(essays);
}

console.log(`${fixture ? 'fixture preview' : 'site'}: ${essays.length} essay(s) → ${path.relative(process.cwd(), out) || '.'}`);
for (const e of essays) console.log(`  /writing/${e.slug}  ${e.dimension} › ${e.discipline}  ${e.quote ? 'quote card' : 'title card'}`);

async function renderShareImages(list) {
  const { chromium } = await import('playwright-core');
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
    fs.mkdirSync(path.join(out, 'writing/og'), { recursive: true });
    for (const e of list) {
      await page.setContent(shareCard(ctx, e, tcss), { waitUntil: 'load' });
      // Shrink the quote or title only if it would collide with what is below it.
      const shrunk = await page.evaluate(() => {
        const el = document.getElementById('fit');
        const limit = el.classList.contains('quote') ? document.querySelector('.foot').getBoundingClientRect().top - 24 : 630 - 72;
        let size = parseFloat(getComputedStyle(el).fontSize), start = size;
        while (el.getBoundingClientRect().bottom > limit && size > 40) { size -= 2; el.style.fontSize = size + 'px'; }
        return start === size ? 0 : start - size;
      });
      if (shrunk) console.warn(`  note: ${e.slug} share text shrunk by ${shrunk}px to fit; a shorter quote reads better`);
      await page.screenshot({ path: path.join(out, `writing/og/${e.slug}.png`) });
    }
  } finally {
    await browser.close();
  }
}
