const { PrismaClient } = require('@prisma/client');
const { normalizeRecordErrors } = require('../utils/errorMapper');
const prisma = new PrismaClient();

const getCustomerHistory = async (req, res, next) => {
  try {
    const { custId } = req.params;
    const records = await prisma.billDeliveryData.findMany({
      where: { cust_id: { equals: custId, mode:'insensitive' } },
      orderBy: { cycle:'asc' }, take: 6,
    });
    if (!records.length) return res.status(404).json({ error:`No records found for: ${custId}` });

    const flags = await prisma.anomalyFlag.findMany({
      where: { cust_id: { equals: custId, mode:'insensitive' } }, orderBy: { detectedAt:'desc' },
    });

    const history = records.map(r => ({
      ...r, normalizedErrors: normalizeRecordErrors(r),
      flagsForCycle: flags.filter(f=>f.cycle===r.cycle),
    }));

    const lat = records[records.length-1];
    res.json({
      custId, totalCycles: records.length,
      contactSummary: { mobileno:lat?.mobileno, email_id:lat?.email_id, division:records[0]?.division, contract_acc:records[0]?.contract_acc, cust_name:lat?.cust_name, bp_no:lat?.bp_no },
      history, anomalyFlags: flags,
    });
  } catch (e) { next(e); }
};

module.exports = { getCustomerHistory };
