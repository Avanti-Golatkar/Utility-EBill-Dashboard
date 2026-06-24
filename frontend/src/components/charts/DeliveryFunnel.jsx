import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend,
} from 'recharts';

const CHANNELS = [
  { key: 'whatsapp', label: 'WhatsApp',    color: '#22c55e' },
  { key: 'email',    label: 'Email',        color: '#3b82f6' },
  { key: 'sms',      label: 'SMS Fallback', color: '#f59e0b' },
];

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  const total     = payload[0]?.payload?.total     || 0;
  const delivered = payload[0]?.payload?.delivered || 0;
  return (
    <div className="bg-navy-800 border border-surface-border rounded-lg px-3 py-2.5 shadow-xl min-w-[175px]">
      <p className="text-xs font-mono text-white mb-2">{label}</p>
      {payload.map(p => (
        <div key={p.dataKey} className="flex items-center gap-2 text-xs mb-0.5">
          <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: p.color }} />
          <span className="text-slate-300">{p.name}:</span>
          <span className="text-white font-mono font-semibold ml-auto pl-3">
            {(p.value || 0).toLocaleString('en-IN')}
          </span>
        </div>
      ))}
      {total > 0 && (
        <div className="mt-1.5 pt-1.5 border-t border-surface-border/50 space-y-0.5">
          <div className="flex items-center gap-2 text-xs">
            <span className="text-slate-500">Total bills:</span>
            <span className="text-white font-mono font-semibold ml-auto">
              {total.toLocaleString('en-IN')}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

export function DeliveryFunnelChart({ data = [] }) {
  const totals = CHANNELS.map(ch => ({
    ...ch,
    count:   data.reduce((s, d) => s + (d[ch.key] || 0), 0),
    overall: data.reduce((s, d) => s + (d.total   || 0), 0),
  }));

  return (
    <div className="space-y-4">
      <ResponsiveContainer width="100%" height={230}>
        <BarChart
          data={data}
          margin={{ top: 4, right: 8, left: -10, bottom: 0 }}
          barCategoryGap="28%"
          barGap={4}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
          <XAxis
            dataKey="month"
            tick={{ fill: '#64748b', fontSize: 11, fontFamily: 'IBM Plex Mono' }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fill: '#64748b', fontSize: 11, fontFamily: 'IBM Plex Mono' }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(59,130,246,0.04)' }} />
          <Legend
            wrapperStyle={{ fontSize: 11, color: '#94a3b8', fontFamily: 'DM Sans' }}
            iconType="circle"
            iconSize={8}
          />
          <Bar dataKey="whatsapp" name="WhatsApp"    fill="#22c55e" radius={[3,3,0,0]} maxBarSize={32} />
          <Bar dataKey="email"    name="Email"        fill="#3b82f6" radius={[3,3,0,0]} maxBarSize={32} />
          <Bar dataKey="sms"      name="SMS Fallback" fill="#f59e0b" radius={[3,3,0,0]} maxBarSize={32} />
        </BarChart>
      </ResponsiveContainer>

      <div className="grid grid-cols-3 gap-2">
        {totals.map(ch => {
          const pct = ch.overall > 0 ? ((ch.count / ch.overall) * 100).toFixed(1) : '0.0';
          return (
            <div
              key={ch.key}
              className="bg-navy-900 rounded-lg px-3 py-2.5 border border-surface-border"
            >
              <div className="flex items-center gap-1.5 mb-1">
                <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: ch.color }} />
                <span className="text-[10px] text-slate-500 uppercase tracking-wide font-medium">
                  {ch.label}
                </span>
              </div>
              <p className="text-sm font-bold text-white font-mono">{pct}%</p>
              <p className="text-[10px] text-slate-600 font-mono mt-0.5">
                {ch.count.toLocaleString('en-IN')} bills
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
