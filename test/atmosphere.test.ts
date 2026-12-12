import assert from 'node:assert/strict';
import { test } from 'node:test';
import { asset, email, fmt, h, map, page, raw } from '../src/index.ts';

test('h escapes values but not nested h results', () => {
  const name = '<script>alert(1)</script>';
  const out = h`<p>${name}</p>${h`<b>${'&'}</b>`}`.value;
  assert.equal(out, '<p>&lt;script&gt;alert(1)&lt;/script&gt;</p><b>&amp;</b>');
});

test('h joins arrays and drops null, undefined and false', () => {
  assert.equal(h`${['a', h`<i>b</i>`]}${null}${undefined}${false}${0}`.value, 'a<i>b</i>0');
});

test('attribute quotes are escaped', () => {
  assert.equal(h`<a title="${'" onmouseover="x'}">`.value, '<a title="&quot; onmouseover=&quot;x">');
});

test('page marks the current nav item and escapes the user', () => {
  const html = page({
    title: 'Home', app: 'Training', path: '/requests/12',
    nav: [{ href: '/', label: 'Home' }, { href: '/requests', label: 'Requests' }],
    user: { name: 'A <b>', vid: '100001' }, logoutHref: '/auth/logout', body: raw('<p>x</p>'),
  }).value;
  assert.match(html, /<a href="\/requests" aria-current="page">Requests<\/a>/);
  assert.doesNotMatch(html, /<a href="\/" aria-current/);
  assert.match(html, /A &lt;b&gt;/);
  assert.match(html, /<title>Home · Training · Vectored<\/title>/);
});

test('page escapes the link-preview meta tags and refuses non-https images', () => {
  const html = page({
    title: 'T"><script>x</script>', app: 'Training', body: raw(''),
    description: 'D" onload="x', image: 'https://vectored.network/og.png?a=1&b="2', url: 'https://x.test/"><b>',
  }).value;
  assert.match(html, /<meta name="description" content="D&quot; onload=&quot;x">/);
  assert.match(html, /<meta property="og:title" content="T&quot;&gt;&lt;script&gt;/);
  assert.match(html, /<meta property="og:image" content="https:\/\/vectored\.network\/og\.png\?a=1&amp;b=&quot;2">/);
  assert.match(html, /<meta property="og:url" content="https:\/\/x\.test\/&quot;&gt;&lt;b&gt;">/);
  assert.match(html, /summary_large_image/);
  assert.doesNotMatch(html, /<script>x/);
  assert.match(page({ title: 'a', app: 'b', body: raw('') }).value, /content="Virtual air traffic control, together\."[\s\S]*twitter:card" content="summary"/);
  assert.throws(() => page({ title: 'a', app: 'b', body: raw(''), image: 'javascript:alert(1)' }));
});

test('flash messages say their urgency in words and errors use role="alert"', () => {
  const html = page({ title: 'a', app: 'b', body: raw(''), flash: [{ kind: 'danger', text: '<i>Wrong</i>' }, { kind: 'ok', text: 'Saved' }] }).value;
  assert.match(html, /<div class="atm-alert atm-alert--danger" role="alert"><span class="atm-sr-only">Error: <\/span>&lt;i&gt;Wrong&lt;\/i&gt;<\/div>/);
  assert.match(html, /role="status"><span class="atm-sr-only">Done: <\/span>Saved/);
  assert.match(html, /<body class="atm-page">/);
});

test('asset only serves known files', () => {
  assert.match(asset('atmosphere.css')!.body, /--atm-amber/);
  assert.equal(asset('logo.svg')!.type, 'image/svg+xml');
  assert.equal(asset('constructor'), null);
  assert.equal(asset('../package.json'), null);
});

test('components use tokens only: no colour is hard-coded outside tokens.css', () => {
  const css = asset('atmosphere.css')!.body;
  const components = css.slice(css.indexOf('/* Atmosphere base styles'));
  assert.doesNotMatch(components, /#[0-9a-f]{3,8}\b|rgba?\(/i);
});

test('every dark token is set in both dark blocks, identically', () => {
  const tokens = asset('atmosphere.css')!.body;
  const media = tokens.match(/@media \(prefers-color-scheme: dark\) \{\s*:root:not\(\[data-theme="light"\]\) \{([^}]*)\}/)![1];
  const attr = tokens.match(/:root\[data-theme="dark"\] \{([^}]*)\}/)![1];
  const norm = (s: string) => s.split('\n').map((l) => l.trim()).filter(Boolean).join('\n');
  assert.equal(norm(media), norm(attr));
  assert.match(attr, /--atm-focus:/);
});

test('fmt.utc and fmt.hours', () => {
  assert.equal(fmt.utc('2026-11-27T13:30:45Z'), '2026-11-27 13:30z');
  assert.equal(fmt.utc('nonsense'), '');
  assert.equal(fmt.hours(125), '2:05');
});

test('map escapes its data so it cannot end the script tag', () => {
  const m = map({ shapes: [{ kind: 'polygon', points: [[1, 2], [3, 4], [5, 6]], label: '</script><script>alert(1)</script>' }] });
  assert.doesNotMatch(m.body.value, /<\/script><script>alert/);
  assert.match(m.body.value, /data-atm-map="map-data"/);
  assert.match(m.head.value, /leaflet\.min\.css/);
  assert.throws(() => map({ id: '"><x', shapes: [] }));
  assert.equal(asset('map.js')!.type.startsWith('text/javascript'), true);
});

test('email escapes text, keeps the brand and refuses non-http links', () => {
  const e = email({ heading: 'Hi <b>', lines: ['A & B'], action: { label: 'Open', url: 'https://my.vectored.network/x?a=1&b=2' }, footer: 'Why' });
  assert.match(e.html, /Hi &lt;b&gt;/);
  assert.match(e.html, /A &amp; B/);
  assert.match(e.html, /#f5a524/);
  assert.match(e.text, /Open: https:\/\/my\.vectored\.network\/x\?a=1&b=2/);
  assert.doesNotMatch(e.html, /<script/);
  assert.throws(() => email({ heading: 'x', lines: [], action: { label: 'x', url: 'javascript:alert(1)' } }));
});
