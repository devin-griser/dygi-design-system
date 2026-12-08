// Tweak panel: try new values on the real components, then copy them out as a change for a pull request.
// It only changes this browser's view of the page. Nothing is saved to the system until a pull request is merged.
// It shows on preview links (behind the Vercel login) and on this computer, never on the shared link.
(() => {
  const SHARED_HOST = 'dygi-design-system.vercel.app';
  if (location.hostname === SHARED_HOST) return;

  const COLOURS = [
    ['--bg', 'Background'], ['--surface', 'Cards and inputs'], ['--surface-2', 'Second surface'],
    ['--text', 'Text'], ['--text-2', 'Secondary text'], ['--text-3', 'Quietest text'],
    ['--orange', 'Orange'], ['--orange-hover', 'Button hover'], ['--orange-ink', 'Text on orange'], ['--link', 'Link text'],
  ];
  const RANGES = [
    ['--r', 'Corner', 0, 32], ['--r-sm', 'Small corner', 0, 24],
    ['--size-h1', 'Heading 1', 48, 96], ['--size-h2', 'Heading 2', 32, 72], ['--size-h3', 'Heading 3', 20, 40],
    ['--size-h4', 'Heading 4', 16, 30], ['--size-body', 'Body', 14, 20], ['--size-small', 'Small', 11, 15],
  ];
  const DIALS = [['--dg-input-bg', 'Input fill'], ['--dg-date-bg', 'Date block fill']];
  const FILLS = ['--bg', '--surface', '--surface-2'];
  const THEMES = [['light', 'dygi.org (light)'], ['dark', 'Drive (dark)']];
  const KEY = 'dygi-tweaks';

  // Read the current values from the stylesheets, before any tweak is applied.
  const probe = t => { const d = document.createElement('div'); d.dataset.theme = t; d.hidden = true; document.body.append(d); const cs = getComputedStyle(d); return [d, cs]; };
  const hex = v => {
    v = v.trim(); if (v.startsWith('#')) return v.length === 4 ? '#' + [...v.slice(1)].map(c => c + c).join('') : v.toLowerCase();
    const m = v.match(/rgba?\(([^)]+)\)/); return m ? '#' + m[1].split(',').slice(0, 3).map(n => (+n).toString(16).padStart(2, '0')).join('') : v;
  };
  const base = { light: {}, dark: {}, root: {} };
  for (const [t] of THEMES) {
    const [d, cs] = probe(t);
    COLOURS.forEach(([v]) => base[t][v] = hex(cs.getPropertyValue(v)));
    DIALS.forEach(([v]) => base[t][v] = cs.getPropertyValue(v).trim().replace(/\s+/g, ''));
    d.remove();
  }
  // Sizes and corners are read at desktop width from the stylesheet, so a phone visit still gets the desktop values.
  const desk = { '--size-h1': 72, '--size-h2': 54, '--size-h3': 30, '--size-h4': 23, '--size-body': 17, '--size-small': 13 };
  const rootCS = getComputedStyle(document.documentElement);
  RANGES.forEach(([v]) => base.root[v] = desk[v] ?? parseFloat(rootCS.getPropertyValue(v)));

  let tw = { light: {}, dark: {}, root: {} };
  try { tw = Object.assign(tw, JSON.parse(localStorage.getItem(KEY)) || {}); } catch {}

  const style = document.createElement('style');
  style.id = 'tweaks';
  document.head.append(style);

  const decl = o => Object.entries(o).map(([k, v]) => `${k}: ${v};`).join(' ');
  const apply = () => {
    const sizes = Object.fromEntries(Object.entries(tw.root).filter(([k]) => k.startsWith('--size')).map(([k, v]) => [k, v + 'px']));
    const radii = Object.fromEntries(Object.entries(tw.root).filter(([k]) => k.startsWith('--r')).map(([k, v]) => [k, v + 'px']));
    style.textContent =
      `:root, [data-theme="dark"] { ${decl(tw.dark)} }\n[data-theme="light"] { ${decl(tw.light)} }\n` +
      `:root { ${decl(radii)} }\n@media (min-width: 961px) { :root { ${decl(sizes)} } }`;
    localStorage.setItem(KEY, JSON.stringify(tw));
    const n = Object.values(tw).reduce((a, o) => a + Object.keys(o).length, 0);
    btn.querySelector('.dot').hidden = !n;
    panel.querySelectorAll('[data-var]').forEach(el => {
      const { scope, var: v } = el.dataset;
      el.closest('.dial').querySelector('span').classList.toggle('changed', v in tw[scope]);
    });
    window.dgRefresh?.();
  };

  const set = (scope, v, val) => {
    const was = String(base[scope][v]);
    if (String(val) === was) delete tw[scope][v]; else tw[scope][v] = val;
    apply();
  };

  const change = () => {
    const lines = [];
    const add = (file, sel, scope, unit = '') => {
      const e = Object.entries(tw[scope]).filter(([k]) => file === 'components.css' ? k.startsWith('--dg-') : !k.startsWith('--dg-'));
      if (!e.length) return;
      lines.push(`${file}, ${sel}`);
      e.forEach(([k, v]) => lines.push(`  ${k}: ${v}${unit}; (was ${base[scope][k]}${unit})`));
    };
    add('tokens.css', '[data-theme="light"]', 'light');
    add('tokens.css', ':root, [data-theme="dark"]', 'dark');
    add('tokens.css', ':root (desktop sizes and corners)', 'root', 'px');
    add('components.css', '[data-theme="light"]', 'light');
    add('components.css', ':root, [data-theme="dark"]', 'dark');
    return lines.length ? lines.join('\n') : 'No changes yet.';
  };

  // The panel.
  const btn = document.createElement('button');
  btn.className = 'tweak-btn'; btn.type = 'button';
  btn.innerHTML = '<i data-lucide="sliders-horizontal"></i><span>Tweak</span><i class="dot" hidden></i>';
  const links = document.querySelector('.top-links');
  links?.parentNode.insertBefore(btn, links.nextSibling);

  const panel = document.createElement('aside');
  panel.className = 'tweak';
  panel.setAttribute('aria-label', 'Tweak the design system');
  const colourGroup = ([t, label]) => `<div class="tweak-group"><h4>Colours, ${label}</h4>${COLOURS.map(([v, n]) =>
    `<label class="dial"><span>${n}</span><input type="color" data-scope="${t}" data-var="${v}" value="${tw[t][v] || base[t][v]}"></label>`).join('')}</div>`;
  const opt = (cur) => FILLS.map(f => `<option value="var(${f})" ${cur === `var(${f})` ? 'selected' : ''}>${f.slice(2)}</option>`).join('');
  panel.innerHTML = `
    <div class="tweak-head">
      <h4>Tweak</h4>
      <p>Try values on the real components. Only you see this, on this page. To make a change real, copy it into a pull request.</p>
      <div class="row"><button class="dg-btn dg-btn-primary" data-act="copy" style="min-height:40px">Copy as change</button><button class="dg-btn dg-btn-secondary" data-act="reset" style="min-height:40px">Reset</button></div>
    </div>
    ${THEMES.map(colourGroup).join('')}
    <div class="tweak-group"><h4>Corners</h4>${RANGES.slice(0, 2).map(([v, n, lo, hi]) =>
      `<label class="dial"><span>${n}</span><output>${tw.root[v] ?? base.root[v]}px</output><input type="range" min="${lo}" max="${hi}" step="1" data-scope="root" data-var="${v}" value="${tw.root[v] ?? base.root[v]}"></label>`).join('')}</div>
    <div class="tweak-group"><h4>Type sizes, desktop</h4>${RANGES.slice(2).map(([v, n, lo, hi]) =>
      `<label class="dial"><span>${n}</span><output>${tw.root[v] ?? base.root[v]}px</output><input type="range" min="${lo}" max="${hi}" step="1" data-scope="root" data-var="${v}" value="${tw.root[v] ?? base.root[v]}"></label>`).join('')}</div>
    <div class="tweak-group"><h4>Component dials</h4>${THEMES.map(([t, label]) => DIALS.map(([v, n]) =>
      `<label class="dial"><span>${n}, ${t}</span><select data-scope="${t}" data-var="${v}">${opt(tw[t][v] || base[t][v])}</select></label>`).join('')).join('')}</div>
    <div class="tweak-group"><h4>Your change</h4><pre class="tweak-out"></pre></div>`;
  document.body.append(panel);

  const out = panel.querySelector('.tweak-out');
  const refreshOut = () => { out.textContent = change(); };
  panel.addEventListener('input', e => {
    const el = e.target.closest('[data-var]'); if (!el) return;
    const { scope, var: v } = el.dataset;
    const val = el.type === 'range' ? +el.value : el.value;
    if (el.type === 'range') el.closest('.dial').querySelector('output').textContent = val + 'px';
    set(scope, v, val); refreshOut();
  });
  panel.addEventListener('click', e => {
    const act = e.target.closest('[data-act]')?.dataset.act;
    if (act === 'copy') { navigator.clipboard?.writeText(change()); e.target.textContent = 'Copied'; setTimeout(() => e.target.textContent = 'Copy as change', 1400); }
    if (act === 'reset') {
      tw = { light: {}, dark: {}, root: {} }; apply(); refreshOut();
      panel.querySelectorAll('[data-var]').forEach(el => {
        const { scope, var: v } = el.dataset; el.value = base[scope][v];
        if (el.type === 'range') el.closest('.dial').querySelector('output').textContent = base[scope][v] + 'px';
      });
    }
  });
  btn.addEventListener('click', () => document.body.classList.toggle('tweak-open'));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') document.body.classList.remove('tweak-open'); });

  apply(); refreshOut();
  window.lucide?.createIcons();
})();
