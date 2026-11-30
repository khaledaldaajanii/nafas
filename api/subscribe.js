const crypto = require('crypto');
const { db, cors, body, fail, LANGS, isDistrict } = require('./_lib');
const CONDS = ['asthma', 'copd', 'child'];
const subId = endpoint => crypto.createHash('sha256').update(endpoint).digest('hex').slice(0, 24);

module.exports = async (req, res) => {
  if (cors(req, res)) return;
  if (req.method !== 'POST') return res.status(405).json({ error: 'method' });
  try {
    const b = body(req), s = b.sub;
    if (b.remove && s && typeof s.endpoint === 'string') {
      await db().hdel('subs', subId(s.endpoint));
      return res.status(200).json({ ok: true, removed: true });
    }
    if (!s || typeof s.endpoint !== 'string' || !/^https:\/\//.test(s.endpoint) || !s.keys || !s.keys.p256dh || !s.keys.auth)
      return res.status(400).json({ error: 'bad_sub' });
    if (!isDistrict(b.d)) return res.status(400).json({ error: 'bad_district' });
    const rec = {
      sub: { endpoint: s.endpoint, keys: { p256dh: String(s.keys.p256dh), auth: String(s.keys.auth) } },
      d: b.d,
      lang: LANGS.includes(b.lang) ? b.lang : 'ar',
      cond: CONDS.includes(b.cond) ? b.cond : 'asthma',
      at: Date.now()
    };
    const id = subId(s.endpoint);
    await db().hset('subs', { [id]: rec });
    res.status(200).json({ ok: true, id });
  } catch (e) { fail(res, e); }
};
