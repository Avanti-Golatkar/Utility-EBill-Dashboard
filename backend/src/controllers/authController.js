const bcrypt = require('bcryptjs');
const jwt    = require('jsonwebtoken');
const { PrismaClient } = require('@prisma/client');
const { createError }  = require('../middleware/errorHandler');

const prisma = new PrismaClient();
const genToken = id => jwt.sign({ userId:id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN||'2h' });

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) throw createError('Email and password are required.', 400);
    const user = await prisma.user.findUnique({ where: { email: email.toLowerCase().trim() } });
    if (!user) throw createError('Invalid credentials.', 401);
    if (!await bcrypt.compare(password, user.password)) throw createError('Invalid credentials.', 401);
    await prisma.user.update({ where:{ id:user.id }, data:{ lastActiveAt:new Date() } });
    res.json({ token: genToken(user.id), user:{ id:user.id, email:user.email, name:user.name, role:user.role }, message:'Login successful.' });
  } catch (e) { next(e); }
};

const logout = async (req, res, next) => {
  try {
    if (req.user) await prisma.user.update({ where:{ id:req.user.id }, data:{ lastActiveAt:null } });
    res.json({ message:'Logged out successfully.' });
  } catch (e) { next(e); }
};

const me = async (req, res, next) => {
  try {
    const user = await prisma.user.findUnique({
      where:{ id:req.user.id }, select:{ id:true, email:true, name:true, role:true, lastActiveAt:true },
    });
    res.json({ user });
  } catch (e) { next(e); }
};

module.exports = { login, logout, me };
