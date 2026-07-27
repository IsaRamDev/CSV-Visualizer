import * as d3 from 'd3'
import { PALETTE } from '../../lib/colors'

/**
 * D3 donut chart.
 *
 * Animation: arc tween — each slice grows from 0 to its final angle.
 * The tween interpolates the full arc descriptor so there are no visual
 * glitches during the transition (compared to just animating opacity).
 *
 * The Y column provides the numeric values; the X column provides the labels.
 * A legend is rendered to the right of the donut.
 */
export function renderPieChart(svgEl, tooltipEl, { data, xCol, yCol, width, height }) {
  const svg = d3.select(svgEl)
  svg.selectAll('*').remove()

  const legendW   = 160
  const chartW    = width - legendW
  const radius    = Math.min(chartW, height) / 2 - 20
  const innerR    = radius * 0.52   // donut hole

  const g = svg.append('g')
    .attr('transform', `translate(${chartW / 2},${height / 2})`)

  const total = d3.sum(data, (d) => +d[yCol])

  const pie = d3.pie()
    .value((d) => +d[yCol])
    .sort(null)

  const arc = d3.arc().innerRadius(innerR).outerRadius(radius)
  const arcHover = d3.arc().innerRadius(innerR).outerRadius(radius + 8)

  const color = d3.scaleOrdinal(PALETTE)
    .domain(data.map((d) => String(d[xCol])))

  // Tooltip
  const tooltip = d3.select(tooltipEl)
  const showTip = (event, d) => {
    const pct = ((d.data[yCol] / total) * 100).toFixed(1)
    tooltip.classed('visible', true)
      .html(`<b>${d.data[xCol]}</b><br/>${yCol}: ${(+d.data[yCol]).toLocaleString()}<br/>${pct}%`)
      .style('left', `${event.offsetX + 14}px`)
      .style('top',  `${event.offsetY - 36}px`)
  }

  // Slices with arc-tween animation
  g.selectAll('.slice')
    .data(pie(data))
    .join('path')
    .attr('class', 'slice')
    .attr('fill', (d) => color(String(d.data[xCol])))
    .attr('stroke', 'white')
    .attr('stroke-width', 2)
    .on('mouseover', function(event, d) {
      d3.select(this).transition().duration(150).attr('d', arcHover)
      showTip(event, d)
    })
    .on('mousemove', (event, d) => showTip(event, d))
    .on('mouseleave', function() {
      d3.select(this).transition().duration(150).attr('d', arc)
      tooltip.classed('visible', false)
    })
    .transition().duration(700).ease(d3.easeCubicOut)
    .attrTween('d', function(d) {
      const interp = d3.interpolate({ startAngle: 0, endAngle: 0 }, d)
      return (t) => arc(interp(t))
    })

  // Center label
  g.append('text')
    .attr('text-anchor', 'middle').attr('dy', '-0.2em')
    .attr('font-size', 22).attr('font-weight', 700).attr('fill', '#0f172a')
    .text(data.length)

  g.append('text')
    .attr('text-anchor', 'middle').attr('dy', '1.2em')
    .attr('font-size', 11).attr('fill', '#94a3b8')
    .text('entries')

  // Legend (right side)
  const legend = svg.append('g')
    .attr('transform', `translate(${chartW + 8}, ${Math.max(8, height / 2 - (data.length * 22) / 2)})`)

  data.forEach((d, i) => {
    const row = legend.append('g').attr('transform', `translate(0,${i * 22})`)
    row.append('rect')
      .attr('width', 10).attr('height', 10).attr('rx', 2)
      .attr('y', 1).attr('fill', color(String(d[xCol])))
    row.append('text')
      .attr('x', 16).attr('y', 10)
      .attr('font-size', 11).attr('fill', '#475569')
      .text(`${String(d[xCol]).slice(0, 16)} (${((+d[yCol] / total) * 100).toFixed(0)}%)`)
  })
}
