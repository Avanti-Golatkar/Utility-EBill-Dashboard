const r = require('express').Router();
const { login, logout, me } = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');
r.post('/login', login);
r.post('/logout', authenticate, logout);
r.get('/me', authenticate, me);
module.exports = r;
