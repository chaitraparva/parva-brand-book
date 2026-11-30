// POST /api/upload  (admin only) — raw file body, headers: x-admin-key, x-event-id, x-filename
// Stores photos / PDFs for an event in Vercel Blob and returns the public URL.
import { put } from '@vercel/blob';
import { send, blobReady, isAdmin, readRaw, slugify, MEDIA_PREFIX } from './_lib/util.js';

const ALLOWED = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'application/pdf', 'application/zip',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation'];

export default async function handler(req, res) {
  if (req.method !== 'POST') return send(res, 405, { error: 'Method not allowed' });
  if (!blobReady()) return send(res, 503, { error: 'Storage not connected. Add a Vercel Blob store to this project.' });
  if (!isAdmin(req)) return send(res, 401, { error: 'Wrong admin password' });
  try {
    const type = String(req.headers['content-type'] || '').split(';')[0];
    if (!ALLOWED.includes(type)) return send(res, 415, { error: `File type not allowed: ${type}` });
    const eventId = slugify(req.headers['x-event-id']);
    const name = String(req.headers['x-filename'] || 'file').replace(/[^a-zA-Z0-9._-]/g, '-').slice(-80);
    const body = await readRaw(req);
    const blob = await put(`${MEDIA_PREFIX}${eventId}/${name}`, body, { access: 'public', addRandomSuffix: true, contentType: type });
    return send(res, 200, { ok: true, url: blob.url, pathname: blob.pathname });
  } catch (err) {
    console.error(err);
    return send(res, err.status || 500, { error: err.message || 'Upload failed' });
  }
}
