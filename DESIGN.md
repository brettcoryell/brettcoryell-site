# DESIGN.md

Design rules for brettcoryell.com and the management writing that lives on it (*In Defense of Management*). Written for coding agents: read this before changing any visual code. The full design system (tokens, live components, icons, motion templates) is the "In Defense of Management" design system artifact; the site's own detailed spec is the Site Design Guide v1.1. If this file and the Site Design Guide disagree on a shared primitive, the Site Design Guide wins — and say so rather than guessing.

## Atmosphere

Honey in the hive, above the clouds. Calm blue-grey distance taken from the hero photograph of clouds and peaks; one warm cell where the attention goes. Contemplative, not promotional. (This line is a test for design decisions. It is not site copy.)

## Scope: which rules apply

| You are building | Use |
|---|---|
| Anything on brettcoryell.com that is not management writing — a new page, a project card, the Ariel band, a new sub-project | The site layer only: blues, ink, Georgia and sans, spacing, buttons, cards. **No honey, no honeycomb, no dimensions.** |
| Management writing and anything made from it — blog posts, newsletter, the book, and slides, video or motion graphics about the writing | The site layer **plus** the writing layer: the performance map, dimensions and disciplines, the icons, and honey for the one lit cell. |

Honey means "this is writing-related work." It appears nowhere else. The one standing exception is the honeycomb mark (favicon, banner), whose center cell is honey.

## Color

Two layers. Use semantic tokens in components; primitives only when defining them.

| Primitive | Hex | Notes |
|---|---|---|
| `sky` | `#7a9cb8` | Interactive color on the site (buttons). Too light for text: 2.9:1 on white. |
| `sky-deep` | `#5b7d99` | Hover; outlines; cells of the mark |
| `sky-pale` | `#dce8f0` | Tint backgrounds (Ariel band) |
| `sky-soft` | `#d3e2ee` | Honeycomb cell fill |
| `sky-ink` | `#3f6485` | Blue that must be read as words: 6.2:1 on white |
| `ink` | `#1a2332` | Primary text |
| `dusk` | `#4a5568` | Secondary text |
| `mist` | `#8a9ab5` | Quiet lines; never body text |
| `fog` | `#e8edf3` | Borders and rules |
| `cloud` | `#f5f7fa` | Alternate section background |
| `page` | `#ffffff` | Page background |
| `honey` | `#f4c04e` | Writing-related work only. A fill only. |
| `honey-deep` | `#d99a1c` | Honey's outline and thin rules |

| Semantic | Light | Use |
|---|---|---|
| `surface` / `surface-alt` | `page` / `cloud` | Grounds |
| `text` / `text-muted` | `ink` / `dusk` | Words |
| `accent`, `icon` | `sky-ink` | Readable blue; line icons |
| `cell` / `cell-stroke` | `sky-soft` / `sky-deep` | Honeycomb at rest |
| `spoke` | `mist` | Lines to discipline nodes |
| `lit` / `lit-edge` / `lit-text` | `honey` / `honey-deep` / `ink` | The one lit cell |
| `dim-cell` / `dim-stroke` / `dim-ink` | `#eef3f8` / `#c3d3e1` / `#93a1b3` | Every other cell while one is lit |

The site's CSS also defines a tan `warm` (`#c4956a`) and a coral (`#D85A30`, `--color-accent-path`). Neither is used on the home page (checked 2026-12-05). Brett does not want tan: do not use `warm`. It is a candidate for removal from the CSS and the Site Design Guide; check the sub-apps before deleting either variable.

## Type

- **Voice — Georgia** (`'Georgia', 'Times New Roman', serif`), weight 400. Hero lines, section headings, article titles, statements. Italic means "Brett is speaking." Never bold. Never all caps.
- **Wayfinding — system sans** (`-apple-system, BlinkMacSystemFont, 'Inter', 'Segoe UI', system-ui, sans-serif`). Nav, labels, map text, captions, buttons. Uppercase only for small tracked labels (0.75rem, 0.08em).
- Prose column max `68ch`; body 1.0625rem at line-height 1.75.

## The performance map

Seven pointy-top hexagons. Fixed positions, never rearranged: Teamwork upper-left, Awareness upper-right, Leadership left, **Management center**, Expertise right, Communication lower-left, Effectiveness lower-right. Cells never touch. Hexagons have sharp corners; disciplines are circles.

Hierarchy: **dimension › discipline › element**. Use these words exactly.

| Dimension | Disciplines |
|---|---|
| Management | Planning · Organizing · Implementing · Tracking · Improving |
| Leadership | Alignment · Vision · Inspiration |
| Communication | Writing · Speaking · Presenting |
| Awareness | Self · Organizational · Customer |
| Expertise | Knowledge · Skills · Abilities |
| Teamwork | Trust · Disagreement · Commitment · Accountability · Results |
| Effectiveness | Prioritizing · Follow-through · Thinking clearly · Toolbox · Network |

To show what something is about, fill that one cell with `lit` and dim the others. The map is the way into the writing section: clicking a cell lists the pieces in that dimension; each writing card carries a small map with its cell lit.

The mark is the same honeycomb as seven solid cells with the center in honey. Use it for the favicon and wherever a logo is needed.

Which drawing to use depends on width. At 900 px and wider, show disciplines as white circles with their icons (`showDisciplines`). Below that, draw the seven cells only. Never draw an empty circle. For one dimension on its own use `DimensionZoom`: honey hexagon, sky circles with icons. Circles take the colour the hexagon is not.

## Writing pieces

Article page, figures, share cards and the newsletter header are specified in `WritingKit.md`. The short version: the article opens with a full-bleed `cloud` band holding the title, summary and the map with one cell lit; sections are labelled rows; figures use ink for data, sky for structure, honey for the thing to look at, and one italic line of advice beneath; share cards are white with a `honey-deep` bar; the newsletter header is a name line with a small locator mark over a `cloud` band.

## Do

- Keep the seven cells in their fixed places.
- Light exactly one cell, in honey.
- Use `sky-ink` (semantic `accent`) for any blue text, including links on white.
- Mark small things by dimension, not by discipline icon.
- Respect `prefers-reduced-motion`.

## Don't

- Don't light two cells, or use any other color to light one.
- Don't set words in honey on a light ground; don't use honey for links or buttons.
- Don't use bold or all-caps for headings.
- Don't add colors outside this palette without a written reason.
- Don't use discipline icons below 24px.
- Don't add scroll-triggered animation; the hero sequence is the site's whole animation budget and is locked.
- Don't draw a real person's likeness as an icon.
- Don't draw empty discipline circles, and don't rearrange the cells into a strip or any other shape.
- Don't type a label on a chart for something honey already marks, and don't put a headline finding above a figure.
- Don't make a second version of the mark.

## Open items

- Writing pages: compare pure white with a slightly warm paper ground, side by side, once a real article exists. Not decided.
- Link contrast: "Open →" links and category labels currently use `sky` on white (2.9:1). Move them to `sky-ink`.
