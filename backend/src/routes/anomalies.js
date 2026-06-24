const r = require('express').Router();
const { getAnomalies, getAnomalyById, getFilterOptions } = require('../controllers/anomalyController');
const { exportAnomalies } = require('../controllers/exportController');
r.get('/', getAnomalies);
r.get('/filter-options', getFilterOptions);
r.get('/export', exportAnomalies);
r.get('/:id', getAnomalyById);
module.exports = r;
