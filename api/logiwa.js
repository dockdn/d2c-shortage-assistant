// Logiwa integration boundary — intentionally disabled until authorized API contracts are confirmed.
// Credentials belong in server-only Vercel environment variables, never in browser code.
// Future routes: inventory lookup, source LPN validation, destination shelf validation,
// and inventory transfer. Authenticate workspace membership before accessing any of them.
module.exports = function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  return res.status(503).json({ error: "Logiwa integration is not configured." });
};
