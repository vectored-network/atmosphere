# Atmosphere

**Atmosphere is the Vectored brand and design system.** Every Vectored website and tool uses it, so the network
looks and behaves the same everywhere: one set of colours, one page shell, one way to write HTML safely.

This repo is **public**: anyone building for Vectored (staff, members, outside developers using the Data API) can use it.

## What's in it

| File | What it is |
|---|---|
| `src/tokens.css` | Design tokens: colours (light + dark), type, spacing, radius. **The only place a colour is defined.** |
| `src/atmosphere.css` | Base styles and components: header, cards, stats, buttons, badges, alerts, tables, forms, live dot. |
| `src/logo.svg` | The Vectored mark: a radar scope with an amber vector. |
| `src/index.ts` | `page()` (the shared page shell), `h` (HTML template that escapes everything), `raw`, `asset()`, `fmt`. |
| `scripts/preview.ts` | `npm run preview` writes `preview.html` with every component, in light and dark. |

## Use it in an app

```jsonc
// package.json
"dependencies": { "@vectored/atmosphere": "git+https://github.com/vectored-network/atmosphere.git#v0.1.0" }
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

`@vectored/common` has `mountAtmosphere(app)` which does step 1 for you.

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
