// The docs shell: side navigation built from the page, search, the mobile menu, and code samples for each component.
(() => {
  const main = document.querySelector('.docs-main');
  const nav = document.querySelector('.docs-nav');

  // Code samples. Runs before the page copies each light panel into a dark one and before icons are drawn,
  // so the sample shows the markup a developer writes.
  const VOID = new Set(['input', 'img', 'br', 'hr', 'meta', 'link']);
  const attrs = el => [...el.attributes].map(a => a.value === '' ? ` ${a.name}` : ` ${a.name}="${a.value}"`).join('');
  const flat = html => html.replace(/\s+/g, ' ').replace(/> </g, '><').trim();
  const fmt = (node, d = 0) => {
    const pad = '  '.repeat(d);
    if (node.nodeType === 3) { const t = node.textContent.replace(/\s+/g, ' ').trim(); return t ? pad + t : ''; }
    if (node.nodeType !== 1) return '';
    const tag = node.tagName.toLowerCase();
    if (VOID.has(tag)) return `${pad}<${tag}${attrs(node)}>`;
    const one = `${pad}<${tag}${attrs(node)}>${flat(node.innerHTML)}</${tag}>`;
    if (!node.children.length || one.length <= 96) return one;
    const inner = [...node.childNodes].map(n => fmt(n, d + 1)).filter(Boolean).join('\n');
    return `${pad}<${tag}${attrs(node)}>\n${inner}\n${pad}</${tag}>`;
  };
  const sampleFor = panel => {
    const p = panel.cloneNode(true);
    p.querySelectorAll('.theme-name, .variant, .state-label').forEach(e => e.remove());
    p.querySelectorAll('[id]').forEach(e => e.removeAttribute('id'));
    p.querySelectorAll('label[for]').forEach(e => e.removeAttribute('for'));
    let nodes;
    const groups = [...p.querySelectorAll('.states')];
    if (groups.length) nodes = groups.flatMap(g => { const s = g.querySelector('.state'); return s ? [...s.children] : []; });
    else nodes = [...p.children];
    return nodes.map(n => fmt(n)).filter(Boolean).join('\n\n');
  };
  if (main) {
    main.querySelectorAll('.comp').forEach(comp => {
      const panel = comp.querySelector('[data-demo] .theme');
      if (!panel) return;
      const wrap = document.createElement('div');
      wrap.className = 'code-wrap';
      wrap.innerHTML = '<div class="code-head"><span>HTML</span><button class="copy" type="button"><i data-lucide="copy"></i>Copy</button></div><pre class="code" data-theme="dark"><code></code></pre>';
      wrap.querySelector('code').textContent = sampleFor(panel);
      comp.append(wrap);
    });
  }

  // Copy buttons, on samples and on the install blocks.
  document.querySelectorAll('pre.code').forEach(pre => {
    if (pre.previousElementSibling?.classList.contains('code-head')) return;
    const b = document.createElement('button');
    b.className = 'copy'; b.type = 'button'; b.innerHTML = '<i data-lucide="copy"></i>Copy';
    b.style.cssText = 'position:absolute;top:10px;right:10px';
    pre.append(b);
  });
  document.addEventListener('click', e => {
    const b = e.target.closest('.copy');
    if (!b) return;
    const code = (b.closest('.code-wrap') || b.closest('pre')).querySelector('code').textContent;
    navigator.clipboard?.writeText(code);
    const was = b.innerHTML;
    b.textContent = 'Copied';
    setTimeout(() => { b.innerHTML = was; window.lucide?.createIcons(); }, 1400);
  });

  // Side navigation, built from the sections and components on the page.
  if (main && nav) {
    const groups = new Map();
    main.querySelectorAll(':scope > section').forEach(sec => {
      const g = sec.dataset.group || 'Docs';
      if (!groups.has(g)) groups.set(g, []);
      if (g === 'Components') {
        sec.querySelectorAll('.comp[id]').forEach(c => groups.get(g).push([c.id, c.querySelector('h3').textContent.trim()]));
      } else {
        groups.get(g).push([sec.id, sec.dataset.nav || sec.querySelector('h1, h2').textContent.trim()]);
      }
    });
    nav.innerHTML = [...groups].map(([g, items]) =>
      `<div class="nav-group"><h4>${g}</h4>${items.map(([id, t]) => `<a href="#${id}" data-id="${id}">${t}</a>`).join('')}</div>`
    ).join('') + '<p class="nav-empty" hidden>Nothing matches.</p>';

    // Highlight the part of the page in view.
    const links = new Map([...nav.querySelectorAll('a')].map(a => [a.dataset.id, a]));
    const targets = [...links.keys()].map(id => document.getElementById(id)).filter(Boolean);
    const setCurrent = () => {
      const y = window.scrollY + 120;
      let cur = targets[0];
      for (const t of targets) if (t.getBoundingClientRect().top + window.scrollY <= y) cur = t;
      links.forEach(a => a.classList.toggle('is-current', a.dataset.id === cur?.id));
      const a = links.get(cur?.id);
      if (a && !nav.matches(':hover')) {
        const r = a.getBoundingClientRect(), n = nav.getBoundingClientRect();
        if (r.top < n.top + 40 || r.bottom > n.bottom - 40) a.scrollIntoView({ block: 'center' });
      }
    };
    let ticking = false;
    window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { setCurrent(); ticking = false; }); } }, { passive: true });
    // Photos load after the first jump to a #link and push the page down, so jump again once they're in.
    window.addEventListener('load', () => {
      const t = location.hash && document.getElementById(location.hash.slice(1));
      if (t) t.scrollIntoView();
      setCurrent();
    });

    nav.addEventListener('click', e => { if (e.target.closest('a')) document.body.classList.remove('nav-open'); });
  }

  // Search filters the side navigation. Press / to focus it, and Enter to jump to the first match.
  const search = document.querySelector('.search input');
  if (search && nav) {
    search.addEventListener('input', () => {
      const q = search.value.trim().toLowerCase();
      let any = false;
      nav.querySelectorAll('.nav-group').forEach(g => {
        let shown = 0;
        g.querySelectorAll('a').forEach(a => { const hit = !q || a.textContent.toLowerCase().includes(q); a.hidden = !hit; shown += hit; });
        g.hidden = !shown; any ||= !!shown;
      });
      nav.querySelector('.nav-empty').hidden = any;
    });
    search.addEventListener('keydown', e => {
      if (e.key === 'Enter') { const a = nav.querySelector('a:not([hidden])'); if (a) { location.hash = a.getAttribute('href'); search.blur(); } }
      if (e.key === 'Escape') { search.value = ''; search.dispatchEvent(new Event('input')); search.blur(); }
    });
    document.addEventListener('keydown', e => {
      if (e.key === '/' && !/input|textarea/i.test(document.activeElement.tagName)) { e.preventDefault(); search.focus(); }
    });
  }

  // Mobile menu.
  const btn = document.querySelector('.menu-btn');
  btn?.addEventListener('click', () => {
    const open = document.body.classList.toggle('nav-open');
    btn.setAttribute('aria-expanded', open);
  });
})();
