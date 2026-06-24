const { PrismaClient } = require('@prisma/client');
const { AnomalyService } = require('../services/anomalyService');
const { ExportService }  = require('../services/exportService');

const prisma = new PrismaClient();
const anom   = new AnomalyService(prisma);
const exp    = new ExportService();

const exportAnomalies = async (req, res, next) => {
  try {
    const { format='excel', anomalyType, cycle, division } = req.query;
    const records = await anom.getAnomaliesForExport({ anomalyType, cycle, division });
    if (!records.length) return res.status(404).json({ error:'No records match filters.' });

    await prisma.exportLog.create({
      data: { userId:req.user.id, exportType:format==='csv'?'CSV':'EXCEL', filters:{ anomalyType,cycle,division }, recordCount:records.length, ipAddress:req.ip, userAgent:req.headers['user-agent']?.slice(0,200) },
    });

    if (format === 'csv') {
      res.setHeader('Content-Type','text/csv');
      res.setHeader('Content-Disposition',`attachment; filename="anomaly-export-${new Date().toISOString().split('T')[0]}.csv"`);
      return res.send(exp.generateCSV(records));
    }
    const buf = await exp.generateExcel(records);
    res.setHeader('Content-Type','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition',`attachment; filename="anomaly-export-${new Date().toISOString().split('T')[0]}.xlsx"`);
    res.setHeader('Content-Length', buf.length);
    return res.send(buf);
  } catch (e) { next(e); }
};

const logExport = async (req, res, next) => {
  try {
    const { exportType, filters, recordCount } = req.body;
    const log = await prisma.exportLog.create({ data:{ userId:req.user.id, exportType:exportType||'CSV', filters:filters||{}, recordCount:recordCount||0, ipAddress:req.ip } });
    res.status(201).json({ message:'Logged.', log });
  } catch (e) { next(e); }
};

const getExportLogs = async (req, res, next) => {
  try {
    const logs = await prisma.exportLog.findMany({ include:{ user:{ select:{ name:true, email:true } } }, orderBy:{ exportedAt:'desc' }, take:50 });
    res.json({ logs });
  } catch (e) { next(e); }
};

module.exports = { exportAnomalies, logExport, getExportLogs };
