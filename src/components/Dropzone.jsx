import { useRef, useState } from 'react'

/**
 * Drag-and-drop CSV upload zone.
 * Accepts file via drag-and-drop or click-to-browse.
 * Also exposes a button to load the bundled sample CSV.
 */
export default function Dropzone({ onFile, onSample }) {
  const inputRef  = useRef(null)
  const [over, setOver] = useState(false)

  const handleDrop = (e) => {
    e.preventDefault()
    setOver(false)
    const file = e.dataTransfer.files[0]
    if (file && file.name.endsWith('.csv')) onFile(file)
  }

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-8">
      {/* Drop zone */}
      <div
        onDragOver={(e) => { e.preventDefault(); setOver(true) }}
        onDragLeave={() => setOver(false)}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        className={`w-full max-w-lg border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-all duration-200 ${
          over
            ? 'border-indigo-400 bg-indigo-50'
            : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
        }`}
      >
        <div className="text-4xl mb-3">📂</div>
        <p className="text-slate-700 font-medium mb-1">Drop a CSV file here</p>
        <p className="text-sm text-slate-400">or click to browse</p>

        <input
          ref={inputRef}
          type="file"
          accept=".csv"
          className="hidden"
          onChange={(e) => { if (e.target.files[0]) onFile(e.target.files[0]) }}
        />
      </div>

      {/* Sample data button */}
      <div className="mt-5 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-center">
        <span className="text-sm text-slate-400">No file? Try the</span>
        <button
          onClick={onSample}
          className="text-sm font-medium text-indigo-600 hover:text-indigo-700 underline underline-offset-2 transition-colors"
        >
          built-in sample dataset →
        </button>
      </div>

      <p className="mt-4 text-xs text-slate-300 text-center max-w-sm">
        Tech company revenue, market cap, and headcount data. Works with Bar, Line, Scatter, and Donut charts.
      </p>
    </div>
  )
}
