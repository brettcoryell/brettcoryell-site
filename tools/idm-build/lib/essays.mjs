// Reads essays (Markdown with front matter) and turns them into page data.
import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';
import { Marked } from 'marked';

const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export { esc };

export function readEssays(dir, framework, opts = {}) {
  if (!fs.existsSync(dir)) return [];
  const files = fs.readdirSync(dir).filter(f => f.endsWith('.md') && f.toLowerCase() !== 'readme.md');
  const essays = files.map(f => parseEssay(path.join(dir, f), framework, opts));
  return essays.sort((a, b) => (b.date > a.date ? 1 : b.date < a.date ? -1 : a.title.localeCompare(b.title)));
}

export function parseEssay(file, framework, opts = {}) {
  const slug = path.basename(file, '.md');
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) throw new Error(`${file}: file name must be a lowercase slug like spc-chart.md`);
  const raw = fs.readFileSync(file, 'utf8');
  const m = raw.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!m) throw new Error(`${file}: missing front matter`);
  const fm = yaml.load(m[1], { schema: yaml.JSON_SCHEMA }) || {};
  const need = ['title', 'summary', 'dimension', 'discipline', 'date'];
  for (const k of need) if (!fm[k]) throw new Error(`${file}: front matter needs "${k}"`);
  const date = String(fm.date);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error(`${file}: date must be YYYY-MM-DD`);
  const dim = framework.find(d => d.name === fm.dimension);
  if (!dim) throw new Error(`${file}: "${fm.dimension}" is not one of the seven dimensions in Framework.md`);
  if (!dim.disciplines.includes(fm.discipline)) throw new Error(`${file}: "${fm.discipline}" is not a discipline of ${dim.name} in Framework.md`);
  const alsoUsedIn = parseAlso(fm.also_used_in, framework, file);
  const { opening, sections, figures } = splitBody(m[2], slug, opts.figure || webFigure);
  return {
    slug, title: String(fm.title), summary: String(fm.summary), dimension: dim.name, discipline: fm.discipline,
    quote: fm.quote ? String(fm.quote) : '', date, alsoUsedIn, opening, sections, figures, source: file,
  };
}

// "Management › Tracking, Management › Improving" or a YAML list of the same.
function parseAlso(v, framework, file) {
  if (!v) return [];
  const items = Array.isArray(v) ? v : String(v).split(',');
  return items.map(s => String(s).trim()).filter(Boolean).map(s => {
    const [d, disc] = s.split('›').map(x => x && x.trim());
    const dim = framework.find(x => x.name === d);
    if (!dim || (disc && !dim.disciplines.includes(disc))) throw new Error(`${file}: also_used_in "${s}" does not match Framework.md`);
    return { dimension: dim.name, discipline: disc || '' };
  });
}

// Opening = text before the first "## ". Each "## Label" starts a labelled row.
// Figures are fenced blocks:  ```figure  src: x.svg  alt: ...  advice: ...  source: ...  wide: true  ```
// How a figure block is drawn on the web page. Email passes its own.
export function webFigure(f, slug) {
  return `<figure class="idm-figure${f.wide ? ' idm-figure--wide' : ''}">` +
    `<img src="/writing/figures/${esc(slug)}/${esc(f.src)}" alt="${esc(f.alt)}" loading="lazy">` +
    (f.advice || f.source ? '<figcaption>' : '') +
    (f.advice ? `<p class="idm-figure-advice">${esc(f.advice)}</p>` : '') +
    (f.source ? `<p class="idm-figure-source">${esc(f.source)}</p>` : '') +
    (f.advice || f.source ? '</figcaption>' : '') + '</figure>\n';
}

function splitBody(body, slug, figureHtml) {
  const figures = [];
  const marked = new Marked({
    gfm: true,
    renderer: {
      code({ text, lang }) {
        if (lang !== 'figure') return false;
        const f = yaml.load(text, { schema: yaml.JSON_SCHEMA }) || {};
        if (!f.src) throw new Error(`${slug}: figure block needs src`);
        if (!f.alt) throw new Error(`${slug}: figure ${f.src} needs alt text`);
        figures.push(String(f.src));
        return figureHtml(f, slug);
      },
    },
  });
  const parts = body.split(/^## +(.+)$/m);
  const opening = marked.parse(parts[0].trim());
  const sections = [];
  for (let i = 1; i < parts.length; i += 2) sections.push({ label: parts[i].trim(), html: marked.parse(parts[i + 1].trim()) });
  return { opening, sections, figures };
}

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const longDate = iso => { const [y, m, d] = iso.split('-').map(Number); return `${d} ${MONTHS[m - 1]} ${y}`; };
