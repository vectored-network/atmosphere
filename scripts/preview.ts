// Writes a page showing every Atmosphere component: `npm run preview`, then open preview.html.
// Uses inline assets so the file works on its own.
import { asset, h, page, raw } from '../src/index.ts';

const body = h`
<h1>Atmosphere</h1>
<p class="atm-muted">The Vectored design system. Every component on one page.</p>
<div class="atm-grid">
  <div class="atm-card"><div class="atm-stat">142</div><div class="atm-stat__label"><span class="atm-live"></span> pilots online</div></div>
  <div class="atm-card"><div class="atm-stat">18</div><div class="atm-stat__label">ATC positions open</div></div>
  <div class="atm-card"><div class="atm-stat">3:25</div><div class="atm-stat__label">hours this week</div></div>
</div>
<h2>Buttons and badges</h2>
<div class="atm-row"><a class="atm-btn atm-btn--primary" href="#">Primary</a><a class="atm-btn" href="#">Default</a><a class="atm-btn atm-btn--danger" href="#">Danger</a>
<span class="atm-badge">S2</span><span class="atm-badge atm-badge--amber">PRE</span><span class="atm-badge atm-badge--ok">Passed</span><span class="atm-badge atm-badge--danger">Failed</span></div>
<h2>Alerts</h2>
<div class="atm-alert atm-alert--ok">Saved.</div><div class="atm-alert atm-alert--warn">Check this.</div><div class="atm-alert atm-alert--danger">Something failed.</div><div class="atm-alert atm-alert--info">For your information.</div>
<h2>Table</h2>
<div class="atm-table-wrap"><table class="atm-table"><thead><tr><th>Callsign</th><th>Type</th><th>Route</th><th class="atm-num">Alt</th></tr></thead>
<tbody><tr><td class="atm-mono">VEC123</td><td>A320</td><td>EGLL → LFPG</td><td class="atm-num">35000</td></tr><tr><td class="atm-mono">VEC77</td><td>B738</td><td>EGKK → LEMD</td><td class="atm-num">37000</td></tr></tbody></table></div>
<h2>Form</h2>
<form class="atm-form"><div class="atm-field"><label for="cs">Callsign</label><input id="cs" placeholder="VEC123"><small>Your ICAO callsign.</small></div>
<div class="atm-field"><label for="r">Rating</label><select id="r"><option>S1</option><option>S2</option></select></div><div><button class="atm-btn atm-btn--primary">Submit</button></div></form>`;

const html = page({ title: 'Preview', app: 'Atmosphere', body, nav: [{ href: '#', label: 'Home' }], user: { name: 'Jane Doe', vid: '100001' } }).value
  .replace(/<link rel="stylesheet"[^>]*>/, () => `<style>${asset('atmosphere.css')!.body}</style>`)
  .replaceAll('/_atmosphere/logo.svg', 'data:image/svg+xml,' + encodeURIComponent(asset('logo.svg')!.body));
process.stdout.write(raw(html).value);
