// Email HTML for the In Defense of Management newsletter (Kit). Specs:
// design-system/WritingKit.md section 4. Email clients ignore CSS variables and
// most <style> rules, so styles are inline, with colours resolved from tokens.json.
// Layout is tables in a 600 px column; images are PNGs hosted on the site.
import { esc, longDate } from './essays.mjs';

const SITE = 'https://brettcoryell.com';

export function palette(tokens) {
  const list = tokens.color.tokens;
  const prim = Object.fromEntries(list.filter(t => typeof t.value === 'string').map(t => [t.name, t.value]));
  const res = v => v.replace(/^\{(.+)\}$/, (_, n) => prim[n]);
  const sem = Object.fromEntries(list.filter(t => t.value && typeof t.value === 'object').map(t => [t.name, res(t.value.light)]));
  return { ...prim, ...sem, serif: tokens.type.families.serif.replace(/"/g, "'"), sans: tokens.type.families.sans.replace(/"/g, "'") };
}

// Inline styles onto the plain HTML marked produces.
function inline(html, c, size) {
  const body = `font-family:${c.serif};font-size:${size}px;line-height:1.6;color:${c.text};margin:0 0 16px`;
  return html
    .replace(/<p>/g, `<p style="${body}">`)
    .replace(/<(ul|ol)>/g, `<$1 style="${body};padding-left:22px">`)
    .replace(/<li>/g, `<li style="margin:0 0 6px">`)
    .replace(/<h3>/g, `<h3 style="font-family:${c.serif};font-weight:400;font-size:20px;line-height:1.3;color:${c.text};margin:24px 0 8px">`)
    .replace(/<blockquote>/g, `<blockquote style="margin:0 0 16px;padding-left:16px;border-left:3px solid ${c.fog}">`)
    .replace(/<a href=/g, `<a style="color:${c.accent}" href=`);
}

export function emailFigure(c, assetBase) {
  return (f, slug) => {
    const png = String(f.src).replace(/\.svg$/i, '.png');
    return `<div style="margin:24px 0">` +
      `<img src="${assetBase}/email/${esc(slug)}/${esc(png)}" alt="${esc(f.alt)}" width="600" style="display:block;width:100%;max-width:600px;height:auto;border:0">` +
      (f.advice ? `<p style="font-family:${c.serif};font-style:italic;font-size:16px;line-height:1.5;color:${c.text};margin:12px 0 0">${esc(f.advice)}</p>` : '') +
      (f.source ? `<p style="font-family:${c.sans};font-size:12px;color:${c.mist};margin:6px 0 0">${esc(f.source)}</p>` : '') +
      `</div>\n`;
  };
}

function nameLine(c, assetBase, lit, sub) {
  return `<tr><td style="padding:20px 0 16px">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
    <td valign="middle">
      <div style="font-family:${c.serif};font-size:18px;line-height:1.3;color:${c.text}">In Defense of Management</div>
      ${sub ? `<div style="font-family:${c.sans};font-size:13px;line-height:1.4;color:${c['text-muted']};margin-top:2px">${sub}</div>` : ''}
    </td>
    <td valign="middle" align="right" width="40"><img src="${assetBase}/email/mark-${lit}.png" width="40" height="40" alt="" style="display:block;border:0"></td>
  </tr></table>
</td></tr>`;
}

function band(c, { dimension, discipline, title, summary }) {
  return `<tr><td style="background-color:${c['surface-alt']};padding:24px 24px 26px">
  ${dimension ? `<a href="${SITE}/map#${dimension.toLowerCase()}" style="font-family:${c.sans};font-size:14px;font-weight:500;color:${c.accent};text-decoration:none">${esc(dimension)} › ${esc(discipline)}</a>` : ''}
  <h1 style="font-family:${c.serif};font-weight:400;font-size:30px;line-height:1.15;color:${c.text};margin:${dimension ? '10px' : '0'} 0 10px">${title}</h1>
  <p style="font-family:${c.serif};font-size:16px;line-height:1.5;color:${c['text-muted']};margin:0">${summary}</p>
</td></tr>`;
}

function row(c, label, html) {
  return `<tr><td style="border-top:1px solid ${c.fog};padding:20px 0 4px">
  <div style="font-family:${c.sans};font-size:14px;font-weight:600;color:${c.accent};margin:0 0 10px">${esc(label)}</div>
  ${html}
</td></tr>`;
}

function whereItSits(c, assetBase, dimension) {
  return `<tr><td style="border-top:1px solid ${c.fog};padding:24px 0 8px" align="left">
  <div style="font-family:${c.sans};font-size:14px;font-weight:600;color:${c.accent};margin:0 0 14px">Where this issue sits</div>
  <a href="${SITE}/map#${dimension.toLowerCase()}"><img src="${assetBase}/email/map-${dimension.toLowerCase()}.png" width="240" height="240" alt="The performance map with ${esc(dimension)} lit" style="display:block;border:0"></a>
  <p style="font-family:${c.sans};font-size:14px;margin:14px 0 0"><a href="${SITE}/map" style="color:${c.accent};font-weight:500;text-decoration:none">The performance map →</a></p>
</td></tr>`;
}

const table = rows => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px">
${rows.join('\n')}
</table>`;

// One issue: paste into a single HTML block in a Kit broadcast.
export function issueHtml(c, e, { number, date, assetBase }) {
  const rows = [
    nameLine(c, assetBase, e.dimension.toLowerCase(), `No. ${number} · ${longDate(date)}`),
    band(c, { dimension: e.dimension, discipline: e.discipline, title: esc(e.title), summary: esc(e.summary) }),
    `<tr><td style="padding:24px 0 8px">${inline(e.opening, c, 17)}</td></tr>`,
    ...e.sections.map(s => row(c, s.label, inline(s.html, c, 17))),
    whereItSits(c, assetBase, e.dimension),
  ];
  return `<!-- In Defense of Management, No. ${number}: ${esc(e.title)}. GENERATED by brettcoryell-site/tools/idm-build; edit the essay, not this file. -->\n` + table(rows);
}

// The welcome email: introduces the whole map once. Brett's own words go where
// the bracketed notes are; the definitions are his, from Framework.md.
export function welcomeHtml(c, framework, { assetBase }) {
  const note = t => `<p style="font-family:${c.sans};font-size:14px;line-height:1.5;color:${c['text-muted']};border:1px dashed ${c['dim-stroke']};padding:10px 12px;margin:0 0 16px">[${t}]</p>`;
  const rows = [
    nameLine(c, assetBase, 'management', ''),
    band(c, { title: '[Welcome title, in your words]', summary: '[One or two sentences: what readers have signed up for.]' }),
    `<tr><td style="padding:24px 0 8px">
  ${note('Brett: a few sentences in your voice. Why this newsletter exists, and why a map.')}
  <img src="${assetBase}/email/map.png" width="320" height="320" alt="The performance map: seven dimensions, Management at the center" style="display:block;border:0;margin:8px 0 20px">
  <p style="font-family:${c.serif};font-style:italic;font-size:17px;line-height:1.6;color:${c.text};margin:0 0 16px">A framework for talking <em>with</em> someone <em>about</em> performance.</p>
</td></tr>`,
    ...framework.map(d => row(c, d.name,
      `<p style="font-family:${c.serif};font-size:17px;line-height:1.6;color:${c.text};margin:0 0 8px">${esc(d.definition)}</p>
  <p style="font-family:${c.sans};font-size:13px;line-height:1.5;color:${c['text-muted']};margin:0 0 12px">${d.disciplines.map(esc).join(' · ')}</p>`)),
    `<tr><td style="border-top:1px solid ${c.fog};padding:20px 0 8px">
  ${note('Brett: how each issue uses the map. The line above the title says where the piece sits, and the footer shows its cell.')}
  <p style="font-family:${c.sans};font-size:14px;margin:0"><a href="${SITE}/map" style="color:${c.accent};font-weight:500;text-decoration:none">The performance map →</a></p>
</td></tr>`,
  ];
  return `<!-- In Defense of Management welcome email. GENERATED skeleton: replace the bracketed notes with your own words. -->\n` + table(rows);
}

// The Kit HTML template, created once in Kit (Email Templates → New → HTML).
// {{ message_content }} is where each broadcast's content goes. Kit requires its
// own address and unsubscribe tags; check its editor accepts these names.
export function kitTemplate(c) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1.0">
<meta name="color-scheme" content="light only">
<meta name="supported-color-schemes" content="light only">
<title>In Defense of Management</title>
<style>
  body { margin:0; padding:0; background:${c.surface}; -webkit-text-size-adjust:100%; }
  img { -ms-interpolation-mode:bicubic; }
  @media (max-width:620px) { .idm-wrap { padding:0 18px !important; } }
</style>
</head>
<body style="margin:0;padding:0;background:${c.surface}">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${c.surface}">
<tr><td align="center" style="padding:0">
  <table role="presentation" class="idm-wrap" width="600" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px">
    <tr><td>{{ message_content }}</td></tr>
    <tr><td style="padding:28px 0 36px;font-family:${c.sans};font-size:12px;line-height:1.6;color:${c.mist}">
      {{ address }}<br>
      <a href="{{ unsubscribe_url }}" style="color:${c.mist}">Unsubscribe</a>
    </td></tr>
  </table>
</td></tr>
</table>
</body>
</html>
`;
}

// Local preview: the template with one piece of content in it.
export const previewOf = (template, content) => template
  .replace('{{ message_content }}', content)
  .replace('{{ address }}', '[Your mailing address, added by Kit]')
  .replace('{{ unsubscribe_url }}', '#');
