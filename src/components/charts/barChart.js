import * as d3 from 'd3'
import { PALETTE } from '../../lib/colors'

const M = { top: 20, right: 20, bottom: 80, left: 70 }

/**
 * Renders a D3 bar chart into `svgEl`.
 * Called imperatively from ChartPanel's useEffect.
 *
 * Design decisions:
 * - scaleBand for X (categorical), scaleLinear for Y (quantitative)
 * - Bars animate height from 0 via D3 transitions
 * - Gridlines are horizontal only — reduces visual noise
 * - Axis labels rotated 45° when there are many bars
 */
export function renderBarChart(svgEl, tooltipEl, { data, xCol, yCol, width, height }) {
  const W = width  - M.left - M.right
  const H = height - M.top  - M.bottom

  const svg = d3.select(svgEl)
  svg.selectAll('*').remove()

  const g = svg.append('g').attr('transform', `translate(${M.left},${M.top})`)

  // Scales
  const x = d3.scaleBand()
    .domain(data.map((d) => String(d[xCol])))
    .range([0, W])
    .padding(0.25)

  const y = d3.scaleLinear()
    .domain([0, d3.max(data, (d) => +d[yCol]) * 1.08])
    .nice()
    .range([H, 0])

  // Grid
  g.append('g')
    .attr('class', 'chart-grid')
    .call(d3.axisLeft(y).tickSize(-W).tickFormat(''))
    .select('.domain').remove()

  // X axis
  const xAxis = g.append('g')
    .attr('class', 'chart-axis')
    .attr('transform', `translate(0,${H})`)
    .call(d3.axisBottom(x).tickSizeOuter(0))

  if (data.length > 8) {
    xAxis.selectAll('text')
      .attr('transform', 'rotate(-40)')
      .style('text-anchor', 'end')
      .attr('dx', '-0.6em')
      .attr('dy', '0.15em')
  }

  // Y axis
  g.append('g')
    .attr('class', 'chart-axis')
    .call(d3.axisLeft(y).ticks(6).tickFormat(d3.format('~s')))
    .select('.domain').remove()

  // Tooltip helpers
  const tooltip = d3.select(tooltipEl)
  const showTip = (event, d) => {
    tooltip.classed('visible', true)
      .html(`<b>${d[xCol]}</b><br/>${yCol}: ${(+d[yCol]).toLocaleString()}`)
      .style('left', `${event.offsetX + 12}px`)
      .style('top',  `${event.offsetY - 32}px`)
  }
  const hideTip = () => tooltip.classed('visible', false)

  // Bars — enter with animation
  g.selectAll('.bar')
    .data(data)
    .join('rect')
    .attr('class', 'bar')
    .attr('x',      (d) => x(String(d[xCol])))
    .attr('width',  x.bandwidth())
    .attr('y',      H)          // start at bottom
    .attr('height', 0)          // start with zero height
    .attr('rx', 3)
    .attr('fill', (_, i) => PALETTE[i % PALETTE.length])
    .attr('opacity', 0.85)
    .on('mouseover', function(event, d) {
      d3.select(this).attr('opacity', 1)
      showTip(event, d)
    })
    .on('mousemove', function(event, d) { showTip(event, d) })
    .on('mouseleave', function() {
      d3.select(this).attr('opacity', 0.85)
      hideTip()
    })
    .transition().duration(600).ease(d3.easeCubicOut)
    .attr('y',      (d) => y(+d[yCol]))
    .attr('height', (d) => H - y(+d[yCol]))

  // Axis labels
  g.append('text')
    .attr('x', W / 2).attr('y', H + (data.length > 8 ? 72 : 50))
    .attr('text-anchor', 'middle').attr('font-size', 11).attr('fill', '#94a3b8')
    .text(xCol)

  g.append('text')
    .attr('transform', 'rotate(-90)')
    .attr('x', -H / 2).attr('y', -50)
    .attr('text-anchor', 'middle').attr('font-size', 11).attr('fill', '#94a3b8')
    .text(yCol)
}
