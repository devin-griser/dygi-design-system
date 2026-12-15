#!/usr/bin/env node
// Token check: finds values typed into CSS by hand that should come from tokens.css.
// Usage: node check-tokens.mjs <file.css> [more.css] [--strict]
//
// Fails (exit 1) on:
//   - any colour typed in (hex, rgb, hsl) outside tokens.css, except shadow colours
//   - a font size, timing or corner that equals a token's value, so var(--token) should be used
// Warns on:
//   - shadow colours (there are no shadow tokens yet)
//   - font sizes off the type scale, timings other than --dur-fast and --dur-base
// --strict turns warnings into failures.
// To keep a value on purpose, put /* raw: the reason */ on the same line.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const args = process.argv.slice(2);
const strict = args.includes('--strict');
const files = args.filter(a => !a.startsWith('--'));
if (!files.length) { console.error('Usage: node check-tokens.mjs <file.css> [more.css] [--strict]'); process.exit(2); }

// Read the token values: from the installed package next to this script
const here = path.dirname(fileURLToPath(import.meta.url));
const tokensCss = fs.readFileSync(path.join(here, 'tokens.css'), 'utf8');
const tokens = {};
for (const m of tokensCss.matchAll(/(--[a-z0-9-]+)\s*:\s*([^;]+);/g)) (tokens[m[1]] ||= new Set()).add(m[2].trim().toLowerCase());
const family = prefix => Object.entries(tokens).filter(([k]) => k.startsWith(prefix));
// A token counts as a match only if it has that one value everywhere (both themes, phone and desktop)
const match = (value, prefix) => family(prefix).filter(([, v]) => v.size === 1 && v.has(value)).map(([k]) => k);
const partly = (value, prefix) => family(prefix).filter(([, v]) => v.size > 1 && v.has(value)).map(([k]) => k);

const COLOUR = /#[0-9a-fA-F]{3,8}\b|\b(?:rgba?|hsla?)\([^)]*\)/g;
const TIME = /(?<![\w.-])(\d*\.?\d+)(ms|s)\b/g;
let fails = 0, warns = 0;

for (const file of files) {
  if (path.basename(file) === 'tokens.css') continue;
  const src = fs.readFileSync(file, 'utf8');
  const lines = src.split('\n');
  // blank out comments, keeping line positions
  const code = src.replace(/\/\*[\s\S]*?\*\//g, c => c.replace(/[^\n]/g, ' '));
  for (const m of code.matchAll(/([a-z-]+)\s*:\s*([^;{}]+)/g)) {
    const prop = m[1], value = m[2].trim();
    const line = code.slice(0, m.index).split('\n').length;
    if (/\/\*\s*raw:/.test(lines[line - 1])) continue;
    const report = (level, msg) => {
      if (level === 'warn' && strict) level = 'fail';
      level === 'fail' ? fails++ : warns++;
      console.log(`${file}:${line}  ${level === 'fail' ? 'FAIL' : 'warn'}  ${prop}: ${value.slice(0, 70)}\n    ${msg}`);
    };
    // colours
    for (const c of value.match(COLOUR) || []) {
      if (/shadow|filter/.test(prop)) { report('warn', `Shadow colour ${c} is typed in. There are no shadow tokens yet.`); continue; }
      const names = match(c.toLowerCase(), '--');
      const some = partly(c.toLowerCase(), '--');
      report('fail', names.length ? `Use var(${names.join(') or var(')}) in place of ${c}.`
        : some.length ? `${c} is var(${some[0]}) in one theme only. Use the token, or mark it raw if it must stay ${c} in both.`
        : `${c} isn't a DYGI colour. Use a colour token, or ask for one.`);
    }
    // font sizes
    const size = prop === 'font-size' ? value : prop === 'font' ? (value.match(/(\d*\.?\d+px)/) || [])[1] : null;
    if (size && /^\d*\.?\d+px$/.test(size)) {
      const names = match(size, '--size-');
      const some = partly(size, '--size-');
      names.length ? report('fail', `${size} is var(${names.join(') or var(')}).`)
        : report('warn', some.length ? `${size} is var(${some[0]}) at one screen size only. Use the token so it scales.` : `${size} is off the type scale.`);
    }
    // timings
    if (/^(transition|animation)/.test(prop)) for (const t of value.matchAll(TIME)) {
      if (Number(t[1]) === 0) continue;
      const v = t[2] === 's' ? `${Number(t[1]) * 1000}ms` : `${t[1]}ms`;
      const names = match(v, '--dur-');
      names.length ? report('fail', `${t[0]} is var(${names[0]}).`) : report('warn', `${t[0]} isn't one of the timing tokens (--dur-fast 160ms, --dur-base 240ms).`);
    }
    // corners
    if (prop === 'border-radius' && /^\d*\.?\d+px$/.test(value)) {
      const names = match(value, '--r');
      if (names.length) report('fail', `${value} is var(${names[0]}).`);
    }
  }
}
console.log(`\n${fails} to fix, ${warns} to look at`);
process.exit(fails ? 1 : 0);
