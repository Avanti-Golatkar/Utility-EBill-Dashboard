const r = require('express').Router();
const { getOverview, getTrends, getChannelMetrics } = require('../controllers/dashboardController');
r.get('/overview', getOverview);
r.get('/trends', getTrends);
r.get('/channel-metrics', getChannelMetrics);
module.exports = r;
