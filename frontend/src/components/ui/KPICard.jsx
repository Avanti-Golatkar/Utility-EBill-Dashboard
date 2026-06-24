// src/components/ui/KPICard.jsx
// CHANGE: All KPI value numbers are now uniform white.
//         Previously "accent" cards showed blue numbers — now all are white.

export default function KPICard({ title, value, subtitle, icon, accent = false, loading = false }) {
  return (
    <div className={`card relative overflow-hidden transition-all duration-200 hover:border-slate-600 ${accent ? 'card-glow' : ''}`}>
      {accent && (
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-accent to-transparent" />
      )}
      <div className="flex items-start justify-between">
        <div>
          <p className="data-label">{title}</p>
          {loading
            ? <div className="mt-2 h-8 w-24 bg-surface-border rounded animate-pulse" />
            : (
              // CHANGE: always text-white — previously accent cards were text-accent-light
              <p className="mt-1.5 text-2xl font-bold tracking-tight text-white">
                {value}
              </p>
            )
          }
          {subtitle && <p className="mt-1 text-xs text-slate-500">{subtitle}</p>}
        </div>
        {icon && (
          <div className={`p-2 rounded-lg ${accent ? 'bg-accent/15 text-accent-light' : 'bg-surface-border text-slate-400'}`}>
            {icon}
          </div>
        )}
      </div>
    </div>
  );
}
