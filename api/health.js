// GET /api/health -> tells the admin page whether storage + password are configured
export default function handler(req, res) {
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify({ ok: true, storage: Boolean(process.env.BLOB_READ_WRITE_TOKEN), password: Boolean(process.env.ADMIN_PASSWORD) }));
}
