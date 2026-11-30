const { db, vapid, cors, body, fail, webpush, isDistrict, LANGS } = require('./_lib');
const SCENS = ['normal', 'construction', 'storm', 'custom'];
const KEYS = ['pm25', 'pm10', 'no2', 'temp'];

function cleanState(s) {
  if (!s || !SCENS.includes(s.scen) || !s.vals) return null;
  const vals = {};
  for (const k of KEYS) {
    const a = s.vals[k];
    if (!Array.isArray(a) || a.length !== 4 || a.some(x => typeof x !== 'number' || !isFinite(x) || x < -50 || x > 2000)) return null;
    vals[k] = a;
  }
  return { scen: s.scen, vals, at: Date.now() };
}

module.exports = async (req, res) => {
  if (cors(req, res)) return;
  if (req.method !== 'POST') return res.status(405).json({ error: 'method' });
  try {
    const b = body(req), r = db(), msgs = b.msgs && typeof b.msgs === 'object' ? b.msgs : {};
    const st = cleanState(b.state);
    if (st) await r.set('state', st);
    if (b.resetCheckins) await r.del('checkins');

    const v = await vapid();
    webpush.setVapidDetails('https://' + (req.headers['x-forwarded-host'] || req.headers.host || 'nafas.vercel.app'), v.publicKey, v.privateKey);

    const subs = (await r.hgetall('subs')) || {};
    let sent = 0, failed = 0, removed = 0, skipped = 0;
    await Promise.all(Object.entries(subs).map(async ([id, s]) => {
      if (!s || !s.sub || !isDistrict(s.d)) { skipped++; return; }
      const lang = LANGS.includes(s.lang) ? s.lang : 'ar';
      const m = msgs[s.d + '|' + lang] || msgs['*|' + lang];
      if (!m || !m.title) { skipped++; return; }
      const payload = JSON.stringify({
        title: String(m.title).slice(0, 140),
        body: String(m.body || '').slice(0, 280),
        lang, tag: 'nafas-alert', url: './'
      });
      try {
        await webpush.sendNotification(s.sub, payload, { TTL: 6 * 3600, urgency: 'high' });
        sent++;
      } catch (e) {
        if (e && (e.statusCode === 404 || e.statusCode === 410)) { await r.hdel('subs', id); removed++; }
        else failed++;
      }
    }));
    res.status(200).json({ sent, failed, removed, skipped, total: Object.keys(subs).length, stateSaved: !!st });
  } catch (e) { fail(res, e); }
};
