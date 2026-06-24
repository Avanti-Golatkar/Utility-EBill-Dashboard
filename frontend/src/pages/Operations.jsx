import { useState, useEffect, useCallback } from 'react';
import { createColumnHelper } from '@tanstack/react-table';
import { anomalyAPI } from '../services/api';
import AnomalyTable from '../components/tables/AnomalyTable';
import { AnomalyBadge, SeverityBadge, StatusBadge } from '../components/ui/Badge';
import { ANOMALY_LABELS, downloadBlob } from '../utils/formatters';

const col = createColumnHelper();

const COLUMNS = [
  col.accessor(r => r.billDelivery?.cust_id || r.cust_id, {
    id:'cust_id', header:'Customer ID',
    cell: i => <span className="mono text-xs text-accent-light font-semibold">{i.getValue()}</span>,
  }),
  col.accessor(r => r.billDelivery?.contract_acc || r.contract_acc, {
    id:'contract_acc', header:'Contract Acc',
    cell: i => <span className="mono text-xs text-slate-400">{i.getValue()}</span>,
  }),
  col.accessor(r => r.billDelivery?.mobileno, {
    id:'mobileno', header:'Mobile No.',
    cell: i => {
      const v = i.getValue();
      return <span className={`mono text-xs ${v?'text-slate-300':'text-slate-600 italic'}`}>{v||'null'}</span>;
    },
  }),
  col.accessor(r => r.billDelivery?.email_id, {
    id:'email_id', header:'Email',
    cell: i => <span className="text-xs text-slate-400 truncate block max-w-[140px]" title={i.getValue()}>{i.getValue()||'—'}</span>,
  }),
  col.accessor('anomalyType', {
    header:'Anomaly Type',
    cell: i => <AnomalyBadge type={i.getValue()}/>,
  }),
  col.accessor('severity', {
    header:'Severity',
    cell: i => <SeverityBadge severity={i.getValue()}/>,
  }),
  col.accessor(r => r.billDelivery?.ebill_delivery_status, {
    id:'wa_status', header:'WhatsApp',
    cell: i => <StatusBadge status={i.getValue()}/>,
  }),
  col.accessor(r => r.billDelivery?.ebill_email_del_status, {
    id:'email_status', header:'Email',
    cell: i => <StatusBadge status={i.getValue()}/>,
  }),
  col.accessor(r => r.billDelivery?.ebill_sms_del_status, {
    id:'sms_status', header:'SMS',
    cell: i => <StatusBadge status={i.getValue()}/>,
  }),
  col.accessor(r => r.billDelivery?.bill_mon || r.bill_mon, {
    id:'bill_mon', header:'Bill Month',
    cell: i => <span className="mono text-xs text-slate-400">{i.getValue()}</span>,
  }),
  col.accessor(r => r.billDelivery?.cycle || r.cycle, {
    id:'cycle', header:'Cycle',
    cell: i => <span className="mono text-xs text-slate-500">#{i.getValue()}</span>,
  }),
  col.accessor(r => r.billDelivery?.division, {
    id:'division', header:'Division',
    cell: i => <span className="text-xs text-slate-400">{i.getValue()||'—'}</span>,
  }),
];

export default function Operations() {
  const [data,       setData]       = useState([]);
  const [total,      setTotal]      = useState(0);
  const [loading,    setLoading]    = useState(false);
  const [exporting,  setExporting]  = useState(null);
  const [filterOpts, setFilterOpts] = useState({ anomalyTypes:[], cycles:[], divisions:[] });
  const [filters,    setFilters]    = useState({ anomalyType:'', cycle:'', division:'', search:'' });
  const [pagination, setPagination] = useState({ pageIndex:0, pageSize:20 });

  useEffect(() => {
    anomalyAPI.getFilterOptions()
      .then(res => setFilterOpts(res.data))
      .catch(console.error);
  }, []);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        page:     pagination.pageIndex + 1,
        pageSize: pagination.pageSize,
        ...(filters.anomalyType && { anomalyType: filters.anomalyType }),
        ...(filters.cycle       && { cycle:       filters.cycle }),
        ...(filters.division    && { division:    filters.division }),
        ...(filters.search      && { search:      filters.search }),
      };
      const res = await anomalyAPI.getAll(params);
      setData(res.data.items);
      setTotal(res.data.total);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }, [pagination, filters]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const setFilter = (key, val) => {
    setFilters(f => ({ ...f, [key]: val }));
    setPagination(p => ({ ...p, pageIndex: 0 }));
  };

  const clearFilters = () => {
    setFilters({ anomalyType:'', cycle:'', division:'', search:'' });
    setPagination(p => ({ ...p, pageIndex: 0 }));
  };

  const handleExport = async format => {
    setExporting(format);
    try {
      const params = {};
      if (filters.anomalyType) params.anomalyType = filters.anomalyType;
      if (filters.cycle)       params.cycle       = filters.cycle;
      if (filters.division)    params.division    = filters.division;
      const res = await anomalyAPI.exportData(params, format);
      const ext  = format === 'csv' ? 'csv' : 'xlsx';
      const mime = format === 'csv' ? 'text/csv' : 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
      downloadBlob(new Blob([res.data], { type:mime }), `anomaly-export-${new Date().toISOString().split('T')[0]}.${ext}`);
    } catch (e) { console.error(e); }
    finally { setExporting(null); }
  };

  const hasFilters  = Object.values(filters).some(Boolean);
  const pageCount   = Math.ceil(total / pagination.pageSize);

  return (
    <div className="space-y-5 animate-fade-in">

      {/* Header */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight">Operations Action Centre</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            {loading ? 'Loading...' : `${total.toLocaleString('en-IN')} flagged records`}
            {' · '}Export for sanitization workflows
          </p>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <button onClick={()=>handleExport('csv')} disabled={!!exporting} className="btn-secondary text-xs">
            {exporting==='csv'
              ? <div className="w-3 h-3 border border-slate-400/30 border-t-slate-300 rounded-full animate-spin"/>
              : <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="w-3.5 h-3.5"><path d="M12 10v6m0 0l-3-3m3 3l3-3" strokeLinecap="round"/><path d="M3 15v4a2 2 0 002 2h14a2 2 0 002-2v-4" strokeLinecap="round"/></svg>
            }
            Export CSV
          </button>
          <button onClick={()=>handleExport('excel')} disabled={!!exporting} className="btn-primary text-xs">
            {exporting==='excel'
              ? <div className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin"/>
              : <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="w-3.5 h-3.5"><path d="M12 10v6m0 0l-3-3m3 3l3-3" strokeLinecap="round"/><path d="M3 15v4a2 2 0 002 2h14a2 2 0 002-2v-4" strokeLinecap="round"/></svg>
            }
            Export Excel
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="card">
        <div className="flex flex-wrap gap-3 items-end">
          <div className="flex-1 min-w-[160px]">
            <label className="data-label block mb-1.5">Search Customer ID</label>
            <input
              type="text" className="input-field mono" placeholder="CUST00001"
              value={filters.search}
              onChange={e => setFilter('search', e.target.value)}
            />
          </div>

          {/* Anomaly type dropdown */}
          <div className="min-w-[190px]">
            <label className="data-label block mb-1.5">Anomaly Type</label>
            <select className="input-field" value={filters.anomalyType} onChange={e=>setFilter('anomalyType',e.target.value)}>
              <option value="">All Types</option>
              {filterOpts.anomalyTypes.map(a => (
                <option key={a.value} value={a.value}>
                  {ANOMALY_LABELS[a.value] || a.value} ({a.count})
                </option>
              ))}
            </select>
          </div>

          <div className="min-w-[130px]">
            <label className="data-label block mb-1.5">Billing Cycle</label>
            <select className="input-field" value={filters.cycle} onChange={e=>setFilter('cycle',e.target.value)}>
              <option value="">All Cycles</option>
              {filterOpts.cycles.map(c => <option key={c} value={c}>Cycle {c}</option>)}
            </select>
          </div>

          {/* Division dropdown */}
          <div className="min-w-[150px]">
            <label className="data-label block mb-1.5">Division / Zone</label>
            <select className="input-field" value={filters.division} onChange={e=>setFilter('division',e.target.value)}>
              <option value="">All Divisions</option>
              {filterOpts.divisions.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>

          {hasFilters && (
            <button onClick={clearFilters} className="btn-ghost text-xs self-end mb-0.5">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-3.5 h-3.5">
                <path d="M6 18L18 6M6 6l12 12" strokeLinecap="round"/>
              </svg>
              Clear
            </button>
          )}
        </div>

        {hasFilters && (
          <div className="flex flex-wrap gap-1.5 mt-3 pt-3 border-t border-surface-border/50">
            <span className="text-xs text-slate-600">Active:</span>
            {filters.anomalyType && (
              <span className="text-[11px] px-2 py-0.5 bg-accent/10 text-accent-light border border-accent/20 rounded-full">
                {ANOMALY_LABELS[filters.anomalyType]}
              </span>
            )}
            {filters.cycle    && <span className="text-[11px] px-2 py-0.5 bg-accent/10 text-accent-light border border-accent/20 rounded-full">Cycle {filters.cycle}</span>}
            {filters.division && <span className="text-[11px] px-2 py-0.5 bg-accent/10 text-accent-light border border-accent/20 rounded-full">{filters.division}</span>}
            {filters.search   && <span className="text-[11px] px-2 py-0.5 bg-accent/10 text-accent-light border border-accent/20 rounded-full">"{filters.search}"</span>}
          </div>
        )}
      </div>

      {/* Table */}
      <AnomalyTable
        data={data} columns={COLUMNS} total={total}
        loading={loading} pagination={pagination}
        onPaginate={setPagination} pageCount={pageCount}
        emptyMessage="No anomaly flags match the current filters."
      />
    </div>
  );
}
