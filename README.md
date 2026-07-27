# 📊 DataLens — CSV Data Visualizer

Upload any CSV and get instant interactive charts. Built with React, D3.js, and PapaParse — four chart types, auto column type detection, summary statistics, and SVG export.

**[Live Demo →](https://your-vercel-url.vercel.app)** · **[Portfolio →](https://isaramdev.com)**

---

## Features

- **Drag-and-drop CSV upload** — or click to browse; includes a built-in sample dataset
- **4 D3.js chart types** — Bar, Line, Scatter, Donut — switch instantly without re-parsing
- **Auto column type detection** — numeric vs. string, shown as `#` / `Aa` badges
- **Smart axis defaults** — first string column → X, first numeric column → Y on load
- **Summary statistics** — count, min, max, mean, median, sum for the selected Y column
- **Paginated data table** — preview rows with column types, toggle between chart and table
- **Export as SVG** — downloads the current chart as a vector file
- **Responsive charts** — ResizeObserver rerenders D3 at the correct size on window resize
- **Animated chart transitions** — bars grow from zero, lines draw themselves, pie slices arc-tween

---

## Getting Started

```bash
npm install
npm run dev   # http://localhost:5173
```

Click **"built-in sample dataset"** on the landing screen to visualize tech company data immediately.

---

## Tech Stack

| | Choice | Why |
|---|---|---|
| Build | Vite | Fast HMR |
| Charts | D3.js v7 | Full control over SVG — imperative API for complex animations |
| CSV parsing | PapaParse | Handles quoted commas, mixed types, encoding edge cases |
| Styling | Tailwind CSS | Utility-first |
| UI | React 18 | Hooks for state; D3 owns the SVG internals |

---

## Architecture Decisions

### React + D3 integration: who owns the DOM?
The canonical React + D3 pattern: **React owns the component tree; D3 owns the SVG contents**. `ChartPanel` passes a `ref`'d `<svg>` element to each chart renderer. Every renderer starts with `svg.selectAll('*').remove()` — a clean slate — and draws from scratch. This avoids the complexity of reconciling React's virtual DOM with D3's imperative mutations.

### Why D3 instead of Recharts or Nivo?
Recharts and Nivo are excellent for standard charts, but they abstract away D3's internals. Using D3 directly enables:
- Custom arc-tween animations (Donut chart)
- The strokeDashoffset line-draw animation (Line chart)  
- `d3.easeBackOut` bounce on Scatter circles
- Custom tooltips positioned via `event.offsetX/Y`
None of these are straightforward in a wrapped library.

### ResizeObserver for responsive D3
D3 charts need explicit pixel dimensions. A `ResizeObserver` on the container fires whenever the element resizes, stores the new `{ width, height }` in a ref, and calls `renderChart()`. Using a ref (not state) for the size avoids an extra render cycle — the resize triggers a D3 repaint, not a React re-render.

### PapaParse config choices
`dynamicTyping: true` auto-converts numeric strings to numbers. `skipEmptyLines: true` prevents phantom rows. `header: true` gives named fields. The `complete` callback runs synchronously on the main thread — for files >50MB, `worker: true` would offload parsing to a Web Worker.

### Column type inference
After PapaParse, `detectColumnTypes()` checks every non-null value in a column against `isNaN(Number(v))`. If all pass, the column is `numeric`. This re-check is necessary because PapaParse's `dynamicTyping` can miss columns with mixed strings and numbers (e.g. `"N/A"` in a mostly-numeric column).

### Arc-tween animation (Donut chart)
Standard D3 transitions can't smoothly animate `path d` attributes for arcs — the interpolation between two path strings is meaningless. The solution is a custom tween: `d3.interpolate({ startAngle: 0, endAngle: 0 }, d)` returns a function that interpolates the pie datum object, and we call `arc(interp(t))` on each tick to get the correct path string at every frame.

---

## Project Structure

```
src/
├── components/
│   ├── charts/
│   │   ├── barChart.js      # D3 bar chart (scaleBand, animated enter)
│   │   ├── lineChart.js     # D3 line chart (strokeDashoffset animation)
│   │   ├── scatterPlot.js   # D3 scatter (easeBackOut bounce)
│   │   └── pieChart.js      # D3 donut (arc-tween animation)
│   ├── ChartPanel.jsx       # SVG + tooltip container, ResizeObserver
│   ├── ColumnPicker.jsx     # X/Y axis selectors with type badges
│   ├── DataTable.jsx        # Paginated CSV preview
│   ├── Dropzone.jsx         # Drag-and-drop upload + sample loader
│   └── StatsPanel.jsx       # Column statistics bar
├── hooks/
│   └── useCSV.js            # PapaParse hook
├── lib/
│   ├── colors.js            # Shared color palette
│   └── typeDetect.js        # Column type inference + statistics
└── App.jsx                  # Layout, state, tab switching
```

---

## License

MIT
