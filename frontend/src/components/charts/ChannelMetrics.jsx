import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, Legend,
} from 'recharts';

const AreaTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-navy-800 border border-surface-border rounded-lg px-3 py-2 shadow-xl">
      <p className="text-xs font-mono text-white mb-1">{label}</p>
      {payload.map(p => (
        <div key={p.dataKey} className="flex items-center gap-2 text-xs mb-0.5">
          <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor:p.color }}/>
          <span className="text-slate-300">{p.name}:</span>
          <span className="text-white font-mono ml-auto pl-2">{(p.value||0).toLocaleString('en-IN')}</span>
        </div>
      ))}
    </div>
  );
};

const PieTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  const item = payload[0];
  return (
    <div className="bg-navy-800 border border-surface-border rounded-lg px-3 py-2 shadow-xl">
      <div className="flex items-center gap-2 text-xs">
        <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: item.payload.color }}/>
        <span className="text-slate-300">{item.name}:</span>
        <span className="text-white font-mono font-semibold ml-auto pl-2">
          {(item.value||0).toLocaleString('en-IN')}
        </span>
      </div>
    </div>
  );
};

export function ChannelAreaChart({ data = [] }) {
  return (
    <ResponsiveContainer width="100%" height={240}>
      <AreaChart data={data} margin={{ top:4, right:8, left:-10, bottom:0 }}>
        <defs>
          <linearGradient id="waGrad"    x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#22c55e" stopOpacity={0.3}/><stop offset="100%" stopColor="#22c55e" stopOpacity={0}/>
          </linearGradient>
          <linearGradient id="emGrad"    x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3b82f6" stopOpacity={0.3}/><stop offset="100%" stopColor="#3b82f6" stopOpacity={0}/>
          </linearGradient>
          <linearGradient id="smsGrad"   x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#f59e0b" stopOpacity={0.3}/><stop offset="100%" stopColor="#f59e0b" stopOpacity={0}/>
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false}/>
        <XAxis dataKey="month" tick={{ fill:'#64748b', fontSize:11, fontFamily:'IBM Plex Mono' }} axisLine={false} tickLine={false}/>
        <YAxis                 tick={{ fill:'#64748b', fontSize:11, fontFamily:'IBM Plex Mono' }} axisLine={false} tickLine={false}/>
        <Tooltip content={<AreaTooltip/>}/>
        <Legend wrapperStyle={{ fontSize:11, color:'#94a3b8' }} iconType="circle" iconSize={8}/>
        <Area type="monotone" dataKey="whatsapp" name="WhatsApp"    stroke="#22c55e" fill="url(#waGrad)"  strokeWidth={2}/>
        <Area type="monotone" dataKey="email"    name="Email"       stroke="#3b82f6" fill="url(#emGrad)"  strokeWidth={2}/>
        <Area type="monotone" dataKey="sms"      name="SMS Fallback"stroke="#f59e0b" fill="url(#smsGrad)" strokeWidth={2}/>
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function ChannelPieChart({ data = [] }) {
  const RADIAN = Math.PI / 180;

  const renderLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
    if (percent < 0.05) return null;
    const r = innerRadius + (outerRadius - innerRadius) * 0.5;
    const x = cx + r * Math.cos(-midAngle * RADIAN);
    const y = cy + r * Math.sin(-midAngle * RADIAN);
    return (
      <text
        x={x} y={y}
        fill="#ffffff"          
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={11}
        fontFamily="IBM Plex Mono"
        fontWeight={700}
      >
        {`${(percent * 100).toFixed(0)}%`}
      </text>
    );
  };

  return (
    <ResponsiveContainer width="100%" height={220}>
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          innerRadius={55}
          outerRadius={85}
          paddingAngle={3}
          dataKey="value"
          labelLine={false}
          label={renderLabel}
        >
          {data.map((entry, i) => (
            <Cell key={i} fill={entry.color}/>
          ))}
        </Pie>
        <Tooltip content={<PieTooltip/>}/>
        <Legend
          wrapperStyle={{ fontSize:11, color:'#94a3b8', fontFamily:'DM Sans' }}
          iconType="circle" iconSize={8}
        />
      </PieChart>
    </ResponsiveContainer>
  );
}
