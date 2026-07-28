import { useState, useEffect } from 'react'
import { useCSV }       from './hooks/useCSV'
import Dropzone         from './components/Dropzone'
import DataTable        from './components/DataTable'
import ColumnPicker     from './components/ColumnPicker'
import ChartPanel       from './components/ChartPanel'
import StatsPanel       from './components/StatsPanel'

export default function App() {
  const { csvData, columns, columnTypes, fileName, loading, error, parse, reset } = useCSV()

  const [xCol,      setXCol]      = useState('')
  const [yCol,      setYCol]      = useState('')
  const [chartType, setChartType] = useState('bar')
  const [tab,       setTab]       = useState('chart') // 'chart' | 'table'

  // Auto-select sensible default columns when a new file loads
  useEffect(() => {
    if (!columns.length) { setXCol(''); setYCol(''); return }
    const strings  = columns.filter((c) => columnTypes[c] === 'string')
    const numerics = columns.filter((c) => columnTypes[c] === 'numeric')
    setXCol(strings[0]  || columns[0] || '')
    setYCol(numerics[0] || columns[1] || '')
  }, [columns, columnTypes])

  // Load the bundled sample CSV
  const loadSample = async () => {
    const res  = await fetch('/sample.csv')
    const text = await res.text()
    const blob = new Blob([text], { type: 'text/csv' })
    const file = new File([blob], 'tech-companies.csv', { type: 'text/csv' })
    parse(file)
  }

  const hasData = !!csvData

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">

      {/* Header */}
      <header className="bg-white border-b border-slate-100 shadow-sm sticky top-0 z-20">
        <div className="max-w-screen-xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold text-slate-900 leading-none">DataLens</h1>
            <p className="text-xs text-slate-400 mt-0.5">CSV Visualizer · D3.js</p>
          </div>
          {hasData && (
            <div className="flex items-center gap-3">
              <span className="text-xs font-mono text-slate-400 hidden sm:block truncate max-w-[180px]">
                {fileName}
              </span>
              <button
                onClick={reset}
                className="text-xs text-slate-500 border border-slate-200 px-3 py-1.5 rounded-lg hover:bg-slate-50 transition-colors"
              >
                ✕ New file
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Main */}
      <main className="flex-1 max-w-screen-xl mx-auto w-full px-4 sm:px-6 py-6 flex flex-col gap-5">

        {loading && (
          <div className="flex items-center justify-center py-20">
            <div className="w-6 h-6 border-2 border-slate-300 border-t-indigo-500 rounded-full animate-spin" />
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-3 rounded-xl">
            {error}
          </div>
        )}

        {!hasData && !loading && (
          <Dropzone onFile={parse} onSample={loadSample} />
        )}

        {hasData && (
          <>
            {/* Controls row */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-3 bg-white border border-slate-100 rounded-2xl px-4 py-3 shadow-sm animate-fade-in">
              <ColumnPicker
                columns={columns}
                columnTypes={columnTypes}
                xCol={xCol} onX={setXCol}
                yCol={yCol} onY={setYCol}
              />
              <div className="flex items-center gap-2 sm:ml-auto">
                <div className="flex items-center bg-slate-50 rounded-lg p-0.5">
                  {[
                    { id: 'chart', label: '⬛ Chart' },
                    { id: 'table', label: '☰ Table'  },
                  ].map(({ id, label }) => (
                    <button
                      key={id}
                      onClick={() => setTab(id)}
                      className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                        tab === id ? 'bg-white shadow-sm text-slate-800' : 'text-slate-500 hover:text-slate-700'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Stats bar */}
            <StatsPanel data={csvData} yCol={yCol} columnTypes={columnTypes} />

            {/* Chart / Table */}
            {tab === 'chart' ? (
              <div className="flex-1 min-h-[420px] flex flex-col animate-slide-up">
                <ChartPanel
                  data={csvData}
                  xCol={xCol}
                  yCol={yCol}
                  chartType={chartType}
                  onChartType={setChartType}
                  columnTypes={columnTypes}
                />
              </div>
            ) : (
              <div className="animate-slide-up">
                <DataTable data={csvData} columns={columns} columnTypes={columnTypes} />
              </div>
            )}
          </>
        )}

      </main>

      {/* Footer */}
      <footer className="text-center py-4 text-xs text-slate-400 border-t border-slate-100">
        Built by{' '}
        <a href="https://isaramdev.com" className="text-slate-500 hover:text-slate-700 underline underline-offset-2">
          Isabel Ramirez
        </a>
        {' '}· D3.js · PapaParse · React + Vite
      </footer>
    </div>
  )
}
