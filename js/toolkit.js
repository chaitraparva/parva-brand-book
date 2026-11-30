/* Parva Group Brand Book — self-service toolkit (all generated in the browser) */
(() => {
  const { $, $$, esc, co, L, toast, copy, download } = window.PARVA;
  const B = window.BRAND;

  // Per-company design theme used by every generator
  const THEME = {
    'parva-group': { dark: '#0A1A2F', dark2: '#132B4A', accent: '#C9A25E', accent2: '#EADBA6', light: '#FBF8F1', ink: '#0A1A2F' },
    'parva-realty': { dark: '#000000', dark2: '#1A1610', accent: '#F1DC7A', accent2: '#B08A2E', light: '#FAF6E9', ink: '#1A1610' },
    'diago-finance': { dark: '#3D0101', dark2: '#7C0504', accent: '#F1BB17', accent2: '#AB0505', light: '#FFF8F5', ink: '#2A0A0A' },
    'gray-tigers-security': { dark: '#0D2A22', dark2: '#03563F', accent: '#E9ECED', accent2: '#7B8585', light: '#F3F6F5', ink: '#1C2D2A' },
    'parva-it': { dark: '#060606', dark2: '#1A1810', accent: '#BEA45A', accent2: '#8C6D2C', light: '#F8F5EC', ink: '#111111' },
    'parva-events': { dark: '#000000', dark2: '#1A1408', accent: '#E8B53E', accent2: '#A67C00', light: '#FBF6E9', ink: '#1A1408' },
  };
  const FONT_SERIF = "'Playfair Display', Georgia, serif", FONT_LABEL = "'Cinzel', Georgia, serif", FONT_SANS = "Inter, Arial, sans-serif";

  /* ---------- helpers ---------- */
  const imgCache = {};
  function loadImg(src) {
    if (!src) return Promise.resolve(null);
    if (!imgCache[src]) imgCache[src] = new Promise((res) => { const i = new Image(); i.crossOrigin = 'anonymous'; i.onload = () => res(i); i.onerror = () => res(null); i.src = src; });
    return imgCache[src];
  }
  async function fontsReady() {
    try { await Promise.all(['600 40px "Playfair Display"', '600 40px Cinzel', '400 20px Inter', '600 20px Inter'].map((f) => document.fonts.load(f))); } catch {}
  }
  function drawContain(ctx, img, x, y, w, h, align = 'center') {
    if (!img) return;
    const s = Math.min(w / img.width, h / img.height), dw = img.width * s, dh = img.height * s;
    const dx = align === 'left' ? x : align === 'right' ? x + w - dw : x + (w - dw) / 2;
    ctx.drawImage(img, dx, y + (h - dh) / 2, dw, dh);
    return { dx, dw, dh };
  }
  function drawCover(ctx, img, x, y, w, h) {
    const s = Math.max(w / img.width, h / img.height), dw = img.width * s, dh = img.height * s;
    ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
  }
  function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, w, h, r) : ctx.rect(x, y, w, h); }
  function text(ctx, t, x, y, font, color, align = 'left', spacing = 0) {
    ctx.font = font; ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'alphabetic';
    if ('letterSpacing' in ctx) ctx.letterSpacing = spacing ? `${spacing}px` : '0px';
    ctx.fillText(t, x, y);
    if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
  }
  function fitText(ctx, t, maxW, size, weight, family) {
    let s = size; ctx.font = `${weight} ${s}px ${family}`;
    while (ctx.measureText(t).width > maxW && s > 10) { s -= 2; ctx.font = `${weight} ${s}px ${family}`; }
    return `${weight} ${s}px ${family}`;
  }
  function wrap(ctx, t, x, y, maxW, lh, font, color, align = 'left', maxLines = 99) {
    ctx.font = font; ctx.fillStyle = color; ctx.textAlign = align;
    let line = '', n = 0;
    for (const para of String(t).split('\n')) {
      line = '';
      for (const w of para.split(' ')) {
        const test = line ? line + ' ' + w : w;
        if (ctx.measureText(test).width > maxW && line) { if (n < maxLines) ctx.fillText(line, x, y + n * lh); n++; line = w; } else line = test;
      }
      if (n < maxLines) ctx.fillText(line, x, y + n * lh); n++;
    }
    return n;
  }
  function goldGrad(ctx, x0, y0, x1, y1, th) {
    const g = ctx.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, th.accent2); g.addColorStop(0.5, th.accent); g.addColorStop(1, th.accent2); return g;
  }
  function qr(ctx, data, x, y, size, color = '#000', bg = '#fff') {
    if (typeof qrcode !== 'function' || !data) return;
    try {
      if (qrcode.stringToBytesFuncs && qrcode.stringToBytesFuncs['UTF-8']) qrcode.stringToBytes = qrcode.stringToBytesFuncs['UTF-8'];
      const q = qrcode(0, 'M'); q.addData(data); q.make();
      const n = q.getModuleCount(), m = size / (n + 2);
      ctx.fillStyle = bg; ctx.fillRect(x, y, size, size); ctx.fillStyle = color;
      for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) ctx.fillRect(Math.floor(x + (c + 1) * m), Math.floor(y + (r + 1) * m), Math.ceil(m), Math.ceil(m));
    } catch (e) { console.warn('QR failed', e); }
  }
  const vcard = (v, c) => ['BEGIN:VCARD', 'VERSION:3.0', `N:${v.name || ''}`, `FN:${v.name || ''}`, `ORG:${c.name}`, v.title ? `TITLE:${v.title}` : '', v.phone ? `TEL;TYPE=CELL:${v.phone}` : '', v.email ? `EMAIL:${v.email}` : '', v.website ? `URL:${v.website}` : '', 'END:VCARD'].filter(Boolean).join('\n');
  async function logoFor(slug, variant = 'transparent') { const c = co(slug); return c.logo ? loadImg(L(slug, variant)) : null; }
  function wordmark(ctx, c, x, y, w, h, color, align = 'center') {
    const name = c.name.toUpperCase();
    const font = fitText(ctx, name, w, Math.min(h * 0.55, 80), 600, FONT_LABEL);
    ctx.font = font; ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'middle';
    const ax = align === 'center' ? x + w / 2 : align === 'right' ? x + w : x;
    ctx.fillText(name, ax, y + h / 2); ctx.textBaseline = 'alphabetic';
  }
  async function brandLogo(ctx, c, x, y, w, h, onDark, align = 'center') {
    const th = THEME[c.slug];
    if (!c.logo) return wordmark(ctx, c, x, y, w, h, onDark ? th.accent : th.ink, align);
    const variant = !onDark && ['parva-realty', 'parva-events'].includes(c.slug) ? 'on-white' : 'transparent';
    if (!onDark && c.slug === 'parva-it') return drawContain(ctx, await loadImg(L(c.slug, 'light')), x, y, w, h, align);
    let img = await logoFor(c.slug, variant);
    if (variant === 'on-white') { // crop out white padding visually by drawing transparent mono deep gold
      img = await loadImg(L(c.slug, 'mono-black'));
      const tmp = document.createElement('canvas'); tmp.width = img.width; tmp.height = img.height;
      const t = tmp.getContext('2d'); t.drawImage(img, 0, 0); t.globalCompositeOperation = 'source-in'; t.fillStyle = th.accent2; t.fillRect(0, 0, tmp.width, tmp.height);
      img = tmp;
    }
    return drawContain(ctx, img, x, y, w, h, align);
  }
  const readFile = (file) => new Promise((res) => { if (!file) return res(null); const r = new FileReader(); r.onload = () => res(r.result); r.readAsDataURL(file); });
  function initials(name) { return String(name || '?').split(/\s+/).filter(Boolean).slice(0, 2).map((s) => s[0].toUpperCase()).join(''); }
  function canvasPNG(cv, name) { cv.toBlob((b) => download(b, name), 'image/png'); }
  function printCanvases(list, pageCss, itemCss) {
    const w = window.open('', '_blank');
    if (!w) return toast('Allow pop-ups to print');
    w.document.write(`<!doctype html><title>Print</title><style>@page{${pageCss}}body{margin:0;display:flex;flex-wrap:wrap;gap:6mm;padding:8mm}img{${itemCss}}</style>${list.map((c) => `<img src="${c.toDataURL('image/png')}">`).join('')}<script>onload=()=>setTimeout(()=>print(),300)<\/script>`);
    w.document.close();
  }
  const slugName = (s) => String(s || 'file').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

  /* ---------- field builder ---------- */
  const companyField = { k: 'company', label: 'Company', type: 'company' };
  function fieldHTML(f) {
    if (f.type === 'company') return `<label>${f.label}<select name="company">${B.companies.map((c) => `<option value="${c.slug}">${esc(c.name)}</option>`).join('')}</select></label>`;
    if (f.type === 'select') return `<label>${f.label}<select name="${f.k}">${f.options.map((o) => `<option ${o === f.value ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select></label>`;
    if (f.type === 'file') return `<label>${f.label}<input type="file" name="${f.k}" accept="image/*" /></label>`;
    if (f.type === 'textarea') return `<label>${f.label}<textarea name="${f.k}" rows="${f.rows || 4}">${esc(f.value || '')}</textarea></label>`;
    if (f.type === 'row') return `<div class="two">${f.fields.map(fieldHTML).join('')}</div>`;
    return `<label>${f.label}<input type="${f.type || 'text'}" name="${f.k}" value="${esc(f.value || '')}" ${f.ph ? `placeholder="${esc(f.ph)}"` : ''} /></label>`;
  }
  async function values(form) {
    const v = {};
    for (const el of form.elements) {
      if (!el.name) continue;
      if (el.type === 'file') { if (el.files[0]) { if (el._src && el._file === el.files[0]) v[el.name] = el._src; else { el._file = el.files[0]; el._src = await readFile(el.files[0]); v[el.name] = el._src; } } else v[el.name] = null; }
      else v[el.name] = el.value.trim();
    }
    return v;
  }

  /* ============================================================
     TOOLS
     ============================================================ */
  const TOOLS = {};

  /* ----- ID CARD (CR80 portrait, 54 x 85.6 mm @ 300 dpi) ----- */
  TOOLS.idcard = {
    cls: 'id',
    fields: [companyField, { k: 'photo', label: 'Photo (passport style)', type: 'file' },
      { k: 'name', label: 'Full name', value: 'Employee Name' }, { k: 'title', label: 'Designation', value: 'Designation' },
      { type: 'row', fields: [{ k: 'empid', label: 'Employee ID', value: 'PG-0001' }, { k: 'dept', label: 'Department', value: 'Technology' }] },
      { type: 'row', fields: [{ k: 'blood', label: 'Blood group', value: 'O+' }, { k: 'valid', label: 'Valid till', value: 'Dec 2027' }] },
      { type: 'row', fields: [{ k: 'phone', label: 'Phone', value: '+91 90000 00000' }, { k: 'emergency', label: 'Emergency contact', value: '+91 90000 00001' }] },
      { k: 'email', label: 'Email', value: 'name@parvarealty.ae' },
      { k: 'address', label: 'Office address (back)', type: 'textarea', rows: 2, value: 'Parva Group, Bengaluru, Karnataka, India' },
      { k: 'style', label: 'Design', type: 'select', options: ['Classic dark', 'Clean light'], value: 'Classic dark' }],
    canvases: [{ id: 'front', w: 638, h: 1011, label: 'Front' }, { id: 'back', w: 638, h: 1011, label: 'Back' }],
    async draw(cv, v) {
      const c = co(v.company), th = THEME[c.slug], dark = v.style !== 'Clean light';
      const [F, K] = [cv.front.getContext('2d'), cv.back.getContext('2d')];
      const W = 638, H = 1011;
      // FRONT
      F.fillStyle = dark ? th.dark : '#FFFFFF'; F.fillRect(0, 0, W, H);
      if (dark) { const g = F.createRadialGradient(W, 0, 10, W, 0, 700); g.addColorStop(0, th.dark2); g.addColorStop(1, th.dark); F.fillStyle = g; F.fillRect(0, 0, W, H); }
      else { F.fillStyle = th.dark; F.fillRect(0, 0, W, 300); }
      F.strokeStyle = goldGrad(F, 0, 0, W, 0, th); F.lineWidth = 3;
      F.beginPath(); F.arc(W + 40, -40, 420, 0, Math.PI * 2); F.stroke();
      await brandLogo(F, c, 60, 46, W - 120, 170, true);
      // photo
      const px = W / 2 - 150, py = 270, ps = 300;
      F.save(); rr(F, px, py, ps, ps * 1.15, 24); F.clip();
      const photo = await loadImg(v.photo);
      if (photo) drawCover(F, photo, px, py, ps, ps * 1.15);
      else { F.fillStyle = dark ? th.dark2 : '#EEE'; F.fillRect(px, py, ps, ps * 1.15); text(F, initials(v.name), W / 2, py + ps * 0.68, `600 110px ${FONT_SERIF}`, th.accent, 'center'); }
      F.restore();
      F.lineWidth = 6; F.strokeStyle = goldGrad(F, px, py, px + ps, py, th); rr(F, px, py, ps, ps * 1.15, 24); F.stroke();
      const ink = dark ? '#FFFFFF' : th.ink, sub = dark ? th.accent : th.accent2;
      text(F, v.name || 'Your Name', W / 2, 715, fitText(F, v.name || 'Your Name', W - 80, 48, 600, FONT_SERIF), ink, 'center');
      text(F, (v.title || '').toUpperCase(), W / 2, 760, fitText(F, (v.title || '').toUpperCase(), W - 80, 22, 600, FONT_LABEL), sub, 'center', 2);
      F.fillStyle = goldGrad(F, 200, 0, 440, 0, th); F.fillRect(219, 785, 200, 3);
      const rows = [['ID', v.empid], ['DEPT', v.dept]].filter((r) => r[1]);
      rows.forEach(([k, val], i) => { text(F, k, 150, 838 + i * 42, `600 20px ${FONT_LABEL}`, sub, 'left', 2); text(F, val, 260, 838 + i * 42, `500 26px ${FONT_SANS}`, ink); });
      F.fillStyle = goldGrad(F, 0, 0, W, 0, th); F.fillRect(0, H - 70, W, 70);
      text(F, c.name.toUpperCase(), W / 2, H - 26, `600 26px ${FONT_LABEL}`, th.dark, 'center', 4);
      // BACK
      K.fillStyle = dark ? th.dark : '#FFFFFF'; K.fillRect(0, 0, W, H);
      K.fillStyle = goldGrad(K, 0, 0, W, 0, th); K.fillRect(0, 0, W, 14);
      text(K, 'EMPLOYEE DETAILS', W / 2, 90, `600 26px ${FONT_LABEL}`, sub, 'center', 4);
      const det = [['Blood group', v.blood], ['Phone', v.phone], ['Emergency', v.emergency], ['Email', v.email], ['Valid till', v.valid]].filter((r) => r[1]);
      det.forEach(([k, val], i) => {
        const y = 160 + i * 74;
        text(K, k.toUpperCase(), 60, y, `600 17px ${FONT_LABEL}`, sub, 'left', 2);
        text(K, val, 60, y + 34, fitText(K, val, W - 120, 28, 500, FONT_SANS), ink);
        K.fillStyle = dark ? 'rgba(255,255,255,.1)' : 'rgba(0,0,0,.08)'; K.fillRect(60, y + 50, W - 120, 1);
      });
      qr(K, vcard(v, c), W / 2 - 105, 560, 210, '#000', '#fff');
      text(K, 'Scan to save contact', W / 2, 800, `400 18px ${FONT_SANS}`, dark ? '#B8C0CC' : '#666', 'center');
      wrap(K, `If found, please return to: ${v.address || ''}`, W / 2, 860, W - 110, 28, `400 19px ${FONT_SANS}`, dark ? '#D6DCE4' : '#333', 'center', 3);
      K.fillStyle = goldGrad(K, 0, 0, W, 0, th); K.fillRect(0, H - 14, W, 14);
    },
    actions: (cv, v) => [
      ['Download front (PNG)', () => canvasPNG(cv.front, `${slugName(v.name)}-id-front.png`), 'gold'],
      ['Download back (PNG)', () => canvasPNG(cv.back, `${slugName(v.name)}-id-back.png`)],
      ['Print / save as PDF', () => printCanvases([cv.front, cv.back], 'size:A4;margin:0', 'width:54mm;height:85.6mm;border:0.2mm dashed #bbb')],
    ],
  };

  /* ----- VISITING CARD (3.5 x 2 in @ 300 dpi) ----- */
  TOOLS.vcard = {
    cls: 'vc',
    fields: [companyField, { k: 'name', label: 'Full name', value: 'Neelesh H.P.' }, { k: 'title', label: 'Designation', value: 'Founder & Chairman' },
      { type: 'row', fields: [{ k: 'phone', label: 'Mobile', value: '+971 50 000 0000' }, { k: 'phone2', label: 'Office / WhatsApp', value: '' }] },
      { k: 'email', label: 'Email', value: 'name@parvarealty.ae' }, { k: 'website', label: 'Website', value: 'www.parvarealty.ae' },
      { k: 'address', label: 'Address', value: 'Dubai, United Arab Emirates' }, { k: 'qr', label: 'QR code on back', type: 'select', options: ['Contact card (vCard)', 'Website', 'None'], value: 'Contact card (vCard)' }],
    canvases: [{ id: 'front', w: 1050, h: 600, label: 'Front' }, { id: 'back', w: 1050, h: 600, label: 'Back' }],
    async draw(cv, v) {
      const c = co(v.company), th = THEME[c.slug];
      const F = cv.front.getContext('2d'), K = cv.back.getContext('2d'), W = 1050, H = 600;
      const g = F.createRadialGradient(W * 0.85, 0, 10, W * 0.85, 0, 900); g.addColorStop(0, th.dark2); g.addColorStop(1, th.dark);
      F.fillStyle = g; F.fillRect(0, 0, W, H);
      F.strokeStyle = goldGrad(F, 0, 0, W, 0, th); F.lineWidth = 3; F.beginPath(); F.arc(W + 60, H + 60, 420, 0, Math.PI * 2); F.stroke();
      await brandLogo(F, c, 200, 110, W - 400, 290, true);
      text(F, c.tagline, W / 2, 500, fitText(F, c.tagline, W - 160, 28, 500, FONT_SERIF), th.accent, 'center');
      // back
      K.fillStyle = th.light; K.fillRect(0, 0, W, H);
      K.fillStyle = th.dark; K.fillRect(0, 0, 26, H); K.fillStyle = goldGrad(K, 0, 0, 0, H, th); K.fillRect(26, 0, 6, H);
      text(K, v.name || 'Your Name', 90, 150, fitText(K, v.name || 'Your Name', 600, 58, 600, FONT_SERIF), th.ink);
      text(K, (v.title || '').toUpperCase(), 92, 196, `600 22px ${FONT_LABEL}`, th.accent2 === '#AB0505' ? th.accent2 : th.accent2, 'left', 3);
      K.fillStyle = goldGrad(K, 90, 0, 300, 0, th); K.fillRect(92, 222, 160, 3);
      const lines = [['M', v.phone], ['T', v.phone2], ['E', v.email], ['W', v.website], ['A', v.address]].filter((r) => r[1]);
      lines.forEach(([k, val], i) => { const y = 290 + i * 54; K.fillStyle = th.dark; K.beginPath(); K.arc(108, y - 9, 17, 0, 7); K.fill(); text(K, k, 108, y - 1, `600 17px ${FONT_SANS}`, th.accent, 'center'); text(K, val, 142, y, fitText(K, val, 560, 25, 400, FONT_SANS), '#222'); });
      const qd = v.qr === 'None' ? '' : v.qr === 'Website' ? (v.website.startsWith('http') ? v.website : `https://${v.website}`) : vcard(v, c);
      if (qd) { qr(K, qd, 760, 150, 230, th.dark, th.light); }
      await brandLogo(K, c, 760, 420, 230, 120, false);
    },
    actions: (cv, v) => [
      ['Download front (PNG)', () => canvasPNG(cv.front, `${slugName(v.name)}-card-front.png`), 'gold'],
      ['Download back (PNG)', () => canvasPNG(cv.back, `${slugName(v.name)}-card-back.png`)],
      ['Print / save as PDF', () => printCanvases([cv.front, cv.back], 'size:A4;margin:0', 'width:88.9mm;height:50.8mm;border:0.2mm dashed #bbb')],
    ],
  };

  /* ----- EMAIL SIGNATURE (HTML) ----- */
  TOOLS.signature = {
    html: true,
    fields: [companyField, { k: 'name', label: 'Full name', value: 'Employee Name' }, { k: 'title', label: 'Designation', value: 'Designation' },
      { type: 'row', fields: [{ k: 'phone', label: 'Phone', value: '+91 90000 00000' }, { k: 'phone2', label: 'Office', value: '' }] },
      { k: 'email', label: 'Email', value: 'name@parvarealty.ae' }, { k: 'website', label: 'Website', value: 'www.parvarealty.ae' },
      { k: 'address', label: 'Address', value: 'Dubai, UAE · Bengaluru, India' }, { k: 'linkedin', label: 'LinkedIn URL (optional)', value: '' },
      { k: 'layout', label: 'Layout', type: 'select', options: ['Logo left', 'Logo top', 'Compact (text only)'], value: 'Logo left' },
      { k: 'disclaimer', label: 'Show confidentiality note', type: 'select', options: ['Yes', 'No'], value: 'Yes' }],
    build(v) {
      const c = co(v.company), th = THEME[c.slug], base = location.origin + location.pathname.replace(/[^/]*$/, '');
      const logo = c.logo ? `${base}${L(c.slug, c.slug === 'parva-it' ? 'light' : ['parva-realty', 'parva-events'].includes(c.slug) ? 'on-white' : 'transparent')}` : '';
      const accent = { 'parva-group': '#A78454', 'parva-realty': '#B08A2E' }[c.slug] || th.dark2;
      const web = v.website ? (v.website.startsWith('http') ? v.website : `https://${v.website}`) : '';
      const line = (l, val, href) => val ? `<tr><td style="padding:1px 8px 1px 0;color:${accent};font:bold 12px Arial,sans-serif">${l}</td><td style="padding:1px 0;font:12px Arial,sans-serif;color:#333">${href ? `<a href="${esc(href)}" style="color:#333;text-decoration:none">${esc(val)}</a>` : esc(val)}</td></tr>` : '';
      const details = `<table cellpadding="0" cellspacing="0" border="0">${line('M', v.phone, `tel:${(v.phone || '').replace(/\s/g, '')}`)}${line('T', v.phone2, `tel:${(v.phone2 || '').replace(/\s/g, '')}`)}${line('E', v.email, `mailto:${v.email}`)}${line('W', v.website, web)}${line('A', v.address)}${v.linkedin ? line('in', 'LinkedIn', v.linkedin) : ''}</table>`;
      const nameBlock = `<div style="font:bold 17px Georgia,serif;color:${th.ink}">${esc(v.name)}</div><div style="font:bold 11px Arial,sans-serif;letter-spacing:1.5px;color:${accent};text-transform:uppercase;margin:2px 0 8px">${esc(v.title)} · ${esc(c.name)}</div>`;
      const tag = `<div style="font:italic 12px Georgia,serif;color:${accent};margin-top:8px">${esc(c.tagline)}</div>`;
      const disc = v.disclaimer === 'Yes' ? `<div style="font:10px Arial,sans-serif;color:#999;margin-top:12px;max-width:520px">This email and any attachments are confidential and intended only for the named recipient. If you received it in error, please notify the sender and delete it.</div>` : '';
      let body;
      if (v.layout === 'Logo top' && logo) body = `<img src="${logo}" alt="${esc(c.name)}" height="64" style="display:block;height:64px;margin-bottom:10px" />${nameBlock}${details}${tag}`;
      else if (v.layout === 'Compact (text only)' || !logo) body = `${nameBlock}${details}${tag}`;
      else body = `<table cellpadding="0" cellspacing="0" border="0"><tr><td style="padding-right:16px;border-right:2px solid ${accent};vertical-align:middle"><img src="${logo}" alt="${esc(c.name)}" width="90" style="display:block;width:90px;height:auto" /></td><td style="padding-left:16px;vertical-align:top">${nameBlock}${details}</td></tr></table>${tag}`;
      return `<div style="font-family:Arial,sans-serif">${body}${disc}</div>`;
    },
    async render(out, v) {
      const html = this.build(v);
      out.innerHTML = `<div class="sig-preview">${html}</div><p class="hint">Outlook: Settings → Mail → Compose and reply → Email signature → paste. Gmail: Settings → General → Signature → paste.</p><div class="tool-actions" id="sigActions"></div>`;
      const acts = [
        ['Copy signature', async () => {
          try { await navigator.clipboard.write([new ClipboardItem({ 'text/html': new Blob([html], { type: 'text/html' }), 'text/plain': new Blob([out.querySelector('.sig-preview').innerText], { type: 'text/plain' }) })]); toast('Signature copied — paste it into your email settings'); }
          catch { const r = document.createRange(); r.selectNode(out.querySelector('.sig-preview')); getSelection().removeAllRanges(); getSelection().addRange(r); document.execCommand('copy'); getSelection().removeAllRanges(); toast('Signature copied'); }
        }, 'gold'],
        ['Copy HTML code', () => copy(html, 'HTML copied')],
        ['Download .html', () => download(new Blob([`<!doctype html><meta charset="utf-8">${html}`], { type: 'text/html' }), `${slugName(v.name)}-signature.html`)],
      ];
      acts.forEach(([l, fn, cls]) => { const b = document.createElement('button'); b.className = `btn small ${cls || ''}`; b.textContent = l; b.onclick = fn; $('#sigActions').appendChild(b); });
    },
  };

  /* ----- LETTERHEAD (A4 @ 150 dpi) ----- */
  TOOLS.letterhead = {
    cls: 'lh',
    fields: [companyField, { k: 'address', label: 'Address', value: 'Dubai, United Arab Emirates' },
      { type: 'row', fields: [{ k: 'phone', label: 'Phone', value: '+971 4 000 0000' }, { k: 'email', label: 'Email', value: 'info@parvarealty.ae' }] },
      { k: 'website', label: 'Website', value: 'www.parvarealty.ae' }, { k: 'reg', label: 'Registration / TRN (optional)', value: '' },
      { type: 'row', fields: [{ k: 'ref', label: 'Ref. no. (optional)', value: '' }, { k: 'date', label: 'Date (optional)', type: 'date', value: '' }] },
      { k: 'body', label: 'Letter text (optional — leave empty for a blank letterhead)', type: 'textarea', rows: 6, value: '' },
      { k: 'style', label: 'Header style', type: 'select', options: ['Dark band', 'Minimal'], value: 'Dark band' }],
    canvases: [{ id: 'page', w: 1240, h: 1754, label: 'A4 letterhead' }],
    async draw(cv, v) {
      const c = co(v.company), th = THEME[c.slug], P = cv.page.getContext('2d'), W = 1240, H = 1754, band = v.style === 'Dark band';
      P.fillStyle = '#FFFFFF'; P.fillRect(0, 0, W, H);
      if (band) { P.fillStyle = th.dark; P.fillRect(0, 0, W, 210); await brandLogo(P, c, 90, 35, 330, 140, true, 'left'); }
      else await brandLogo(P, c, 90, 50, 330, 140, false, 'left');
      text(P, c.name.toUpperCase(), W - 90, 105, `600 30px ${FONT_LABEL}`, band ? th.accent : th.ink, 'right', 4);
      text(P, c.tagline, W - 90, 145, `italic 500 20px ${FONT_SERIF}`, band ? '#D6DCE4' : th.accent2, 'right');
      P.fillStyle = goldGrad(P, 0, 0, W, 0, th); P.fillRect(0, band ? 210 : 220, W, 6);
      let y = 330;
      if (v.ref) { text(P, `Ref: ${v.ref}`, 110, y, `400 22px ${FONT_SANS}`, '#333'); }
      if (v.date) { const d = new Date(v.date + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }); text(P, d, W - 110, y, `400 22px ${FONT_SANS}`, '#333', 'right'); }
      if (v.body) wrap(P, v.body, 110, v.ref || v.date ? 410 : 340, W - 220, 36, `400 23px ${FONT_SANS}`, '#222');
      // watermark
      if (c.logo) { P.globalAlpha = 0.04; await brandLogo(P, c, W / 2 - 330, H / 2 - 330, 660, 660, false); P.globalAlpha = 1; }
      P.fillStyle = goldGrad(P, 0, 0, W, 0, th); P.fillRect(90, H - 150, W - 180, 2);
      const foot = [v.address, v.phone, v.email, v.website].filter(Boolean).join('   ·   ');
      text(P, foot, W / 2, H - 100, fitText(P, foot, W - 180, 20, 400, FONT_SANS), '#444', 'center');
      if (v.reg) text(P, v.reg, W / 2, H - 66, `400 17px ${FONT_SANS}`, '#888', 'center');
      P.fillStyle = th.dark; P.fillRect(0, H - 24, W, 24);
    },
    actions: (cv, v) => [
      ['Download PNG', () => canvasPNG(cv.page, `${slugName(co(v.company).name)}-letterhead.png`), 'gold'],
      ['Print / save as PDF', () => printCanvases([cv.page], 'size:A4;margin:0', 'width:210mm;height:297mm;margin:-8mm')],
    ],
  };

  /* ----- SOCIAL POST ----- */
  const SIZES = { 'Square post 1080×1080': [1080, 1080], 'Story / Reel 1080×1920': [1080, 1920], 'LinkedIn post 1200×627': [1200, 627], 'WhatsApp status 1080×1920': [1080, 1920] };
  TOOLS.social = {
    cls: 'sq', dynamic: true,
    fields: [companyField, { k: 'size', label: 'Format', type: 'select', options: Object.keys(SIZES), value: 'Square post 1080×1080' },
      { k: 'template', label: 'Template', type: 'select', options: ['Event announcement', 'Quote / tagline', 'Welcome new joiner', 'We are hiring', 'Thank you'], value: 'Event announcement' },
      { k: 'kicker', label: 'Small heading', value: 'Parva Group presents' }, { k: 'headline', label: 'Headline', value: 'An Evening with Mahesh Bhupathi' },
      { k: 'sub', label: 'Supporting text', type: 'textarea', rows: 2, value: 'A conversation at the intersection of sport, business and impact.' },
      { type: 'row', fields: [{ k: 'date', label: 'Date / detail 1', value: '14 November 2026' }, { k: 'venue', label: 'Venue / detail 2', value: 'Taj West End, Bengaluru' }] },
      { k: 'bg', label: 'Background photo (optional)', type: 'file' }],
    canvases: [{ id: 'post', w: 1080, h: 1080, label: '' }],
    async draw(cv, v) {
      const [W, H] = SIZES[v.size] || [1080, 1080];
      cv.post.width = W; cv.post.height = H;
      const c = co(v.company), th = THEME[c.slug], X = cv.post.getContext('2d'), s = Math.min(W, H) / 1080, wide = W > H;
      const bg = await loadImg(v.bg);
      X.fillStyle = th.dark; X.fillRect(0, 0, W, H);
      if (bg) { drawCover(X, bg, 0, 0, W, H); const gr = X.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, 'rgba(0,0,0,.35)'); gr.addColorStop(1, hexA(th.dark, 0.95)); X.fillStyle = gr; X.fillRect(0, 0, W, H); }
      else { const g = X.createRadialGradient(W, 0, 10, W, 0, Math.max(W, H)); g.addColorStop(0, th.dark2); g.addColorStop(1, th.dark); X.fillStyle = g; X.fillRect(0, 0, W, H); }
      X.strokeStyle = goldGrad(X, 0, 0, W, 0, th); X.lineWidth = 4 * s;
      X.beginPath(); X.arc(W * 0.95, -H * 0.05, Math.max(W, H) * 0.42, 0, 7); X.stroke();
      X.beginPath(); X.arc(W * 0.95, -H * 0.05, Math.max(W, H) * 0.46, 0, 7); X.globalAlpha = 0.4; X.stroke(); X.globalAlpha = 1;
      const pad = 80 * s;
      await brandLogo(X, c, pad, pad * 0.8, 260 * s, 150 * s, true, 'left');
      const T = {
        'Event announcement': [v.kicker, v.headline, v.sub, [v.date, v.venue]],
        'Quote / tagline': ['', `“${v.headline}”`, v.sub, []],
        'Welcome new joiner': [v.kicker || 'Welcome to the family', v.headline, v.sub, [v.date, v.venue]],
        'We are hiring': [v.kicker || 'We are hiring', v.headline, v.sub, [v.date, v.venue]],
        'Thank you': [v.kicker, v.headline || 'Thank You.', v.sub, [v.date, v.venue]],
      }[v.template] || [];
      const [kick, head, sub, details] = T;
      const maxW = wide ? W * 0.62 : W - pad * 2;
      let y = wide ? H * 0.5 : H * (H > W ? 0.48 : 0.45);
      if (kick) { text(X, kick.toUpperCase(), pad, y, `600 ${26 * s}px ${FONT_LABEL}`, th.accent, 'left', 5 * s); y += 30 * s; }
      X.fillStyle = goldGrad(X, pad, 0, pad + 140 * s, 0, th); X.fillRect(pad, y, 120 * s, 4 * s); y += 80 * s;
      const hs = (wide ? 62 : H > W ? 96 : 80) * s;
      const n = wrap(X, head || '', pad, y, maxW, hs * 1.12, `600 ${hs}px ${FONT_SERIF}`, '#FFFFFF', 'left', 4);
      y += Math.min(n, 4) * hs * 1.12 + 10 * s;
      if (sub) { const m = wrap(X, sub, pad, y, maxW, 42 * s, `400 ${30 * s}px ${FONT_SANS}`, '#D6DCE4', 'left', 4); y += m * 42 * s + 30 * s; }
      const det = (details || []).filter(Boolean);
      det.forEach((d, i) => { X.fillStyle = th.accent; X.beginPath(); X.arc(pad + 10 * s, y + i * 52 * s - 10 * s, 7 * s, 0, 7); X.fill(); text(X, d, pad + 34 * s, y + i * 52 * s, `500 ${30 * s}px ${FONT_SANS}`, '#FFFFFF'); });
      X.fillStyle = goldGrad(X, 0, 0, W, 0, th); X.fillRect(0, H - 14 * s, W, 14 * s);
      text(X, c.tagline, W - pad, H - 44 * s, fitText(X, c.tagline, W - pad * 2, 24 * s, 500, FONT_SERIF), th.accent, 'right');
    },
    actions: (cv, v) => [['Download PNG', () => canvasPNG(cv.post, `${slugName(v.headline)}-${slugName(v.size)}.png`), 'gold']],
  };
  function hexA(hex, a) { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; }

  /* ----- MEETING BACKGROUND (Zoom / Teams / Meet) ----- */
  TOOLS.vbg = {
    cls: 'wide',
    fields: [companyField, { k: 'name', label: 'Your name', value: 'Employee Name' }, { k: 'title', label: 'Designation', value: 'Designation' },
      { k: 'style', label: 'Style', type: 'select', options: ['Dark premium', 'Light office'], value: 'Dark premium' },
      { k: 'side', label: 'Name position', type: 'select', options: ['Top right', 'Top left'], value: 'Top right' }],
    canvases: [{ id: 'bg', w: 1920, h: 1080, label: '1920 × 1080' }],
    async draw(cv, v) {
      const c = co(v.company), th = THEME[c.slug], X = cv.bg.getContext('2d'), W = 1920, H = 1080, dark = v.style === 'Dark premium';
      if (dark) { const g = X.createRadialGradient(W * 0.8, H * 0.1, 10, W * 0.8, H * 0.1, 1500); g.addColorStop(0, th.dark2); g.addColorStop(1, th.dark); X.fillStyle = g; }
      else X.fillStyle = th.light;
      X.fillRect(0, 0, W, H);
      X.strokeStyle = goldGrad(X, 0, 0, W, 0, th); X.lineWidth = 4;
      for (const [r, a] of [[620, 0.9], [680, 0.35], [740, 0.15]]) { X.globalAlpha = a; X.beginPath(); X.arc(W * 0.5, H * 1.35, r * 1.6, 0, 7); X.stroke(); }
      X.globalAlpha = 1;
      const right = v.side === 'Top right', x = right ? W - 90 : 90, al = right ? 'right' : 'left';
      await brandLogo(X, c, right ? W - 90 - 300 : 90, 70, 300, 160, dark, al);
      text(X, v.name || '', x, 300, `600 54px ${FONT_SERIF}`, dark ? '#FFFFFF' : th.ink, al);
      text(X, (v.title || '').toUpperCase(), x, 345, `600 24px ${FONT_LABEL}`, dark ? th.accent : th.accent2, al, 3);
      text(X, c.tagline, W / 2, H - 50, `italic 500 30px ${FONT_SERIF}`, dark ? th.accent : th.accent2, 'center');
    },
    actions: (cv, v) => [['Download PNG', () => canvasPNG(cv.bg, `${slugName(v.name)}-meeting-background.png`), 'gold']],
  };

  /* ----- EVENT BADGE (4 x 3 in) ----- */
  const BADGE_COLORS = { Guest: '#C9A25E', Speaker: '#AB0505', VIP: '#000000', Media: '#2563EB', Staff: '#03563F', Security: '#1C2D2A', Organiser: '#C2185B' };
  TOOLS.badge = {
    cls: 'vc',
    fields: [companyField, { k: 'event', label: 'Event name', value: 'Parva Group × Mahesh Bhupathi' }, { k: 'when', label: 'Date and venue', value: '14 Nov 2026 · Taj West End, Bengaluru' },
      { k: 'name', label: 'Attendee name', value: 'Guest Name' }, { k: 'org', label: 'Organisation / role', value: 'Parva Realty' },
      { k: 'type', label: 'Badge type', type: 'select', options: Object.keys(BADGE_COLORS), value: 'Guest' },
      { k: 'names', label: 'Bulk: one name per line (optional — "Name, Organisation")', type: 'textarea', rows: 4, value: '' }],
    canvases: [{ id: 'badge', w: 1200, h: 900, label: '4 × 3 in' }],
    async paint(X, v, name, org) {
      const c = co(v.company), th = THEME[c.slug], W = 1200, H = 900;
      const g = X.createRadialGradient(W, 0, 10, W, 0, 1200); g.addColorStop(0, th.dark2); g.addColorStop(1, th.dark); X.fillStyle = g; X.fillRect(0, 0, W, H);
      await brandLogo(X, c, 70, 50, 260, 150, true, 'left');
      text(X, v.event || '', W - 70, 110, fitText(X, v.event || '', 760, 38, 600, FONT_SERIF), '#FFFFFF', 'right');
      text(X, v.when || '', W - 70, 160, fitText(X, v.when || '', 760, 24, 400, FONT_SANS), th.accent, 'right');
      X.fillStyle = goldGrad(X, 0, 0, W, 0, th); X.fillRect(70, 240, W - 140, 3);
      text(X, name || '', W / 2, 460, fitText(X, name || '', W - 140, 96, 600, FONT_SERIF), '#FFFFFF', 'center');
      text(X, (org || '').toUpperCase(), W / 2, 540, fitText(X, (org || '').toUpperCase(), W - 160, 32, 600, FONT_LABEL), th.accent, 'center', 4);
      X.fillStyle = BADGE_COLORS[v.type] || th.accent; X.fillRect(0, H - 170, W, 170);
      if (v.type === 'VIP' || v.type === 'Guest') { X.fillStyle = goldGrad(X, 0, 0, W, 0, th); X.fillRect(0, H - 170, W, 6); }
      text(X, (v.type || '').toUpperCase(), W / 2, H - 62, `600 76px ${FONT_LABEL}`, v.type === 'Guest' ? '#1A1205' : '#FFFFFF', 'center', 14);
    },
    async draw(cv, v) { await this.paint(cv.badge.getContext('2d'), v, v.name, v.org); },
    actions: (cv, v) => [
      ['Download PNG', () => canvasPNG(cv.badge, `${slugName(v.name)}-badge.png`), 'gold'],
      ['Print all badges (bulk list)', async () => {
        const rows = (v.names || '').split('\n').map((r) => r.trim()).filter(Boolean);
        if (!rows.length) return toast('Add names in the bulk list first');
        const list = [];
        for (const r of rows) { const [n, o] = r.split(',').map((x) => (x || '').trim()); const c = document.createElement('canvas'); c.width = 1200; c.height = 900; await TOOLS.badge.paint(c.getContext('2d'), v, n, o || v.org); list.push(c); }
        printCanvases(list, 'size:A4;margin:0', 'width:101.6mm;height:76.2mm;border:0.2mm dashed #bbb');
      }],
    ],
  };

  /* ============================================================
     RENDERER
     ============================================================ */
  let current = 'idcard', timer;
  async function openTool(name) {
    current = name;
    $$('#toolTabs button').forEach((b) => b.classList.toggle('on', b.dataset.tool === name));
    const t = TOOLS[name];
    $('#toolPanel').innerHTML = `<form class="tool-form" id="toolForm" onsubmit="return false">${t.fields.map(fieldHTML).join('')}</form><div class="tool-out" id="toolOut"></div>`;
    const out = $('#toolOut');
    if (!t.html) {
      out.innerHTML = `<div class="canvases ${t.cls}">${t.canvases.map((c) => `<figure><canvas id="cv-${c.id}" width="${c.w}" height="${c.h}"></canvas><figcaption>${c.label}</figcaption></figure>`).join('')}</div><div class="tool-actions" id="toolActions"></div>`;
    }
    $('#toolForm').addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(render, 160); });
    $('#toolForm').addEventListener('change', () => { clearTimeout(timer); timer = setTimeout(render, 60); });
    await fontsReady();
    render();
  }
  async function render() {
    const t = TOOLS[current], v = await values($('#toolForm'));
    if (t.html) return t.render($('#toolOut'), v);
    const cv = Object.fromEntries(t.canvases.map((c) => [c.id, $(`#cv-${c.id}`)]));
    await t.draw(cv, v);
    const box = $('#toolActions'); box.innerHTML = '';
    t.actions(cv, v).filter(([l]) => window.PLATFORM.canPrint || !/print/i.test(l)).forEach(([l, fn, cls]) => { const b = document.createElement('button'); b.className = `btn small ${cls || ''}`; b.textContent = l; b.onclick = fn; box.appendChild(b); });
  }
  $('#toolTabs').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) openTool(b.dataset.tool); });
  document.addEventListener('click', (e) => { const a = e.target.closest('[data-open-tool]'); if (a) openTool(a.dataset.openTool); });
  openTool('idcard');
})();
