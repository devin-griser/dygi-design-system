# DYGI design system

The logo, colours, type and icons for dygi.org and DYGI Drive. Both sites install this repo, so they read the same values.

See it: https://dygi-design-system.vercel.app

## Using it in a site

Install a tagged version:

```
npm install github:devin-griser/dygi-design-system#v0.7.0
```

Then load the tokens before your own CSS:

```css
@import "dygi-design-system/tokens.css";
@import "dygi-design-system/components.css";
```

- Component class names start with `dg-`, like `.dg-btn` and `.dg-btn-secondary`.
- Load the fonts from Google Fonts: Archivo (width and weight axes), Inter, and Silkscreen if the page has pixel art.
- dygi.org adds `data-theme="light"` to the `html` tag. Drive uses the default dark theme.
- Use the variables, like `var(--orange)` and `var(--size-h2)`, never the hex or pixel values.
- The logo files are in `logo/`, stacked and horizontal. Use them as they are.
- Icons come from `lucide-react`, or `lucide@1.88.0` on a plain page, at a 2px stroke.

## Proposing a change

1. Make a branch and change `tokens.css`, the page (`index.html`), or both.
2. Open a pull request. Vercel posts a preview link of the page with your change on it.
3. Devin reviews and merges.
4. The change gets a new version number, a tag, and one line in `CHANGELOG.md`.

Ask Devin before adding a new value or a new shade of orange.

## Before a pull request

Read AGENTS.md. Then run the token check on your CSS, which finds values typed in where a token should be used:

```
npx dygi-check-tokens path/to/your.css
```

In this repo it runs on every pull request against `components.css`.

## Taking an update in a site

Sites stay on the version they installed until someone updates them on purpose. To update, change the tag in the install command (for example `#v0.7.0`), run the site, and check its pages before shipping.

Version numbers: the last number goes up for a small fix, the middle number for something added or a value changed, and the first number for a change that breaks existing pages, like a renamed variable.
