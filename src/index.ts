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
  /** One sentence for search results and link previews. Default: the Vectored tagline. */
  description?: string;
  /** Absolute https URL of a 1200x630 PNG/JPG shown when the page is shared. No image: a text-only preview. */
  image?: string;
  /** Absolute URL of this page, for link previews (og:url). */
  url?: string;
  /** Extra <head> content (e.g. a map stylesheet). Must be SafeHtml. */
  head?: SafeHtml;
  /** Where the shared assets are mounted. Default "/_atmosphere". */
  assetBase?: string;
};

const FLASH_WORD: Record<Flash['kind'], string> = { ok: 'Done', warn: 'Warning', danger: 'Error', info: 'Note' };

export function page(o: PageOptions): SafeHtml {
  const base = o.assetBase ?? '/_atmosphere';
  const title = [o.title, o.app, BRAND.name].filter((x, i, a) => x && a.indexOf(x) === i).join(' · ');
  const nav = (o.nav ?? []).map(
    (n) => h`<a href="${n.href}"${o.path && (o.path === n.href || (n.href !== '/' && o.path.startsWith(n.href + '/'))) ? raw(' aria-current="page"') : ''}>${n.label}</a>`,
  );
  const user = o.user
    ? h`<span>${o.user.name} <span class="atm-mono">${o.user.vid}</span></span>${o.logoutHref ? h`<a href="${o.logoutHref}">Sign out</a>` : ''}`
    : o.loginHref ? h`<a class="atm-btn atm-btn--primary" href="${o.loginHref}">Sign in</a>` : '';
  // Urgency in words, not only colour: screen readers hear the kind, and errors interrupt (role="alert").
  const flash = (o.flash ?? []).map((f) =>
    h`<div class="atm-alert atm-alert--${f.kind}" role="${f.kind === 'danger' ? 'alert' : 'status'}"><span class="atm-sr-only">${FLASH_WORD[f.kind]}: </span>${f.text}</div>`);
  if (o.image && !/^https:\/\//i.test(o.image)) throw new Error('page image must be an absolute https URL');
  const description = o.description ?? BRAND.tagline;
  const meta = h`<meta name="description" content="${description}">
<meta name="theme-color" content="${BRAND.colors.night}">
<meta property="og:site_name" content="${BRAND.name}">
<meta property="og:type" content="website">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${description}">
${o.url ? h`<meta property="og:url" content="${o.url}">
` : ''}${o.image ? h`<meta property="og:image" content="${o.image}">
<meta name="twitter:card" content="summary_large_image">` : h`<meta name="twitter:card" content="summary">`}`;
  return h`<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
${meta}
<link rel="icon" href="${base}/logo.svg" type="image/svg+xml">
<link rel="stylesheet" href="${base}/atmosphere.css">
${o.head ?? ''}
</head>
<body class="atm-page">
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
  'map.js': { type: 'text/javascript; charset=utf-8', body: file('map.js') },
};

/** Look up a shared asset by file name ("atmosphere.css", "logo.svg"). Mount it at `${assetBase}/:file`. */
export function asset(name: string): { type: string; body: string } | null {
  return Object.hasOwn(ASSETS, name) ? ASSETS[name] : null;
}

// ---- Maps ----

/** Leaflet, loaded from cdnjs with Subresource Integrity. Apps that show a map add MAP_CSP to their baseApp csp. */
const LEAFLET = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4';
export const MAP_CSP = {
  script: ['https://cdnjs.cloudflare.com'],
  style: ['https://cdnjs.cloudflare.com'],
  img: ['https://tile.openstreetmap.org', 'https://cdnjs.cloudflare.com'],
} as const;

export type MapShape = { kind: 'polygon' | 'line' | 'point'; points: [number, number][]; label?: string };
export type MapOptions = { id?: string; shapes: MapShape[]; size?: 'short' | 'normal' | 'tall'; label?: string; assetBase?: string };

/** JSON that is safe inside <script type="application/json">: no "</script>" or "<!--" can end it early. */
export const jsonForScript = (v: unknown) =>
  raw(JSON.stringify(v).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029'));

/**
 * A map in the Atmosphere style. Returns `{ head, body }`: put `head` in page({ head }) and `body` where the map goes.
 * Colours follow the theme (area = danger outline with amber fill, track = amber line, position = radar dot).
 */
export function map(o: MapOptions): { head: SafeHtml; body: SafeHtml } {
  const id = o.id ?? 'map';
  if (!/^[a-z][a-z0-9-]*$/.test(id)) throw new Error('map id must be lowercase letters, digits and dashes');
  const base = o.assetBase ?? '/_atmosphere';
  const size = o.size && o.size !== 'normal' ? ` atm-map--${o.size}` : '';
  return {
    head: h`<link rel="stylesheet" href="${LEAFLET}/leaflet.min.css" crossorigin="anonymous">`,
    body: h`<div class="atm-map${size}" id="${id}" data-atm-map="${id}-data" role="img" aria-label="${o.label ?? 'Map'}"></div>
<script type="application/json" id="${id}-data">${jsonForScript({ shapes: o.shapes })}</script>
<script src="${LEAFLET}/leaflet.min.js" crossorigin="anonymous"></script><script src="${base}/map.js"></script>`,
  };
}

// ---- Email ----

export type EmailOptions = {
  /** Big heading at the top, e.g. "Confirm your email". */
  heading: string;
  /** Paragraphs of plain text (escaped; no HTML). */
  lines: string[];
  /** One button. The link also appears as text, for mail apps that hide buttons. */
  action?: { label: string; url: string };
  /** Small print under the message (why they got it). */
  footer?: string;
};

/**
 * A Vectored email: the same brand as the websites, built for mail apps (tables and inline styles, no CSS file,
 * no images, no scripts). Returns both versions; send them together.
 */
export function email(o: EmailOptions): { html: string; text: string } {
  if (o.action && !/^https?:\/\//i.test(o.action.url)) throw new Error('email action url must be http(s)');
  const c = { night: BRAND.colors.night, amber: BRAND.colors.amber, bg: '#f5f7fa', text: '#0b1f3a', muted: '#5b6b82', border: '#d7dee8' };
  const font = "font-family:Inter,system-ui,-apple-system,'Segoe UI',Roboto,sans-serif";
  const para = (s: string) => h`<p style="margin:0 0 16px;${raw(font)};font-size:16px;line-height:1.55;color:${c.text}">${s}</p>`;
  const btn = o.action
    ? h`<table role="presentation" cellpadding="0" cellspacing="0" style="margin:8px 0 20px"><tr><td style="background:${c.amber};border-radius:6px">
<a href="${o.action.url}" style="display:inline-block;padding:12px 20px;${raw(font)};font-size:15px;font-weight:700;color:${c.night};text-decoration:none">${o.action.label}</a>
</td></tr></table>
<p style="margin:0 0 16px;${raw(font)};font-size:13px;line-height:1.5;color:${c.muted}">Or open this link: <a href="${o.action.url}" style="color:#0e7c8a;word-break:break-all">${o.action.url}</a></p>`
    : '';
  const html = h`<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="color-scheme" content="light only"><title>${o.heading}</title></head>
<body style="margin:0;padding:0;background:${c.bg}">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${c.bg}"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px">
<tr><td style="background:${c.night};border-radius:10px 10px 0 0;padding:16px 24px;${raw(font)};font-size:18px;font-weight:700;letter-spacing:.02em;color:#ffffff">
${BRAND.name}<span style="color:${c.amber}"> ·</span></td></tr>
<tr><td style="background:#ffffff;border:1px solid ${c.border};border-top:0;border-radius:0 0 10px 10px;padding:28px 24px 12px">
<h1 style="margin:0 0 16px;${raw(font)};font-size:22px;line-height:1.25;color:${c.text}">${o.heading}</h1>
${o.lines.map(para)}${btn}
</td></tr>
<tr><td style="padding:16px 8px;${raw(font)};font-size:12px;line-height:1.5;color:${c.muted};text-align:center">
${o.footer ? h`${o.footer}<br>` : ''}${BRAND.name}: ${BRAND.tagline} Not for real-world navigation.</td></tr>
</table></td></tr></table></body></html>`.value;
  const text = [o.heading, '', ...o.lines.flatMap((l) => [l, '']), ...(o.action ? [`${o.action.label}: ${o.action.url}`, ''] : []),
    ...(o.footer ? [o.footer, ''] : []), `-- ${BRAND.name}: ${BRAND.tagline}`].join('\n');
  return { html, text };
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
