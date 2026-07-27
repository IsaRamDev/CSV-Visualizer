import * as d3 from 'd3'
import { PALETTE } from '../../lib/colors'

const M = { top: 20, right: 24, bottom: 60, left: 70 }

/**
 * D3 scatter plot — requires both X and Y to be numeric.
 *
 * Circles enter with a scale animation (r: 0 → final).
 * Each point is colored by its index in the data — useful when a third
 * categorical variable drives the grouping (future enhancement: color by col).
 */
export function renderScatterPlot(svgEl, tooltipEl, { data, xCol, yCol, width, height, colorCol }) {
  const W = width  - M.left - M.right
  const H = height - M.top  - M.bottom

  const svg = d3.select(svgEl)
  svg.selectAll('*').remove()

  const g = svg.append('g').attr('transform', `translate(${M.left},${M.top})`)

  const x = d3.scaleLinear()
    .domain(d3.extent(data, (d) => +d[xCol])).nice()
    .range([0, W])

  const y = d3.scaleLinear()
    .domain(d3.extent(data, (d) => +d[yCol])).nice()
    .range([H, 0])

  // Color scale for optional grouping
  const colorScale = colorCol
    ? d3.scaleOrdinal(PALETTE).domain([...new Set(data.map((d) => d[colorCol]))])
    : null

  // Grid
  g.append('g').attr('class', 'chart-grid')
    .call(d3.axisLeft(y).tickSize(-W).tickFormat(''))
    .select('.domain').remove()

  g.append('g').attr('class', 'chart-grid')
    .attr('transform', `translate(0,${H})`)
    .call(d3.axisBottom(x).tickSize(-H).tickFormat(''))
    .select('.domain').remove()

  // Axes
  g.append('g').attr('class', 'chart-axis')
    .attr('transform', `translate(0,${H})`)
    .call(d3.axisBottom(x).ticks(6).tickFormat(d3.format('~s')))
    .select('.domain').remove()

  g.append('g').attr('class', 'chart-axis')
    .call(d3.axisLeft(y).ticks(6).tickFormat(d3.format('~s')))
    .select('.domain').remove()

  // Tooltip helpers
  const tooltip = d3.select(tooltipEl)
  const showTip = (event, d) => {
    const label = colorCol ? `<br/>${colorCol}: ${d[colorCol]}` : ''
    tooltip.classed('visible', true)
      .html(`${xCol}: ${(+d[xCol]).toLocaleString()}<br/>${yCol}: ${(+d[yCol]).toLocaleString()}${label}`)
      .style('left', `${event.offsetX + 14}px`)
      .style('top',  `${event.offsetY - 36}px`)
  }

  // Circles — animated radius
  g.selectAll('.dot')
    .data(data)
    .join('circle')
    .attr('class', 'dot')
    .attr('cx', (d) => x(+d[xCol]))
    .attr('cy', (d) => y(+d[yCol]))
    .attr('r', 0)
    .attr('fill', (d, i) => colorScale ? colorScale(d[colorCol]) : PALETTE[i % PALETTE.length])
    .attr('opacity', 0.75)
    .attr('stroke', 'white')
    .attr('stroke-width', 1.5)
    .on('mouseover', function(event, d) {
      d3.select(this).attr('r', 9).attr('opacity', 1)
      showTip(event, d)
    })
    .on('mousemove', (event, d) => showTip(event, d))
    .on('mouseleave', function() {
      d3.select(this).attr('r', 6).attr('opacity', 0.75)
      tooltip.classed('visible', false)
    })
    .transition().duration(500).ease(d3.easeBackOut)
    .attr('r', 6)

  // Axis labels
  g.append('text').attr('x', W / 2).attr('y', H + 46)
    .attr('text-anchor', 'middle').attr('font-size', 11).attr('fill', '#94a3b8')
    .text(xCol)

  g.append('text').attr('transform', 'rotate(-90)')
    .attr('x', -H / 2).attr('y', -52)
    .attr('text-anchor', 'middle').attr('font-size', 11).attr('fill', '#94a3b8')
    .text(yCol)
}
