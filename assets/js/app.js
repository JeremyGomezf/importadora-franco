/* Importadora Franco — catálogo y cotización por WhatsApp
   Datos: data/productos.json y data/categorias.json (se editan sin tocar este archivo). */
(() => {
  'use strict';

  const CONFIG = {
    whatsapp: '593981376184',
    storageKey: 'franco_cotizacion_v1',
    site: 'https://jeremygomezf.github.io/importadora-franco/',
  };

  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const norm = (s) => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const money = (v) => '$ ' + v.toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const slug = (c) => c.replace(/[^A-Za-z0-9-]/g, '_');

  let products = [];
  let byCode = new Map();
  let cats = [];
  let filterCat = 'all';
  let query = '';
  let cart = load();

  function load() {
    try { return JSON.parse(localStorage.getItem(CONFIG.storageKey) || '{}') || {}; } catch { return {}; }
  }
  function save() {
    try { localStorage.setItem(CONFIG.storageKey, JSON.stringify(cart)); } catch { /* sin almacenamiento */ }
  }

  /* ---------- Render ---------- */
  const waterTag = (a) => a === 'fria'
    ? '<span class="tag"><i>Solo agua fría</i></span>'
    : a === 'fc' ? '<span class="tag"><i>Agua fría</i><i>y caliente</i></span>' : '';

  const control = (code) => cart[code]
    ? `<div class="qty" data-code="${esc(code)}"><button type="button" data-step="-1" aria-label="Quitar uno">−</button><span>${cart[code]}</span><button type="button" data-step="1" aria-label="Agregar uno">+</button></div>`
    : `<button class="add" type="button" data-add="${esc(code)}">Agregar</button>`;

  const productCard = (p) => `
    <article class="prod" id="p-${slug(p.c)}">
      <div class="prod__pic"><img src="${esc(p.img)}" width="440" height="440" loading="lazy" decoding="async" alt="${esc(`${p.n} ${p.col} ${p.c}`)}"></div>
      <p class="prod__code"><b>${esc(p.c)}</b>Cód. ${esc(p.cod)}</p>
      <h3>${esc(p.n)}</h3>
      ${p.col ? `<p class="prod__col"><span class="dot" style="background:${esc(p.hex || '#ccc')}"></span>${esc(p.col)}</p>` : ''}
      ${waterTag(p.a)}
      <p class="prod__desc">${esc(p.d)}</p>
      <div class="prod__ft">
        <p class="price">${p.p != null ? money(p.p) : 'Consultar'} <small>+ IVA</small></p>
        <div class="ctl">${control(p.c)}</div>
      </div>
    </article>`;

  function renderLines() {
    $('#lines').innerHTML = cats.map((c) => {
      const icon = byCode.get(c.ic);
      const n = products.filter((p) => p.cat === c.k).length;
      return `<a class="line" href="#linea-${esc(c.k)}" data-line="${esc(c.k)}">
        <span class="line__pic">${icon ? `<img src="${esc(icon.img)}" width="440" height="440" alt="">` : ''}</span>
        ${esc(c.n)}<small>${n} productos</small></a>`;
    }).join('');
  }

  function renderChips() {
    const all = [{ k: 'all', n: 'Todo' }, ...cats];
    $('#chips').innerHTML = all.map((c) => `<button class="chip" type="button" data-cat="${esc(c.k)}" aria-pressed="${c.k === filterCat}">${esc(c.n)}</button>`).join('');
  }

  function renderCatalog() {
    const words = norm(query).trim().split(/\s+/).filter(Boolean);
    const match = (p) => (filterCat === 'all' || p.cat === filterCat) && words.every((w) => p._s.includes(w));
    let total = 0;
    const html = cats.map((c) => {
      const list = products.filter((p) => p.cat === c.k && match(p));
      total += list.length;
      if (!list.length) return '';
      return `<section class="sec" id="linea-${esc(c.k)}" aria-labelledby="h-${esc(c.k)}">
        <div class="sec__hd"><h2 id="h-${esc(c.k)}">${esc(c.n)}</h2><div><p>${esc(c.d)}</p><span>${list.length} productos</span></div></div>
        <div class="grid">${list.map(productCard).join('')}</div>
      </section>`;
    }).join('');
    $('#sections').innerHTML = html || '<p class="empty">No encontramos productos con esa búsqueda. Prueba con el código (ej. EC-13) o escríbenos por WhatsApp.</p>';
    $('#res').textContent = `${total} ${total === 1 ? 'producto' : 'productos'}`;
  }

  function refreshControl(code) {
    const el = document.getElementById('p-' + slug(code));
    if (el) el.querySelector('.ctl').innerHTML = control(code);
  }

  /* ---------- Cotización ---------- */
  function setQty(code, delta) {
    const n = (cart[code] || 0) + delta;
    if (n <= 0) delete cart[code]; else cart[code] = Math.min(n, 999);
    save(); refreshControl(code); renderCart();
  }

  function cartItems() {
    return Object.entries(cart).map(([code, qty]) => [byCode.get(code), qty]).filter(([p]) => p);
  }

  function buildMessage(items, total) {
    const lines = items.map(([p, k], i) => `${i + 1}. ${p.c} – ${p.n}${p.col ? ` (${p.col})` : ''} x${k}${p.p != null ? ` – ${money(p.p)} c/u` : ''}`);
    const extra = [
      $('#nom').value.trim() && `Nombre: ${$('#nom').value.trim()}`,
      $('#ciu').value.trim() && `Ciudad: ${$('#ciu').value.trim()}`,
      $('#obs').value.trim() && `Comentario: ${$('#obs').value.trim()}`,
    ].filter(Boolean);
    return ['Hola Importadora Franco, quiero cotizar estos productos:', '', ...lines, '', `Total referencial: ${money(total)} + IVA`, ...(extra.length ? ['', ...extra] : [])].join('\n');
  }

  function renderCart() {
    const items = cartItems();
    const count = items.reduce((a, [, k]) => a + k, 0);
    const total = items.reduce((a, [p, k]) => a + (p.p || 0) * k, 0);
    $('#fabN').textContent = count;
    $('#fab').hidden = count === 0 || $('#pane').classList.contains('on');
    $('#tot').textContent = money(total);
    $('#list').innerHTML = items.length ? items.map(([p, k]) => `
      <div class="it">
        <span class="it__pic"><img src="${esc(p.img)}" width="440" height="440" alt=""></span>
        <div><p class="it__t">${esc(p.c)} · ${esc(p.n)}</p><p class="it__s">${esc(p.col)}${p.p != null ? ' · ' + money(p.p) + ' c/u' : ''}</p>
        <button class="it__rm" type="button" data-remove="${esc(p.c)}">Quitar</button></div>
        <div class="qty" data-code="${esc(p.c)}"><button type="button" data-step="-1" aria-label="Quitar uno">−</button><span>${k}</span><button type="button" data-step="1" aria-label="Agregar uno">+</button></div>
      </div>`).join('') : '<p class="empty">Todavía no agregas productos.</p>';
    const datos = $('#nom').value.trim() && $('#ciu').value.trim();
    const ok = items.length > 0 && Boolean(datos);
    const send = $('#send');
    send.href = ok ? `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(buildMessage(items, total))}` : '#';
    send.setAttribute('aria-disabled', ok ? 'false' : 'true');
    $('#need').hidden = !items.length || Boolean(datos);
  }

  function openPane(on) {
    const pane = $('#pane');
    pane.classList.toggle('on', on);
    pane.setAttribute('aria-hidden', on ? 'false' : 'true');
    $('#ov').hidden = !on;
    document.body.style.overflow = on ? 'hidden' : '';
    renderCart();
    if (on) $('#x').focus();
  }

  /* ---------- SEO: lista de productos para buscadores ---------- */
  function injectStructuredData() {
    const data = {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: 'Catálogo Importadora Franco',
      itemListElement: products.map((p, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        item: {
          '@type': 'Product',
          name: `${p.n} ${p.col}`.trim(),
          sku: p.c,
          mpn: p.cod,
          description: p.d,
          image: CONFIG.site + p.img,
          brand: { '@type': 'Brand', name: p.brand || 'Akua' },
          color: p.col || undefined,
          ...(p.p != null && { offers: { '@type': 'Offer', price: p.p.toFixed(2), priceCurrency: 'USD', availability: 'https://schema.org/InStock', seller: { '@type': 'Organization', name: 'Importadora Franco' } } }),
        },
      })),
    };
    const s = document.createElement('script');
    s.type = 'application/ld+json';
    s.textContent = JSON.stringify(data);
    document.head.appendChild(s);
  }

  /* ---------- Eventos ---------- */
  document.addEventListener('click', (e) => {
    const b = e.target.closest('button, a[data-line]');
    if (!b) return;
    if (b.dataset.add) setQty(b.dataset.add, 1);
    else if (b.dataset.step) setQty(b.closest('.qty').dataset.code, Number(b.dataset.step));
    else if (b.dataset.remove) { delete cart[b.dataset.remove]; save(); refreshControl(b.dataset.remove); renderCart(); }
    else if (b.dataset.cat) { filterCat = b.dataset.cat; renderChips(); renderCatalog(); $('#catalogo').scrollIntoView({ block: 'start' }); }
    else if (b.dataset.line && filterCat !== 'all') { filterCat = 'all'; renderChips(); renderCatalog(); }
  });
  $('#fab').addEventListener('click', () => openPane(true));
  $('#x').addEventListener('click', () => openPane(false));
  $('#ov').addEventListener('click', () => openPane(false));
  $('#fm').addEventListener('submit', (e) => e.preventDefault());
  $('#clear').addEventListener('click', () => { const codes = Object.keys(cart); cart = {}; save(); codes.forEach(refreshControl); renderCart(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && $('#pane').classList.contains('on')) openPane(false); });
  ['#nom', '#ciu', '#obs'].forEach((s) => $(s).addEventListener('input', renderCart));
  let timer;
  $('#q').addEventListener('input', (e) => { clearTimeout(timer); timer = setTimeout(() => { query = e.target.value; renderCatalog(); }, 150); });

  /* ---------- Inicio ---------- */
  Promise.all([
    fetch('data/productos.json').then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); }),
    fetch('data/categorias.json').then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); }),
  ]).then(([p, c]) => {
    products = p.map((x) => ({ ...x, _s: norm([x.c, x.cod, x.n, x.col, x.d].join(' ')) }));
    byCode = new Map(products.map((x) => [x.c, x]));
    cats = c.filter((k) => products.some((x) => x.cat === k.k));
    Object.keys(cart).forEach((k) => { if (!byCode.has(k)) delete cart[k]; });
    renderLines(); renderChips(); renderCatalog(); renderCart(); injectStructuredData();
    try { if (location.hash) document.querySelector(location.hash)?.scrollIntoView(); } catch { /* hash invalido */ }
  }).catch(() => {
    $('#res').textContent = 'No se pudo cargar el catálogo. Recarga la página o escríbenos por WhatsApp al +593 98 137 6184.';
  });
})();
