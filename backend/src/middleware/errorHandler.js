const errorHandler = (err, req, res, next) => {
  console.error(`[ERROR] ${req.method} ${req.path}:`, err.message);
  if (err.code === 'P2002') return res.status(409).json({ error: 'Duplicate record.' });
  if (err.code === 'P2025') return res.status(404).json({ error: 'Not found.' });
  res.status(err.statusCode || 500).json({ error: process.env.NODE_ENV==='production'?'Server error.':err.message });
};
const createError = (msg, code=500) => { const e=new Error(msg); e.statusCode=code; return e; };
module.exports = { errorHandler, createError };
