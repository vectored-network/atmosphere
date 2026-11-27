// Atmosphere: the Vectored brand and design system.
// Every Vectored page is built with `page()` and the `h` template, so all apps look and behave the same.
// No framework: `h` returns escaped HTML, `page()` wraps it in the shared shell, and `asset()` serves the CSS and logo.
import { readFileSync } from 'node:fs';

const file = (name: string) => readFileSync(new URL(`../src/${name}`, import.meta.url), 'utf8');

/** HTML that is already safe to output. Only `h`, `raw` and `page` create it. */
export class SafeHtml {
  readonly value: string;
  constructor(value: string) { this.value = value; }
  toString() { return this.value; }
}

const ESC: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const escape = (s: string) => s.replace(/[&<>"']/g, (c) => ESC[c]);

type Part = SafeHtml | string | number | bigint | boolean | null | undefined | Part[];

function render(v: Part): string {
  if (v === null || v === undefined || v === false) return '';
  if (v instanceof SafeHtml) return v.value;
  if (Array.isArray(v)) return v.map(render).join('');
  return escape(String(v));
}

/** Tagged template: every `${value}` is escaped unless it is SafeHtml (another `h` result). Arrays are joined. */
export function h(strings: TemplateStringsArray, ...values: Part[]): SafeHtml {
  let out = strings[0];
  for (let i = 0; i < values.length; i++) out += render(values[i]) + strings[i + 1];
  return new SafeHtml(out);
}

/** Trust a string as HTML. Only for HTML you wrote yourself, never for user input. */
export const raw = (s: string) => new SafeHtml(s);

export const BRAND = {
  name: 'Vectored',
  tagline: 'Virtual air traffic control, together.',
  colors: { night: '#0b1f3a', amber: '#f5a524', radar: '#1fb6c9' },
} as const;

export type NavItem = { href: string; label: string };
export type Flash = { kind: 'ok' | 'warn' | 'danger' | 'info'; text: string };

export type PageOptions = {
  /** Page title; the browser tab shows "<title> · <app> · Vectored". */
  title: string;
  /** App name shown next to the logo, e.g. "Training". */
  app: string;
  body: SafeHtml;
  nav?: NavItem[];
  /** Current path, to mark the active nav item. */
  path?: string;
  user?: { name: string; vid: string } | null;
  loginHref?: string;
  logoutHref?: string;
  flash?: Flash[];
  /** Extra <head> content (e.g. a map stylesheet). Must be SafeHtml. */
  head?: SafeHtml;
  /** Where the shared assets are mounted. Default "/_atmosphere". */
  assetBase?: string;
};

export function page(o: PageOptions): SafeHtml {
  const base = o.assetBase ?? '/_atmosphere';
  const title = [o.title, o.app, BRAND.name].filter((x, i, a) => x && a.indexOf(x) === i).join(' · ');
  const nav = (o.nav ?? []).map(
    (n) => h`<a href="${n.href}"${o.path && (o.path === n.href || (n.href !== '/' && o.path.startsWith(n.href + '/'))) ? raw(' aria-current="page"') : ''}>${n.label}</a>`,
  );
  const user = o.user
    ? h`<span>${o.user.name} <span class="atm-mono">${o.user.vid}</span></span>${o.logoutHref ? h`<a href="${o.logoutHref}">Sign out</a>` : ''}`
    : o.loginHref ? h`<a class="atm-btn atm-btn--primary" href="${o.loginHref}">Sign in</a>` : '';
  const flash = (o.flash ?? []).map((f) => h`<div class="atm-alert atm-alert--${f.kind}" role="status">${f.text}</div>`);
  return h`<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<link rel="icon" href="${base}/logo.svg" type="image/svg+xml">
<link rel="stylesheet" href="${base}/atmosphere.css">
${o.head ?? ''}
</head>
<body>
<header class="atm-header"><div class="atm-header__inner">
<a class="atm-brand" href="/"><img src="${base}/logo.svg" alt="" width="28" height="28"><span>${BRAND.name}</span><span class="atm-brand__app">${o.app}</span></a>
<nav class="atm-nav" aria-label="Main">${nav}</nav>
<div class="atm-user">${user}</div>
</div></header>
<main class="atm-main">${flash}${o.body}</main>
<footer class="atm-footer"><div class="atm-footer__inner"><span>© ${new Date().getUTCFullYear()} ${BRAND.name}. ${BRAND.tagline}</span><span>Not for real-world navigation.</span></div></footer>
</body>
</html>`;
}

const ASSETS: Record<string, { type: string; body: string }> = {
  'atmosphere.css': { type: 'text/css; charset=utf-8', body: file('tokens.css') + '\n' + file('atmosphere.css') },
  'logo.svg': { type: 'image/svg+xml', body: file('logo.svg') },
};

/** Look up a shared asset by file name ("atmosphere.css", "logo.svg"). Mount it at `${assetBase}/:file`. */
export function asset(name: string): { type: string; body: string } | null {
  return Object.hasOwn(ASSETS, name) ? ASSETS[name] : null;
}

/** Small helpers every app needs. */
export const fmt = {
  /** "2026-11-27 13:30z": network times are always UTC. */
  utc(d: Date | string | null | undefined): string {
    if (!d) return '';
    const x = typeof d === 'string' ? new Date(d) : d;
    return Number.isNaN(x.getTime()) ? '' : x.toISOString().slice(0, 16).replace('T', ' ') + 'z';
  },
  hours(minutes: number): string {
    return `${Math.floor(minutes / 60)}:${String(Math.round(minutes % 60)).padStart(2, '0')}`;
  },
};
