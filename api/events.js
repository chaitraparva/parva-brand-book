// GET    /api/events            -> list published events (admin key -> includes drafts)
// POST   /api/events            -> create or update an event (admin only)
// DELETE /api/events?id=<id>    -> delete an event and its media (admin only)
import { put, list, del } from '@vercel/blob';
import { send, blobReady, isAdmin, readJson, slugify, cleanEvent, EVENTS_PREFIX, MEDIA_PREFIX } from './_lib/util.js';

async function listAll(prefix) {
  const out = [];
  let cursor;
  do {
    const r = await list({ prefix, cursor, limit: 1000 });
    out.push(...r.blobs);
    cursor = r.hasMore ? r.cursor : undefined;
  } while (cursor);
  return out;
}

async function loadEvents() {
  const blobs = await listAll(EVENTS_PREFIX);
  const newest = new Map();
  for (const b of blobs) {
    const id = b.pathname.slice(EVENTS_PREFIX.length).split('/')[0];
    const cur = newest.get(id);
    if (!cur || new Date(b.uploadedAt) > new Date(cur.uploadedAt)) newest.set(id, b);
  }
  const events = await Promise.all(
    [...newest.values()].map(async (b) => {
      try {
        const r = await fetch(b.url, { cache: 'no-store' });
        return r.ok ? await r.json() : null;
      } catch {
        return null;
      }
    })
  );
  return events.filter(Boolean);
}

export default async function handler(req, res) {
  if (!blobReady()) return send(res, 503, { error: 'Storage not connected. Add a Vercel Blob store to this project.' });
  try {
    if (req.method === 'GET') {
      const all = await loadEvents();
      const admin = isAdmin(req);
      const events = admin ? all : all.filter((e) => e.status !== 'draft');
      events.sort((a, b) => String(b.date).localeCompare(String(a.date)));
      return send(res, 200, { events, admin });
    }

    if (!isAdmin(req)) return send(res, 401, { error: 'Wrong admin password' });

    if (req.method === 'POST') {
      const body = await readJson(req);
      if (!body.title || !body.date) return send(res, 400, { error: 'Title and date are required' });
      const id = body.id ? slugify(body.id) : `${slugify(body.title)}-${String(body.date).slice(0, 4)}-${Date.now().toString(36).slice(-4)}`;
      const event = cleanEvent(body, id);
      const saved = await put(`${EVENTS_PREFIX}${id}/event.json`, JSON.stringify(event, null, 2), {
        access: 'public',
        addRandomSuffix: true,
        contentType: 'application/json',
      });
      // remove older versions of this event
      const old = (await listAll(`${EVENTS_PREFIX}${id}/`)).filter((b) => b.url !== saved.url).map((b) => b.url);
      if (old.length) await del(old);
      return send(res, 200, { ok: true, event });
    }

    if (req.method === 'DELETE') {
      const id = slugify(new URL(req.url, 'http://x').searchParams.get('id'));
      const urls = [...(await listAll(`${EVENTS_PREFIX}${id}/`)), ...(await listAll(`${MEDIA_PREFIX}${id}/`))].map((b) => b.url);
      if (urls.length) await del(urls);
      return send(res, 200, { ok: true, deleted: urls.length });
    }

    return send(res, 405, { error: 'Method not allowed' });
  } catch (err) {
    console.error(err);
    return send(res, err.status || 500, { error: err.message || 'Server error' });
  }
}
