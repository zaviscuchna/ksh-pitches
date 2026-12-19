const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

// auto-stagger sourozenců
document.querySelectorAll('.board, .pgrid, .steps, .team, .stats').forEach(parent => {
  [...parent.children].forEach((el, i) => el.style.setProperty('--d', (i % 6) * 0.09 + 's'));
});

// scroll reveal
const io = new IntersectionObserver((es) => {
  es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in');
    if (e.target.matches('.stats')) countUp(e.target);
    io.unobserve(e.target);
  });
}, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });
document.querySelectorAll('.rv, .ri').forEach(el => io.observe(el));

// count-up statistik
function countUp(scope) {
  scope.querySelectorAll('.cnt').forEach(el => {
    const target = +el.dataset.n;
    if (reduced) { el.textContent = target; return; }
    const t0 = performance.now(), dur = 1600;
    const tick = (t) => {
      const p = Math.min((t - t0) / dur, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
}

// filtr projektů (stránka Projekty)
const btns = document.querySelectorAll('.filter button');
btns.forEach(b => b.addEventListener('click', () => {
  btns.forEach(x => x.classList.remove('on'));
  b.classList.add('on');
  const f = b.dataset.f;
  document.querySelectorAll('.pi').forEach(p => {
    p.classList.toggle('hide', f !== 'all' && p.dataset.c !== f);
  });
}));
// předvolba filtru z URL (#rodinne / #rekreacni / #ostatni)
if (btns.length && location.hash) {
  const btn = document.querySelector(`.filter button[data-f="${location.hash.slice(1)}"]`);
  if (btn) btn.click();
}

// před / po slider
document.querySelectorAll('.ba-wrap').forEach(w => {
  w.querySelector('input').addEventListener('input', e => {
    w.style.setProperty('--p', e.target.value + '%');
  });
});

// mobilní menu
const burger = document.querySelector('.burger');
const mobileNav = document.querySelector('.mobile-nav');
function setMenuOpen(open) {
  document.body.classList.toggle('nav-open', open);
  mobileNav?.classList.toggle('open', open);
  mobileNav?.setAttribute('aria-hidden', String(!open));
  burger?.setAttribute('aria-expanded', String(open));
  if (open) document.querySelector('header')?.classList.remove('hidden');
}
if (burger && mobileNav) burger.addEventListener('click', () => {
  setMenuOpen(!mobileNav.classList.contains('open'));
});
document.querySelectorAll('.mobile-nav a').forEach(a => a.addEventListener('click', () => setMenuOpen(false)));
addEventListener('keydown', e => {
  if (e.key === 'Escape' && mobileNav?.classList.contains('open')) {
    setMenuOpen(false);
    burger?.focus();
  }
});

// skrývání headeru při scrollu dolů
let lastY = 0, ticking = false;
addEventListener('scroll', () => {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(() => {
    const y = scrollY;
    document.querySelector('header').classList.toggle('hidden', y > 500 && y > lastY && !document.body.classList.contains('nav-open'));
    lastY = y;
    ticking = false;
  });
}, { passive: true });

// akordeon (Služby) — otevřená vždy jen jedna položka
document.querySelectorAll('.acc-item > button').forEach(btn => {
  btn.addEventListener('click', () => {
    const item = btn.parentElement;
    const wasOpen = item.classList.contains('open');
    item.parentElement.querySelectorAll('.acc-item').forEach(i => {
      i.classList.remove('open');
      i.querySelector('button').setAttribute('aria-expanded', 'false');
    });
    if (!wasOpen) { item.classList.add('open'); btn.setAttribute('aria-expanded', 'true'); }
  });
});

// filtr reaguje i na změnu hashe (dropdown → projekty.html#kategorie)
addEventListener('hashchange', () => {
  const btn = document.querySelector(`.filter button[data-f="${location.hash.slice(1)}"]`);
  if (btn) btn.click();
});

// ====== dynamická galerie (Projekty) ======
const grid = document.getElementById('pgrid');
if (grid && typeof pkmLoad === 'function') {
  const items = pkmLoad();

  // přepočítá šířky dlaždic tak, aby viditelné fotky vždy tvořily plné řádky
  function reflow() {
    const vis = [...grid.querySelectorAll('.pi:not(.hide)')];
    let n = vis.length, idx = 0, alt = 0;
    const put = (spans) => spans.forEach(s => {
      const el = vis[idx++];
      el.classList.remove('w4','w5','w6','w7','w12');
      el.classList.add('w' + s);
    });
    while (n > 0) {
      if (n === 1) { put([12]); n = 0; }
      else if (n === 2) { put([6, 6]); n = 0; }
      else if (n === 3) { put([4, 4, 4]); n = 0; }
      else if (alt % 2 === 0) { put(alt % 4 === 0 ? [7, 5] : [5, 7]); n -= 2; alt++; }
      else { put([4, 4, 4]); n -= 3; alt++; }
    }
  }

  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[c]));
  const ver = src => src.startsWith('data:') ? src : src + '?v=6';
  // pevné mezery: jednopísmenné předložky a spojky, zkratky před číslem
  const nb = s => String(s || '')
    .replace(/(^|[\s(„])([kvszouaiKVSZOUAI])\s+/g, '$1$2\u00a0')
    .replace(/(^|[\s(„])([kvszouaiKVSZOUAI])\s+/g, '$1$2\u00a0')
    .replace(/(č\.p\.|p\.č\.|k\.ú\.|st\.)\s+/g, '$1\u00a0')
    .replace(/(\d)\s+(osob)/g, '$1\u00a0$2');

  let html = '';
  items.forEach((p, i) => {
    const title = esc(nb(p.title));
    const dwg = p.tag === 'Výkres';
    const tagCls = p.tag === 'Vizualizace' ? ' viz' : dwg ? ' dwg' : '';
    // posuvník "před / po" — detail se otevírá tlačítkem, tažení ho neotevře
    if (p.ba) {
      html += `
      <figure class="pi w5 ri ba" data-c="${p.cat}" data-i="${i}">
        <span class="tag">${esc(p.tag)}</span>
        <div class="ba-wrap">
          <img src="${ver(p.ba.po)}" alt="${esc(p.title)} — po" loading="lazy" />
          <div class="ba-top"><img src="${ver(p.ba.pred)}" alt="${esc(p.title)} — před" loading="lazy" /></div>
          <div class="ba-line"></div>
          <span class="ba-lbl pred">Před</span>
          <span class="ba-lbl po-l">Po</span>
          <input type="range" min="2" max="98" value="50" aria-label="Porovnání před a po: ${esc(p.title)}" />
        </div>
        <button type="button" class="ba-detail" aria-haspopup="dialog" aria-label="Zobrazit detail: ${esc(p.title)}">Detail</button>
        <figcaption class="cap">${title}</figcaption>
      </figure>`;
      return;
    }
    html += `
      <figure class="pi w4 ri${dwg ? ' dwg' : ''}" data-c="${p.cat}" data-i="${i}">
        <span class="tag${tagCls}">${esc(p.tag)}</span>
        <img src="${ver(p.img)}" alt="${esc(p.title)}" loading="lazy"${p.pos ? ` style="object-position:${esc(p.pos)}"` : ''} />
        ${p.bp ? `<img class="bp" src="${ver(p.bp)}" alt="" loading="lazy" /><span class="bp-hint">Výkres ↔ dům</span>` : ''}
        <figcaption class="cap">${title}</figcaption>
      </figure>`;
  });
  grid.innerHTML = html;

  // reveal + stagger pro nově vytvořené prvky
  [...grid.children].forEach((el, i) => { el.style.setProperty('--d', (i % 6) * 0.09 + 's'); io.observe(el); });

  // filtr znovu napojit (tlačítka už existují) + přepočet rozložení
  document.querySelectorAll('.filter button').forEach(b => b.addEventListener('click', () => {
    const f = b.dataset.f;
    grid.querySelectorAll('.pi').forEach(p => p.classList.toggle('hide', f !== 'all' && p.dataset.c !== f));
    reflow();
  }));

  // slider
  grid.querySelectorAll('.ba-wrap').forEach(w => {
    w.querySelector('input').addEventListener('input', e => w.style.setProperty('--p', e.target.value + '%'));
  });

  // znovu aplikovat filtr předvolený z URL (grid vznikl až teď)
  const preset = document.querySelector('.filter button.on');
  if (preset && preset.dataset.f !== 'all') {
    grid.querySelectorAll('.pi').forEach(p => p.classList.toggle('hide', p.dataset.c !== preset.dataset.f));
  }
  reflow();

  // ====== lightbox ======
  const lb = document.getElementById('lb');
  const lbImg = lb.querySelector('img');
  let cur = 0;
  let lbReturnFocus = null;
  const visible = () => [...grid.querySelectorAll('.pi[data-i]:not(.hide)')];

  function openLb(i) {
    const p = items[i];
    if (!p) return;
    const wasOpen = lb.classList.contains('open');
    if (!wasOpen) lbReturnFocus = document.activeElement;
    cur = i;
    lbImg.src = ver(p.full || p.img);
    lbImg.alt = p.title;
    lb.classList.toggle('dwg', p.tag === 'Výkres');
    lb.querySelector('.lb-meta').textContent = `${p.tag} · ${CAT_LABELS[p.cat] || ''}`;
    lb.querySelector('h3').textContent = nb(p.title);
    lb.querySelector('p').textContent = nb(p.desc);
    const link = lb.querySelector('.lb-link');
    if (link) {
      link.hidden = !p.link;
      if (p.link) {
        link.href = p.link;
        try { link.textContent = 'Web: ' + new URL(p.link).hostname.replace(/^www\./, ''); }
        catch (e) { link.textContent = 'Web projektu'; }
      }
    }
    lb.classList.add('open');
    lb.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    if (!wasOpen) lb.querySelector('.lb-x').focus();
  }
  function closeLb() {
    lb.classList.remove('open');
    lb.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    lbReturnFocus?.focus();
  }
  function stepLb(dir) {
    const vis = visible().map(el => +el.dataset.i);
    if (!vis.length) return;
    const pos = vis.indexOf(cur);
    openLb(vis[(pos + dir + vis.length) % vis.length]);
  }

  grid.querySelectorAll('.pi.ba[data-i] .ba-detail').forEach(btn => {
    btn.addEventListener('click', () => openLb(+btn.closest('.pi').dataset.i));
  });
  grid.querySelectorAll('.pi[data-i]:not(.ba)').forEach(el => {
    el.tabIndex = 0;
    el.setAttribute('role', 'button');
    el.setAttribute('aria-haspopup', 'dialog');
    el.setAttribute('aria-label', 'Zobrazit detail: ' + items[+el.dataset.i].title);
    el.addEventListener('click', () => openLb(+el.dataset.i));
    el.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openLb(+el.dataset.i);
      }
    });
  });
  lb.querySelector('.lb-x').addEventListener('click', closeLb);
  lb.querySelector('.lb-prev').addEventListener('click', () => stepLb(-1));
  lb.querySelector('.lb-next').addEventListener('click', () => stepLb(1));
  lb.addEventListener('click', e => { if (e.target === lb) closeLb(); });
  addEventListener('keydown', e => {
    if (!lb.classList.contains('open')) return;
    if (e.key === 'Tab') {
      const buttons = [...lb.querySelectorAll('button, a[href]:not([hidden])')];
      const first = buttons[0], last = buttons[buttons.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
    if (e.key === 'Escape') closeLb();
    if (e.key === 'ArrowLeft') stepLb(-1);
    if (e.key === 'ArrowRight') stepLb(1);
  });
}

// ====== přepisy z administrace (DEMO — localStorage) ======
try {
  const teamData = JSON.parse(localStorage.getItem('pkm_team_v2'));
  if (teamData) document.querySelectorAll('.team .member').forEach((m, i) => {
    const t = teamData[i]; if (!t) return;
    const h3 = m.querySelector('h3'); if (h3) h3.textContent = t.name;
    const role = m.querySelector('.role'); if (role) role.textContent = t.role;
    if (t.photo) {
      const ph = m.querySelector('.ph');
      if (ph) ph.innerHTML = `<img src="${t.photo}" alt="${t.name}" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover" />`;
    }
  });
  const c = JSON.parse(localStorage.getItem('pkm_contact_v2'));
  if (c) {
    const set = (k, fn) => document.querySelectorAll(`[data-pkm="${k}"]`).forEach(fn);
    if (c.tel) set('tel', el => { el.textContent = c.tel; if (el.tagName === 'A') el.href = 'tel:+420' + c.tel.replace(/\s/g, ''); });
    if (c.email) set('email', el => { el.textContent = c.email; if (el.tagName === 'A') el.href = 'mailto:' + c.email; });
    if (c.adresa) set('adresa', el => el.textContent = c.adresa);
    if (c.ico) set('ico', el => el.textContent = c.ico);
    if (c.fb) set('fb', el => { if (el.tagName === 'A') el.href = c.fb; });
  }
} catch (e) {}

// ====== poptávkový formulář (FormSubmit, odeslání bez opuštění stránky) ======
const pf = document.getElementById('poptavka-form');
if (pf) {
  const status = pf.querySelector('.form-status');
  const btn = pf.querySelector('button[type=submit]');
  const btnText = btn.textContent;
  const fields = ['jmeno', 'kontakt', 'zprava'].map(n => pf.elements[n]);
  const okKontakt = v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) || v.replace(/[^\d]/g, '').length >= 9;
  const check = el => {
    const v = el.value.trim();
    const ok = el.name === 'kontakt' ? okKontakt(v) : v.length >= (el.name === 'zprava' ? 5 : 2);
    el.setAttribute('aria-invalid', String(!ok));
    el.parentElement.querySelector('.err').hidden = ok;
    return ok;
  };
  fields.forEach(el => el.addEventListener('blur', () => { if (el.value) check(el); }));
  fields.forEach(el => el.addEventListener('input', () => { if (el.getAttribute('aria-invalid') === 'true') check(el); }));
  const say = (text, kind) => { status.hidden = false; status.className = 'form-status ' + kind; status.textContent = text; };

  if (new URLSearchParams(location.search).has('odeslano')) say('Děkujeme, poptávka odešla. Ozveme se vám co nejdříve.', 'ok');

  pf.addEventListener('submit', async e => {
    e.preventDefault();
    const bad = fields.filter(el => !check(el));
    if (bad.length) { bad[0].focus(); return; }
    if (pf.elements._honey.value) return;
    const data = new FormData(pf);
    const kontakt = data.get('kontakt').trim();
    if (kontakt.includes('@')) data.set('_replyto', kontakt);
    btn.disabled = true; btn.textContent = 'Odesílám…'; status.hidden = true;
    try {
      const r = await fetch(pf.action.replace('formsubmit.co/', 'formsubmit.co/ajax/'), {
        method: 'POST', headers: { Accept: 'application/json' }, body: data
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || String(j.success) !== 'true') throw new Error(j.message || r.status);
      pf.reset();
      fields.forEach(el => el.removeAttribute('aria-invalid'));
      say('Děkujeme, poptávka odešla. Ozveme se vám co nejdříve.', 'ok');
    } catch (err) {
      say('Odeslání se nepovedlo. Napište nám prosím přímo na ondramichalek@seznam.cz nebo zavolejte na 724 765 254.', 'bad');
    } finally {
      btn.disabled = false; btn.textContent = btnText;
    }
  });
}
