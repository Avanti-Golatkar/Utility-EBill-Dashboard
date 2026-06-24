const { PrismaClient } = require('@prisma/client');
const { AnomalyService } = require('../services/anomalyService');
const { normalizeRecordErrors } = require('../utils/errorMapper');

const prisma = new PrismaClient();
const svc    = new AnomalyService(prisma);

const getAnomalies = async (req, res, next) => {
  try {
    const { page=1, pageSize=20, anomalyType, cycle, division, search } = req.query;
    const result = await svc.getAnomalies({ page:parseInt(page), pageSize:parseInt(pageSize), anomalyType, cycle, division, search });
    result.items = result.items.map(item => ({
      ...item, normalizedErrors: item.billDelivery ? normalizeRecordErrors(item.billDelivery) : null,
    }));
    res.json(result);
  } catch (e) { next(e); }
};

const getAnomalyById = async (req, res, next) => {
  try {
    const flag = await prisma.anomalyFlag.findUnique({ where:{ id:parseInt(req.params.id) }, include:{ billDelivery:true } });
    if (!flag) return res.status(404).json({ error:'Not found.' });
    const history = await prisma.billDeliveryData.findMany({ where:{ contract_acc:flag.contract_acc }, orderBy:{ cycle:'asc' } });
    res.json({ flag, normalizedErrors: flag.billDelivery ? normalizeRecordErrors(flag.billDelivery) : null, history });
  } catch (e) { next(e); }
};

const getFilterOptions = async (req, res, next) => {
  try {
    const [anomalyTypes, cycles, divisions] = await Promise.all([
      prisma.anomalyFlag.groupBy({ by:['anomalyType'], _count:{ id:true } }),
      prisma.billDeliveryData.groupBy({ by:['cycle'], orderBy:{ cycle:'asc' } }),
      prisma.billDeliveryData.groupBy({ by:['division'], where:{ division:{ not:null } } }),
    ]);
    res.json({
      anomalyTypes: anomalyTypes.map(a=>({ value:a.anomalyType, count:a._count.id })),
      cycles: cycles.map(c=>c.cycle),
      divisions: divisions.map(d=>d.division).filter(Boolean).sort(),
    });
  } catch (e) { next(e); }
};

module.exports = { getAnomalies, getAnomalyById, getFilterOptions };
