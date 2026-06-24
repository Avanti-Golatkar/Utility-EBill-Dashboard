const RULES = [
  { re: /unreachable|not on whatsapp/i,                cat: 'WhatsApp Unreachable' },
  { re: /hard bounce|deactivated|not in service|number not found/i, cat: 'Hard Bounce' },
  { re: /soft bounce|mailbox full/i,                   cat: 'Soft Bounce' },
  { re: /invalid routing|routing failed|invalid prefix|non-telecom/i, cat: 'Invalid Routing' },
  { re: /delivery timeout|no response/i,               cat: 'Delivery Timeout' },
  { re: /spam filter|spam|blocked/i,                   cat: 'Spam Blocked' },
  { re: /dnd|do not disturb/i,                         cat: 'DND Active' },
  { re: /invalid email|email not valid/i,              cat: 'Invalid Email Format' },
  { re: /carrier rejection|carrier error/i,            cat: 'Carrier Rejection' },
  { re: /no contact|no number|no email|blank/i,        cat: 'Missing Contact Data' },
];

const normalizeError = msg => {
  if (!msg) return null;
  for (const r of RULES) if (r.re.test(msg)) return { category: r.cat, raw: msg };
  return { category: 'Unknown Error', raw: msg };
};

const normalizeRecordErrors = rec => ({
  whatsapp: normalizeError(rec.ebill_err_msg),
  email:    normalizeError(rec.ebill_email_err_msg),
  sms:      normalizeError(rec.ebill_sms_err_msg),
});

module.exports = { normalizeError, normalizeRecordErrors };
