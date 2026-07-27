import { useState } from 'react'

const PAGE_SIZE = 8

/**
 * Paginated preview table for the parsed CSV.
 * Shows column types as a badge in the header so users know
 * what they're working with before picking axes.
 */
export default function DataTable({ data, columns, columnTypes }) {
  const [page, setPage] = useState(0)
  const totalPages = Math.ceil(data.length / PAGE_SIZE)
  const rows = data.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE)

  return (
    <div className="bg-white border border-slate-100 rounded-2xl shadow-sm overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100">
        <div>
          <span className="text-sm font-semibold text-slate-700">Data Preview</span>
          <span className="ml-2 text-xs font-mono text-slate-400">{data.length} rows · {columns.length} columns</span>
        </div>
        {totalPages > 1 && (
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <button
              disabled={page === 0}
              onClick={() => setPage((p) => p - 1)}
              className="px-2 py-1 rounded border border-slate-200 disabled:opacity-30 hover:bg-slate-50 transition-colors"
            >
              ←
            </button>
            <span className="font-mono">{page + 1} / {totalPages}</span>
            <button
              disabled={page >= totalPages - 1}
              onClick={() => setPage((p) => p + 1)}
              className="px-2 py-1 rounded border border-slate-200 disabled:opacity-30 hover:bg-slate-50 transition-colors"
            >
              →
            </button>
          </div>
        )}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-100">
              {columns.map((col) => (
                <th key={col} className="text-left px-4 py-2.5 whitespace-nowrap">
                  <div className="flex items-center gap-1.5">
                    <span className="font-medium text-slate-700 text-xs">{col}</span>
                    <span className={`text-[9px] font-mono px-1.5 py-0.5 rounded-full border ${
                      columnTypes[col] === 'numeric'
                        ? 'bg-blue-50 text-blue-500 border-blue-100'
                        : 'bg-slate-50 text-slate-400 border-slate-200'
                    }`}>
                      {columnTypes[col] === 'numeric' ? '#' : 'Aa'}
                    </span>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {rows.map((row, i) => (
              <tr key={i} className="hover:bg-slate-50 transition-colors">
                {columns.map((col) => (
                  <td key={col} className="px-4 py-2 text-slate-600 whitespace-nowrap max-w-[180px] truncate">
                    <span className={columnTypes[col] === 'numeric' ? 'font-mono text-slate-700' : ''}>
                      {row[col] ?? <span className="text-slate-300">—</span>}
                    </span>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
