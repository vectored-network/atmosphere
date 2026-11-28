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

test('asset only serves known files', () => {
  assert.match(asset('atmosphere.css')!.body, /--atm-amber/);
  assert.equal(asset('logo.svg')!.type, 'image/svg+xml');
  assert.equal(asset('constructor'), null);
  assert.equal(asset('../package.json'), null);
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
