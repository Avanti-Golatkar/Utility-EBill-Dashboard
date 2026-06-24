require('dotenv').config();
const express   = require('express');
const cors      = require('cors');
const morgan    = require('morgan');
const rateLimit = require('express-rate-limit');

const { errorHandler } = require('./middleware/errorHandler');
const { authenticate } = require('./middleware/auth');

const app  = express();
const PORT = process.env.PORT || 5000;

app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:5173', credentials: true }));
app.use(express.json());
app.use(morgan('dev'));

const authLimiter = rateLimit({ windowMs: 15*60*1000, max: 20, message: { error: 'Too many attempts.' } });

app.use('/api/auth',      authLimiter, require('./routes/auth'));
app.use('/api/dashboard', authenticate, require('./routes/dashboard'));
app.use('/api/anomalies', authenticate, require('./routes/anomalies'));
app.use('/api/customer',  authenticate, require('./routes/audit'));
app.use('/api/export',    authenticate, require('./routes/export'));

app.get('/api/health', (_req, res) => res.json({ status: 'ok', timestamp: new Date().toISOString() }));
app.use((req, res) => res.status(404).json({ error: `${req.method} ${req.path} not found` }));
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`  E-Bill API  →  http://localhost:${PORT}`);
});
module.exports = app;
