// Builds the Atmosphere docs site into site/: every component, the tokens, a map and a sample email, made with the
// real page(), map() and email(). `npm run site`, then open site/index.html. GitHub Pages publishes it from main.
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { BRAND, asset, email, h, map, page } from '../src/index.ts';

const out = new URL('../site/', import.meta.url);
mkdirSync(new URL('_atmosphere/', out), { recursive: true });
for (const f of ['atmosphere.css', 'logo.svg', 'map.js']) writeFileSync(new URL(`_atmosphere/${f}`, out), asset(f)!.body);
copyFileSync(new URL('site.css', import.meta.url), new URL('site.css', out));
const { version } = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));

const tokens = [...asset('atmosphere.css')!.body.matchAll(/^\s*(--atm-[a-z0-9-]+):\s*(#[0-9a-f]{3,8});/gim)]
  .map((m) => m[1]).filter((t, i, a) => a.indexOf(t) === i);
const area = map({
  id: 'demo-map', size: 'short', assetBase: './_atmosphere', label: 'Example map',
  shapes: [
    { kind: 'polygon', label: 'EGD323A Salisbury Plain', points: [[51.2, -2.0], [51.35, -1.9], [51.3, -1.6], [51.15, -1.7]] },
    { kind: 'line', label: 'VEC123', points: [[51.47, -0.45], [51.3, -1.0], [51.1, -1.9], [50.9, -2.6]] },
  ],
});

const code = (s: string) => h`<pre><code>${s}</code></pre>`;
const body = h`
<div class="atm-section-head"><h1>Atmosphere <span class="atm-badge">v${version}</span></h1>
<a class="atm-btn" href="https://github.com/vectored-network/atmosphere">GitHub</a>
<a class="atm-btn atm-btn--primary" href="https://www.npmjs.com/package/@vectored-network/atmosphere">npm</a></div>
<p class="atm-readable">${BRAND.name}'s design system: brand tokens, components, the page shell, maps and email. Plain HTML and CSS,
no framework. Everything on this page is made with the package itself.</p>
${code("npm install @vectored-network/atmosphere")}

<h2>Colours</h2>
<p class="atm-muted">Every colour is a token in <code>tokens.css</code>, with a dark value for each light one. Switch your system theme to see dark mode.</p>
<div class="site-swatches">${tokens.map((t) => h`<div class="site-swatch"><span class="site-swatch__chip site-${t.slice(2)}"></span><code>${t}</code></div>`)}</div>

<h2>Text</h2>
<div class="atm-grid">
<div class="atm-card"><blockquote><p class="atm-hang">“Not a pixel off.” Put <code>atm-hang</code> on a line that starts with a quote mark: the mark hangs in the margin, so every line starts on one edge.</p></blockquote>
<p>Search results <mark>highlight</mark> the match. Code shows slashed zeros: <code>VEC0O0</code>, VID <span class="atm-mono">100004</span>.</p></div>
<div class="atm-card"><h3>Lists</h3><ul><li>Bullets sit just inside the text edge.</li><li>Long values wrap instead of scrolling sideways: https://vectored-network.github.io/atmosphere/a-very-long-link-without-spaces</li></ul>
<pre><code>Long code scrolls inside its own box, never the page: const x = 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa';</code></pre></div>
</div>

<h2>Stats</h2>
<div class="atm-grid">
  <div class="atm-card"><div class="atm-stat">142</div><div class="atm-stat__label"><span class="atm-live"></span> pilots online</div></div>
  <div class="atm-card"><div class="atm-stat">18</div><div class="atm-stat__label">ATC positions open</div></div>
  <a class="atm-card atm-link-card" href="#cards"><div class="atm-stat">3:25</div><div class="atm-stat__label">hours this week (a link card)</div></a>
</div>

<h2>Buttons and badges</h2>
<div class="atm-row"><a class="atm-btn atm-btn--primary" href="#">Primary</a><a class="atm-btn" href="#">Default</a><a class="atm-btn" href="#">Book this exam slot</a><a class="atm-btn atm-btn--danger" href="#">Danger</a><button class="atm-btn" disabled>Disabled</button>
<span class="atm-badge">S2</span><span class="atm-badge atm-badge--amber">PRE</span><span class="atm-badge atm-badge--ok">Passed</span><span class="atm-badge atm-badge--danger">Failed</span></div>

<h2>Alerts</h2>
<div class="atm-alert atm-alert--ok">Saved.</div><div class="atm-alert atm-alert--warn">Check this.</div>
<div class="atm-alert atm-alert--danger">Something failed.</div><div class="atm-alert atm-alert--info">For your information.</div>

<h2>Table</h2>
<div class="atm-table-wrap"><table class="atm-table"><thead><tr><th>Callsign</th><th>Type</th><th>Route</th><th class="atm-num">Alt</th></tr></thead>
<tbody><tr><td class="atm-mono">VEC123</td><td>A320</td><td>EGLL → LFPG</td><td class="atm-num">35000</td></tr>
<tr><td class="atm-mono">VEC77</td><td>B738</td><td>EGKK → LEMD</td><td class="atm-num">37000</td></tr></tbody></table></div>

<h2>Forms</h2>
<div class="atm-grid">
<form class="atm-form atm-card"><div class="atm-field"><label for="cs">Callsign</label><input id="cs" placeholder="VEC123"><small>Your ICAO callsign.</small></div>
<div class="atm-field"><label for="r">Rating</label><select id="r"><option>S1</option><option>S2</option></select></div>
<fieldset class="atm-fieldset"><legend>Notify me</legend><label class="atm-check"><input type="checkbox" checked> By email</label></fieldset>
<div><button class="atm-btn atm-btn--primary">Submit</button></div></form>
<div class="atm-card"><h3>Inline form and field sizes</h3>
<form class="atm-form atm-form--inline"><div class="atm-field atm-w-sm"><label for="v">VID</label><input id="v" inputmode="numeric"></div>
<div class="atm-field atm-grow"><label for="q">Search</label><input id="q" placeholder="EGLL"></div><button class="atm-btn">Go</button></form>
<p class="atm-muted atm-mt">Widths: <code>atm-w-xs</code> 90px, <code>atm-w-sm</code> 130px, <code>atm-w-md</code> 220px, <code>atm-w-lg</code> 320px.</p></div>
</div>

<h2 id="cards">Label / value list</h2>
<div class="atm-card atm-readable"><dl class="atm-dl"><dt>ICAO</dt><dd class="atm-mono">EGLL</dd><dt>Name</dt><dd>London Heathrow</dd><dt>Transition altitude</dt><dd>6000 ft</dd><dt>Website</dt><dd>https://www.heathrow.com/a-long-path-that-would-push-the-page-sideways</dd></dl></div>

<h2>Map</h2>
<p class="atm-muted">From <code>map()</code>: an airspace area (polygon) and a flight track (line).</p>
${area.body}

<h2>Email</h2>
<p>Every Vectored email is made with <code>email()</code>. <a href="email.html">See an example email</a>.</p>

<h2>Use it</h2>
${code(`import { h, page } from '@vectored-network/atmosphere';

const html = page({
  title: 'Home', app: 'Training',
  body: h\`<h1>Hello \${name}</h1>\`,   // every value is escaped
}).value;`)}
<p>Only want the look? <code>import '@vectored-network/atmosphere/atmosphere.css'</code> or link <code>dist/atmosphere.css</code>, and use the <code>atm-</code> classes.</p>`;

const html = page({ title: 'Design system', app: 'Atmosphere', body, assetBase: './_atmosphere',
  nav: [{ href: './', label: 'Components' }, { href: './email.html', label: 'Email' }, { href: 'https://github.com/vectored-network/atmosphere', label: 'GitHub' }],
  path: './', head: h`${area.head}<link rel="stylesheet" href="./site.css">` }).value;
writeFileSync(new URL('index.html', out), html);

const mail = email({
  heading: 'Your S2 exam is booked',
  lines: ['Hello Sam,', 'Your Tower (S2) exam is on 2026-11-30 19:00z on EGLL_TWR, with Eve Examiner (VID 100004).'],
  action: { label: 'Open your training', url: 'https://vectored-network.github.io/atmosphere/' },
  footer: 'You got this because you asked for Tower (S2) training on Vectored.',
});
writeFileSync(new URL('email.html', out), mail.html);
process.stdout.write(`site/ written (Atmosphere ${version})\n`);
