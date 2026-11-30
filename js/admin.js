/* Parva Group Brand Book — events admin */
(() => {
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const B = window.BRAND;
  let KEY = sessionStorage.getItem('parva-admin') || '';
  let OFFLINE = false;
  let HEALTH = { storage: false, password: false, reachable: false };
  let EVENTS = [];
  let draft = { photos: [], files: [], cover: '' };

  function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('show'), 2200); }
  const PF = window.PLATFORM;
  let MODE = 'offline';
  const api = (path, opts = {}) => fetch(path, { ...opts, headers: { 'x-admin-key': KEY, ...(opts.headers || {}) } });

  async function health() {
    MODE = await PF.mode();
    if (MODE === 'claude') { HEALTH = { storage: true, password: true, reachable: true }; const h = '<span class="st ok">✓ Events are saved online in this brand book — everyone sees them instantly</span>'; $('#status').innerHTML = h; $('#status2').innerHTML = OFFLINE ? '<span class="st no">Offline mode</span>' : h; return; }
    try { const r = await fetch('/api/health', { cache: 'no-store' }); if (r.ok) HEALTH = { ...(await r.json()), reachable: true }; } catch {}
    const html = HEALTH.reachable
      ? `<span class="st ${HEALTH.storage ? 'ok' : 'no'}">${HEALTH.storage ? '✓ Photo storage connected' : '✕ Vercel Blob not connected'}</span><span class="st ${HEALTH.password ? 'ok' : 'no'}">${HEALTH.password ? '✓ Admin password set' : '✕ ADMIN_PASSWORD not set'}</span>`
      : `<span class="st no">✕ Backend not reachable (static preview) — offline mode only</span>`;
    $('#status').innerHTML = html; $('#status2').innerHTML = OFFLINE ? '<span class="st no">Offline mode — events are NOT saved online. Use “Show JSON” and add it to data/events.json.</span>' : html;
  }

  /* ---------- login ---------- */
  $('#loginForm').addEventListener('submit', async (e) => {
    e.preventDefault(); KEY = $('#pw').value; $('#loginMsg').textContent = 'Checking…';
    try {
      const r = await api('/api/events', { cache: 'no-store' });
      const j = await r.json().catch(() => ({}));
      if (r.ok && j.admin) { sessionStorage.setItem('parva-admin', KEY); start(); }
      else $('#loginMsg').textContent = r.status === 503 ? 'Storage is not connected yet — see setup guide, or use offline mode.' : 'Wrong password.';
    } catch { $('#loginMsg').textContent = 'Backend not reachable. Use offline mode.'; }
  });
  $('#offlineBtn').onclick = () => { OFFLINE = true; start(); };
  $('#logoutBtn').onclick = () => { sessionStorage.removeItem('parva-admin'); location.reload(); };

  async function start() {
    $('#loginView').classList.add('hidden'); $('#app').classList.remove('hidden');
    await health(); await loadList();
  }

  /* ---------- list ---------- */
  async function loadList() {
    const list = [];
    try { const r = await fetch('data/events.json', { cache: 'no-store' }); if (r.ok) list.push(...(await r.json()).events.map((e) => ({ ...e, source: 'code' }))); } catch {}
    if (!OFFLINE) {
      try { (await PF.listEvents(true)).forEach((e) => { const i = list.findIndex((x) => x.id === e.id); i >= 0 ? (list[i] = e) : list.push(e); }); } catch {}
    }
    EVENTS = list.sort((a, b) => String(b.date).localeCompare(String(a.date)));
    $('#evList').innerHTML = EVENTS.length ? EVENTS.map((e) => `<div class="evrow"><img src="${esc(e.cover || (e.photos[0] || {}).src || 'assets/logos/parva-group-on-black.png')}" alt="" />
      <div class="t"><b>${esc(e.title)}</b><small>${esc(e.date)} · ${esc((B.companies.find((c) => c.slug === e.company) || {}).name || e.company)} · ${(e.photos || []).length} photos · ${e.status === 'draft' ? 'Draft' : 'Published'} · ${e.source === 'code' ? 'in code (data/events.json)' : 'added from admin'}</small></div>
      <div class="btnrow" style="margin:0"><button class="btn small" data-edit="${esc(e.id)}">${e.source === 'code' ? 'Duplicate' : 'Edit'}</button>${e.source !== 'code' && !OFFLINE ? `<button class="btn small danger" data-del="${esc(e.id)}">Delete</button>` : ''}</div></div>`).join('')
      : '<p class="hint">No events yet. Click “New event”.</p>';
  }
  $('#evList').addEventListener('click', async (e) => {
    const ed = e.target.closest('[data-edit]'), dl = e.target.closest('[data-del]');
    if (ed) { const ev = EVENTS.find((x) => x.id === ed.dataset.edit); openEditor(ev.source === 'code' ? { ...ev, id: '' } : ev); }
    if (dl) {
      const ev = EVENTS.find((x) => x.id === dl.dataset.del);
      if (dl.dataset.armed !== '1') { dl.dataset.armed = '1'; dl.textContent = 'Tap again to delete'; setTimeout(() => { if (dl.isConnected) { dl.dataset.armed = ''; dl.textContent = 'Delete'; } }, 4000); return; }
      const ok = await PF.deleteEvent(ev.id).catch(() => false);
      const r = { ok };
      toast(r.ok ? 'Event deleted' : 'Delete failed'); loadList();
    }
  });

  /* ---------- editor ---------- */
  $('#fCompany').innerHTML = B.companies.map((c) => `<option value="${c.slug}">${esc(c.name)}</option>`).join('');
  $('#newBtn').onclick = () => openEditor(null);
  $('#cancelBtn').onclick = () => { $('#editPanel').classList.add('hidden'); $('#listPanel').classList.remove('hidden'); };
  function guestRow(g = {}) {
    const d = document.createElement('div'); d.className = 'guest-row';
    d.innerHTML = `<input placeholder="Name" value="${esc(g.name || '')}" /><input placeholder="Role / title" value="${esc(g.role || '')}" /><button class="btn small danger" type="button" aria-label="Remove guest">✕</button>`;
    d.querySelector('button').onclick = () => d.remove(); $('#guests').appendChild(d);
  }
  $('#addGuest').onclick = () => guestRow();
  function openEditor(ev) {
    const f = $('#evForm'); f.reset(); $('#guests').innerHTML = ''; $('#jsonOut').classList.add('hidden'); $('#saveMsg').textContent = '';
    draft = { photos: [...((ev && ev.photos) || [])], files: [...((ev && ev.files) || [])], cover: (ev && ev.cover) || '' };
    $('#editTitle').textContent = ev && ev.id ? `Edit: ${ev.title}` : 'New event';
    if (ev) {
      ['id', 'title', 'company', 'category', 'status', 'date', 'venue', 'city', 'summary', 'description'].forEach((k) => { if (f.elements[k]) f.elements[k].value = ev[k] || (k === 'status' ? 'published' : ''); });
      f.elements.highlights.value = (ev.highlights || []).join('\n'); f.elements.videos.value = (ev.videos || []).join('\n'); f.elements.tags.value = (ev.tags || []).join(', ');
      (ev.guests || []).forEach(guestRow);
    }
    if (!$('#guests').children.length) guestRow();
    renderMedia(); renderFiles();
    $('#listPanel').classList.add('hidden'); $('#editPanel').classList.remove('hidden'); window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  function renderMedia() {
    if (!draft.cover && draft.photos[0]) draft.cover = draft.photos[0].src;
    $('#media').innerHTML = draft.photos.map((p, i) => `<div class="m ${p.src === draft.cover ? 'cover' : ''}"><img src="${esc(p.src)}" alt="" /><div class="mi"><input data-cap="${i}" placeholder="Caption" value="${esc(p.caption || '')}" />
      <div class="mb"><button type="button" data-cover="${i}" title="Make cover">★</button><button type="button" data-up="${i}" title="Move left">←</button><button type="button" data-rm="${i}" title="Remove">✕</button></div></div></div>`).join('');
  }
  $('#media').addEventListener('input', (e) => { const i = e.target.dataset.cap; if (i !== undefined) draft.photos[i].caption = e.target.value; });
  $('#media').addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.cover !== undefined) draft.cover = draft.photos[b.dataset.cover].src;
    if (b.dataset.rm !== undefined) { const [p] = draft.photos.splice(b.dataset.rm, 1); if (p.src === draft.cover) draft.cover = ''; }
    if (b.dataset.up !== undefined && +b.dataset.up > 0) { const i = +b.dataset.up; [draft.photos[i - 1], draft.photos[i]] = [draft.photos[i], draft.photos[i - 1]]; }
    renderMedia();
  });
  function renderFiles() {
    $('#files').innerHTML = draft.files.map((f, i) => `<div style="display:flex;gap:8px;align-items:center;margin-bottom:6px"><input value="${esc(f.label)}" data-fl="${i}" style="flex:1" /><a class="chip" href="${esc(f.href)}" target="_blank" rel="noopener">Open</a><button class="btn small danger" type="button" data-frm="${i}">✕</button></div>`).join('');
  }
  $('#files').addEventListener('input', (e) => { const i = e.target.dataset.fl; if (i !== undefined) draft.files[i].label = e.target.value; });
  $('#files').addEventListener('click', (e) => { const b = e.target.closest('[data-frm]'); if (b) { draft.files.splice(b.dataset.frm, 1); renderFiles(); } });
  $('#addUrl').onclick = () => { const u = $('#photoUrl').value.trim(); if (!u) return; draft.photos.push({ src: u, caption: '' }); $('#photoUrl').value = ''; renderMedia(); };
  $('#addFileUrl').onclick = () => { const u = $('#fileUrl').value.trim(); if (!u) return; draft.files.push({ label: $('#fileLabel').value.trim() || 'Download', href: u }); $('#fileUrl').value = ''; $('#fileLabel').value = ''; renderFiles(); };

  /* ---------- uploads ---------- */
  function eventIdForUpload() { const f = $('#evForm'); return f.elements.id.value || (f.elements.title.value || 'event').toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 40) + '-' + (f.elements.date.value || '').slice(0, 4); }
  async function compress(file, max = 2000, q = 0.85) {
    if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return file;
    const bmp = await createImageBitmap(file); const s = Math.min(1, max / Math.max(bmp.width, bmp.height));
    const c = document.createElement('canvas'); c.width = Math.round(bmp.width * s); c.height = Math.round(bmp.height * s);
    c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
    return new Promise((res) => c.toBlob((b) => res(new File([b], file.name.replace(/\.\w+$/, '.jpg'), { type: 'image/jpeg' })), 'image/jpeg', q));
  }
  async function uploadOne(file) {
    if (OFFLINE || !HEALTH.storage) {
      // offline: keep as a local preview + suggest path in assets/events/<id>/
      const path = `assets/events/${eventIdForUpload()}/${file.name.replace(/[^a-zA-Z0-9._-]/g, '-')}`;
      return { url: path, preview: URL.createObjectURL(file), offline: true };
    }
    return PF.upload(file, eventIdForUpload());
  }
  async function handlePhotos(list) {
    const files = [...list].filter((f) => f.type.startsWith('image/')); if (!files.length) return;
    const prog = $('#prog'); prog.style.display = 'block';
    let done = 0;
    for (const f of files) {
      try { const small = await compress(f); const r = await uploadOne(small); draft.photos.push({ src: r.offline ? r.url : r.url, caption: '', _preview: r.preview }); }
      catch (err) { toast(`${f.name}: ${err.message}`); }
      done++; prog.firstElementChild.style.width = `${(done / files.length) * 100}%`; renderMediaPreview();
    }
    setTimeout(() => { prog.style.display = 'none'; prog.firstElementChild.style.width = 0; }, 600);
    if (OFFLINE || !HEALTH.storage) toast('Offline: copy these photos into the shown assets/events/ folder in your code');
  }
  function renderMediaPreview() { renderMedia(); draft.photos.forEach((p, i) => { if (p._preview) $('#media').children[i].querySelector('img').src = p._preview; }); }
  const drop = $('#drop');
  drop.onclick = () => $('#photoInput').click();
  $('#photoInput').onchange = (e) => handlePhotos(e.target.files);
  ['dragenter', 'dragover'].forEach((t) => drop.addEventListener(t, (e) => { e.preventDefault(); drop.classList.add('over'); }));
  ['dragleave', 'drop'].forEach((t) => drop.addEventListener(t, (e) => { e.preventDefault(); drop.classList.remove('over'); }));
  drop.addEventListener('drop', (e) => handlePhotos(e.dataTransfer.files));
  $('#fileInput').onchange = async (e) => {
    const f = e.target.files[0]; if (!f) return;
    if (f.size > 4 * 1024 * 1024) { toast('File is over 4 MB — upload to Google Drive and add the link instead'); return; }
    try { const r = await uploadOne(f); draft.files.push({ label: $('#fileLabel').value.trim() || f.name.replace(/\.\w+$/, ''), href: r.url }); renderFiles(); toast('File added'); }
    catch (err) { toast(err.message); }
    e.target.value = '';
  };

  /* ---------- save ---------- */
  function collect() {
    const f = $('#evForm'), v = (k) => f.elements[k].value.trim();
    const lines = (k) => v(k).split('\n').map((s) => s.trim()).filter(Boolean);
    return {
      id: v('id') || undefined, title: v('title'), company: v('company'), category: v('category'), status: v('status'), date: v('date'), venue: v('venue'), city: v('city'),
      summary: v('summary'), description: v('description'),
      guests: [...$('#guests').children].map((r) => ({ name: r.children[0].value.trim(), role: r.children[1].value.trim() })).filter((g) => g.name),
      highlights: lines('highlights'), videos: lines('videos'), tags: v('tags').split(',').map((s) => s.trim()).filter(Boolean),
      cover: draft.cover, photos: draft.photos.map(({ src, caption }) => ({ src, caption })), files: draft.files,
    };
  }
  $('#jsonBtn').onclick = () => {
    const e = collect(); e.id = e.id || `${(e.title || 'event').toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 50)}-${(e.date || '').slice(0, 4)}`; e.source = 'code';
    const out = $('#jsonOut'); out.textContent = JSON.stringify(e, null, 2); out.classList.remove('hidden');
    navigator.clipboard?.writeText(out.textContent).then(() => toast('JSON copied — paste it into the "events" list in data/events.json'), () => {});
  };
  $('#saveBtn').onclick = async () => {
    const e = collect();
    if (!e.title || !e.date) { $('#saveMsg').textContent = 'Title and date are required.'; return; }
    if (OFFLINE || !HEALTH.storage) { $('#jsonBtn').click(); $('#saveMsg').textContent = 'Offline mode: JSON generated below. Add it to data/events.json and push to GitHub.'; return; }
    $('#saveMsg').textContent = 'Saving…';
    let res; try { res = await PF.saveEvent(e); } catch (err) { res = { ok: false, error: /permission|denied|forbidden/i.test(String(err)) ? 'Only the brand book owner/editors can save events.' : String(err.message || err) }; }
    if (!res.ok) { $('#saveMsg').textContent = res.error || 'Save failed'; return; }
    toast('Event saved — it is now live on the brand book'); $('#cancelBtn').click(); loadList();
  };

  health().then(async () => { if (MODE === 'claude' && (await PF.canManage())) start(); else if (MODE === 'claude') $('#loginMsg').textContent = 'View only — ask the brand book owner for edit access to add events.'; });
  if (KEY) { api('/api/events').then((r) => r.ok && r.json()).then((j) => { if (j && j.admin) start(); }).catch(() => {}); }
})();
