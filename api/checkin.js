const { db, cors, body, fail, isDistrict } = require('./_lib');
module.exports = async (req, res) => {
  if (cors(req, res)) return;
  if (req.method !== 'POST') return res.status(405).json({ error: 'method' });
  try {
    const b = body(req), a = Number(b.ans);
    if (!isDistrict(b.d) || ![0, 1, 2].includes(a)) return res.status(400).json({ error: 'bad_input' });
    await db().hincrby('checkins', b.d + '|' + a, 1);
    res.status(200).json({ ok: true });
  } catch (e) { fail(res, e); }
};
