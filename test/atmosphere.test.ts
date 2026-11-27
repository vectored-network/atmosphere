import assert from 'node:assert/strict';
import { test } from 'node:test';
import { asset, fmt, h, page, raw } from '../src/index.ts';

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
