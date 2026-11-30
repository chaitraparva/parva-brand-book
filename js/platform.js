/* Parva Brand Book — platform layer
   Works in two places:
   1. Vercel (normal website)  -> events via /api (Vercel Blob), downloads via <a download>
   2. Claude artifact preview   -> events via claude "db" + "assets", downloads via claude "downloads"
*/
(() => {
  const P = {};
  const inClaude = !!(window.claude && typeof window.claude.use === 'function');
  P.inClaude = inClaude;
  P.canPrint = !inClaude;
  let ns = {};
  const use = (name) => {
    if (!inClaude) return Promise.resolve(null);
    if (!(name in ns)) ns[name] = window.claude.use(name).catch(() => null);
    return ns[name];
  };
  P.use = use;

  /* ---------------- downloads ---------------- */
  function anchorDownload(blobOrUrl, name) {
    const a = document.createElement('a');
    const url = typeof blobOrUrl === 'string' ? blobOrUrl : URL.createObjectURL(blobOrUrl);
    a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
    if (typeof blobOrUrl !== 'string') setTimeout(() => URL.revokeObjectURL(url), 5000);
  }
  P.download = async (blobOrUrl, name) => {
    const dl = await use('downloads');
    if (!dl) return anchorDownload(blobOrUrl, name);
    try {
      let data = blobOrUrl;
      if (typeof blobOrUrl === 'string') { const r = await fetch(blobOrUrl); data = await r.blob(); }
      await dl.save({ filename: name, data });
      window.PARVA && window.PARVA.toast && window.PARVA.toast('Downloaded');
    } catch (e) {
      const msg = { declined: 'Download cancelled', rate_limited: 'Please wait a moment and try again', host_unavailable: 'Open this page in a browser to download', rejected_extension: 'This file type cannot be downloaded here' }[e && e.code] || 'Download not available here';
      window.PARVA && window.PARVA.toast && window.PARVA.toast(msg);
    }
  };
  // In the Claude preview, plain <a download> links are blocked — route them through the capability.
  if (inClaude) {
    document.addEventListener('click', (e) => {
      const a = e.target.closest('a[download]');
      if (!a) return;
      e.preventDefault();
      const name = a.getAttribute('download') || decodeURIComponent(a.getAttribute('href').split('/').pop().split('?')[0]);
      P.download(a.getAttribute('href'), name);
    }, true);
  }

  /* ---------------- events storage ---------------- */
  let modeP = null;
  P.mode = () => {
    if (modeP) return modeP;
    modeP = (async () => {
      if (inClaude) { const db = await use('db'); if (db) return 'claude'; }
      try { const r = await fetch('/api/health', { cache: 'no-store' }); if (r.ok) { const j = await r.json(); if (j && j.ok) return j.storage ? 'api' : 'api-nostorage'; } } catch {}
      return 'offline';
    })();
    return modeP;
  };
  P.adminKey = () => { try { return sessionStorage.getItem('parva-admin') || ''; } catch { return ''; } };

  P.listEvents = async (asAdmin = false) => {
    const m = await P.mode();
    if (m === 'claude') {
      const db = await use('db');
      const snap = await Promise.race([db.collection('events').get(), new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 10000))]);
      return snap.docs.map((d) => ({ ...d.data(), id: d.id, source: 'admin' }));
    }
    if (m === 'api') {
      const r = await fetch('/api/events', { cache: 'no-store', headers: asAdmin ? { 'x-admin-key': P.adminKey() } : {} });
      if (r.ok) return (await r.json()).events;
    }
    return [];
  };
  P.canManage = async () => {
    const m = await P.mode();
    if (m === 'claude') {
      const u = await use('user');
      if (!u) return true; // platform said nothing — try and handle a rejected write
      try { const v = await u.canEdit(); return v !== false; } catch { return true; }
    }
    if (m === 'api') {
      if (!P.adminKey()) return false;
      const r = await fetch('/api/events', { headers: { 'x-admin-key': P.adminKey() } });
      const j = await r.json().catch(() => ({}));
      return !!j.admin;
    }
    return false;
  };
  P.login = async (key) => {
    const r = await fetch('/api/events', { headers: { 'x-admin-key': key } });
    const j = await r.json().catch(() => ({}));
    if (r.ok && j.admin) { try { sessionStorage.setItem('parva-admin', key); } catch {} return { ok: true }; }
    return { ok: false, status: r.status, error: j.error };
  };
  const slug = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'event';
  P.saveEvent = async (ev) => {
    const m = await P.mode();
    if (m === 'claude') {
      const db = await use('db');
      const id = ev.id ? slug(ev.id) : `${slug(ev.title)}-${String(ev.date).slice(0, 4)}-${Date.now().toString(36).slice(-4)}`;
      const body = JSON.parse(JSON.stringify({ ...ev, id, source: 'admin', updatedAt: new Date().toISOString() }));
      await db.collection('events').doc(id).set(body);
      return { ok: true, event: body };
    }
    if (m === 'api') {
      const r = await fetch('/api/events', { method: 'POST', headers: { 'content-type': 'application/json', 'x-admin-key': P.adminKey() }, body: JSON.stringify(ev) });
      const j = await r.json().catch(() => ({}));
      return r.ok ? { ok: true, event: j.event } : { ok: false, error: j.error || 'Save failed' };
    }
    return { ok: false, error: 'offline' };
  };
  P.deleteEvent = async (id) => {
    const m = await P.mode();
    if (m === 'claude') { const db = await use('db'); await db.collection('events').doc(id).delete(); return true; }
    if (m === 'api') { const r = await fetch(`/api/events?id=${encodeURIComponent(id)}`, { method: 'DELETE', headers: { 'x-admin-key': P.adminKey() } }); return r.ok; }
    return false;
  };
  P.upload = async (file, eventId) => {
    const m = await P.mode();
    if (m === 'claude') {
      const assets = await use('assets');
      if (!assets) throw new Error('Uploads need editor access');
      const r = await assets.upload(file);
      return { url: r.url };
    }
    if (m === 'api') {
      const r = await fetch('/api/upload', { method: 'POST', body: file, headers: { 'content-type': file.type || 'application/octet-stream', 'x-event-id': eventId, 'x-filename': file.name, 'x-admin-key': P.adminKey() } });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error || 'Upload failed');
      return { url: j.url };
    }
    return { url: `assets/events/${eventId}/${file.name.replace(/[^a-zA-Z0-9._-]/g, '-')}`, preview: URL.createObjectURL(file), offline: true };
  };

  window.PLATFORM = P;
})();
