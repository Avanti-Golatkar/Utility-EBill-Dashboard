require('dotenv').config();
const ExcelJS = require('exceljs');
const bcrypt  = require('bcryptjs');
const path    = require('path');
const { PrismaClient } = require('@prisma/client');
const { AnomalyService } = require('../src/services/anomalyService');

const prisma = new PrismaClient();

const COLUMN_MAP = {
  'B.P. No.'           : 'bp_no',
  'Name'               : 'cust_name',
  'Cust ID'            : 'cust_id',
  'Contract Acc'       : 'contract_acc',
  'Division'           : 'division',
  'Billing Cycle'      : 'cycle',
  'Bill Month'         : 'bill_mon',
  'Bill Date'          : 'bill_date',
  'Mobile No.'         : 'mobileno',
  'Email ID'           : 'email_id',
  'Sending DateTime'   : 'sending_dt',
  'Delivery DateTime'  : 'delivery_dt',
  'View DateTime'      : 'view_dt',
  'WA Status'          : 'ebill_delivery_status',
  'Email Status'       : 'ebill_email_del_status',
  'SMS Status'         : 'ebill_sms_del_status',
  'WA Error Message'   : 'ebill_err_msg',
  'Email Error Message': 'ebill_email_err_msg',
  'SMS Error Message'  : 'ebill_sms_err_msg',
};

const DATE_FIELDS = new Set(['bill_date','sending_dt','delivery_dt','view_dt']);

function parseDate(v) {
  if (!v) return null;
  if (v instanceof Date) return isNaN(v.getTime()) ? null : v;
  const s = String(v).trim();
  if (!s || s === '0') return null;
  const m = s.match(/^(\d{2})-(\d{2})-(\d{4})(?:\s+(\d{2}):(\d{2}):(\d{2}))?$/);
  if (m) {
    const d = new Date(`${m[3]}-${m[2]}-${m[1]}T${m[4]||'00'}:${m[5]||'00'}:${m[6]||'00'}`);
    return isNaN(d.getTime()) ? null : d;
  }
  const d = new Date(s);
  return isNaN(d.getTime()) ? null : d;
}

function cleanStr(v) {
  if (v == null) return null;
  if (typeof v === 'object' && v.richText) return v.richText.map(t=>t.text).join('').trim() || null;
  if (typeof v === 'object' && v.text) return String(v.text).trim() || null;
  const s = String(v).trim();
  return s === '' ? null : s;
}

async function main() {
  const file = path.join(__dirname, 'EBill_Sample_Database.xlsx');
  console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n  E-Bill Import\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

  const wb = new ExcelJS.Workbook();
  try { await wb.xlsx.readFile(file); }
  catch (e) { console.error('❌  Cannot open Excel file. Put it in backend/prisma/'); process.exit(1); }

  const sheet = wb.getWorksheet('Bill_Delivery_Data') || wb.worksheets[0];
  const colMap = {};
  sheet.getRow(2).eachCell((cell, ci) => {
    const h = cleanStr(cell.value);
    if (h && COLUMN_MAP[h]) colMap[ci] = COLUMN_MAP[h];
  });

  const records = [];
  sheet.eachRow((row, ri) => {
    if (ri <= 2) return;
    const rec = {}; let hasData = false;
    row.eachCell({ includeEmpty: true }, (cell, ci) => {
      const f = colMap[ci]; if (!f) return;
      rec[f] = DATE_FIELDS.has(f) ? parseDate(cell.value) : f === 'cycle' ? parseInt(cleanStr(cell.value)) || null : cleanStr(cell.value);
      if (rec[f] != null) hasData = true;
    });
    if (!hasData || (!rec.cust_id && !rec.contract_acc)) return;
    if (!rec.bill_date && rec.bill_mon) {
      const [y,m] = String(rec.bill_mon).split('-').map(Number);
      if (y && m) rec.bill_date = new Date(y, m-1, 1);
    }
    records.push(rec);
  });

  console.log(`Parsed ${records.length} rows\n`);

  await prisma.user.upsert({
    where: { email: 'admin@ecopost.in' }, update: {},
    create: { email:'admin@ecopost.in', password: await bcrypt.hash('Admin@1234',10), name:'Master Data Manager', role:'admin' },
  });

  await prisma.anomalyFlag.deleteMany({});
  await prisma.billDeliveryData.deleteMany({});

  let inserted = 0;
  for (let i = 0; i < records.length; i += 100) {
    const valid = records.slice(i, i+100).filter(r => r.bill_date instanceof Date && !isNaN(r.bill_date));
    if (valid.length) { await prisma.billDeliveryData.createMany({ data: valid }); inserted += valid.length; }
    process.stdout.write(`\r  Progress: ${Math.min(i+100, records.length)} / ${records.length}`);
  }
  console.log(`\n Inserted ${inserted} records\n`);

  const flags = await new AnomalyService(prisma).detectAndPersistAnomalies();
  console.log(`  ${flags} anomaly flags detected\n`);

  const [tot, cust] = await Promise.all([
    prisma.billDeliveryData.count(),
    prisma.billDeliveryData.groupBy({ by:['cust_id'] }).then(r=>r.length),
  ]);
  console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
  console.log(`  Records : ${tot} | Customers : ${cust} | Flags : ${flags}`);
  console.log(`  Login   : admin@ecopost.in / Admin@1234`);
  console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`);
}

main().catch(e => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());
