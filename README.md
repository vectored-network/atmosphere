# Atmosphere

**Atmosphere is the Vectored brand and design system.** Every Vectored website and tool uses it, so the network
looks and behaves the same everywhere: one set of colours, one page shell, one way to write HTML safely.

This repo is **public**: anyone building for Vectored (staff, members, outside developers using the Data API) can use it.

## What's in it

| File | What it is |
|---|---|
| `src/tokens.css` | Design tokens: colours (light + dark), type, spacing, radius. **The only place a colour is defined.** |
| `src/atmosphere.css` | Base styles and components: header, cards, stats, buttons, badges, alerts, tables, forms, maps, live dot, layout and spacing utilities. |
| `src/map.js` | Draws every map made with `map()` (Leaflet), in the brand colours. Served as `/_atmosphere/map.js`. |
| `src/logo.svg` | The Vectored mark: a radar scope with an amber vector. |
| `src/index.ts` | `page()` (the shared page shell), `h` (HTML template that escapes everything), `raw`, `asset()`, `map()`, `email()`, `fmt`. |
| `scripts/preview.ts` | `npm run preview` writes `preview.html` with every component, in light and dark. |

## Use it in an app

```jsonc
// package.json
"dependencies": { "@vectored/atmosphere": "git+https://github.com/vectored-network/atmosphere.git#v0.2.0" }
```

```ts
import { Hono } from 'hono';
import { asset, h, page } from '@vectored/atmosphere';

const app = new Hono();
// 1. Serve the shared CSS and logo
app.get('/_atmosphere/:file', (c) => {
  const a = asset(c.req.param('file'));
  return a ? c.body(a.body, 200, { 'Content-Type': a.type, 'Cache-Control': 'public, max-age=3600' }) : c.notFound();
});
// 2. Build pages with page() and h``
app.get('/', (c) => c.html(page({
  title: 'Home', app: 'Training', path: c.req.path,
  nav: [{ href: '/', label: 'Home' }, { href: '/requests', label: 'Requests' }],
  body: h`<h1>Hello ${userInput}</h1>`,   // userInput is escaped
}).value));
```

`@vectored/common`'s `baseApp(app, …)` does step 1 for you (and sets a CSP that only allows Atmosphere's styling).

### Layout without `style=""`

Vectored pages are served with `style-src-attr 'none'`: **inline `style` attributes don't work**, on purpose. Everything a
page needs is a class here. If something is missing, add it to Atmosphere (one PR) instead of styling it in the app.

| Class | Use |
|---|---|
| `atm-narrow`, `atm-medium`, `atm-readable` | Centred 460px / 560px column; 720px max text width |
| `atm-section-head` | Title on the left, buttons on the right |
| `atm-link-card` | Add to an `atm-card` that is one big link |
| `atm-form--wide`, `atm-form--inline`, `atm-fieldset`, `atm-check` | Form variants; fieldset without a frame; checkbox + label |
| `atm-w-xs/sm/md/lg` | Field or input width: 90 / 130 / 220 / 320px |
| `atm-textarea--short/tall/code` | Textarea heights; monospace for GeoJSON or config |
| `atm-grow`, `atm-grow--wide` | A flex child that takes the free space in an `atm-row` |
| `atm-mt`, `atm-mt-sm`, `atm-mb`, `atm-m0` | The only spacing tweaks you should need |
| `atm-pre-wrap`, `atm-nowrap`, `atm-small`, `atm-hidden`, `atm-sr-only` | Text helpers |
| `atm-dl` | Label/value pairs |

### Maps

```ts
const m = map({ shapes: [{ kind: 'polygon', points: [[51.5, -0.5], [51.6, -0.4], [51.4, -0.3]], label: 'EGD123' }], size: 'tall' });
page({ title: 'Area', app: 'Data', head: m.head, body: h`<h1>Area</h1>${m.body}` });
```

Shapes are `polygon` (airspace), `line` (a flight track; the last point gets a marker) and `point`. The data goes in a
`<script type="application/json">` that `map()` escapes, and `/_atmosphere/map.js` draws it. Leaflet comes from cdnjs, so
the app needs `baseApp(app, { maps: true })` (which adds `MAP_CSP`).

### Email

```ts
const { html, text } = email({ heading: 'Confirm your email', lines: ['Hello Sam,', 'Confirm your email to finish.'],
  action: { label: 'Confirm email', url: 'https://my.vectored.example/verify?t=…' }, footer: 'You signed up for Vectored.' });
```

Every Vectored email is built with this, so emails match the websites. Apps don't call it themselves: they send through
the Data API mail service (`mailClient()` in `@vectored/common`), which renders it.

## Rules

- **Never hard-code a colour, font or spacing in an app.** Use the `--atm-*` variables. A missing token goes here, in a PR.
- **Always build HTML with `h`.** Every `${value}` is escaped. `raw()` is only for HTML you wrote yourself, never input.
- **Amber is the one accent.** Use it for the primary action on a page and for highlights (staff badges). Not for text.
- **Times are UTC**, shown as `2026-11-27 13:30z` (`fmt.utc`).
- **Dark mode is automatic** (follows the system). `<html data-theme="light|dark">` forces one.
- Every page carries "Not for real-world navigation." in the footer. Keep it.

## Brand

| | |
|---|---|
| Name | **Vectored** (never "VECTORED" or "Vectored Network" in running text; "the Vectored network" is fine) |
| Tagline | Virtual air traffic control, together. |
| Night | `#0b1f3a`: headers, text on light |
| Amber | `#f5a524`: the vector in the logo, primary buttons |
| Radar | `#1fb6c9`: focus rings, live data |
| Type | Inter (UI), JetBrains Mono (callsigns, VIDs, codes); system fonts as fallback, nothing is downloaded |

Voice: short, plain sentences. Say what happened and what to do next. Aviation terms are fine; internal jargon is not.

## Develop

```bash
npm install
npm test          # node:test, no setup needed
npm run check     # type check
npm run preview   # writes preview.html
```

Release: bump `version` in `package.json`, merge to `main`, tag `vX.Y.Z`. Apps pin a tag, so nothing changes for them
until they move to the new one.

## Licence

MIT. The Vectored name and logo are not covered by the licence: use them only for Vectored projects.
