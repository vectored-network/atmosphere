# atmosphere — the Vectored brand and design system (public repo)

Every Vectored app imports this package for its look and its HTML: `page()`, `h`, `asset()`, `map()`, `email()`, the CSS
tokens and the logo. Published on npm as `@vectored-network/atmosphere`; docs at https://vectored-network.github.io/atmosphere/.
**A change here changes every app** once it moves to the new tag, so keep changes small and backwards compatible.

## Rules
- **Public repo.** No secrets, internal URLs, staff names or server details. Ever.
- Colours, fonts and spacing live only in `src/tokens.css`, as `--atm-*` variables, with a dark value for every light one
  (both the `@media` block and `[data-theme="dark"]` block: keep them identical).
- `h` must escape every interpolated value. Any change to `h`, `escape` or `page` needs a test that fails when escaping breaks.
- `asset()` serves only the files in its table (no paths from the request reach the filesystem).
- No runtime dependencies. No framework. Plain CSS (no preprocessor).
- Release = bump `version`, merge, publish a GitHub release `vX.Y.Z`: the `publish` workflow puts it on npm. Never move a
  tag or reuse a version (npm refuses it anyway).
- Every export in `package.json` must exist in the published files (`npm pack --dry-run` in CI shows them).

## Test
`npm test && npm run check`, and look at `npm run site` (site/index.html) in both themes after a CSS change.

Commits: Conventional Commits (`feat:`, `fix:`, `chore(scope):`).
