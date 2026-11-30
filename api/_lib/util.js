// Shared helpers for the events API (Vercel serverless functions + Vercel Blob)
export const EVENTS_PREFIX = 'events/data/';
export const MEDIA_PREFIX = 'events/media/';

export function send(res, status, body) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(body));
}

export function blobReady() {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN);
}

export function isAdmin(req) {
  const key = req.headers['x-admin-key'];
  const pass = process.env.ADMIN_PASSWORD;
  return Boolean(pass) && typeof key === 'string' && key === pass;
}

export async function readRaw(req, limit = 4.4 * 1024 * 1024) {
  const chunks = [];
  let size = 0;
  for await (const c of req) {
    size += c.length;
    if (size > limit) throw Object.assign(new Error('File too large (max 4 MB per file)'), { status: 413 });
    chunks.push(c);
  }
  return Buffer.concat(chunks);
}

export async function readJson(req) {
  if (req.body && typeof req.body === 'object' && !Buffer.isBuffer(req.body)) return req.body;
  const raw = await readRaw(req, 1024 * 1024);
  return raw.length ? JSON.parse(raw.toString('utf8')) : {};
}

export function slugify(s) {
  return String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'event';
}

export function cleanEvent(input, id) {
  const str = (v, max = 400) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
  const arr = (v) => (Array.isArray(v) ? v : []);
  return {
    id,
    title: str(input.title, 160),
    company: str(input.company, 60) || 'parva-group',
    category: str(input.category, 60),
    date: str(input.date, 20),
    venue: str(input.venue, 160),
    city: str(input.city, 80),
    summary: str(input.summary, 400),
    description: str(input.description, 6000),
    guests: arr(input.guests).slice(0, 30).map((g) => ({ name: str(g.name, 100), role: str(g.role, 160) })).filter((g) => g.name),
    highlights: arr(input.highlights).slice(0, 20).map((h) => str(h, 200)).filter(Boolean),
    cover: str(input.cover, 600),
    photos: arr(input.photos).slice(0, 200).map((p) => ({ src: str(p.src, 600), caption: str(p.caption, 200) })).filter((p) => p.src),
    files: arr(input.files).slice(0, 30).map((f) => ({ label: str(f.label, 120), href: str(f.href, 600) })).filter((f) => f.href),
    videos: arr(input.videos).slice(0, 20).map((v) => str(v, 600)).filter(Boolean),
    tags: arr(input.tags).slice(0, 20).map((t) => str(t, 40)).filter(Boolean),
    status: input.status === 'draft' ? 'draft' : 'published',
    source: 'admin',
    updatedAt: new Date().toISOString(),
  };
}
