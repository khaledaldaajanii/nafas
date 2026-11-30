const { db, cors, fail } = require('./_lib');
module.exports = async (req, res) => {
  if (cors(req, res)) return;
  try { const s = await db().get('state'); res.status(200).json(s || {}); }
  catch (e) { fail(res, e); }
};
