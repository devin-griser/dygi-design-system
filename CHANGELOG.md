# Changelog

## 0.7.0, 2026-12-15

- Added the token check, `check-tokens.mjs`. It finds colours, font sizes, timings and corners typed in by hand where a token should be used. It runs on every pull request here, and a site can run it with `npx dygi-check-tokens <file.css>`.
- Added AGENTS.md: how to build with the system and how to change it, for people and for AI tools. CLAUDE.md points to it.
- The components' 160ms timings now use --dur-fast. Nothing looks different.

## 0.6.0, 2026-12-15

Moves the parts dygi.org built for itself into the system, so Drive and anything after it can use them. The site looks the same: every page was checked at phone and desktop width, in light and dark, before and after.

- Added the nav: logo, links, the Programs dropdown and one action, folding into a full-screen menu on phones, with a bar that hides on scroll down.
- Added the four-column footer, with a bottom row for the theme picker (light, dark or match the device).
- Added the segmented switch (One-time and Monthly on the donate card) and the preset amounts grid with an Other field.
- Added the thank-you and error lines for forms, the sponsor wall and the photo placeholder.
- Added the load-in motion: headings rise word by word, blocks fade up, with a lighter version for slow phones and a short fade for reduced motion.
- Added two timing tokens, --dur-fast (160ms) and --dur-base (240ms). The new parts use them.

## 0.5.0, 2026-12-15

Brings in what the new dygi.org changed while it was being built, Dec 9 to 14.

- Added --ease-out, the one motion curve, and every component now uses it in place of the raw curve.
- Headings on phones get a little more line height (1.1), less tightening and 106% width, after Devin said "some of the type felt tight".
- Chips and toggles animate only their colours, and a selected chip no longer changes on hover.
- The offer card lifts on hover only with a mouse or trackpad, so it doesn't stick lifted after a tap on a phone.

## 0.4.0, 2026-12-08

- Added DYGI's official logo, stacked and horizontal, as SVG files in `logo/`, with a Logo page in the docs. They're David Le's Dec 5 exports, unchanged.

## 0.3.0, 2026-12-08

- Added a tweak panel to the docs. It shows on preview links and locally, never on the shared link, and copies changes out for a pull request.
- Added a reference under each component (classes, states and dials) and a built Do and Don't for eight of them.
- Added live contrast checks for every colour pair in both themes.

## 0.2.0, 2026-12-08

- Added components.css with the parts DYGI Drive already uses: buttons and the text link, the text input, the toggle, option chips, the date tile, the step header, the total bar, the offer card, the info list card and the timeline. Their type sizes now sit on the scale.
- Added --r-sm, a 12px small corner for inputs, date tiles and the step number badge.
- The toggle turns on in the text colour, like selected chips, and inputs on the light theme sit on white with a border.
- Added the section header, status label, date block, photo with caption, quote, footer, event card, event row, newsletter sign-up and empty state.
- The reference page is now set up like developer docs: a side menu, search, an Install page, and an HTML sample with a Copy button under every component.
- Added an Examples page with real sections built from the components: upcoming events, an empty events list, the top of a program page, Drive's booking form and the footer.

## 0.1.0, 2026-12-08

- First version: colours for dygi.org (light) and Drive (dark), one orange, the type scale, Lucide icons, and the rules for using them.
