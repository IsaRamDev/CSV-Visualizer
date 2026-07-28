'use client'
import { useRef, useEffect, useCallback } from 'react'
import { renderBarChart }   from './charts/barChart'
import { renderLineChart }  from './charts/lineChart'
import { renderScatterPlot } from './charts/scatterPlot'
import { renderPieChart }   from './charts/pieChart'

const RENDERERS = {
  bar:     renderBarChart,
  line:    renderLineChart,
  scatter: renderScatterPlot,
  pie:     renderPieChart,
}

const CHART_TYPES = [
  { id: 'bar',     label: '▐ Bar'       },
  { id: 'line',    label: '∿ Line'      },
  { id: 'scatter', label: '· Scatter'   },
  { id: 'pie',     label: '◑ Donut'     },
]

/**
 * ChartPanel — React component that owns the SVG and tooltip DOM nodes,
 * and delegates all drawing to the pure D3 renderer functions above.
 *
 * The key pattern: React owns *what* to render (via props/state),
 * D3 owns *how* to render it (the SVG internals). The boundary is the
 * `svgRef` — React touches it only to get the DOM node; D3 does everything
 * inside it. `svg.selectAll('*').remove()` at the start of each render
 * is the agreed-upon "clear the canvas" convention.
 *
 * ResizeObserver keeps the chart responsive — it fires when the container
 * changes size and re-renders the chart at the new dimensions.
 */
export default function ChartPanel({ data, xCol, yCol, chartType, onChartType, columnTypes, colorCol }) {
  const containerRef = useRef(null)
  const svgRef       = useRef(null)
  const tooltipRef   = useRef(null)
  const sizeRef      = useRef({ width: 0, height: 0 })

  const renderChart = useCallback(() => {
    if (!data || !xCol || !yCol || !svgRef.current || !tooltipRef.current) return
    const { width, height } = sizeRef.current
    if (width < 10 || height < 10) return

    const render = RENDERERS[chartType]
    if (!render) return

    // Sync SVG dimensions
    svgRef.current.setAttribute('width',  width)
    svgRef.current.setAttribute('height', height)

    render(svgRef.current, tooltipRef.current, { data, xCol, yCol, width, height, colorCol })
  }, [data, xCol, yCol, chartType, colorCol])

  // ResizeObserver — re-render on container resize
  useEffect(() => {
    if (!containerRef.current) return
    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect
      sizeRef.current = { width, height }
      renderChart()
    })
    ro.observe(containerRef.current)
    return () => ro.disconnect()
  }, [renderChart])

  // Re-render whenever data or config changes
  useEffect(() => {
    renderChart()
  }, [renderChart])

  const isScatter  = chartType === 'scatter'
  const needsNum   = isScatter
  const xOk        = !needsNum || columnTypes[xCol] === 'numeric'
  const yOk        = columnTypes[yCol] === 'numeric'
  const hasData    = data && data.length > 0 && xCol && yCol
  const canRender  = hasData && xOk && yOk

  return (
    <div className="bg-white border border-slate-100 rounded-2xl shadow-sm flex flex-col overflow-hidden flex-1 min-h-0">
      {/* Toolbar */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 flex-shrink-0">
        <div className="flex items-center gap-1 bg-slate-50 rounded-lg p-0.5">
          {CHART_TYPES.map((ct) => (
            <button
              key={ct.id}
              onClick={() => onChartType(ct.id)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                chartType === ct.id
                  ? 'bg-white shadow-sm text-slate-800'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              {ct.label}
            </button>
          ))}
        </div>

        <ExportButton svgRef={svgRef} disabled={!canRender} fileName={`${xCol}-vs-${yCol}`} />
      </div>

      {/* Chart area */}
      <div ref={containerRef} className="flex-1 relative min-h-0">
        {!canRender ? (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center text-slate-400 text-sm">
              {!hasData
                ? 'Select X and Y columns to visualize'
                : !yOk
                ? `"${yCol}" must be a numeric column`
                : isScatter && !xOk
                ? `Scatter plot requires "${xCol}" to be numeric`
                : 'No data to display'}
            </div>
          </div>
        ) : (
          <>
            <svg ref={svgRef} className="w-full h-full block" />
            <div ref={tooltipRef} className="chart-tooltip" />
          </>
        )}
      </div>
    </div>
  )
}

/** Downloads the current SVG as a PNG. */
function ExportButton({ svgRef, disabled, fileName }) {
  const handleExport = () => {
    const svg = svgRef.current
    if (!svg) return
    const xml       = new XMLSerializer().serializeToString(svg)
    const blob      = new Blob([xml], { type: 'image/svg+xml' })
    const url       = URL.createObjectURL(blob)
    const a         = document.createElement('a')
    a.href          = url
    a.download      = `${fileName}.svg`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <button
      onClick={handleExport}
      disabled={disabled}
      className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-slate-500 border border-slate-200 rounded-lg hover:border-slate-300 hover:text-slate-700 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
    >
      ↓ Export SVG
    </button>
  )
}
