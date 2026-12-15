# Working with the DYGI design system

This file is for anyone building dygi.org or DYGI Drive, and for any AI tool they use (Claude Code, Cursor, Copilot, Codex). Read all of it before changing a page.

The design system holds the logo, colours, type, icons, animation durations and shared components for both sites. The docs page, which shows all of it, is https://dygi-design-system.vercel.app.

## Building a page on a site

- Install the design system at a tagged version, like `npm install github:devin-griser/dygi-design-system#v0.7.0` (use the newest tag). Never copy its files into the site by hand, and never edit them inside the site.
- Load `tokens.css`, then `components.css`, then the site's own CSS.
- Use the components first. Their classes start with `dg-` (`.dg-btn`, `.dg-nav`, `.dg-segmented`). Each one is on the docs page with its HTML. Write new CSS only for what no component covers.
- Don't hardcode values. Colours, font sizes, durations and border radius come from tokens: `var(--orange)`, `var(--size-h3)`, `var(--dur-fast)`, `var(--r)`. If no token fits, ask Devin for one before using a raw value.
- Icons are Lucide at a 2px stroke, at 16, 20 or 24px (`--icon-sm`, `--icon-md`, `--icon-lg`).
- dygi.org sets `data-theme="light"` on the `html` tag. Drive uses the default dark theme, so it sets nothing.
- Check the page at phone width (390px) and desktop width (1280px), in light and dark if the site has both, before opening a pull request.

## The token check

`check-tokens.mjs` finds hardcoded values. Run it on the site's CSS:

```
npx dygi-check-tokens src/styles/site.css
```

- **FAIL** means a hardcoded colour, or a size, duration or radius that exactly matches a token's value. Fix these before opening a pull request.
- **warn** means a shadow colour, a font size off the type scale, or a duration that isn't a token. Look at each one. Most should move to the nearest token.
- If a value has to stay as it is, put `/* raw: the reason */` at the end of its line. The reason is for the next person, so make it specific.

## Changing the design system itself

1. Make a branch. Change `tokens.css`, `components.css` or the docs page (`index.html`).
2. Run `node check-tokens.mjs components.css`. It also runs on every pull request.
3. Open a pull request. Vercel posts a preview link of the docs page with the change on it.
4. Add one line to `CHANGELOG.md` under the next version. Bump the middle number (0.7 to 0.8) for an addition or a changed value, and the last number for a small fix.
5. Devin reviews and merges.

Ask Devin before adding a new colour, a new shade of orange or a new font size.

## Why things are the way they are

Some choices are deliberate: one orange, a pure white light theme, no small labels above headings. If something looks deliberate, ask Devin why before changing it.
