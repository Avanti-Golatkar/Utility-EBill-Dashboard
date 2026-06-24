const r = require('express').Router();
const { logExport, getExportLogs } = require('../controllers/exportController');
r.post('/log', logExport);
r.get('/logs', getExportLogs);
module.exports = r;
