/**
 * Column picker — lets the user choose X and Y axes.
 * Shows a type badge (numeric / string) next to each column name
 * so the user knows which combinations are valid for each chart type.
 */
export default function ColumnPicker({ columns, columnTypes, xCol, yCol, onX, onY }) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <AxisSelect
        label="X axis"
        value={xCol}
        options={columns}
        types={columnTypes}
        onChange={onX}
      />
      <span className="text-slate-300 hidden sm:block">→</span>
      <AxisSelect
        label="Y axis"
        value={yCol}
        options={columns}
        types={columnTypes}
        onChange={onY}
        numericOnly
      />
    </div>
  )
}

function AxisSelect({ label, value, options, types, onChange, numericOnly }) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-xs font-medium text-slate-500 w-12">{label}</span>
      <div className="relative">
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="appearance-none border border-slate-200 bg-white text-slate-700 text-sm rounded-lg pl-3 pr-8 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-200 focus:border-indigo-400 transition-all cursor-pointer"
        >
          <option value="">Select column…</option>
          {options
            .filter((col) => !numericOnly || types[col] === 'numeric')
            .map((col) => (
              <option key={col} value={col}>
                {col} {types[col] === 'numeric' ? '(#)' : '(Aa)'}
              </option>
            ))}
        </select>
        <svg className="absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400"
          width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </div>
    </div>
  )
}
