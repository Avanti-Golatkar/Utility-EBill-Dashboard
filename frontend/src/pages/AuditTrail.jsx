import { useState } from 'react';
import { auditAPI } from '../services/api';
import { AnomalyBadge, SeverityBadge } from '../components/ui/Badge';

function fmtDT(val) {
  if (!val) return null;
  const d = new Date(val);
  if (isNaN(d.getTime())) return String(val);
  return d.toLocaleString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit', second: '2-digit',
    hour12: false,
  });
}

function fmtDate(val) {
  if (!val) return '—';
  const d = new Date(val);
  return isNaN(d.getTime()) ? String(val) :
    d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

function StatusChip({ status }) {
  if (!status) return <span className="text-slate-600 text-xs italic">Not attempted</span>;
  const map = {
    Success: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    Failed:  'bg-red-500/10 text-red-400 border-red-500/20',
    Pending: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
  };
  const cls = map[status] || 'bg-slate-500/10 text-slate-400 border-slate-500/20';
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium border ${cls}`}>
      <span className="w-1.5 h-1.5 rounded-full bg-current" />
      {status}
    </span>
  );
}

function ChannelRow({ icon, label, status, errorMsg, deliveryDt, sendingDt }) {
  const hasTimestamp = deliveryDt || sendingDt;
  return (
    <div className="py-2.5 border-b border-surface-border/30 last:border-0">
      <div className="flex items-center gap-2 mb-1.5">
        <span className="text-base w-5 text-center flex-shrink-0">{icon}</span>
        <span className="text-xs font-semibold text-slate-300 w-20 flex-shrink-0">{label}</span>
        <StatusChip status={status} />
      </div>

      <div className="ml-7 space-y-0.5">
        {sendingDt && (
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] text-slate-600 w-16 flex-shrink-0 uppercase tracking-wide">Sent</span>
            <span className="text-[11px] font-mono text-slate-400">{fmtDT(sendingDt)}</span>
          </div>
        )}
        {deliveryDt && (
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] text-slate-600 w-16 flex-shrink-0 uppercase tracking-wide">Delivered</span>
            <span className="text-[11px] font-mono text-emerald-400">{fmtDT(deliveryDt)}</span>
          </div>
        )}
        {!hasTimestamp && status === 'Failed' && (
          <span className="text-[11px] font-mono text-slate-600 italic">No delivery timestamp</span>
        )}
        {errorMsg && (
          <div className="flex items-start gap-1.5 mt-0.5">
            <span className="text-[10px] text-slate-600 w-16 flex-shrink-0 uppercase tracking-wide pt-0.5">Error</span>
            <span className="text-[11px] text-red-400/80 italic leading-tight">{errorMsg}</span>
          </div>
        )}
      </div>
    </div>
  );
}

function CycleCard({ record, isLatest }) {
  const [open, setOpen] = useState(isLatest);

  const overallOk =
    record.ebill_delivery_status  === 'Success' ||
    record.ebill_email_del_status === 'Success';

  const dotColor = s =>
    s === 'Success' ? 'bg-emerald-400' :
    s === 'Failed'  ? 'bg-red-400'     : 'bg-slate-700';

  return (
    <div className={`card transition-all duration-200 relative ${isLatest ? 'ring-1 ring-accent/30' : ''}`}>
      {isLatest && (
        <span className="absolute -top-2.5 right-4 text-[10px] font-bold bg-accent text-white px-2 py-0.5 rounded-full tracking-wide">
          LATEST
        </span>
      )}

      <button
        className="w-full flex items-center justify-between gap-3 text-left"
        onClick={() => setOpen(v => !v)}
      >
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-lg flex items-center justify-center text-sm font-bold font-mono flex-shrink-0 ${
            overallOk
              ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/25'
              : 'bg-red-500/15 text-red-400 border border-red-500/25'
          }`}>
            C{record.cycle}
          </div>

          <div>
            <p className="text-sm font-semibold text-white">{record.bill_mon}</p>
            <p className="text-[11px] font-mono text-slate-500">{fmtDate(record.bill_date)}</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1" title="WhatsApp · Email · SMS">
            {[
              record.ebill_delivery_status,
              record.ebill_email_del_status,
              record.ebill_sms_del_status,
            ].map((s, i) => (
              <span key={i} className={`w-2 h-2 rounded-full ${dotColor(s)}`} />
            ))}
          </div>

          {record.flagsForCycle?.length > 0 && (
            <span className="text-[10px] font-semibold px-1.5 py-0.5 bg-red-500/10 text-red-400 border border-red-500/20 rounded-full">
              {record.flagsForCycle.length} flag{record.flagsForCycle.length > 1 ? 's' : ''}
            </span>
          )}

          {!open && record.view_dt && (
            <span className="text-[10px] font-mono text-slate-600 hidden sm:block">
              Viewed {fmtDT(record.view_dt)}
            </span>
          )}

          <svg
            viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}
            className={`w-3.5 h-3.5 text-slate-500 flex-shrink-0 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
          >
            <path d="M19 9l-7 7-7-7" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      </button>

      {open && (
        <div className="mt-4 pt-4 border-t border-surface-border/50 space-y-3 animate-fade-in">
          <div className="grid grid-cols-2 gap-2">
            <div className="bg-navy-900 rounded-lg px-3 py-2">
              <p className="text-[10px] text-slate-500 uppercase tracking-wide mb-1">Mobile No.</p>
              <p className="text-xs font-mono text-slate-300 break-all">
                {record.mobileno || <span className="text-slate-600 italic">null / empty</span>}
              </p>
            </div>
            <div className="bg-navy-900 rounded-lg px-3 py-2">
              <p className="text-[10px] text-slate-500 uppercase tracking-wide mb-1">Email ID</p>
              <p className="text-xs font-mono text-slate-300 break-all">
                {record.email_id || <span className="text-slate-600 italic">null / empty</span>}
              </p>
            </div>
          </div>

          <div className="bg-navy-900 rounded-lg px-3 py-1">
            <p className="text-[10px] text-slate-500 uppercase tracking-wide py-2 border-b border-surface-border/40 mb-0.5">
              Delivery Timeline
            </p>

            <ChannelRow
              label="WhatsApp"
              status={record.ebill_delivery_status}
              errorMsg={record.ebill_err_msg}
              sendingDt={record.sending_dt}
              deliveryDt={record.ebill_delivery_status === 'Success' ? record.delivery_dt : null}
            />
            <ChannelRow
              label="Email"
              status={record.ebill_email_del_status}
              errorMsg={record.ebill_email_err_msg}
              sendingDt={record.sending_dt}
              deliveryDt={record.ebill_email_del_status === 'Success' ? record.delivery_dt : null}
            />
            <ChannelRow
              label="SMS"
              status={record.ebill_sms_del_status}
              errorMsg={record.ebill_sms_err_msg}
              sendingDt={record.sending_dt}
              deliveryDt={record.ebill_sms_del_status === 'Success' ? record.delivery_dt : null}
            />
          </div>

          {record.view_dt && (
            <div className="flex items-center gap-2 px-3 py-2 bg-navy-900 rounded-lg">
              <span className="text-xs text-slate-400">Customer viewed the bill at</span>
              <span className="text-xs font-mono text-sky-400 ml-auto">{fmtDT(record.view_dt)}</span>
            </div>
          )}

          {record.flagsForCycle?.length > 0 && (
            <div className="space-y-1.5">
              <p className="text-[10px] text-slate-500 uppercase tracking-wide">Detected Anomalies</p>
              {record.flagsForCycle.map(flag => (
                <div
                  key={flag.id}
                  className="flex flex-wrap items-start gap-2 px-3 py-2 bg-red-500/5 border border-red-500/15 rounded-lg"
                >
                  <AnomalyBadge type={flag.anomalyType} />
                  <p className="text-xs text-slate-400 flex-1 min-w-0">{flag.anomalyDetail}</p>
                  <SeverityBadge severity={flag.severity} />
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function AuditTrail() {
  const [inputVal, setInputVal] = useState('');
  const [data,     setData]     = useState(null);
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState('');

  const handleSearch = async e => {
    e.preventDefault();
    const id = inputVal.trim().toUpperCase();
    if (!id) return;
    setLoading(true);
    setError('');
    setData(null);
    try {
      const res = await auditAPI.getCustomerHistory(id);
      setData(res.data);
    } catch (err) {
      setError(
        err.response?.status === 404
          ? `No records found for Customer ID: ${id}`
          : 'Failed to fetch history. Please check the backend is running.'
      );
    } finally {
      setLoading(false);
    }
  };

  const successCycles = data?.history?.filter(
    r => r.ebill_delivery_status === 'Success' || r.ebill_email_del_status === 'Success'
  ).length || 0;
  const totalFlags = data?.anomalyFlags?.length || 0;

  return (
    <div className="space-y-6 animate-fade-in max-w-4xl mx-auto">

      <div>
        <h1 className="text-xl font-bold text-white tracking-tight">Customer Audit Trail</h1>
        <p className="text-sm text-slate-500 mt-0.5">
          6-cycle delivery history with exact timestamps for every channel
        </p>
      </div>

      <div className="card">
        <form onSubmit={handleSearch} className="flex gap-3 items-end">
          <div className="flex-1">
            <label className="text-xs font-medium text-slate-500 uppercase tracking-wider block mb-1.5">
              Customer ID
            </label>
            <input
              type="text"
              className="input-field font-mono uppercase"
              placeholder="e.g. CUST00010"
              value={inputVal}
              onChange={e => setInputVal(e.target.value)}
              required
            />
          </div>
          <button type="submit" disabled={loading} className="btn-primary py-2 px-5 flex-shrink-0">
            {loading ? (
              <>
                <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Searching...
              </>
            ) : (
              <>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-4 h-4">
                  <circle cx="11" cy="11" r="8" />
                  <path d="M21 21l-4.35-4.35" strokeLinecap="round" />
                </svg>
                Search
              </>
            )}
          </button>
        </form>
      </div>

      {error && (
        <div className="px-4 py-3 bg-red-500/10 border border-red-500/20 rounded-lg flex items-center gap-2">
          <svg viewBox="0 0 24 24" fill="none" stroke="#f87171" strokeWidth={1.5} className="w-4 h-4 flex-shrink-0">
            <circle cx="12" cy="12" r="10" />
            <path d="M15 9l-6 6M9 9l6 6" strokeLinecap="round" />
          </svg>
          <p className="text-sm text-red-400">{error}</p>
        </div>
      )}

      {data && (
        <div className="space-y-5 animate-slide-up">

          <div className="card-glow">
            <div className="flex items-start justify-between gap-4 mb-4">
              <div>
                <div className="flex items-center gap-2 mb-0.5">
                  <span className="text-lg font-bold font-mono text-white">{data.custId}</span>
                  {data.contactSummary?.cust_name && (
                    <span className="text-sm text-slate-400">— {data.contactSummary.cust_name}</span>
                  )}
                  {totalFlags > 0 ? (
                    <span className="text-xs font-semibold px-2 py-0.5 bg-red-500/10 text-red-400 border border-red-500/20 rounded-full ml-1">
                      {totalFlags} flag{totalFlags > 1 ? 's' : ''}
                    </span>
                  ) : (
                    <span className="text-xs font-semibold px-2 py-0.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-full ml-1">
                      ✓ Clean
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-500">
                  {data.contactSummary?.bp_no && `${data.contactSummary.bp_no} · `}
                  {data.contactSummary?.contract_acc} · {data.contactSummary?.division || '—'} Division
                </p>
              </div>
              <div className="text-right flex-shrink-0">
                <p className="text-2xl font-bold font-mono text-white">{successCycles}/{data.totalCycles}</p>
                <p className="text-xs text-slate-500">cycles successful</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <div className="bg-navy-900 rounded-lg px-3 py-2.5">
                <p className="text-[10px] text-slate-500 uppercase tracking-wide mb-1">Current Mobile</p>
                <p className="text-sm font-mono text-slate-200">
                  {data.contactSummary?.mobileno || <span className="text-slate-600 italic text-xs">Not on file</span>}
                </p>
              </div>
              <div className="bg-navy-900 rounded-lg px-3 py-2.5">
                <p className="text-[10px] text-slate-500 uppercase tracking-wide mb-1">Current Email</p>
                <p className="text-sm font-mono text-slate-200 truncate">
                  {data.contactSummary?.email_id || <span className="text-slate-600 italic text-xs">Not on file</span>}
                </p>
              </div>
            </div>
          </div>

          {totalFlags > 0 && (
            <div className="space-y-2">
              <h2 className="text-sm font-semibold text-white flex items-center gap-2">
                <svg viewBox="0 0 24 24" fill="none" stroke="#f87171" strokeWidth={1.5} className="w-4 h-4">
                  <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0zM12 9v4M12 17h.01" strokeLinecap="round" />
                </svg>
                Active Anomaly Flags
              </h2>
              {data.anomalyFlags.map(flag => (
                <div key={flag.id} className="flex flex-wrap items-center gap-2 px-3 py-2.5 bg-surface-raised border border-surface-border rounded-lg">
                  <AnomalyBadge type={flag.anomalyType} />
                  <p className="text-xs text-slate-400 flex-1 min-w-0">{flag.anomalyDetail}</p>
                  <SeverityBadge severity={flag.severity} />
                  <span className="text-xs font-mono text-slate-600">Cycle #{flag.cycle}</span>
                </div>
              ))}
            </div>
          )}

          <div className="flex items-center gap-3">
            <h2 className="text-sm font-semibold text-white whitespace-nowrap">
              Delivery Timeline · {data.totalCycles} Cycles
            </h2>
            <div className="flex-1 h-px bg-surface-border" />
            <div className="flex items-center gap-3 text-[10px] text-slate-500 flex-shrink-0">
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-400"/>Success</span>
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-red-400"/>Failed</span>
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-slate-700"/>N/A</span>
            </div>
          </div>

          <div className="grid gap-3">
            {[...data.history].reverse().map((record, idx) => (
              <CycleCard key={record.id} record={record} isLatest={idx === 0} />
            ))}
          </div>
        </div>
      )}

      {!data && !loading && !error && (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <div className="w-16 h-16 rounded-2xl bg-surface-raised border border-surface-border flex items-center justify-center mb-4">
            <svg viewBox="0 0 24 24" fill="none" stroke="#475569" strokeWidth={1.2} className="w-8 h-8">
              <circle cx="11" cy="11" r="8" /><path d="M21 21l-4.35-4.35" strokeLinecap="round" />
            </svg>
          </div>
          <p className="text-slate-400 text-sm font-medium">Enter a Customer ID to begin</p>
          <p className="text-slate-600 text-xs mt-1">
            Fetches 6 billing cycles with exact send, delivery, and view timestamps
          </p>
        </div>
      )}
    </div>
  );
}
