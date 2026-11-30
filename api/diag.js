// Lightweight diagnostics from the patient app (no personal data: browser type, step, error).
const { db, cors, body, fail } = require('./_lib');
module.exports = async (req, res) => {
  if (cors(req, res)) return;
  try {
    const r = db();
    if (req.method === 'POST') {
      const b = body(req), rec = { at: new Date().toISOString() };
      for (const k of ['ev', 'ios', 'sa', 'push', 'perm', 'ua', 'result', 'step', 'err', 'host'])
        if (b[k] !== undefined) rec[k] = typeof b[k] === 'string' ? b[k].slice(0, 200) : b[k];
      await r.lpush('diag', rec);
      await r.ltrim('diag', 0, 49);
      return res.status(200).json({ ok: true });
    }
    res.status(200).json(await r.lrange('diag', 0, 49));
  } catch (e) { fail(res, e); }
};
