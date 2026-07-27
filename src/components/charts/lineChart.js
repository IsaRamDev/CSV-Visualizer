import * as d3 from 'd3'
import { PALETTE } from '../../lib/colors'

const M = { top: 20, right: 24, bottom: 70, left: 70 }

/**
 * D3 line chart.
 *
 * Animation technique: strokeDashoffset trick.
 * We measure the total path length, set strokeDasharray and strokeDashoffset
 * both to that length (making the line invisible), then transition
 * strokeDashoffset to 0 — the line "draws itself" left to right.
 */
export function renderLineChart(svgEl, tooltipEl, { data, xCol, yCol, width, height }) {
  const W = width  - M.left - M.right
  const H = height - M.top  - M.bottom

  const svg = d3.select(svgEl)
  svg.selectAll('*').remove()

  const g = svg.append('g').attr('transform', `translate(${M.left},${M.top})`)

  const xVals = data.map((d) => String(d[xCol]))

  const x = d3.scalePoint().domain(xVals).range([0, W]).padding(0.3)
  const y = d3.scaleLinear()
    .domain([d3.min(data, (d) => +d[yCol]) * 0.92, d3.max(data, (d) => +d[yCol]) * 1.06])
    .nice()
    .range([H, 0])

  // Grid
  g.append('g').attr('class', 'chart-grid')
    .call(d3.axisLeft(y).tickSize(-W).tickFormat(''))
    .select('.domain').remove()

  // Axes
  const xAxis = g.append('g').attr('class', 'chart-axis')
    .attr('transform', `translate(0,${H})`)
    .call(d3.axisBottom(x).tickSizeOuter(0))

  if (data.length > 8) {
    xAxis.selectAll('text')
      .attr('transform', 'rotate(-40)')
      .style('text-anchor', 'end')
      .attr('dx', '-0.6em').attr('dy', '0.15em')
  }

  g.append('g').attr('class', 'chart-axis')
    .call(d3.axisLeft(y).ticks(6).tickFormat(d3.format('~s')))
    .select('.domain').remove()

  // Area fill
  const area = d3.area()
    .x((d) => x(String(d[xCol])))
    .y0(H)
    .y1((d) => y(+d[yCol]))
    .curve(d3.curveMonotoneX)

  g.append('path')
    .datum(data)
    .attr('fill', PALETTE[0])
    .attr('opacity', 0.08)
    .attr('d', area)

  // Line path
  const line = d3.line()
    .x((d) => x(String(d[xCol])))
    .y((d) => y(+d[yCol]))
    .curve(d3.curveMonotoneX)

  const path = g.append('path')
    .datum(data)
    .attr('fill', 'none')
    .attr('stroke', PALETTE[0])
    .attr('stroke-width', 2.5)
    .attr('d', line)

  // Draw-itself animation
  const totalLength = path.node().getTotalLength()
  path
    .attr('stroke-dasharray', totalLength)
    .attr('stroke-dashoffset', totalLength)
    .transition().duration(800).ease(d3.easeCubicInOut)
    .attr('stroke-dashoffset', 0)

  // Tooltip helpers
  const tooltip = d3.select(tooltipEl)
  const showTip = (event, d) => {
    tooltip.classed('visible', true)
      .html(`<b>${d[xCol]}</b><br/>${yCol}: ${(+d[yCol]).toLocaleString()}`)
      .style('left', `${event.offsetX + 12}px`)
      .style('top',  `${event.offsetY - 32}px`)
  }

  // Dots
  g.selectAll('.dot')
    .data(data)
    .join('circle')
    .attr('class', 'dot')
    .attr('cx',    (d) => x(String(d[xCol])))
    .attr('cy',    (d) => y(+d[yCol]))
    .attr('r', 4)
    .attr('fill', PALETTE[0])
    .attr('stroke', 'white')
    .attr('stroke-width', 2)
    .on('mouseover', (event, d) => showTip(event, d))
    .on('mousemove', (event, d) => showTip(event, d))
    .on('mouseleave', () => tooltip.classed('visible', false))

  // Axis labels
  g.append('text').attr('x', W / 2).attr('y', H + (data.length > 8 ? 68 : 48))
    .attr('text-anchor', 'middle').attr('font-size', 11).attr('fill', '#94a3b8')
    .text(xCol)

  g.append('text').attr('transform', 'rotate(-90)')
    .attr('x', -H / 2).attr('y', -50)
    .attr('text-anchor', 'middle').attr('font-size', 11).attr('fill', '#94a3b8')
    .text(yCol)
}
