const { vapid, cors, fail } = require('./_lib');
module.exports = async (req, res) => {
  if (cors(req, res)) return;
  try { const v = await vapid(); res.status(200).json({ publicKey: v.publicKey }); }
  catch (e) { fail(res, e); }
};
