const jwt   = require('jsonwebtoken');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const TIMEOUT = (parseInt(process.env.SESSION_TIMEOUT_MINUTES)||30) * 60 * 1000;

const authenticate = async (req, res, next) => {
  try {
    const h = req.headers.authorization;
    if (!h?.startsWith('Bearer ')) return res.status(401).json({ error: 'Authentication required.', code: 'NO_TOKEN' });
    let decoded;
    try { decoded = jwt.verify(h.split(' ')[1], process.env.JWT_SECRET); }
    catch (e) { return res.status(401).json({ error: 'Session expired.', code: e.name==='TokenExpiredError'?'TOKEN_EXPIRED':'INVALID_TOKEN' }); }
    const user = await prisma.user.findUnique({ where: { id: decoded.userId } });
    if (!user) return res.status(401).json({ error: 'User not found.' });
    if (user.lastActiveAt && Date.now() - new Date(user.lastActiveAt).getTime() > TIMEOUT)
      return res.status(401).json({ error: 'Session timed out.', code: 'SESSION_TIMEOUT' });
    await prisma.user.update({ where: { id: user.id }, data: { lastActiveAt: new Date() } });
    req.user = { id: user.id, email: user.email, name: user.name, role: user.role };
    next();
  } catch (e) { next(e); }
};
module.exports = { authenticate };
