<p align="center">
  <img src="https://raw.githubusercontent.com/vectored-network/atmosphere/main/src/logo.svg" width="96" alt="Vectored" />
</p>

<div align="center" width="100%">
<h1>Atmosphere Design System</h1>
<p>Atmosphere is Vectored's brand and design system: framework-neutral brand tokens and CSS components, a safe HTML page
shell, maps and a branded email template. Every Vectored website and every Vectored email is made with it.</p>
<a href="https://www.npmjs.com/package/@vectored-network/atmosphere"><img alt="NPM Version" src="https://img.shields.io/npm/v/%40vectored-network%2Fatmosphere"></a>
<a href="https://github.com/vectored-network/atmosphere/actions/workflows/verify.yaml"><img alt="CI" src="https://github.com/vectored-network/atmosphere/actions/workflows/verify.yaml/badge.svg?branch=main"></a>
<a href="LICENSE"><img alt="Licence: MIT" src="https://img.shields.io/badge/licence-MIT-0b1f3a"></a>

</div>

## Requirements

1. Node 20 or newer (only for the JavaScript helpers; the CSS works anywhere).
2. Any server or framework. There is no runtime dependency: pages are plain HTML strings, styles are plain CSS.
3. Safari 16.2+, Chrome 111+ or Firefox 113+ (the CSS uses `color-mix()` and `:where()`).

## Usage

1. Install it.

```bash
npm install @vectored-network/atmosphere
yarn add @vectored-network/atmosphere
pnpm add @vectored-network/atmosphere
```

2. Add our CSS. Either import it in your bundler's entry file:

```typescript
import '@vectored-network/atmosphere/atmosphere.css';
```

or serve it yourself (this is how Vectored's own apps do it; `@vectored/common`'s `baseApp()` does this for you):

```typescript
import { asset } from '@vectored-network/atmosphere';

app.get('/_atmosphere/:file', (c) => {
  const a = asset(c.req.param('file'));   // atmosphere.css, logo.svg, map.js
  return a ? c.body(a.body, 200, { 'Content-Type': a.type }) : c.notFound();
});
```

3. Use our components: build pages with `page()` and `h`, and the `atm-` classes.

```typescript
import { h, page } from '@vectored-network/atmosphere';

const html = page({
  title: 'Requests', app: 'Training', path: '/requests',
  nav: [{ href: '/', label: 'Home' }, { href: '/requests', label: 'Requests' }],
  body: h`<h1>Hello ${name}</h1>
          <a class="atm-btn atm-btn--primary" href="/request">Ask for training</a>`,   // every ${value} is escaped
}).value;
```

4. See our [documentation and components here](https://vectored-network.github.io/atmosphere/): every component,
   the colour tokens, a map and a sample email, in light and dark.

## Brand tokens

`src/tokens.css` is the source of truth for colours, fonts, spacing and radius, as CSS custom properties (`--atm-*`)
with a dark value for every light one. Dark mode follows the system; `<html data-theme="light|dark">` forces one.

| Import | What you get |
|---|---|
| `@vectored-network/atmosphere/atmosphere.css` | Tokens + components in one file (most sites want this) |
| `@vectored-network/atmosphere/tokens.css` | Only the `--atm-*` variables, to style something your own way on-brand |
| `@vectored-network/atmosphere/components.css` | Only the components (load `tokens.css` first) |
| `@vectored-network/atmosphere/logo.svg` | The Vectored mark: a radar scope with an amber vector |
| `@vectored-network/atmosphere/map.js` | The map script that draws `map()` output |

| | |
|---|---|
| Name | **Vectored** (never "VECTORED" or "Vectored Network" in running text; "the Vectored network" is fine) |
| Tagline | Virtual air traffic control, together. |
| Night `--atm-night` | `#0b1f3a`: headers, text on light |
| Amber `--atm-amber` | `#f5a524`: the vector in the logo, primary buttons. The one accent: use it sparingly |
| Radar `--atm-radar` | `#1fb6c9`: live data, focus rings on the night header |
| Focus `--atm-focus` | Focus ring on page surfaces (3:1 or better in both themes). Never remove the focus ring |
| Highlight `--atm-highlight` | `<mark>` and selected text |
| Type | Inter (UI), JetBrains Mono (callsigns, VIDs, codes); system fonts as fallback, nothing is downloaded |

Voice: short, plain sentences. Say what happened and what to do next. Aviation terms are fine; internal jargon is not.

## What's in the box

| Export | What it does |
|---|---|
| `page(options)` | The shared page shell: header with logo and app name, nav (marks the current page), user, flash messages, footer. Also writes the description, theme colour and link-preview (Open Graph) tags: pass `description`, and `image` (absolute https URL of a 1200x630 PNG) and `url` for a large preview |
| `h` | Tagged template that escapes every `${value}` (arrays are joined, `null`/`false` dropped) |
| `raw(html)` | Trust HTML you wrote yourself. Never user input |
| `asset(name)` | The CSS, logo and map script, for serving at `/_atmosphere/:file` |
| `map(options)` | A Leaflet map of airspace (`polygon`), a flight track (`line`) or a `point`, data safely embedded |
| `email(options)` | A Vectored email: HTML built for mail apps plus a plain-text version |
| `fmt.utc`, `fmt.hours` | `2026-11-27 13:30z` and `3:25`: network times are always UTC |
| `BRAND`, `MAP_CSP`, `jsonForScript` | Brand constants, the CSP sources maps need, JSON safe inside `<script>` |

### Layout without `style=""`

Vectored pages are served with `style-src-attr 'none'`: **inline `style` attributes don't work**, on purpose. Everything a
page needs is a class here. If something is missing, add it to Atmosphere (one PR) instead of styling it in the app.

| Class | Use |
|---|---|
| `atm-card`, `atm-grid`, `atm-stack`, `atm-row`, `atm-spacer` | Cards and layout |
| `atm-btn` (`--primary`, `--danger`), `atm-badge` (`--amber`, `--ok`, `--danger`), `atm-alert--ok/warn/danger/info` | Actions and status |
| `atm-table-wrap` + `atm-table`, `atm-num`, `atm-mono` | Tables, numbers, callsigns |
| `atm-form`, `atm-field`, `atm-input` | Forms |
| `atm-narrow`, `atm-medium`, `atm-readable` | Centred 460px / 560px column; 720px max text width |
| `atm-section-head` | Title on the left, buttons on the right |
| `atm-link-card` | Add to an `atm-card` that is one big link |
| `atm-form--wide`, `atm-form--inline`, `atm-fieldset`, `atm-check` | Form variants; fieldset without a frame; checkbox + label |
| `atm-w-xs/sm/md/lg` | Field or input width: 90 / 130 / 220 / 320px |
| `atm-textarea--short/tall/code` | Textarea heights; monospace for GeoJSON or config |
| `atm-grow`, `atm-grow--wide` | A flex child that takes the free space in an `atm-row` |
| `atm-mt`, `atm-mt-sm`, `atm-mb`, `atm-m0` | The only spacing tweaks you should need |
| `atm-pre-wrap`, `atm-nowrap`, `atm-small`, `atm-hidden`, `atm-sr-only` | Text helpers |
| `atm-dl`, `atm-stat`, `atm-live`, `atm-empty`, `atm-map` | Label/value pairs, big numbers, the "online" dot, empty states, maps |
| `blockquote`, `atm-hang`, `mark` | Quotes (`atm-hang` hangs a leading quote mark in the margin), highlighted text |

Polish rules the CSS already follows, so apps get them for free: one hue for every neutral; shadows tinted with the
night colour, never grey; slashed zeros in code, VIDs and callsigns; buttons on one line; nothing scrolls sideways at
320px (tables and code scroll inside their own box); full-height layouts in `svh`; no text under 12px or thinner than
400; a focus ring on everything; flash messages that say their urgency in words, not only in colour.

### Maps

```typescript
const m = map({ shapes: [{ kind: 'polygon', points: [[51.5, -0.5], [51.6, -0.4], [51.4, -0.3]], label: 'EGD123' }], size: 'tall' });
page({ title: 'Area', app: 'Data', head: m.head, body: h`<h1>Area</h1>${m.body}` });
```

The data goes in a `<script type="application/json">` that `map()` escapes, and `/_atmosphere/map.js` draws it in the
brand colours. Leaflet comes from cdnjs, so allow `MAP_CSP` in your Content Security Policy
(`baseApp(app, { maps: true })` in `@vectored/common`).

### Email

```typescript
const { html, text } = email({ heading: 'Confirm your email', lines: ['Hello Sam,', 'Confirm your email to finish.'],
  action: { label: 'Confirm email', url: 'https://sso.vectored.network/verify?t=…' }, footer: 'You signed up for Vectored.' });
```

Emails match the websites. Vectored's apps don't call this themselves: they send through the Data API mail service,
which renders every email with it.

## Rules

- **Never hard-code a colour, font or spacing in an app.** Use the `--atm-*` variables. A missing token goes here, in a PR.
- **Always build HTML with `h`.** `raw()` is only for HTML you wrote yourself, never input.
- **Times are UTC**, shown as `2026-11-27 13:30z` (`fmt.utc`).
- Every page carries "Not for real-world navigation." in the footer. Keep it.

## Develop

```bash
npm install
npm test          # node:test, no setup needed
npm run check     # type check
npm run site      # builds the docs site into site/ (open site/index.html)
```

**Release:** bump `version` in `package.json`, merge to `main`, then publish a GitHub release tagged `vX.Y.Z` (the same
version). The `publish` workflow tests it and publishes it to npm with provenance; the `pages` workflow keeps the docs
site up to date on every push to `main`. Never move or reuse a tag or a version.

## Contributing

Please read our [Contributing Guidelines](CONTRIBUTING.md) before submitting changes.

## Licence

MIT. The Vectored name and logo are not covered by the licence: use them only for Vectored projects.

---

Built with ❤️ by the Vectored Web Team.
