# Contributing to Atmosphere

Thanks for helping. Atmosphere is used by every Vectored website and email, so a change here shows up everywhere.

1. **Open an issue first** for anything bigger than a fix, so we can agree on it before you build it.
2. **Branch from `main`** and open a pull request. Keep it small: one component or one fix per PR.
3. **Tokens only.** Colours, fonts, spacing and radius live in `src/tokens.css` as `--atm-*` variables, each with a dark
   value (in both dark blocks). Components use the variables, never raw values.
4. **Plain CSS and no dependencies.** No preprocessor, no framework, nothing that has to be downloaded at runtime.
5. **Safety.** `h` must escape every value; any change to `h`, `escape`, `page`, `map` or `email` needs a test that fails
   when escaping breaks.
6. **Check it:** `npm test && npm run check`, then `npm run site` and look at `site/index.html` in light and dark mode.
7. **Commits** follow [Conventional Commits](https://www.conventionalcommits.org/): `feat:`, `fix:`, `docs:`, `chore:`.
8. Don't bump the version in your PR; the maintainers do that when they release.

Security problem? Please don't open an issue: use **Security → Report a vulnerability** on this repository.

By contributing you agree that your contribution is released under the MIT licence.
