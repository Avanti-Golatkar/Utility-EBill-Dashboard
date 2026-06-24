// src/components/tables/AnomalyTable.jsx
import {
  flexRender, getCoreRowModel, getSortedRowModel, useReactTable,
} from '@tanstack/react-table';
import { useState } from 'react';

export default function AnomalyTable({
  data = [], columns = [], total = 0, loading = false,
  pagination = { pageIndex:0, pageSize:20 },
  onPaginate, pageCount = 1, emptyMessage = 'No records found.',
}) {
  const [sorting, setSorting] = useState([]);

  const table = useReactTable({
    data, columns, rowCount: total,
    state: { pagination, sorting },
    onPaginationChange: onPaginate,
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    manualPagination: true, pageCount,
  });

  const { pageIndex, pageSize } = pagination;
  const from = pageIndex * pageSize + 1;
  const to   = Math.min((pageIndex + 1) * pageSize, total);

  return (
    <div className="card p-0 overflow-hidden">
      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            {table.getHeaderGroups().map(hg => (
              <tr key={hg.id} className="border-b border-surface-border bg-navy-900">
                {hg.headers.map(h => (
                  <th
                    key={h.id}
                    className={`px-3 py-3 text-left ${h.column.getCanSort()?'cursor-pointer select-none':''}`}
                    onClick={h.column.getToggleSortingHandler()}
                  >
                    <span className="data-label inline-flex items-center gap-1">
                      {flexRender(h.column.columnDef.header, h.getContext())}
                      {h.column.getCanSort() && (
                        <span className="text-slate-600 text-[10px]">
                          {h.column.getIsSorted()==='asc'?'▲':h.column.getIsSorted()==='desc'?'▼':'⇅'}
                        </span>
                      )}
                    </span>
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody>
            {loading ? (
              [...Array(8)].map((_, i) => (
                <tr key={i} className="border-b border-surface-border/40">
                  {columns.map((_, j) => (
                    <td key={j} className="px-3 py-3">
                      <div className="h-4 bg-surface-border/40 rounded animate-pulse" style={{ width:`${60+Math.random()*40}%` }}/>
                    </td>
                  ))}
                </tr>
              ))
            ) : data.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="px-3 py-14 text-center text-slate-500 text-sm">
                  <div className="flex flex-col items-center gap-2">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1} className="w-8 h-8 text-slate-700">
                      <circle cx="12" cy="12" r="10"/>
                    </svg>
                    {emptyMessage}
                  </div>
                </td>
              </tr>
            ) : (
              table.getRowModel().rows.map(row => (
                <tr key={row.id} className="border-b border-surface-border/30 hover:bg-white/[0.02] transition-colors">
                  {row.getVisibleCells().map(cell => (
                    <td key={cell.id} className="px-3 py-2.5">
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between px-4 py-3 border-t border-surface-border bg-navy-900/60">
        <p className="text-xs text-slate-500 font-mono">
          {loading ? 'Loading...' : total===0 ? 'No records' : `${from.toLocaleString('en-IN')}–${to.toLocaleString('en-IN')} of ${total.toLocaleString('en-IN')}`}
        </p>
        <div className="flex items-center gap-1">
          <button onClick={()=>table.setPageIndex(0)} disabled={!table.getCanPreviousPage()} className="btn-ghost text-xs px-2 disabled:opacity-25">«</button>
          <button onClick={()=>table.previousPage()}  disabled={!table.getCanPreviousPage()} className="btn-ghost text-xs px-2 disabled:opacity-25">‹ Prev</button>
          <span className="mx-1 text-xs font-mono text-slate-400 bg-surface-border/40 px-2.5 py-1 rounded-md">
            {pageIndex+1} / {pageCount}
          </span>
          <button onClick={()=>table.nextPage()}              disabled={!table.getCanNextPage()} className="btn-ghost text-xs px-2 disabled:opacity-25">Next ›</button>
          <button onClick={()=>table.setPageIndex(pageCount-1)} disabled={!table.getCanNextPage()} className="btn-ghost text-xs px-2 disabled:opacity-25">»</button>
        </div>
        <select
          value={pageSize}
          onChange={e => onPaginate?.(p=>({ ...p, pageSize:Number(e.target.value), pageIndex:0 }))}
          className="bg-navy-900 border border-surface-border text-slate-400 text-xs rounded px-1.5 py-1 focus:outline-none focus:ring-1 focus:ring-accent/40"
        >
          {[10,20,50,100].map(n=><option key={n} value={n}>{n} rows</option>)}
        </select>
      </div>
    </div>
  );
}
