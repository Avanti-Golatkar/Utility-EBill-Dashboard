const {
  hasPrefixAnomaly, hasMultiValueAnomaly, hasLengthTypeViolation,
  hasTotalContactAbsence, isDestructiveUpdate, isGhostedNumber, isReactivatedNumber,
  ANOMALY_SEVERITY, ANOMALY_DESCRIPTIONS,
} = require('../utils/anomalyChecks');

class AnomalyService {
  constructor(prisma) { this.prisma = prisma; }

  async detectAndPersistAnomalies() {
    await this.prisma.anomalyFlag.deleteMany({});
    const all = await this.prisma.billDeliveryData.findMany({ orderBy:[{contract_acc:'asc'},{cycle:'asc'}] });
    const grouped = {};
    for (const r of all) (grouped[r.contract_acc] = grouped[r.contract_acc] || []).push(r);

    const flags = [];
    for (const hist of Object.values(grouped)) {
      const lat = hist[hist.length - 1];

      if (hasPrefixAnomaly(lat.mobileno)) flags.push(this._flag(lat,'PREFIX_ANOMALY'));

      const mv = hasMultiValueAnomaly(lat.mobileno, lat.email_id);
      if (mv.detected) {
        const where = [mv.mobileHit&&'mobile', mv.emailHit&&'email'].filter(Boolean).join(' & ');
        flags.push(this._flag(lat,'MULTI_VALUE_ANOMALY',`Delimiter found in: ${where}`));
      }

      if (hasLengthTypeViolation(lat.mobileno) && !hasPrefixAnomaly(lat.mobileno) && !mv.detected)
        flags.push(this._flag(lat,'LENGTH_TYPE_VIOLATION'));

      if (hasTotalContactAbsence(lat.mobileno, lat.email_id))
        flags.push(this._flag(lat,'TOTAL_CONTACT_ABSENCE'));

      if (hist.length >= 2) {
        if (isDestructiveUpdate(hist)) flags.push(this._flag(lat,'DESTRUCTIVE_UPDATE'));
        if (isGhostedNumber(hist))     flags.push(this._flag(lat,'GHOSTED_NUMBER'));
        if (isReactivatedNumber(hist)) flags.push(this._flag(lat,'REACTIVATED_NUMBER'));
      }
    }

    if (flags.length) await this.prisma.anomalyFlag.createMany({ data: flags, skipDuplicates: true });
    return flags.length;
  }

  async getAnomalies({ page=1, pageSize=20, anomalyType, cycle, division, search }) {
    const where = {};
    if (anomalyType) where.anomalyType = anomalyType;
    if (cycle)       where.cycle       = parseInt(cycle);
    if (search)      where.cust_id     = { contains: search, mode: 'insensitive' };
    if (division)    where.billDelivery = { division };

    const [items, total] = await Promise.all([
      this.prisma.anomalyFlag.findMany({
        where, include: {
          billDelivery: {
            select: {
              cust_id:true,contract_acc:true,mobileno:true,email_id:true,
              bill_mon:true,cycle:true,division:true,
              ebill_delivery_status:true,ebill_email_del_status:true,ebill_sms_del_status:true,
              ebill_err_msg:true,ebill_email_err_msg:true,ebill_sms_err_msg:true,
            },
          },
        },
        orderBy: [{ severity:'desc' },{ detectedAt:'desc' }],
        skip: (page-1)*pageSize, take: pageSize,
      }),
      this.prisma.anomalyFlag.count({ where }),
    ]);
    return { items, total, page, pageSize, totalPages: Math.ceil(total/pageSize) };
  }

  async getAnomaliesForExport({ anomalyType, cycle, division }) {
    const where = {};
    if (anomalyType) where.anomalyType  = anomalyType;
    if (cycle)       where.cycle        = parseInt(cycle);
    if (division)    where.billDelivery = { division };
    return this.prisma.anomalyFlag.findMany({ where, include:{ billDelivery:true }, orderBy:{ detectedAt:'desc' } });
  }

  async getAnomalySummary() {
    const rows = await this.prisma.anomalyFlag.groupBy({
      by: ['anomalyType'], _count:{ id:true }, orderBy:{ _count:{ id:'desc' } },
    });
    return rows.map(r => ({
      type: r.anomalyType, count: r._count.id,
      severity: ANOMALY_SEVERITY[r.anomalyType], description: ANOMALY_DESCRIPTIONS[r.anomalyType],
    }));
  }

  async getAnomalyTrends() {
    const rows = await this.prisma.anomalyFlag.groupBy({
      by: ['bill_mon','anomalyType'], _count:{ id:true }, orderBy:{ bill_mon:'asc' },
    });
    const pivot = {};
    for (const r of rows) {
      if (!pivot[r.bill_mon]) pivot[r.bill_mon] = { month: r.bill_mon, total: 0 };
      pivot[r.bill_mon][r.anomalyType] = r._count.id;
      pivot[r.bill_mon].total += r._count.id;   
    }
    return Object.values(pivot).sort((a,b) => a.month.localeCompare(b.month));
  }

  _flag(record, anomalyType, detail=null) {
    return {
      billDeliveryId: record.id, cust_id: record.cust_id, contract_acc: record.contract_acc,
      anomalyType, anomalyDetail: detail || ANOMALY_DESCRIPTIONS[anomalyType],
      severity: ANOMALY_SEVERITY[anomalyType], bill_mon: record.bill_mon, cycle: record.cycle,
    };
  }
}

module.exports = { AnomalyService };
