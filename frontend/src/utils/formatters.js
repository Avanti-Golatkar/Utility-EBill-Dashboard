// src/utils/formatters.js
import { DIVISIONS, ANOMALY_TYPES } from './constants';

export { DIVISIONS, ANOMALY_TYPES };

export const formatNumber = n =>
  n == null ? '—' : new Intl.NumberFormat('en-IN').format(n);

export const formatPercent = (n, d=1) =>
  n == null ? '—' : `${parseFloat(n).toFixed(d)}%`;

export const formatDate = d => {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('en-IN', { day:'2-digit', month:'short', year:'numeric' });
};

export const formatDateTime = d => {
  if (!d) return '—';
  return new Date(d).toLocaleString('en-IN', {
    day:'2-digit', month:'short', year:'numeric', hour:'2-digit', minute:'2-digit', second:'2-digit',
  });
};

// Human-readable labels for all 7 anomaly types
export const ANOMALY_LABELS = {
  PREFIX_ANOMALY:        'Prefix Anomaly',
  MULTI_VALUE_ANOMALY:   'Multi-Value',
  LENGTH_TYPE_VIOLATION: 'Length Violation',
  TOTAL_CONTACT_ABSENCE: 'No Contact Data',
  DESTRUCTIVE_UPDATE:    'Destructive Update',
  GHOSTED_NUMBER:        'Ghosted Number',
  REACTIVATED_NUMBER:    'Reactivated',
};

export const ANOMALY_COLORS = {
  PREFIX_ANOMALY:        '#f59e0b',
  MULTI_VALUE_ANOMALY:   '#8b5cf6',
  LENGTH_TYPE_VIOLATION: '#ef4444',
  TOTAL_CONTACT_ABSENCE: '#dc2626',
  DESTRUCTIVE_UPDATE:    '#991b1b',
  GHOSTED_NUMBER:        '#0ea5e9',
  REACTIVATED_NUMBER:    '#22c55e',
};

export const SEVERITY_COLORS = {
  CRITICAL: { bg:'bg-red-500/10',     text:'text-red-400',    border:'border-red-500/30',    dot:'#ef4444' },
  HIGH:     { bg:'bg-orange-500/10',  text:'text-orange-400', border:'border-orange-500/30', dot:'#f97316' },
  MEDIUM:   { bg:'bg-amber-500/10',   text:'text-amber-400',  border:'border-amber-500/30',  dot:'#f59e0b' },
  LOW:      { bg:'bg-emerald-500/10', text:'text-emerald-400',border:'border-emerald-500/30',dot:'#22c55e' },
};

export const downloadBlob = (blob, filename) => {
  const url = window.URL.createObjectURL(blob);
  const a   = document.createElement('a');
  a.href = url; a.download = filename;
  document.body.appendChild(a); a.click(); a.remove();
  window.URL.revokeObjectURL(url);
};
