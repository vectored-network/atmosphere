# atmosphere — the Vectored brand and design system (public repo)

Every Vectored app imports this package for its look and its HTML: `page()`, `h`, `asset()`, the CSS tokens and the logo.
**A change here changes every app** once it moves to the new tag, so keep changes small and backwards compatible.

## Rules
- **Public repo.** No secrets, internal URLs, staff names or server details. Ever.
- Colours, fonts and spacing live only in `src/tokens.css`, as `--atm-*` variables, with a dark value for every light one
  (both the `@media` block and `[data-theme="dark"]` block: keep them identical).
- `h` must escape every interpolated value. Any change to `h`, `escape` or `page` needs a test that fails when escaping breaks.
- `asset()` serves only the files in its table (no paths from the request reach the filesystem).
- No runtime dependencies. No framework. Plain CSS (no preprocessor).
- Release = bump `version`, tag `vX.Y.Z` on `main`. Never move an existing tag.

## Test
`npm test && npm run check`, and look at `npm run preview` in both themes after a CSS change.

Commits: Conventional Commits (`feat:`, `fix:`, `chore(scope):`).
