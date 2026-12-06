// Newsletter (Kit) builder for In Defense of Management.
//
//   npm run newsletter -- <slug> --issue 3 --date 2026-12-12   one issue from essays/published
//   npm run newsletter -- --welcome                            the welcome email skeleton
//   add --fixture to build from fixtures/ into .preview/ instead
//
// Every run also (re)writes the shared email images and the Kit template.
// Writes:  site  email/*.png, email/<slug>/*.png   (must be deployed before sending)
//          in-defense-of-management/newsletter/kit/template.html
//          in-defense-of-management/newsletter/issues/<slug>/issue.html (+ preview.html)
//          in-defense-of-management/newsletter/welcome/welcome.html     (+ preview.html)
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { loadDesignSystem, tokensCss } from './lib/idm.mjs';
import { parseEssay } from './lib/essays.mjs';
import { palette, emailFigure, issueHtml, welcomeHtml, kitTemplate, previewOf } from './lib/email.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const siteRoot = path.resolve(here, '../..');
const idmRepo = process.env.IDM_REPO || path.join(os.homedir(), 'Code/in-defense-of-management');
const args = process.argv.slice(2);
const flag = n => args.includes(n);
const opt = n => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : undefined; };
const fixture = flag('--fixture');
const welcome = flag('--welcome');
const slug = args.find((a, i) => !a.startsWith('--') && !['--issue', '--date'].includes(args[i - 1]));

const imgOut = fixture ? path.join(here, '.preview/email') : path.join(siteRoot, 'email');
const htmlOut = fixture ? path.join(here, '.preview/newsletter') : path.join(idmRepo, 'newsletter');
const essaysDir = fixture ? path.join(here, 'fixtures/essays') : path.join(idmRepo, 'essays/published');
const figuresDir = fixture ? path.join(here, 'fixtures/figures') : path.join(idmRepo, 'figures');
const SEND_BASE = 'https://brettcoryell.com';
const PREVIEW_BASE = fixture ? 'http://localhost:4243' : pathToFileURL(siteRoot).href;

if (!welcome && !slug) { console.error('usage: npm run newsletter -- <slug> --issue N --date YYYY-MM-DD   |   --welcome'); process.exit(1); }

const ds = loadDesignSystem(idmRepo);
const c = palette(ds.tokens);
const tcss = tokensCss(ds.tokens);
const write = (f, s) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s); };

const { chromium } = await import('playwright-core');
const browser = await chromium.launch({ channel: 'chrome' });
const page = await browser.newPage({ viewport: { width: 800, height: 800 }, deviceScaleFactor: 2 });
async function snap(inner, width, file) {
  await page.setContent(`<!DOCTYPE html><html><head><style>${tcss}body{margin:0;background:${c.surface}}#a svg,#a img{display:block;width:${width}px;height:auto}</style></head><body><div id="a" class="idm-art" style="width:${width}px">${inner}</div></body></html>`, { waitUntil: 'load' });
  fs.mkdirSync(path.dirname(file), { recursive: true });
  await (await page.$('#a')).screenshot({ path: file });
}

try {
  // Shared images: the resting map (welcome), one lit map and one locator mark per dimension.
  await snap(ds.draw('PerformanceMap', { width: 320 }), 320, path.join(imgOut, 'map.png'));
  for (const d of ds.framework) {
    const id = d.name.toLowerCase();
    await snap(ds.draw('PerformanceMap', { width: 240, focus: d.name }), 240, path.join(imgOut, `map-${id}.png`));
    await snap(ds.draw('HoneycombMark', { size: 40, lit: d.name }), 40, path.join(imgOut, `mark-${id}.png`));
  }
  const template = kitTemplate(c);
  write(path.join(htmlOut, 'kit/template.html'), template);

  if (welcome) {
    write(path.join(htmlOut, 'welcome/welcome.html'), welcomeHtml(c, ds.framework, { assetBase: SEND_BASE }));
    write(path.join(htmlOut, 'welcome/preview.html'), previewOf(template, welcomeHtml(c, ds.framework, { assetBase: PREVIEW_BASE })));
    console.log(`welcome email → ${path.join(htmlOut, 'welcome')}`);
  }

  if (slug) {
    const number = Number(opt('--issue'));
    const date = opt('--date');
    if (!Number.isInteger(number) || number < 1) throw new Error('--issue must be a whole number, 1 or more');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date || '')) throw new Error('--date must be YYYY-MM-DD (the send date)');
    const file = path.join(essaysDir, `${slug}.md`);
    if (!fs.existsSync(file)) throw new Error(`${slug}: not in ${essaysDir}. Publish the essay first; the email links to its page.`);
    const forSend = parseEssay(file, ds.framework, { figure: emailFigure(c, SEND_BASE) });
    const forPreview = parseEssay(file, ds.framework, { figure: emailFigure(c, PREVIEW_BASE) });
    for (const src of forSend.figures) {
      const from = path.join(figuresDir, slug, src);
      if (!fs.existsSync(from)) throw new Error(`${slug}: figure not found: ${from}`);
      const to = path.join(imgOut, slug, src.replace(/\.svg$/i, '.png'));
      if (/\.svg$/i.test(src)) await snap(`<img src="data:image/svg+xml;base64,${fs.readFileSync(from).toString('base64')}">`, 600, to);
      else { fs.mkdirSync(path.dirname(to), { recursive: true }); fs.copyFileSync(from, to); }
    }
    const dir = path.join(htmlOut, 'issues', slug);
    write(path.join(dir, 'issue.html'), issueHtml(c, forSend, { number, date, assetBase: SEND_BASE }));
    write(path.join(dir, 'preview.html'), previewOf(template, issueHtml(c, forPreview, { number, date, assetBase: PREVIEW_BASE })));
    console.log(`issue No. ${number} (${slug}) → ${dir}`);
  }
  console.log(`email images → ${imgOut}`);
} finally {
  await browser.close();
}
