// src/components/ui/Badge.jsx
import { ANOMALY_LABELS, ANOMALY_COLORS, SEVERITY_COLORS } from '../../utils/formatters';

export function AnomalyBadge({ type }) {
  const label = ANOMALY_LABELS[type] || type?.replace(/_/g,' ');
  const color = ANOMALY_COLORS[type] || '#64748b';
  return (
    <span
      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium border"
      style={{ backgroundColor:`${color}18`, color, borderColor:`${color}35` }}
    >
      <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ backgroundColor:color }}/>
      {label}
    </span>
  );
}

export function SeverityBadge({ severity }) {
  const s = SEVERITY_COLORS[severity] || SEVERITY_COLORS.MEDIUM;
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${s.bg} ${s.text} ${s.border}`}>
      {severity}
    </span>
  );
}

export function StatusBadge({ status }) {
  if (!status) return <span className="text-slate-600 text-xs">—</span>;
  const n = status.toLowerCase();
  const cls = n==='success' ? 'status-success' : n==='failed' ? 'status-failed' : 'status-pending';
  return (
    <span className={cls}>
      <span className="w-1.5 h-1.5 rounded-full bg-current"/>
      {status}
    </span>
  );
}
