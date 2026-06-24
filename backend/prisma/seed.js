require('dotenv').config();
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const { AnomalyService } = require('../src/services/anomalyService');
const { DIVISIONS } = require('../src/utils/constants'); // ← single source of truth

const prisma = new PrismaClient();

const BILL_MONTHS = ['2024-02','2024-04','2024-06','2024-08','2024-10','2024-12'];

const pick    = arr => arr[Math.floor(Math.random() * arr.length)];
const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

const validMobile  = () => pick(['6','7','8','9']) + Array.from({length:9},()=>randInt(0,9)).join('');
const validEmail   = id  => `customer${id}@example.com`;
const prefixMob    = () => '91' + validMobile().slice(2);
const slashMob     = () => validMobile() + '/' + validMobile();
const commaMob     = () => validMobile() + ',' + validMobile();
const shortMob     = () => String(randInt(10000000, 999999999));
const elevenMob    = () => '9' + validMobile();
const badPrefixMob = () => pick(['0','1','2','3','4']) + validMobile().slice(1);

const WA_ERRORS = [
  'WhatsApp Unreachable - User not on WhatsApp',
  'Hard Bounce - Number deactivated',
  'Invalid Routing - Network error',
  'Delivery Timeout - No response from carrier',
];
const EMAIL_ERRORS = [
  'Hard Bounce - Invalid email address',
  'Soft Bounce - Mailbox full',
  'Spam Filter - Message blocked',
];

const getAnomalyType = cust => {
  if (cust % 10 === 0) return 'prefix';
  if (cust % 11 === 0) return 'multiSlash';
  if (cust % 13 === 0) return 'multiComma';
  if (cust % 17 === 0) return 'shortNumber';
  if (cust % 19 === 0) return 'elevenDigit';
  if (cust % 23 === 0) return 'badPrefix';
  if (cust % 29 === 0) return 'totalAbsence';
  if (cust % 31 === 0) return 'destructive';
  if (cust % 37 === 0) return 'ghosted';
  if (cust % 41 === 0) return 'reactivated';
  return null;
};

function buildRecord(cust, monthIdx, name, bp, contract, custId, div, baseMob, baseEmail, atype) {
  const cycle    = monthIdx + 1;
  const billMon  = BILL_MONTHS[monthIdx];
  const billDate = new Date(`${billMon}-01T07:00:00`);
  const sendDt   = new Date(billDate.getTime() + randInt(0, 30) * 60000);

  let mob = baseMob, em = baseEmail;
  let wa = 'Success', es = 'Success', sms = null;
  let we = null, ee = null, se = null;
  let deliverDt = null, viewDt = null;

  switch (atype) {
    case 'prefix':
      mob = prefixMob(); wa = 'Failed';
      we = 'Invalid Routing - 12-digit number with 91 prefix'; break;
    case 'multiSlash':
      mob = slashMob(); wa = 'Failed';
      we = 'Invalid Routing - Multi-value field (slash)'; break;
    case 'multiComma':
      mob = commaMob(); wa = 'Failed';
      we = 'Invalid Routing - Multi-value field (comma)'; break;
    case 'shortNumber':
      mob = shortMob(); wa = 'Failed'; sms = 'Failed';
      we = 'Hard Bounce - Invalid number length';
      se = 'Invalid Number - Not in service'; break;
    case 'elevenDigit':
      mob = elevenMob(); wa = 'Failed';
      we = 'Hard Bounce - Number not found (11 digits)'; break;
    case 'badPrefix':
      mob = badPrefixMob(); wa = 'Failed'; sms = 'Failed';
      we = 'Invalid Routing - Non-telecom prefix (0–4)';
      se = 'Invalid Number - Not in service'; break;
    case 'totalAbsence':
      mob = null; em = null; wa = 'Failed'; es = 'Failed'; sms = 'Failed';
      we = 'Hard Bounce - No WhatsApp number'; ee = 'Hard Bounce - No email'; se = 'Invalid Number - No mobile'; break;
    case 'destructive':
      if (cycle >= 5) { mob = null; wa = 'Failed'; sms = 'Failed'; we = 'Hard Bounce - Number deactivated'; se = 'Invalid Number - Not in service'; }
      break;
    case 'ghosted':
      if (cycle >= 4) { wa = 'Failed'; sms = 'Failed'; we = 'WhatsApp Unreachable - User not on WhatsApp'; se = 'DND Active'; }
      break;
    case 'reactivated':
      if (cycle <= 3) { wa = 'Failed'; es = 'Failed'; we = 'Hard Bounce - Number deactivated'; ee = 'Hard Bounce - Invalid email'; }
      break;
    default:
      if (Math.random() < 0.10) {
        wa = 'Failed'; we = pick(WA_ERRORS);
        if (Math.random() < 0.5) { es = 'Failed'; ee = pick(EMAIL_ERRORS); sms = 'Success'; }
      }
  }

  if (wa === 'Success' || es === 'Success') {
    deliverDt = new Date(sendDt.getTime() + randInt(1, 15) * 60000);
    if (Math.random() < 0.70) viewDt = new Date(deliverDt.getTime() + randInt(30, 2880) * 60000);
  }

  return {
    bp_no: `BP${String(cust).padStart(7,'0')}`,
    cust_name: name,
    contract_acc: `ACC${String(cust).padStart(8,'0')}`,
    cust_id: `CUST${String(cust).padStart(5,'0')}`,
    mobileno: mob, email_id: em, bill_mon: billMon, bill_date: billDate, cycle,
    ebill_delivery_status: wa, ebill_email_del_status: es, ebill_sms_del_status: sms,
    ebill_err_msg: we, ebill_email_err_msg: ee, ebill_sms_err_msg: se,
    sending_dt: sendDt, delivery_dt: deliverDt, view_dt: viewDt, division: div,
  };
}

const NAMES = [
  'Aarav Sharma','Vivaan Verma','Aditya Singh','Priya Patel','Ananya Shah',
  'Rajesh Mehta','Sunita Joshi','Mohammed Khan','Fatima Sheikh','Ramesh Gupta',
  'Kavya Nair','Ishaan Pillai','Neha Reddy','Sai Rao','Divya Naidu','Meera Murthy',
  'Ganesh Babu','Harish Kumar','Rekha Das','Suresh Iyer','Pooja Patil','Deepak Desai',
  'Rashida Ansari','Imran Siddiqui','Geeta Kulkarni','Vijay Shinde','Asha Pawar',
  'Mohan Jadhav','Sheela More','Ravi Gaikwad','Usha Kamble','Dinesh Sawant',
  'Kavita Chatterjee','Manoj Banerjee','Sarita Mukherjee','Anil Ghosh','Reena Bose',
  'Shyam Dutta','Mamta Sen','Prakash Roy','Nilima Mishra','Kiran Tiwari',
  'Santosh Dubey','Lata Sharma','Bharat Verma','Smita Singh','Vinod Patel',
  'Namita Shah','Ashok Mehta','Champa Joshi',
];

async function main() {
  console.log('\n  Seeding database...\n');

  const hash = await bcrypt.hash('Admin@1234', 10);
  await prisma.user.upsert({
    where: { email: 'admin@ecopost.in' }, update: {},
    create: { email: 'admin@ecopost.in', password: hash, name: 'Master Data Manager', role: 'admin' },
  });
  console.log('  Admin user ready');

  const records = [];
  for (let c = 1; c <= 200; c++) {
    const name  = NAMES[(c-1) % NAMES.length];
    const div   = DIVISIONS[(c-1) % DIVISIONS.length]; // cycles through all 14 zones
    const mob   = validMobile();
    const email = validEmail(c);
    const atype = getAnomalyType(c);
    for (let mi = 0; mi < 6; mi++) {
      records.push(buildRecord(c, mi, name, `BP${String(c).padStart(7,'0')}`,
        `ACC${String(c).padStart(8,'0')}`, `CUST${String(c).padStart(5,'0')}`,
        div, mob, email, atype));
    }
  }

  await prisma.anomalyFlag.deleteMany({});
  await prisma.billDeliveryData.deleteMany({});

  for (let i = 0; i < records.length; i += 500) {
    await prisma.billDeliveryData.createMany({ data: records.slice(i, i + 500) });
  }
  console.log(`  ${records.length} delivery records inserted`);

  const svc = new AnomalyService(prisma);
  const n   = await svc.detectAndPersistAnomalies();
  console.log(`  ${n} anomaly flags detected`);

  const admin = await prisma.user.findUnique({ where: { email: 'admin@ecopost.in' } });
  await prisma.exportLog.createMany({
    data: [
      { userId: admin.id, exportType: 'CSV',   recordCount: 45,  filters: { anomalyType: 'PREFIX_ANOMALY' } },
      { userId: admin.id, exportType: 'EXCEL', recordCount: 120, filters: { cycle: 5 } },
    ],
  });

  console.log('\n  Seed complete!');
  console.log(`    Zones used: ${DIVISIONS.join(', ')}`);
  console.log('    Login: admin@ecopost.in  /  Admin@1234\n');
}

main().catch(e => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());
