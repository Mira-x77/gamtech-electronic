const CATS = [
  ['Mouse', '<path d="M12 2a6 6 0 0 1 6 6v8a6 6 0 0 1-12 0V8a6 6 0 0 1 6-6z"/><line x1="12" y1="2" x2="12" y2="8"/>'],
  ['Keyboards', '<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M6 11h.01M10 11h.01M14 11h.01M18 11h.01M8 15h8"/>'],
  ['Headphones & Audio', '<path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"/>'],
  ['Storage', '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/>'],
  ['RAM & Memory', '<rect x="4" y="8" width="16" height="8" rx="1"/><path d="M8 8V6M12 8V6M16 8V6M8 16v2M12 16v2M16 16v2"/>'],
  ['Networking', '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>'],
  ['Cables & Converters', '<path d="M18 4l3 3-3 3"/><path d="M3 7h18M6 20l-3-3 3-3"/><path d="M21 17H3"/>'],
  ['Laptop Accessories', '<rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/>'],
  ['Computer Accessories', '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>'],
  ['Tools & Repair', '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>'],
  ['Adapters & Hubs', '<circle cx="12" cy="12" r="3"/><path d="M12 2v4M12 18v4M4.22 4.22l2.83 2.83M16.95 16.95l2.83 2.83M2 12h4M18 12h4M4.22 19.78l2.83-2.83M16.95 7.05l2.83-2.83"/>'],
  ['Replacement Keyboards', '<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M6 11h.01M10 11h.01M14 11h.01M18 11h.01M8 15h8"/>'],
  ['Batteries', '<rect x="6" y="7" width="12" height="14" rx="2"/><path d="M10 7V5h4v2"/><path d="M10 12h4"/>'],
  ['Chargers', '<path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>'],
  ['Screens', '<rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/>'],
];

function products() {
  const all = Array.isArray(window.GAMTECH_PRODUCTS) ? window.GAMTECH_PRODUCTS : [];
  return all.filter((p) => !p.hidden);
}

function esc(s) {
  return String(s || '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));
}

function t(key, vars) {
  return window.gsT ? window.gsT(key, vars) : key;
}
function catLabel(name) {
  const s = t('cat.' + name);
  return !s || s.indexOf('cat.') === 0 ? name : s;
}

function formatCFA(n) {
  return Math.round(Number(n)).toLocaleString('fr-FR') + ' CFA';
}

function priceHTML(p) {
  if (p.price == null || p.price === '') {
    return '<span class="gs-pnow">' + t('ask') + '</span>';
  }
  const now = Number(p.price);
  const was = p.was != null && p.was !== '' ? Number(p.was) : 0;
  const sale = was > now;
  const pct = sale ? Math.round((was - now) / was * 100) : 0;
  return `<span class="gs-pnow">${formatCFA(now)}</span>` +
    (sale ? `<span class="gs-pwas">${formatCFA(was)}</span><span class="gs-psave">-${pct}%</span>` : '');
}

function confirmUrl(p) {
  if (p.confirmUrl) return p.confirmUrl;
  const q = [p.name, p.cat].filter(Boolean).join(' ');
  return 'https://www.google.com/search?udm=2&q=' + encodeURIComponent(q);
}

function categoryIcon(p) {
  const text = String(p.name || '').toLowerCase();
  // RAM rows are filed under Storage in the price list, so look at the name
  // before falling back to the category icon.
  if (/\bddr\d?[a-z]?\b|\bram\b|memoire|so-?dimm|barette/.test(text)) {
    return '<rect x="4" y="8" width="16" height="8" rx="1"/><path d="M8 8V6M12 8V6M16 8V6M8 16v2M12 16v2M16 16v2"/>';
  }
  const found = CATS.find(([name]) => name === p.cat);
  return found
    ? found[1]
    : '<rect x="2" y="3" width="20" height="14" rx="2"/><circle cx="8" cy="9" r="2"/><path d="m21 15-5-5L5 20"/>';
}

function listRowHTML(p) {
  const addPrice = p.price == null || p.price === '' ? 0 : Number(p.price);
  return `<div class="gs-card">
    <button type="button" class="gs-card-img gs-card-img-empty" data-pd="${esc(p.id)}" aria-label="${esc(p.name)}">
      <svg class="gs-ph-ico" width="44" height="44" fill="none" stroke="currentColor" stroke-width="1.3" viewBox="0 0 24 24">${categoryIcon(p)}</svg>
      <span class="gs-ph-txt">${t('photoSoon') !== 'photoSoon' ? t('photoSoon') : 'Photo à venir'}</span>
    </button>
    <div class="gs-card-body">
      <span class="gs-card-brand">${esc(p.sub || p.cat || 'GamTech')}</span>
      <a href="/product/${encodeURIComponent(p.id)}" class="gs-card-name" data-pd="${esc(p.id)}">${esc(p.name)}</a>
      <div class="gs-card-price">${priceHTML(p)}</div>
    </div>
    <a href="#" class="gs-add-btn" data-id="${esc(p.id)}" data-price="${addPrice}" data-name="${esc(p.name)}" data-img="">
      <svg width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>
      ${t('add')}
    </a>
  </div>`;
}

function cardHTML(p) {
  if (p.listOnly || !p.img) return listRowHTML(p);
  const addPrice = p.price == null || p.price === '' ? 0 : Number(p.price);
  return `<div class="gs-card">
    <button type="button" class="gs-card-img" data-pd="${esc(p.id)}" aria-label="${esc(p.name)}"><img src="${esc(p.img)}" alt="${esc(p.name)}" decoding="async"></button>
    <div class="gs-card-body">
      <span class="gs-card-brand">${esc(p.sub || p.cat || 'GamTech')}</span>
      <a href="/product/${encodeURIComponent(p.id)}" class="gs-card-name" data-pd="${esc(p.id)}">${esc(p.name)}</a>
      <div class="gs-card-price">${priceHTML(p)}</div>
    </div>
    <a href="#" class="gs-add-btn" data-id="${esc(p.id)}" data-price="${addPrice}" data-name="${esc(p.name)}" data-img="${esc(p.img || '')}">
      <svg width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>
      ${t('add')}
    </a>
  </div>`;
}

const WA_PHONE = '22890597003';

function tokens(s) {
  return String(s || '')
    .toLowerCase()
    .replace(/usb[\s-]*c/g, ' usbc ')
    .replace(/type[\s-]*c/g, ' usbc ')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter((t) => t && t.length > 1);
}

function haystack(p) {
  return tokens([p.name, p.cat, p.sub, p.also].filter(Boolean).join(' ')).join(' ');
}

function tokenHit(hay, tok) {
  if (!tok) return false;
  if (hay.includes(tok)) return true;
  return hay.split(' ').some((w) => w.startsWith(tok) || (tok.length >= 3 && tok.startsWith(w) && w.length >= 3));
}

function hasAllTokens(hay, toks) {
  return toks.length > 0 && toks.every((t) => tokenHit(hay, t));
}

function queryLabel(name, model) {
  return [name, model].map((s) => String(s || '').trim()).filter(Boolean).join(' ').trim();
}

function waHref(label) {
  const msg = 'Bonjour GamTech, je cherche: ' + label;
  return 'https://wa.me/' + WA_PHONE + '?text=' + encodeURIComponent(msg);
}

function waAskHTML(label, note) {
  return `<div class="gs-find-row">
    <div class="gs-find-row-text">
      <strong>${esc(label)}</strong>
      <span>${esc(note)}</span>
    </div>
    <a class="gs-find-wa" href="${esc(waHref(label))}" target="_blank" rel="noopener noreferrer">${t('find.wa')}</a>
  </div>`;
}

function findMatches(nameQ, modelQ) {
  const nameToks = tokens(nameQ);
  const modelToks = tokens(modelQ);
  if (!nameToks.length && !modelToks.length) return [];
  const q = queryLabel(nameQ, modelQ).toLowerCase();
  return products()
    .map((p) => {
      // Image-less rows are bare model numbers (HP 15 BS, J60J5, 65W…) that are
      // easy to mix up across categories, so they only match their own name.
      // Photo products keep the broader name/category/model matching.
      const textOnly = !p.img || p.listOnly;
      const hay = textOnly ? tokens(p.name).join(' ') : haystack(p);
      const nameLow = String(p.name || '').toLowerCase();
      const nameHit = !nameToks.length || hasAllTokens(hay, nameToks);
      const modelHit = !modelToks.length || hasAllTokens(hay, modelToks);
      if (!nameHit || !modelHit) return null;
      let score = 0;
      if (nameToks.length && nameHit) score += 10;
      if (modelToks.length && modelHit) score += 20;
      if (nameToks.length && modelToks.length) score += 5;
      if (q && nameLow === q) score += 80;
      else if (q && nameLow.startsWith(q)) score += 40;
      else if (q && nameLow.includes(q)) score += 12;
      const last = (modelToks[modelToks.length - 1] || nameToks[nameToks.length - 1] || '');
      if (last && nameLow.split(/\s+/).some((w) => w.startsWith(last))) score += 15;
      return { p, score };
    })
    .filter(Boolean)
    .sort((a, b) => b.score - a.score || String(a.p.name).localeCompare(String(b.p.name)))
    .map((x) => x.p);
}

function scrollToFind() {
  const find = document.getElementById('find-model');
  const mn = document.querySelector('.gs-mn');
  if (!find) return;
  if (!mn) {
    find.scrollIntoView({ block: 'start' });
    return;
  }
  // Measure after the section switches above have been applied: if the find
  // section is still display:none its rect is (0,0) and the scroll lands at
  // the top of the shop, which looks like "jumped to the Mouse category".
  const top = find.getBoundingClientRect().top - mn.getBoundingClientRect().top + mn.scrollTop - 12;
  mn.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
}

// The theme's hash navigation shows one section at a time (Toute la boutique,
// Deals, Contact…). Searching must bring the home view back so the results in
// #find-model are visible instead of scrolling to the first shop category.
function revealFindView() {
  const find = document.getElementById('find-model');
  if (!find) return;
  const shopAll = document.getElementById('shop-all');
  const hidden = getComputedStyle(find).display === 'none';
  const shopOpen = shopAll && getComputedStyle(shopAll).display !== 'none';
  if ((hidden || shopOpen) && typeof window.gsShowHome === 'function') {
    window.gsShowHome();
  }
  if (getComputedStyle(find).display === 'none') find.style.display = '';
}

const LIVE_CAP = 40;
const SUGGEST_CAP = 12;

function renderHits(hits, label, live) {
  const hint = document.getElementById('gs-find-hint');
  const status = document.getElementById('gs-find-status');
  const grid = document.getElementById('gs-find-grid');
  const ask = document.getElementById('gs-find-ask');
  if (!grid || !ask) return;

  if (!label) {
    if (hint) hint.hidden = false;
    if (status) { status.hidden = true; status.textContent = ''; }
    grid.hidden = true;
    grid.innerHTML = '';
    ask.hidden = true;
    ask.innerHTML = '';
    return;
  }

  if (hint) hint.hidden = true;
  const shown = live ? hits.slice(0, LIVE_CAP) : hits;
  const withImg = shown.filter((p) => p.img && !p.listOnly);
  const listed = shown.filter((p) => !p.img || p.listOnly);

  if (status) {
    status.hidden = false;
    if (!hits.length) {
      status.textContent = live ? t('find.noneLive') : t('find.none');
    } else if (live && hits.length > shown.length) {
      status.textContent = t('find.show', { n: shown.length, t: hits.length });
    } else {
      status.textContent = hits.length === 1 ? t('find.one') : t('find.many', { n: hits.length });
    }
  }

  if (withImg.length) {
    grid.hidden = false;
    grid.innerHTML = withImg.map(cardHTML).join('');
  } else {
    grid.hidden = true;
    grid.innerHTML = '';
  }

  const rows = listed.map(listRowHTML);
  if (!hits.length) {
    rows.push(waAskHTML(label, t('find.ask')));
  } else if (!live) {
    rows.push(waAskHTML(label, t('find.wrong')));
  }
  ask.hidden = !rows.length;
  ask.innerHTML = rows.join('');
}

function runFind(nameQ, modelQ, opts) {
  const live = !!(opts && opts.live);
  const formName = document.getElementById('gs-find-name');
  const formModel = document.getElementById('gs-find-model');
  if (formName && nameQ != null) formName.value = nameQ;
  if (formModel && modelQ != null) formModel.value = modelQ;
  const name = (formName && formName.value) || '';
  const model = (formModel && formModel.value) || '';
  const label = queryLabel(name, model);
  const hits = label ? findMatches(name, model) : [];
  if (!live) revealFindView();
  renderHits(hits, label, live);
  if (!live && label) scrollToFind();
}

function suggestHTML(hits) {
  if (!hits.length) return '';
  return hits.map((p) => {
    const meta = p.price == null || p.price === '' ? esc(p.cat || '') : formatCFA(p.price);
    return `<button type="button" class="gs-suggest-item" data-name="${esc(p.name)}" data-cat="${esc(p.cat || '')}">
      <span class="gs-suggest-name">${esc(p.name)}</span>
      <span class="gs-suggest-meta">${meta}</span>
    </button>`;
  }).join('');
}

function bindSuggestBox(input, box) {
  if (!input || !box) return;
  const paint = () => {
    const q = input.value || '';
    const hits = q.trim() ? findMatches(q, '').slice(0, SUGGEST_CAP) : [];
    if (!hits.length) {
      box.hidden = true;
      box.innerHTML = '';
      return;
    }
    box.hidden = false;
    box.innerHTML = suggestHTML(hits);
  };
  input.addEventListener('input', paint);
  input.addEventListener('focus', paint);
  box.addEventListener('mousedown', (e) => {
    const item = e.target.closest('.gs-suggest-item');
    if (!item) return;
    e.preventDefault();
    const name = item.getAttribute('data-name') || '';
    input.value = name;
    box.hidden = true;
    runFind(name, '');
  });
}

let findBound = false;
function bindFind() {
  if (findBound) return;
  findBound = true;
  const form = document.getElementById('gs-find-form');
  const formName = document.getElementById('gs-find-name');
  const formModel = document.getElementById('gs-find-model');
  let liveTimer = 0;
  const live = () => {
    clearTimeout(liveTimer);
    liveTimer = setTimeout(() => runFind(undefined, undefined, { live: true }), 60);
  };
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      runFind();
    });
  }
  formName && formName.addEventListener('input', live);
  formModel && formModel.addEventListener('input', live);

  document.querySelectorAll('.gs-hd-search-form, .gs-mob-search-form').forEach((hdr) => {
    hdr.addEventListener('submit', (e) => {
      e.preventDefault();
      const q = (hdr.querySelector('input[type="search"]') || {}).value || '';
      document.getElementById('gs-hd-suggest')?.setAttribute('hidden', '');
      document.getElementById('gs-mob-suggest')?.setAttribute('hidden', '');
      runFind(q, '');
    });
  });

  bindSuggestBox(
    document.querySelector('.gs-hd-search-input'),
    document.getElementById('gs-hd-suggest')
  );
  bindSuggestBox(
    document.querySelector('.gs-mob-search-form input[type="search"]'),
    document.getElementById('gs-mob-suggest')
  );

  document.addEventListener('click', (e) => {
    if (e.target.closest('.gs-hd-search-wrap, .gs-mob-search-form, .gs-suggest')) return;
    const hd = document.getElementById('gs-hd-suggest');
    const mob = document.getElementById('gs-mob-suggest');
    if (hd) { hd.hidden = true; }
    if (mob) { mob.hidden = true; }
  });
}

function catSlug(name) {
  return String(name || '')
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function catId(name) {
  return 'cat-' + catSlug(name);
}

function stripOwnerNav() {
  document.querySelectorAll('a.gs-nav-a, a.gs-hd-action').forEach((a) => {
    const href = (a.getAttribute('href') || '').toLowerCase();
    const text = (a.textContent || '').replace(/\s+/g, ' ').trim().toLowerCase();
    if (href.includes('admin') || href === '#account' || text.includes('my account') || text.includes('stock desk')) {
      a.remove();
    }
  });
}

function shopAllBox() {
  let extra = document.getElementById('shop-all') || document.getElementById('gs-extra-cats');
  if (!extra) {
    extra = document.createElement('div');
    extra.id = 'shop-all';
    document.querySelector('.gs-mn')?.appendChild(extra);
  }
  extra.id = 'shop-all';
  return extra;
}

function catItem([name, ico]) {
  const label = catLabel(name);
  const short = label.length > 16 ? label.slice(0, 15) + '…' : label;
  return `<a href="#${catId(name)}" class="gs-cat">
    <div class="gs-cat-ico"><svg width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">${ico}</svg></div>
    <span class="gs-cat-lbl">${esc(short)}</span>
  </a>`;
}

function byCat(name) {
  return products().filter((p) => p.cat === name);
}

function shuffle(list) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = a[i];
    a[i] = a[j];
    a[j] = tmp;
  }
  return a;
}

function isNameOnlyKind(p) {
  if (!p || p.listOnly) return true;
  const blob = [p.cat, p.sub, p.name].filter(Boolean).join(' ').toLowerCase();
  return /batter(?:y|ies)|chargeur|chargers?\b|replacement keyboards?|\b(?:e|é)crans?\b|\bscreens?\b/.test(blob);
}

function mixByCategory(items) {
  const buckets = new Map();
  items.forEach((p) => {
    const key = p.cat || 'Other';
    if (!buckets.has(key)) buckets.set(key, []);
    buckets.get(key).push(p);
  });
  const cats = shuffle([...buckets.keys()]);
  cats.forEach((c) => {
    buckets.set(c, shuffle(buckets.get(c)));
  });
  const mixed = [];
  let more = true;
  while (more) {
    more = false;
    cats.forEach((c) => {
      const bucket = buckets.get(c);
      if (bucket.length) {
        mixed.push(bucket.shift());
        more = true;
      }
    });
  }
  return mixed;
}

function boot() {
  stripOwnerNav();
  const all = products();
  const sb = document.getElementById('gs-cats-list');
  if (sb) {
    sb.innerHTML = CATS.map(([name, ico]) =>
      `<a href="#${catId(name)}" class="gs-sb-cat"><svg width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">${ico}</svg>${esc(catLabel(name))}</a>`
    ).join('');
  }
  const row = document.getElementById('gs-cats-row');
  if (row) row.innerHTML = CATS.map((c) => catItem(c)).join('');

  const shortcuts = document.getElementById('gs-shortcuts');
  if (shortcuts) {
    shortcuts.innerHTML = CATS.map(([name, ico]) => {
      const label = catLabel(name);
      const short = label.length > 12 ? label.slice(0, 11) + '…' : label;
      return `<a href="#${catId(name)}" class="gs-sc">
        <span class="gs-sc-ico"><svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" viewBox="0 0 24 24">${ico}</svg></span>
        <span class="gs-sc-lbl">${esc(short)}</span>
      </a>`;
    }).join('');
  }

  const photo = mixByCategory(all.filter((p) => p.img && !isNameOnlyKind(p)));
  const deals = document.getElementById('gs-deals');
  if (deals) deals.innerHTML = photo.slice(0, 8).map(cardHTML).join('');

  const rec = document.getElementById('gs-rec');
  if (rec) rec.innerHTML = photo.slice(8, 16).map(cardHTML).join('');

  const extra = shopAllBox();
  extra.innerHTML = CATS.map(([name]) => {
    const items = byCat(name);
    if (!items.length) return '';
    const photos = items.filter((p) => p.img && !p.listOnly);
    const listed = items.filter((p) => !p.img || p.listOnly);
    return `<section class="gs-cat-block" id="${catId(name)}">
      <div class="gs-sh"><div><h2>${esc(catLabel(name))}</h2><p>${t('products', { n: items.length })}</p></div>
      <a href="#shop-all" class="gs-viewall">${t('viewall')}</a></div>
      ${photos.length ? `<div class="gs-grid">${photos.map(cardHTML).join('')}</div>` : ''}
      ${listed.length ? `<div class="gs-grid">${listed.map(listRowHTML).join('')}</div>` : ''}
    </section>`;
  }).join('');

  bindFind();
  // Only restore a section the visitor actually asked for. Passing an empty
  // hash used to scroll the shop to #shop-all, i.e. the first category.
  if (location.hash) goHash(location.hash);
}

function scrollMainTo(id) {
  const mn = document.querySelector('.gs-mn');
  if (!mn) return false;
  if (!id) {
    mn.scrollTo({ top: 0, behavior: 'smooth' });
    return true;
  }
  const target = document.getElementById(id);
  if (!target) return false;
  const top = target.getBoundingClientRect().top - mn.getBoundingClientRect().top + mn.scrollTop - 12;
  mn.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
  document.getElementById('gs-sb')?.classList.remove('open');
  document.getElementById('gs-ov')?.classList.remove('on');
  return true;
}

function resolveHash(hash) {
  const raw = decodeURIComponent(String(hash || '').replace(/^#/, '')).trim();
  if (!raw || raw === 'shop' || raw === 'shop-all') return 'shop-all';
  if (raw === 'deals') return 'deals';
  if (raw === 'arrivals' || raw === 'new') return 'arrivals';
  if (raw === 'sellers' || raw === 'best') return 'deals';
  if (raw === 'contact' || raw === 'about' || raw === 'privacy') return 'contact';
  if (raw.startsWith('cat-')) {
    if (document.getElementById(raw)) return raw;
    const slug = catId(raw.slice(4));
    if (document.getElementById(slug)) return slug;
  }
  if (document.getElementById(raw)) return raw;
  return '';
}

function goHash(hash) {
  const raw = decodeURIComponent(String(hash || '').replace(/^#/, '')).trim();
  const id = resolveHash(hash);

  // Highlight the top category pill that was clicked (matches #cat-<slug>)
  document.querySelectorAll('.gs-cat.active').forEach((el) => el.classList.remove('active'));
  if (raw.startsWith('cat-')) {
    const cat = document.querySelector('.gs-cat[href="#' + raw + '"]');
    if (cat) cat.classList.add('active');
  }

  // Highlight the matching sidebar category link
  document.querySelectorAll('.gs-sb-cat.active').forEach((el) => el.classList.remove('active'));
  if (id) {
    const sbc = document.querySelector('.gs-sb-cat[href="#' + id + '"]');
    if (sbc) sbc.classList.add('active');
  }

  if (!id) {
    // A category with no dedicated block still needs feedback:
    // keep the pill highlighted and reveal the full shop instead of doing nothing.
    if (raw.startsWith('cat-')) {
      scrollMainTo('shop-all');
      return true;
    }
    return false;
  }

  document.querySelectorAll('.gs-sc.active').forEach((el) => el.classList.remove('active'));
  const sc = document.querySelector('.gs-sc[href="#' + id + '"]');
  if (sc) sc.classList.add('active');

  // Categories live inside #shop-all. The theme nav script hides that block on
  // the home view, so reveal it before measuring/scrolling to the category.
  if (raw.indexOf('cat-') === 0) {
    const shopAll = document.getElementById('shop-all');
    if (shopAll) shopAll.style.display = 'block';
    const target = document.getElementById(id);
    if (target) target.style.display = 'block';
  }

  return scrollMainTo(id);
}

// Clicking a card image or a product name opens its detail page. Names are
// real links so crawlers can follow every product URL; images are buttons.
document.addEventListener('click', (e) => {
  const link = e.target.closest('a[data-pd]');
  if (link) return;
  const imgBtn = e.target.closest('.gs-card-img[data-pd]');
  if (!imgBtn) return;
  const id = imgBtn.getAttribute('data-pd');
  if (!id) return;
  window.location.href = '/product/' + encodeURIComponent(id);
});

document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href]');
  if (!a) return;
  const href = a.getAttribute('href') || '';
  if (/admin/i.test(href) || href === '#account') {
    e.preventDefault();
    a.remove();
    return;
  }
  if (href.charAt(0) !== '#') return;
  e.preventDefault();
  // Bare "#" anchors are in-page controls (add-to-cart, card title). They must
  // not scroll or navigate, otherwise adding an item looks like a refresh.
  if (href === '#') return;
  goHash(href);
});

window.addEventListener('hashchange', () => goHash(location.hash));

document.addEventListener('gs-lang', boot);
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}
