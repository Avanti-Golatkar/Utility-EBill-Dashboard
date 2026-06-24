import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, ReferenceLine, Dot,
} from 'recharts';

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  const val = payload[0]?.value ?? 0;
  return (
    <div className="bg-navy-800 border border-surface-border rounded-lg px-3 py-2.5 shadow-xl min-w-[190px]">
      <p className="text-xs font-mono text-white mb-2">{label}</p>
      <div className="flex items-center gap-2 text-xs">
        <span className="w-2 h-2 rounded-full bg-amber-400 flex-shrink-0" />
        <span className="text-slate-300">Accounts with anomalies:</span>
        <span className="text-white font-mono font-bold ml-auto pl-2">
          {val.toLocaleString('en-IN')}
        </span>
      </div>
    </div>
  );
};

const CustomDot = ({ cx, cy, value }) => {
  if (value === undefined || value === null) return null;
  return (
    <circle
      cx={cx} cy={cy} r={4}
      fill="#f59e0b"
      stroke="#0f172a"
      strokeWidth={2}
    />
  );
};

export function DataQualityIndexChart({ data = [] }) {
  const validData = (data || []).filter(d => d && d.month);

  const avg = validData.length
    ? Math.round(validData.reduce((s, d) => s + (d.totalFlagged || 0), 0) / validData.length)
    : 0;

  const maxVal = Math.max(...validData.map(d => d.totalFlagged || 0), 0);

  return (
    <div className="space-y-4">
      <ResponsiveContainer width="100%" height={220}>
        <LineChart
          data={validData}
          margin={{ top: 12, right: 16, left: -8, bottom: 0 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />

          <XAxis
            dataKey="month"
            tick={{ fill: '#64748b', fontSize: 11, fontFamily: 'IBM Plex Mono' }}
            axisLine={false}
            tickLine={false}
          />

          <YAxis
            allowDecimals={false}
            domain={[0, Math.ceil(maxVal * 1.15) || 10]}
            tick={{ fill: '#64748b', fontSize: 11, fontFamily: 'IBM Plex Mono' }}
            axisLine={false}
            tickLine={false}
            label={{
              value: 'Accounts',
              angle: -90,
              position: 'insideLeft',
              offset: 14,
              style: { fill: '#475569', fontSize: 10, fontFamily: 'IBM Plex Mono' },
            }}
          />

          <Tooltip content={<CustomTooltip />} />

          {avg > 0 && (
            <ReferenceLine
              y={avg}
              stroke="#475569"
              strokeDasharray="5 4"
              label={{
                value: `avg ${avg}`,
                position: 'insideTopRight',
                fill: '#64748b',
                fontSize: 10,
                fontFamily: 'IBM Plex Mono',
              }}
            />
          )}

          <Line
            type="monotone"
            dataKey="totalFlagged"
            name="Accounts with failed delivery"
            stroke="#f59e0b"
            strokeWidth={2.5}
            dot={<CustomDot />}
            activeDot={{ r: 6, fill: '#f59e0b', stroke: '#0f172a', strokeWidth: 2 }}
            connectNulls
          />
        </LineChart>
      </ResponsiveContainer>

      {validData.length > 1 && (
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-[10px] text-slate-600 uppercase tracking-wide mr-1">MoM:</span>
          {validData.slice(1).map((d, i) => {
            const prev  = validData[i].totalFlagged || 0;
            const curr  = d.totalFlagged || 0;
            const delta = curr - prev;
            const pct   = prev > 0 ? Math.abs(Math.round((delta / prev) * 100)) : 0;
            const flat  = delta === 0;
            const up    = delta > 0;

            return (
              <span
                key={d.month}
                className={`inline-flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded-full border ${
                  flat
                    ? 'bg-slate-500/10 text-slate-400 border-slate-500/20'
                    : up
                    ? 'bg-red-500/10 text-red-400 border-red-500/20'
                    : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                }`}
              >
                {d.month}
                <span className="font-bold">
                  {flat ? ' —' : up ? ` ▲ +${delta}` : ` ▼ ${delta}`}
                </span>
                {!flat && <span className="opacity-70">({up ? '+' : '-'}{pct}%)</span>}
              </span>
            );
          })}
        </div>
      )}
    </div>
  );
}

export const AnomalyTrendChart = DataQualityIndexChart;
