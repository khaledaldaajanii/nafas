const { db, cors, fail } = require('./_lib');
module.exports = async (req, res) => {
  if (cors(req, res)) return;
  try {
    const r = db();
    const [subs, checkins, state] = await Promise.all([r.hgetall('subs'), r.hgetall('checkins'), r.get('state')]);
    const byKey = {}, byD = {};
    Object.values(subs || {}).forEach(s => {
      if (!s || !s.d) return;
      const k = s.d + '|' + s.lang;
      byKey[k] = (byKey[k] || 0) + 1;
      byD[s.d] = (byD[s.d] || 0) + 1;
    });
    const ci = {};
    Object.entries(checkins || {}).forEach(([k, v]) => { ci[k] = Number(v) || 0; });
    res.status(200).json({ total: Object.keys(subs || {}).length, byKey, byD, checkins: ci, state: state || null });
  } catch (e) { fail(res, e); }
};
