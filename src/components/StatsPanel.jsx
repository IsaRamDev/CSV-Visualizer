import { useMemo } from 'react'
import { columnStats } from '../lib/typeDetect'

/**
 * Shows min / max / mean / median for the selected Y column.
 */
export default function StatsPanel({ data, yCol, columnTypes }) {
  const stats = useMemo(() => {
    if (!yCol || columnTypes[yCol] !== 'numeric') return null
    return columnStats(data, yCol)
  }, [data, yCol, columnTypes])

  if (!stats) return null

  const items = [
    { label: 'Count',  value: stats.count.toLocaleString() },
    { label: 'Min',    value: stats.min.toLocaleString()   },
    { label: 'Max',    value: stats.max.toLocaleString()   },
    { label: 'Mean',   value: stats.mean.toLocaleString()  },
    { label: 'Median', value: stats.median.toLocaleString()},
    { label: 'Sum',    value: stats.sum.toLocaleString()   },
  ]

  return (
    <div className="bg-white border border-slate-100 rounded-2xl shadow-sm px-4 py-3 flex flex-wrap gap-x-6 gap-y-2 items-center animate-fade-in">
      <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider whitespace-nowrap">
        {yCol}
      </span>
      {items.map(({ label, value }) => (
        <div key={label} className="flex items-center gap-1.5">
          <span className="text-xs text-slate-400">{label}</span>
          <span className="text-xs font-mono font-semibold text-slate-700">{value}</span>
        </div>
      ))}
    </div>
  )
}
