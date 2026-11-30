/* Parva Group Brand Book — main app */
(() => {
  const B = window.BRAND, PF = window.PLATFORM;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const safeUrl = (u) => { u = String(u || ''); return /^(https:\/\/|\/(?!\/)|assets\/|data:image\/|blob:)/.test(u) ? u : ''; };
  const co = (slug) => B.companies.find((c) => c.slug === slug) || B.companies[0];
  const L = (slug, v) => `assets/logos/${slug}-${v}.png`;

  function toast(msg) {
    const t = $('#toast'); t.textContent = msg; t.classList.add('show');
    clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('show'), 2000);
  }
  async function copy(text, label = 'Copied') {
    try { await navigator.clipboard.writeText(text); toast(`${label}${text.length < 40 ? ': ' + text : ''}`); }
    catch { toast('Copy not allowed here — select and copy manually'); }
  }
  const download = (blobOrUrl, name) => PF.download(blobOrUrl, name);
  window.PARVA = { $, $$, esc, co, L, toast, copy, download, safeUrl };

  /* ---------- colour maths ---------- */
  const hexRgb = (h) => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const rgbCmyk = ([r, g, b]) => { const R = r / 255, G = g / 255, Bl = b / 255, k = 1 - Math.max(R, G, Bl); if (k === 1) return [0, 0, 0, 100]; return [(1 - R - k) / (1 - k), (1 - G - k) / (1 - k), (1 - Bl - k) / (1 - k), k].map((v) => Math.round(v * 100)); };
  const lum = (hex) => { const a = hexRgb(hex).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * a[0] + 0.7152 * a[1] + 0.0722 * a[2]; };
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
  const textOn = (hex) => (lum(hex) > 0.4 ? '#111111' : '#FFFFFF');

  /* ---------- cover quick links ---------- */
  $('#yr').textContent = new Date().getFullYear();
  const quick = [['◆', 'Logos', 'Any background', '#logos'], ['▦', 'Colours', 'HEX · RGB · CMYK', '#colours'], ['▭', 'ID card', 'Make yours', '#toolkit', 'idcard'], ['✉', 'Signature', 'Outlook / Gmail', '#toolkit', 'signature'], ['▶', 'Presentation', 'Group deck', '#presentation'], ['★', 'Events', 'Photos & records', '#events']];
  $('#quickGrid').innerHTML = quick.map(([i, t, s, h, tool]) => `<a class="qcard" href="${h}" ${tool ? `data-open-tool="${tool}"` : ''}><i>${i}</i><b>${t}</b><span>${s}</span></a>`).join('');

  /* ---------- orbit (slide 4) ---------- */
  const subs = B.companies.filter((c) => c.slug !== 'parva-group');
  const short = { 'parva-realty': 'Real Estate & Property Investment Advisory', 'diago-finance': 'Financial Markets Education & Learning', 'gray-tigers-security': 'Professional Security Solutions', 'parva-it': 'Digital Platforms & Business Technology', 'parva-events': 'Events, Networking & Partnerships' };
  const target = { 'parva-realty': '#realty', 'diago-finance': '#diago', 'gray-tigers-security': '#security', 'parva-it': '#technology', 'parva-events': '#ecosystem' };
  $('#orbit').innerHTML = `<div class="hub"><img src="${L('parva-group', 'transparent')}" alt="Parva Group" /></div>` +
    subs.map((c, i) => `<a class="opill p${i + 1}" href="${target[c.slug] || '#logos'}"><span class="om">${c.logo ? `<img src="${L(c.slug, 'thumb')}" alt="" />` : `<span>${c.short}</span>`}</span><span><b>${esc(c.name)}</b><small>${esc(short[c.slug] || c.sector)}</small>${c.logo ? '' : '<small class="soon">Logo coming soon</small>'}</span></a>`).join('');

  /* ---------- logo grid ---------- */
  const DEEP = { 'parva-realty': '#B08A2E', 'parva-events': '#A67C00' };
  const LIGHTFILE = { 'parva-it': 'light' }; // two-colour logos with a ready-made light-background version // gold logos switch to deep gold on light backgrounds
  const VARIANTS = [['transparent', 'Transparent'], ['on-white', 'White bg'], ['on-black', 'Black bg'], ['mono-black', 'Black 1-colour'], ['mono-white', 'White 1-colour']];
  let bgMode = 'dark';
  function renderLogos() {
    $('#logoGrid').innerHTML = B.companies.map((c) => {
      if (!c.logo) return `<article class="lg" id="logo-${c.slug}"><div class="awaited"><div><b>${c.short}</b>Logo awaited<br /><small>Original files will be added here as soon as they’re ready.</small></div></div>
        <div class="lg-info"><h3>${esc(c.name)}</h3><p class="meta">${esc(c.role)} · not yet available</p><a class="chip" href="#request">Request this logo</a></div></article>`;
      const cls = { light: 'bg-light', dark: 'bg-dark', check: 'bg-check' }[bgMode] || '';
      const style = bgMode === 'brand' ? `style="background:${c.colors[0].hex}"` : '';
      const img = bgMode === 'light' && (DEEP[c.slug] || LIGHTFILE[c.slug]) ? L(c.slug, 'on-white') : L(c.slug, 'transparent');
      const files = VARIANTS.filter(([v]) => c.mono || !v.startsWith('mono')).concat(c.extra || []).map(([v, l]) => `<a class="chip" href="${L(c.slug, v)}" download="${c.slug}-${v}.png">${l}</a>`).join('');
      return `<article class="lg" id="logo-${c.slug}"><div class="lg-prev ${cls}" ${style}><img src="${img}" alt="${esc(c.name)} logo" loading="lazy" /></div>
        <div class="lg-info"><h3>${esc(c.name)}${c.interim ? '<span class="badge" title="Taken from the presentation — will be replaced by the original file">Interim</span>' : ''}</h3>
        <p class="meta">${esc(c.role)} · PNG 1600 px</p><div class="lg-files">${files}<button class="chip" data-studio="${c.slug}">Any colour…</button><a class="chip pack" href="assets/logos/${c.slug}-logo-pack.zip" download="${c.slug}-logo-pack.zip">⬇ Full pack</a></div></div></article>`;
    }).join('');
  }
  $('#bgSeg').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; $$('#bgSeg button').forEach((x) => x.classList.toggle('on', x === b)); bgMode = b.dataset.bg; renderLogos(); });
  renderLogos();

  /* ---------- logo studio (any background) ---------- */
  const withLogos = B.companies.filter((c) => c.logo);
  const LS = { company: withLogos[0].slug, version: 'transparent', bg: '#000000' };
  const imgs = {};
  const loadImg = (src) => imgs[src] || (imgs[src] = new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; }));
  $('#lsCompany').innerHTML = withLogos.map((c) => `<option value="${c.slug}">${esc(c.name)}</option>`).join('');
  function versions() {
    const c = co(LS.company);
    const v = [['transparent', 'Full colour'], ...(c.mono ? [['mono-white', 'White (1-colour)'], ['mono-black', 'Black (1-colour)'], ['deep', 'Deep tone (for light backgrounds)']] : []), ...((c.extra || []).some(([k]) => k === 'mark') ? [['mark', 'Icon only']] : [])];
    $('#lsVersion').innerHTML = v.map(([k, l]) => `<option value="${k}">${l}</option>`).join('');
    if (!v.some(([k]) => k === LS.version)) LS.version = 'transparent';
    $('#lsVersion').value = LS.version;
  }
  function swatches() {
    const c = co(LS.company);
    const list = [['#000000', 'Black'], ['#FFFFFF', 'White'], ['transparent', 'Transparent'], ['#0A1A2F', 'Parva navy'], ...c.colors.map((k) => [k.hex, k.name]), ['#C9A25E', 'Parva gold'], ['#F4F4F5', 'Soft white']];
    const seen = new Set();
    $('#lsSwatches').innerHTML = list.filter(([h]) => (seen.has(h.toUpperCase()) ? false : seen.add(h.toUpperCase()))).map(([h, n]) => `<button type="button" class="${h === 'transparent' ? 'tr' : ''} ${h.toUpperCase() === LS.bg.toUpperCase() ? 'on' : ''}" style="${h === 'transparent' ? '' : `background:${h}`}" data-bg="${h}" title="${esc(n)}" aria-label="${esc(n)} background"></button>`).join('');
  }
  async function drawStudio(canvas, opts) {
    const o = { ...LS, size: +$('#lsSize').value, shape: $('#lsShape').value, pad: +$('#lsPad').value / 100, ...opts };
    const c = co(o.company);
    const lightFile = o.version === 'deep' && LIGHTFILE[c.slug];
    let img = await loadImg(L(c.slug, lightFile ? LIGHTFILE[c.slug] : o.version === 'deep' ? 'mono-black' : o.version));
    if (!img) return null;
    if (o.version === 'deep' && !lightFile) {
      const t = document.createElement('canvas'); t.width = img.width; t.height = img.height; const x = t.getContext('2d');
      x.drawImage(img, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = DEEP[c.slug] || (c.colors[1] || c.colors[0]).hex; x.fillRect(0, 0, t.width, t.height); img = t;
    }
    const S = o.size, ar = { square: 1, wide: 16 / 9, banner: 3, story: 9 / 16, fit: img.width / img.height }[o.shape] || 1;
    let W, H; if (ar >= 1) { W = S; H = Math.round(S / ar); } else { H = S; W = Math.round(S * ar); }
    canvas.width = W; canvas.height = H;
    const x = canvas.getContext('2d');
    x.clearRect(0, 0, W, H);
    if (o.bg !== 'transparent') { x.fillStyle = o.bg; x.fillRect(0, 0, W, H); }
    const pad = Math.min(W, H) * o.pad, bw = W - pad * 2, bh = H - pad * 2, s = Math.min(bw / img.width, bh / img.height);
    x.imageSmoothingQuality = 'high';
    x.drawImage(img, (W - img.width * s) / 2, (H - img.height * s) / 2, img.width * s, img.height * s);
    return { W, H };
  }
  async function renderStudio() {
    $('#lsPadV').textContent = $('#lsPad').value + '%';
    const r = await drawStudio($('#lsCanvas'));
    if (!r) return;
    const note = LS.bg === 'transparent' && $('#lsFormat').value === 'jpg' ? ' · JPG has no transparency, white will be used' : '';
    $('#lsHint').textContent = `${r.W} × ${r.H} px · ${LS.bg === 'transparent' ? 'transparent' : LS.bg.toUpperCase()} background${note}`;
  }
  function studioBlob(canvas, fmt) {
    return new Promise((res) => {
      if (fmt === 'jpg') { const t = document.createElement('canvas'); t.width = canvas.width; t.height = canvas.height; const x = t.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, t.width, t.height); x.drawImage(canvas, 0, 0); t.toBlob(res, 'image/jpeg', 0.95); }
      else canvas.toBlob(res, 'image/png');
    });
  }
  const bgSlug = (bg) => (bg === 'transparent' ? 'transparent' : bg === '#000000' ? 'black' : bg.toUpperCase() === '#FFFFFF' ? 'white' : bg.replace('#', '').toLowerCase());
  $('#lsDownload').onclick = async () => {
    const fmt = $('#lsFormat').value, b = await studioBlob($('#lsCanvas'), fmt);
    download(b, `${LS.company}-${bgSlug(LS.bg)}-${$('#lsShape').value}-${$('#lsSize').value}.${fmt}`);
  };
  $('#lsBoth').onclick = async () => {
    for (const bg of ['#000000', '#FFFFFF']) {
      const cv = document.createElement('canvas');
      const version = bg === '#FFFFFF' && (DEEP[LS.company] || LIGHTFILE[LS.company]) && LS.version === 'transparent' ? 'deep' : LS.version;
      await drawStudio(cv, { bg, version });
      const fmt = $('#lsFormat').value; const b = await studioBlob(cv, fmt);
      await download(b, `${LS.company}-${bgSlug(bg)}-${$('#lsShape').value}.${fmt}`);
    }
  };
  function autoVersion() {
    const c = co(LS.company); if (!c.mono || LS.bg === 'transparent') return;
    if (DEEP[c.slug] || LIGHTFILE[c.slug]) { LS.version = lum(LS.bg) > 0.45 ? 'deep' : 'transparent'; $('#lsVersion').value = LS.version; }
  }
  $('#lsCompany').onchange = (e) => { LS.company = e.target.value; $('#lsShape').value = co(LS.company).wide ? 'banner' : 'square'; versions(); autoVersion(); swatches(); renderStudio(); };
  $('#lsVersion').onchange = (e) => { LS.version = e.target.value; renderStudio(); };
  $('#lsSwatches').onclick = (e) => { const b = e.target.closest('[data-bg]'); if (!b) return; LS.bg = b.dataset.bg; if (LS.bg !== 'transparent') { $('#lsColor').value = LS.bg; $('#lsHex').value = LS.bg.toUpperCase(); } autoVersion(); swatches(); renderStudio(); };
  $('#lsColor').oninput = (e) => { LS.bg = e.target.value; $('#lsHex').value = LS.bg.toUpperCase(); autoVersion(); swatches(); renderStudio(); };
  $('#lsHex').oninput = (e) => { const v = e.target.value.trim(); if (/^#[0-9a-f]{6}$/i.test(v)) { LS.bg = v; $('#lsColor').value = v; autoVersion(); swatches(); renderStudio(); } };
  ['#lsShape', '#lsSize', '#lsPad', '#lsFormat'].forEach((s) => $(s).addEventListener('input', renderStudio));
  document.addEventListener('click', (e) => { const b = e.target.closest('[data-studio]'); if (!b) return; LS.company = b.dataset.studio; $('#lsCompany').value = LS.company; versions(); swatches(); renderStudio(); $('#studio').scrollIntoView({ behavior: 'smooth', block: 'start' }); });
  $('#lsColor').value = LS.bg; $('#lsHex').value = LS.bg.toUpperCase();
  versions(); swatches(); renderStudio();

  /* ---------- colours ---------- */
  let colourSlug = '';
  $('#colourFilter').innerHTML = `<button class="on" data-c="">All</button>` + B.companies.map((c) => `<button data-c="${c.slug}">${esc(c.name.replace(' Security', ''))}</button>`).join('');
  $('#colourFilter').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; $$('#colourFilter button').forEach((x) => x.classList.toggle('on', x === b)); colourSlug = b.dataset.c; renderPalette(); });
  function renderPalette() {
    $('#palette').innerHTML = B.companies.filter((c) => !colourSlug || c.slug === colourSlug).map((c) => `
      <div class="pal-co" id="pal-${c.slug}"><h3>${c.logo ? `<img src="${L(c.slug, 'thumb')}" alt="" />` : ''}${esc(c.name)}${c.logo ? '' : '<span class="badge">Proposed</span>'}</h3>
      <div class="pal-row">${c.colors.map((k) => { const rgb = hexRgb(k.hex), cmyk = rgbCmyk(rgb);
        return `<div class="sw"><div class="sw-c" style="background:${k.hex};color:${textOn(k.hex)}">${k.hex}</div><div class="sw-i"><b>${esc(k.name)}</b><small>${esc(k.use)}</small><div class="codes">
          <button class="code" data-copy="${k.hex}"><span>HEX</span>${k.hex}</button><button class="code" data-copy="rgb(${rgb.join(', ')})"><span>RGB</span>${rgb.join(', ')}</button><button class="code" data-copy="${cmyk.join(', ')}"><span>CMYK</span>${cmyk.join(', ')}</button></div></div></div>`; }).join('')}</div></div>`).join('');
  }
  renderPalette();
  document.addEventListener('click', (e) => { const c = e.target.closest('[data-copy]'); if (c) copy(c.dataset.copy, 'Copied'); });
  $('#downloadPalette').addEventListener('click', () => {
    const json = {}; let css = ':root {\n';
    B.companies.forEach((c) => { json[c.name] = {}; c.colors.forEach((k) => { css += `  --${c.slug}-${k.name.toLowerCase().replace(/\s+/g, '-')}: ${k.hex};\n`; json[c.name][k.name] = { hex: k.hex, rgb: hexRgb(k.hex), cmyk: rgbCmyk(hexRgb(k.hex)), use: k.use }; }); });
    css += '}\n';
    download(new Blob([JSON.stringify({ css, colours: json }, null, 2)], { type: 'application/json' }), 'parva-brand-colours.json');
  });
  const allColours = [{ name: 'White', hex: '#FFFFFF' }, ...B.companies.flatMap((c) => c.colors.map((k) => ({ name: `${c.name} · ${k.name}`, hex: k.hex })))];
  const opts = allColours.map((k) => `<option value="${k.hex}">${esc(k.name)} (${k.hex})</option>`).join('');
  $('#cFg').innerHTML = opts; $('#cBg').innerHTML = opts; $('#cFg').value = '#C9A25E'; $('#cBg').value = '#0A1A2F';
  function renderContrast() {
    const fg = $('#cFg').value, bg = $('#cBg').value, r = ratio(fg, bg);
    Object.assign($('#cPreview').style, { color: fg, background: bg });
    $('#cResult').innerHTML = `<strong>${r.toFixed(2)} : 1</strong><span class="${r >= 4.5 ? 'pass' : 'fail'}">${r >= 4.5 ? '✓' : '✕'} Body text</span><span class="${r >= 3 ? 'pass' : 'fail'}">${r >= 3 ? '✓' : '✕'} Headings and logos</span>`;
  }
  $('#cFg').onchange = $('#cBg').onchange = renderContrast; renderContrast();

  /* ---------- fonts + taglines ---------- */
  $('#fonts').innerHTML = B.fonts.map((f) => `<div class="font-card"><span class="eyebrow">${esc(f.role)}</span><div class="big" style="font-family:${f.css}">Aa</div>
    <p class="sample" style="font-family:${f.css}">${esc(f.sample)}</p><small>${esc(f.family)} · ${f.weights}</small><div class="cta-row"><a class="btn small line" href="${f.url}" target="_blank" rel="noopener">Get font</a><button class="btn small line" data-copy="font-family: ${esc(f.css)};">Copy CSS</button></div></div>`).join('');
  const tls = [{ t: B.group.tagline, s: 'Parva Group · primary' }, ...B.group.lines.map((t) => ({ t, s: 'Parva Group' })), ...subs.map((c) => ({ t: c.tagline, s: c.name }))];
  $('#taglines').innerHTML = tls.map((x) => `<button class="tl" data-copy="${esc(x.t)}">“${esc(x.t)}”<small>${esc(x.s)} · tap to copy</small></button>`).join('');

  /* ---------- presentation (swipe deck) ---------- */
  const SLIDES = 15, slideSrc = (i) => `assets/events/mahesh-bhupathi-2026/slide-${String(i).padStart(2, '0')}.jpg`;
  const deck = $('#deck');
  deck.innerHTML = Array.from({ length: SLIDES }, (_, i) => `<figure><img src="${slideSrc(i + 1)}" alt="Parva Group presentation slide ${i + 1}" loading="lazy" /></figure>`).join('');
  let slide = 1;
  const goSlide = (n) => { slide = Math.max(1, Math.min(SLIDES, n)); deck.children[slide - 1].scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' }); };
  deck.addEventListener('scroll', () => { const n = Math.round(deck.scrollLeft / (deck.clientWidth + 16)) + 1; slide = Math.max(1, Math.min(SLIDES, n)); $('#deckCount').textContent = `${slide} / ${SLIDES}`; $('#deckSave').href = slideSrc(slide); $('#deckSave').setAttribute('download', `parva-group-slide-${slide}.jpg`); }, { passive: true });
  $('#deckPrev').onclick = () => goSlide(slide - 1);
  $('#deckNext').onclick = () => goSlide(slide + 1);
  deck.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') goSlide(slide - 1); if (e.key === 'ArrowRight') goSlide(slide + 1); });
  const DOCS = [
    { t: 'Parva Group company presentation', d: 'Vision, values and every business · 15 slides', href: 'assets/presentations/parva-group-x-mahesh-bhupathi.pdf', ext: 'PDF' },
    { t: 'All logos — complete pack', d: 'Every company, every version', href: 'assets/downloads/parva-all-logos.zip', ext: 'ZIP' },
    { t: 'Letterhead', d: 'Branded A4 letterhead for any company', tool: 'letterhead', ext: 'PNG' },
    { t: 'ID card', d: 'Front and back with QR code', tool: 'idcard', ext: 'PNG' },
    { t: 'Company presentation template (PowerPoint)', d: 'Editable .pptx for each company', soon: true, ext: 'PPTX' },
    { t: 'Event kit — standee, backdrop, banner', d: 'Print-ready event branding', soon: true, ext: 'PDF' },
  ];
  $('#docList').innerHTML = DOCS.map((d) => `<div class="doc ${d.soon ? 'soon' : ''}"><span class="ic">${d.ext}</span><div><h4>${esc(d.t)}</h4><p>${esc(d.d)}</p>${d.soon ? '<span class="badge">Coming soon</span>' : d.href ? `<a class="btn small line" href="${d.href}" download="${d.href.split('/').pop()}">Download</a>` : `<a class="btn small line" href="#toolkit" data-open-tool="${d.tool}">Open generator</a>`}</div></div>`).join('');

  /* ---------- events ---------- */
  let EVENTS = [], evView = 'grid';
  const fmtDate = (d) => { const x = new Date(d + 'T00:00:00'); return isNaN(x) ? d : x.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }); };
  const cover = (e) => safeUrl(e.cover) || safeUrl(((e.photos || [])[0] || {}).src) || L('parva-group', 'on-black');
  async function loadEvents() {
    const list = [];
    try { const r = await fetch('data/events.json', { cache: 'no-store' }); if (r.ok) list.push(...(await r.json()).events); } catch {}
    try { (await PF.listEvents()).forEach((e) => { const i = list.findIndex((x) => x.id === e.id); i >= 0 ? (list[i] = e) : list.push(e); }); } catch (err) { console.warn('events', err); }
    EVENTS = list.filter((e) => e && e.title && e.status !== 'draft').sort((a, b) => String(b.date).localeCompare(String(a.date)));
    const years = [...new Set(EVENTS.map((e) => String(e.date).slice(0, 4)))].sort().reverse();
    $('#evYear').innerHTML = '<option value="">All years</option>' + years.map((y) => `<option>${esc(y)}</option>`).join('');
    renderEvents(); buildDownloads(); buildSearch();
  }
  $('#evCompany').innerHTML += B.companies.map((c) => `<option value="${c.slug}">${esc(c.name)}</option>`).join('');
  ['#evSearch', '#evCompany', '#evYear'].forEach((s) => $(s).addEventListener('input', renderEvents));
  $('#evView').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; $$('#evView button').forEach((x) => x.classList.toggle('on', x === b)); evView = b.dataset.v; renderEvents(); });
  function renderEvents() {
    const q = $('#evSearch').value.toLowerCase().trim(), cf = $('#evCompany').value, yf = $('#evYear').value;
    const list = EVENTS.filter((e) => (!cf || e.company === cf) && (!yf || String(e.date).startsWith(yf)) && (!q || [e.title, e.venue, e.city, e.summary, e.description, e.category, ...(e.guests || []).map((g) => g.name), ...(e.tags || [])].join(' ').toLowerCase().includes(q)));
    $('#evStats').innerHTML = `<div class="stat"><b>${EVENTS.length}</b><span>Events recorded</span></div><div class="stat"><b>${EVENTS.reduce((n, e) => n + (e.photos || []).length, 0)}</b><span>Photos & slides</span></div><div class="stat"><b>${new Set(EVENTS.map((e) => e.company)).size}</b><span>Companies</span></div><div class="stat"><b>${new Set(EVENTS.map((e) => e.city).filter(Boolean)).size}</b><span>Cities</span></div>`;
    const box = $('#evList');
    if (!list.length) { box.className = ''; box.innerHTML = `<div class="empty">No events match your search.</div>`; return; }
    if (evView === 'timeline') {
      box.className = 'timeline';
      box.innerHTML = list.map((e) => `<button class="tl-item" data-ev="${esc(e.id)}"><img src="${esc(cover(e))}" alt="" loading="lazy" /><div><span class="pill">${esc(co(e.company).name)}</span><h3 style="margin:8px 0 4px;font-size:20px">${esc(e.title)}</h3><div class="ev-meta"><span>${esc(fmtDate(e.date))}</span><span>${esc([e.venue, e.city].filter(Boolean).join(', '))}</span></div></div></button>`).join('');
    } else {
      box.className = 'ev-grid';
      box.innerHTML = list.map((e) => `<button class="ev" data-ev="${esc(e.id)}"><div class="ev-img" style="background-image:url('${esc(cover(e))}')"></div>
        <div class="ev-b"><span class="pill">${esc(co(e.company).name)}</span><h3>${esc(e.title)}</h3><div class="ev-meta"><span>📅 ${esc(fmtDate(e.date))}</span><span>📍 ${esc([e.venue, e.city].filter(Boolean).join(', '))}</span><span>🖼 ${(e.photos || []).length}</span></div><p style="margin:10px 0 0;font-size:14.5px">${esc(e.summary)}</p></div></button>`).join('') +
        `<a class="ev-add" href="admin.html"><div><b>+</b>Add a new event<br /><small>Admin / HR</small></div></a>`;
    }
  }
  document.addEventListener('click', (e) => { const b = e.target.closest('[data-ev]'); if (b) openEvent(b.dataset.ev); });
  function openEvent(id) {
    const e = EVENTS.find((x) => x.id === id); if (!e) return;
    const photos = (e.photos || []).filter((p) => safeUrl(p.src));
    const files = (e.files || []).filter((f) => safeUrl(f.href));
    const vids = (e.videos || []).filter((v) => /^https:\/\//.test(v));
    $('#eventBody').innerHTML = `<div class="ev-hero" style="background-image:url('${esc(cover(e))}')"><button class="iconbtn x" data-close aria-label="Close">✕</button></div>
      <div class="ev-content"><span class="pill">${esc(co(e.company).name)}${e.category ? ' · ' + esc(e.category) : ''}</span><h2>${esc(e.title)}</h2>
      <div class="ev-meta"><span>📅 ${esc(fmtDate(e.date))}</span><span>📍 ${esc([e.venue, e.city].filter(Boolean).join(', '))}</span></div>
      ${e.summary ? `<p class="sum">${esc(e.summary)}</p>` : ''}${e.description ? `<p>${esc(e.description)}</p>` : ''}
      ${(e.guests || []).length ? `<h4>Guests and speakers</h4><div class="guests">${e.guests.map((g) => `<div class="guest"><b>${esc(g.name)}</b><small>${esc(g.role)}</small></div>`).join('')}</div>` : ''}
      ${(e.highlights || []).length ? `<h4>Highlights</h4><ul class="checks">${e.highlights.map((h) => `<li>${esc(h)}</li>`).join('')}</ul>` : ''}
      ${files.length ? `<div class="cta-row">${files.map((f) => `<a class="btn gold small" href="${esc(f.href)}" download="${esc((f.label || 'file').replace(/[^\w.-]+/g, '-'))}.${esc(f.href.split('.').pop().slice(0, 4))}">⬇ ${esc(f.label || 'Download')}</a>`).join('')}</div>` : ''}
      ${vids.length ? `<div class="cta-row">${vids.map((v) => `<a class="btn line small" href="${esc(v)}" target="_blank" rel="noopener">▶ Watch video</a>`).join('')}</div>` : ''}
      ${photos.length ? `<h4>Gallery (${photos.length})</h4><div class="gallery">${photos.map((p, i) => `<button data-lb="${i}" aria-label="Open photo ${i + 1}"><img src="${esc(p.src)}" alt="${esc(p.caption || '')}" loading="lazy" /></button>`).join('')}</div>` : ''}</div>`;
    $('#eventDlg').showModal();
    $('#eventBody').onclick = (ev) => { if (ev.target.closest('[data-close]')) return $('#eventDlg').close(); const b = ev.target.closest('[data-lb]'); if (b) openLightbox(photos, +b.dataset.lb); };
    try { history.replaceState(null, '', `#ev-${id}`); } catch {}
  }
  $('#eventDlg').addEventListener('close', () => { try { history.replaceState(null, '', '#events'); } catch {} });
  $('#eventDlg').addEventListener('click', (e) => { if (e.target.id === 'eventDlg') e.target.close(); });
  let LB = { list: [], i: 0 };
  function openLightbox(list, i) { LB = { list, i }; showLB(); $('#lightbox').showModal(); }
  function showLB() { const p = LB.list[LB.i]; $('#lbImg').src = p.src; $('#lbImg').alt = p.caption || ''; $('#lbCap').textContent = `${p.caption || ''}  (${LB.i + 1}/${LB.list.length})`; $('#lbDl').href = p.src; $('#lbDl').setAttribute('download', `photo-${LB.i + 1}.jpg`); }
  $('.lb-close').onclick = () => $('#lightbox').close();
  $('.lb-nav.prev').onclick = () => { LB.i = (LB.i - 1 + LB.list.length) % LB.list.length; showLB(); };
  $('.lb-nav.next').onclick = () => { LB.i = (LB.i + 1) % LB.list.length; showLB(); };
  document.addEventListener('keydown', (e) => { if (!$('#lightbox').open) return; if (e.key === 'ArrowLeft') $('.lb-nav.prev').click(); if (e.key === 'ArrowRight') $('.lb-nav.next').click(); });

  /* ---------- downloads centre ---------- */
  let DL = [];
  function buildDownloads() {
    DL = [{ n: 'All company logos — complete pack', cat: 'Logos', f: 'ZIP', href: 'assets/downloads/parva-all-logos.zip' }];
    B.companies.filter((c) => c.logo).forEach((c) => {
      DL.push({ n: `${c.name} — full logo pack`, cat: 'Logos', f: 'ZIP', href: `assets/logos/${c.slug}-logo-pack.zip` });
      VARIANTS.filter(([v]) => c.mono || !v.startsWith('mono')).concat(c.extra || []).forEach(([v, l]) => DL.push({ n: `${c.name} logo — ${l}`, cat: 'Logos', f: 'PNG', href: L(c.slug, v) }));
    });
    DL.push({ n: 'Parva Group company presentation', cat: 'Presentation', f: 'PDF', href: 'assets/presentations/parva-group-x-mahesh-bhupathi.pdf' });
    for (let i = 1; i <= SLIDES; i++) DL.push({ n: `Presentation — slide ${i}`, cat: 'Presentation', f: 'JPG', href: slideSrc(i) });
    EVENTS.forEach((e) => (e.files || []).filter((f) => safeUrl(f.href)).forEach((f) => DL.push({ n: `${e.title} — ${f.label}`, cat: 'Events', f: (f.href.split('.').pop() || '').toUpperCase().slice(0, 4), href: f.href })));
    renderDL();
  }
  function renderDL() {
    const q = $('#dlSearch').value.toLowerCase();
    $('#dlTable').innerHTML = `<div class="dl-row head" role="row"><span>File</span><span class="c2">Category</span><span class="c3">Format</span><span></span></div>` +
      DL.filter((d) => !q || (d.n + d.cat).toLowerCase().includes(q)).map((d) => `<div class="dl-row" role="row"><span>${esc(d.n)}</span><small class="c2">${d.cat}</small><small class="c3">${esc(d.f)}</small><a class="chip" href="${esc(d.href)}" download="${esc(d.href.split('/').pop().split('?')[0])}">⬇ Download</a></div>`).join('');
  }
  $('#dlSearch').addEventListener('input', renderDL);

  /* ---------- search ---------- */
  let INDEX = [];
  function buildSearch() {
    INDEX = [
      ...B.companies.map((c) => ({ t: c.name, s: `Company · ${c.sector}`, h: target[c.slug] || '#companies' })),
      ...B.companies.map((c) => ({ t: `${c.name} logo`, s: 'Logo downloads', h: `#logo-${c.slug}` })),
      { t: 'Logo on any background colour', s: 'Logo Studio — black, white or custom', h: '#studio' },
      ...B.companies.flatMap((c) => c.colors.map((k) => ({ t: `${k.name} ${k.hex}`, s: `${c.name} colour`, h: `#pal-${c.slug}` }))),
      ...[['ID card', 'idcard'], ['Visiting card', 'vcard'], ['Email signature', 'signature'], ['Letterhead', 'letterhead'], ['Social post', 'social'], ['Meeting background', 'vbg'], ['Event badge', 'badge']].map(([t, tool]) => ({ t, s: 'Toolkit generator', h: '#toolkit', tool })),
      ...EVENTS.map((e) => ({ t: e.title, s: `Event · ${fmtDate(e.date)}`, ev: e.id })),
      { t: 'Vision, mission and core values', s: 'Our group', h: '#purpose' }, { t: 'Strategic priorities', s: 'Our group', h: '#priorities' },
      { t: 'Fonts and taglines', s: 'Typography & voice', h: '#type' }, { t: 'Logo rules', s: 'Clear space, minimum size', h: '#usage' },
      { t: 'Company presentation', s: 'Slides and PDF', h: '#presentation' }, { t: 'Request an asset', s: 'Brand team', h: '#request' },
    ];
  }
  function openSearch() { $('#searchDlg').showModal(); $('#searchInput').value = ''; renderSearch(); $('#searchInput').focus(); }
  function renderSearch() {
    const q = $('#searchInput').value.toLowerCase().trim();
    const r = INDEX.filter((x) => !q || (x.t + ' ' + x.s).toLowerCase().includes(q)).slice(0, 30);
    $('#searchResults').innerHTML = r.length ? r.map((x) => `<a class="sr" href="${x.h || '#events'}" ${x.tool ? `data-open-tool="${x.tool}"` : ''} ${x.ev ? `data-ev="${esc(x.ev)}"` : ''}><b>${esc(x.t)}</b><small>${esc(x.s)}</small></a>`).join('') : '<p class="hint" style="padding:12px">Nothing found.</p>';
  }
  $('#searchBtn').onclick = openSearch;
  $('#searchInput').addEventListener('input', renderSearch);
  $('#searchResults').addEventListener('click', (e) => { if (e.target.closest('a')) $('#searchDlg').close(); });
  document.addEventListener('keydown', (e) => { if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); openSearch(); } });

  /* ---------- nav ---------- */
  $('#menuBtn').onclick = () => { const o = $('#mainnav').classList.toggle('open'); $('#menuBtn').setAttribute('aria-expanded', o); };
  $$('#mainnav a').forEach((a) => a.addEventListener('click', () => $('#mainnav').classList.remove('open')));
  const io = new IntersectionObserver((ents) => ents.forEach((en) => { if (en.isIntersecting) $$('#mainnav a').forEach((a) => a.classList.toggle('active', a.getAttribute('href') === '#' + en.target.id)); }), { rootMargin: '-40% 0px -55% 0px' });
  $$('main section[id]').forEach((s) => io.observe(s));

  /* ---------- request ---------- */
  $('#reqCompany').innerHTML = B.companies.map((c) => `<option>${esc(c.name)}</option>`).join('');
  $('#reqForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    const subject = `Brand asset request — ${f.get('type')}`;
    const body = `Name: ${f.get('name')}\nCompany: ${f.get('company')}\nRequest: ${f.get('type')}\n\n${f.get('details')}`;
    const out = $('#reqOut'); out.textContent = `To: ${B.group.contact.email}\nSubject: ${subject}\n\n${body}`;
    const a = document.createElement('a'); a.className = 'btn small line'; a.style.marginTop = '10px'; a.textContent = 'Open in email app'; a.href = `mailto:${B.group.contact.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    const c = document.createElement('button'); c.type = 'button'; c.className = 'btn small line'; c.style.margin = '10px 0 0 8px'; c.textContent = 'Copy text';
    const text = out.textContent; c.onclick = () => copy(text, 'Request copied');
    out.append(document.createElement('br'), a, c);
  });

  loadEvents().then(() => { const m = location.hash.match(/^#ev-(.+)$/); if (m) openEvent(decodeURIComponent(m[1])); });
})();
