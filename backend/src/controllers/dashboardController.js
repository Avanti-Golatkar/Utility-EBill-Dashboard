const { PrismaClient }  = require('@prisma/client');
const { AnomalyService } = require('../services/anomalyService');

const prisma        = new PrismaClient();
const anomalyService = new AnomalyService(prisma);

// ─── GET /api/dashboard/overview ─────────────────────────────────────────────
const getOverview = async (req, res, next) => {
  try {
    const [totalRecords, custGroups, totalAnomalies, anomalySummary, deliveryStats] =
      await Promise.all([
        prisma.billDeliveryData.count(),
        prisma.billDeliveryData
          .groupBy({ by: ['cust_id'], _count: { cust_id: true } })
          .then(r => r.length),
        prisma.anomalyFlag.count(),
        anomalyService.getAnomalySummary(),
        prisma.billDeliveryData.groupBy({
          by:    ['ebill_delivery_status'],
          _count: { id: true },
        }),
      ]);

    const waSuccess   = deliveryStats.find(s => s.ebill_delivery_status === 'Success')?._count?.id || 0;
    const waTotal     = deliveryStats.reduce((s, r) => s + (r._count?.id || 0), 0);
    const successRate = waTotal > 0 ? parseFloat(((waSuccess / waTotal) * 100).toFixed(1)) : 0;

    res.json({
      kpis: {
        totalRecords,
        totalCustomers:  custGroups,
        totalAnomalies,
        successRate,
        topAnomalyType:  anomalySummary[0]?.type  || null,
        topAnomalyCount: anomalySummary[0]?.count || 0,
      },
      anomalySummary,
      deliveryStats: deliveryStats.map(s => ({
        status: s.ebill_delivery_status || 'Unknown',
        count:  s._count.id,
      })),
    });
  } catch (e) { next(e); }
};

// ─── GET /api/dashboard/trends ────────────────────────────────────────────────
const getTrends = async (req, res, next) => {
  try {

    const [waStats, emailStats, smsStats] = await Promise.all([
      prisma.billDeliveryData.groupBy({
        by:      ['bill_mon', 'ebill_delivery_status'],
        _count:  { id: true },
        orderBy: { bill_mon: 'asc' },
      }),
      prisma.billDeliveryData.groupBy({
        by:      ['bill_mon', 'ebill_email_del_status'],
        _count:  { id: true },
        orderBy: { bill_mon: 'asc' },
      }),
      prisma.billDeliveryData.groupBy({
        by:      ['bill_mon', 'ebill_sms_del_status'],
        _count:  { id: true },
        where:   { ebill_sms_del_status: { not: null } },
        orderBy: { bill_mon: 'asc' },
      }),
    ]);

    const months = [...new Set(waStats.map(s => s.bill_mon))].sort();

    const funnelData = months.map(mon => {
      const totalBills = waStats
        .filter(s => s.bill_mon === mon)
        .reduce((s, r) => s + r._count.id, 0);

      const waOk  = waStats
        .filter(s => s.bill_mon === mon && s.ebill_delivery_status  === 'Success')
        .reduce((s, r) => s + r._count.id, 0);

      const emOk  = emailStats
        .filter(s => s.bill_mon === mon && s.ebill_email_del_status === 'Success')
        .reduce((s, r) => s + r._count.id, 0);

      const smsOk = smsStats
        .filter(s => s.bill_mon === mon && s.ebill_sms_del_status   === 'Success')
        .reduce((s, r) => s + r._count.id, 0);

      const delivered = waOk + emOk + smsOk;
      const failed    = Math.max(0, totalBills - delivered);

      return {
        month:       mon,
        total:       totalBills,
        whatsapp:    waOk,
        email:       emOk,
        sms:         smsOk,
        failed,                
        delivered,
        successRate: totalBills > 0
          ? parseFloat(((delivered / totalBills) * 100).toFixed(1))
          : 0,
      };
    });


    const failedRows = await prisma.billDeliveryData.findMany({
      where: {
        OR: [
          { ebill_delivery_status:  'Failed' },
          { ebill_email_del_status: 'Failed' },
          { ebill_sms_del_status:   'Failed' },
        ],
      },
      select: { bill_mon: true, cust_id: true },
    });

    const dqiMap = {};
    for (const row of failedRows) {
      if (!dqiMap[row.bill_mon]) dqiMap[row.bill_mon] = new Set();
      dqiMap[row.bill_mon].add(row.cust_id);
    }

    const allMonths = [...new Set([...months, ...Object.keys(dqiMap)])].sort();

    const dqiTrend = allMonths.map(mon => ({
      month:        mon,
      totalFlagged: dqiMap[mon] ? dqiMap[mon].size : 0,
    }));

    const anomalyTrends = await anomalyService.getAnomalyTrends();

    const deliveryTrend = months.map(mon => {
      const entry = funnelData.find(f => f.month === mon);
      return {
        month:       mon,
        success:     entry?.whatsapp    || 0,
        failed:      entry?.failed      || 0,
        total:       entry?.total       || 0,
        successRate: entry?.successRate || 0,
      };
    });

    res.json({ anomalyTrends, deliveryTrend, funnelData, dqiTrend });
  } catch (e) { next(e); }
};

const getChannelMetrics = async (req, res, next) => {
  try {
    const [waStats, emailStats, smsStats] = await Promise.all([
      prisma.billDeliveryData.groupBy({
        by:      ['bill_mon', 'ebill_delivery_status'],
        _count:  { id: true },
        orderBy: { bill_mon: 'asc' },
      }),
      prisma.billDeliveryData.groupBy({
        by:      ['bill_mon', 'ebill_email_del_status'],
        _count:  { id: true },
        orderBy: { bill_mon: 'asc' },
      }),
      prisma.billDeliveryData.groupBy({
        by:      ['bill_mon', 'ebill_sms_del_status'],
        _count:  { id: true },
        where:   { ebill_sms_del_status: { not: null } },
        orderBy: { bill_mon: 'asc' },
      }),
    ]);

    const months = [...new Set(waStats.map(s => s.bill_mon))].sort();

    const channelData = months.map(mon => {
      const wa  = waStats
        .filter(s => s.bill_mon === mon && s.ebill_delivery_status  === 'Success')
        .reduce((s, r) => s + r._count.id, 0);
      const em  = emailStats
        .filter(s => s.bill_mon === mon && s.ebill_email_del_status === 'Success')
        .reduce((s, r) => s + r._count.id, 0);
      const sms = smsStats
        .filter(s => s.bill_mon === mon)
        .reduce((s, r) => s + r._count.id, 0);
      return { month: mon, whatsapp: wa, email: em, sms, total: wa + em + sms };
    });

    const totals = channelData.reduce(
      (acc, d) => ({ wa: acc.wa + d.whatsapp, em: acc.em + d.email, sms: acc.sms + d.sms }),
      { wa: 0, em: 0, sms: 0 }
    );

    res.json({
      channelData,
      channelDistribution: [
        { name: 'WhatsApp',    value: totals.wa,  color: '#22c55e' },
        { name: 'Email',       value: totals.em,  color: '#3b82f6' },
        { name: 'SMS Fallback',value: totals.sms, color: '#f59e0b' },
      ],
    });
  } catch (e) { next(e); }
};

module.exports = { getOverview, getTrends, getChannelMetrics };
