const isEmpty = v => !v || String(v).trim() === '' || String(v).trim() === '0';
const digits  = v => String(v).replace(/\D/g,'');

const hasPrefixAnomaly = mob => {
  if (!mob) return false;
  const m = String(mob).trim();
  return /^\d{12}$/.test(m) && m.startsWith('91');
};

const hasMultiValueAnomaly = (mob, em) => {
  const re = /[/,\-]/;
  const mobileHit = !!mob && re.test(String(mob));
  const emailHit  = !!em  && re.test(String(em).split('@')[0]);
  return { mobileHit, emailHit, detected: mobileHit || emailHit };
};

const hasLengthTypeViolation = mob => {
  if (!mob) return false;
  const d = digits(mob);
  return d.length < 10 || d.length === 11 || (d.length === 10 && /^[01234]/.test(d));
};

const hasTotalContactAbsence = (mob, em) => isEmpty(mob) && isEmpty(em);

const isDestructiveUpdate = hist => {
  if (!hist || hist.length < 2) return false;
  const early  = hist.slice(0, Math.floor(hist.length / 2));
  const latest = hist[hist.length - 1];
  const hadOk  = early.some(r => r.ebill_delivery_status === 'Success' || r.ebill_email_del_status === 'Success');
  const nowBad = isEmpty(latest.mobileno) || hasLengthTypeViolation(latest.mobileno) || hasPrefixAnomaly(latest.mobileno);
  return hadOk && nowBad;
};

const isGhostedNumber = hist => {
  if (!hist || hist.length < 3) return false;
  const stable  = hist.every(r => r.mobileno === hist[0].mobileno);
  const earlyOk = hist.slice(0, -2).some(r => r.ebill_delivery_status === 'Success' || r.ebill_sms_del_status === 'Success');
  const recFail = hist.slice(-2).every(r => r.ebill_delivery_status === 'Failed');
  return stable && earlyOk && recFail;
};

const isReactivatedNumber = hist => {
  if (!hist || hist.length < 2) return false;
  const wasFailing = hist.slice(0,-1).every(r => r.ebill_delivery_status === 'Failed' && r.ebill_email_del_status !== 'Success');
  const nowOk      = hist[hist.length-1].ebill_delivery_status === 'Success' || hist[hist.length-1].ebill_email_del_status === 'Success';
  return wasFailing && nowOk;
};


const ANOMALY_SEVERITY = {
  PREFIX_ANOMALY:        'MEDIUM',
  MULTI_VALUE_ANOMALY:   'MEDIUM',
  LENGTH_TYPE_VIOLATION: 'HIGH',
  TOTAL_CONTACT_ABSENCE: 'CRITICAL',
  DESTRUCTIVE_UPDATE:    'CRITICAL',
  GHOSTED_NUMBER:        'HIGH',
  REACTIVATED_NUMBER:    'LOW',
};

const ANOMALY_DESCRIPTIONS = {
  PREFIX_ANOMALY:        'Mobile is 12 digits starting with "91" — international prefix not stripped.',
  MULTI_VALUE_ANOMALY:   'Contact field contains multiple values separated by /, comma, or hyphen.',
  LENGTH_TYPE_VIOLATION: 'Mobile has invalid length (<10 or =11 digits) or starts with non-telecom prefix 0–4.',
  TOTAL_CONTACT_ABSENCE: 'Both mobile and email are blank, null, or "0" — no delivery channel available.',
  DESTRUCTIVE_UPDATE:    'Account previously delivered successfully but contact data was recently corrupted.',
  GHOSTED_NUMBER:        'Contact unchanged but delivery recently failing — probable SIM deactivation.',
  REACTIVATED_NUMBER:    'Previously failing account is now successfully receiving bills.',
};

module.exports = {
  isEmpty, hasPrefixAnomaly, hasMultiValueAnomaly, hasLengthTypeViolation,
  hasTotalContactAbsence, isDestructiveUpdate, isGhostedNumber, isReactivatedNumber,
  ANOMALY_SEVERITY, ANOMALY_DESCRIPTIONS,
};
