// Shared helpers for the Nafas push API (Vercel serverless functions).
const { Redis } = require('@upstash/redis');
const webpush = require('web-push');

let redis = null;
function db() {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) { const e = new Error('Database is not connected'); e.code = 'no_db'; throw e; }
  if (!redis) redis = new Redis({ url, token });
  return redis;
}

// VAPID keys are generated once on the server and kept in the database,
// so no key ever has to be copied by hand.
async function vapid() {
  const r = db();
  let v = await r.get('vapid');
  if (!v || !v.publicKey) {
    const k = webpush.generateVAPIDKeys();
    await r.set('vapid', k, { nx: true });
    v = await r.get('vapid');
  }
  return v;
}

function cors(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'content-type');
  res.setHeader('Cache-Control', 'no-store');
  if (req.method === 'OPTIONS') { res.statusCode = 204; res.end(); return true; }
  return false;
}

function body(req) {
  const b = req.body;
  if (b && typeof b === 'object') return b;
  if (typeof b === 'string') { try { return JSON.parse(b); } catch (_) { return {}; } }
  return {};
}

function fail(res, e) {
  const code = e && e.code === 'no_db' ? 503 : 500;
  res.status(code).json({ error: e && e.code === 'no_db' ? 'no_db' : 'server', message: String(e && e.message || e) });
}

const LANGS = ['ar', 'en', 'ur'];
const isDistrict = d => typeof d === 'string' && /^[A-Za-z0-9_-]{1,16}$/.test(d);

module.exports = { db, vapid, cors, body, fail, webpush, LANGS, isDistrict };
