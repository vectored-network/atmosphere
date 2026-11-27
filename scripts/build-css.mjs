// Writes dist/atmosphere.css (tokens + components in one file) for sites that use the CSS without page():
// import '@vectored-network/atmosphere/atmosphere.css'. Plain JS so it also runs during a git install.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const src = (f) => readFileSync(new URL(`../src/${f}`, import.meta.url), 'utf8');
const { version } = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
mkdirSync(new URL('../dist/', import.meta.url), { recursive: true });
writeFileSync(new URL('../dist/atmosphere.css', import.meta.url),
  `/*! Atmosphere ${version} | Vectored design system | MIT */\n${src('tokens.css')}\n${src('atmosphere.css')}`);
