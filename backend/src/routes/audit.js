const r = require('express').Router();
const { getCustomerHistory } = require('../controllers/auditController');
r.get('/:custId/history', getCustomerHistory);
module.exports = r;
