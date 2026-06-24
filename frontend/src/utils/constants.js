// src/utils/constants.js
// ─────────────────────────────────────────────────────────────────────────────
// Frontend mirror of backend/src/utils/constants.js
// These values MUST stay in sync with the backend constants file.
// ─────────────────────────────────────────────────────────────────────────────

/**
 * 14 MSEDCL operational zones.
 * Used in: filter dropdowns, reports, charts, Operations page.
 */
export const DIVISIONS = [
  'AMBERNATH',
  'KALYAN',
  'DOMBIVLI',
  'BADLAPUR',
  'KOPARKHAIRANE',
  'PANVEL',
  'TALOJA',
  'MIRAROAD',
  'BHAYANDER',
  'MUMBAI',
  'NAVIMUMBAI',
  'RAIGAD',
  'THANE',
  'KAMOTHE',
];

/**
 * All supported anomaly types — must match backend AnomalyType enum.
 */
export const ANOMALY_TYPES = [
  'PREFIX_ANOMALY',
  'MULTI_VALUE_ANOMALY',
  'LENGTH_TYPE_VIOLATION',
  'TOTAL_CONTACT_ABSENCE',
  'DESTRUCTIVE_UPDATE',
  'GHOSTED_NUMBER',
  'REACTIVATED_NUMBER',
];
