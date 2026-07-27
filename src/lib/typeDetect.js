/**
 * Infers the data type of each column.
 *
 * PapaParse's `dynamicTyping: true` already converts obvious numbers,
 * but some numeric columns may have mixed values or trailing spaces.
 * We re-check here to give a definitive type per column.
 *
 * @param {Object[]} rows   - Array of row objects from PapaParse
 * @param {string[]} fields - Column names
 * @returns {Object} - { colName: 'numeric' | 'string' }
 */
export function detectColumnTypes(rows, fields) {
  const types = {}
  for (const field of fields) {
    const nonNull = rows
      .map((r) => r[field])
      .filter((v) => v !== null && v !== undefined && v !== '')

    const allNumeric =
      nonNull.length > 0 &&
      nonNull.every((v) => typeof v === 'number' || !isNaN(Number(v)))

    types[field] = allNumeric ? 'numeric' : 'string'
  }
  return types
}

/**
 * Returns summary statistics for a numeric column.
 * @param {Object[]} rows
 * @param {string} field
 */
export function columnStats(rows, field) {
  const values = rows
    .map((r) => Number(r[field]))
    .filter((v) => isFinite(v))

  if (values.length === 0) return null

  const sum   = values.reduce((a, b) => a + b, 0)
  const mean  = sum / values.length
  const min   = Math.min(...values)
  const max   = Math.max(...values)
  const sorted = [...values].sort((a, b) => a - b)
  const median = sorted[Math.floor(sorted.length / 2)]

  return {
    count: values.length,
    mean:  +mean.toFixed(2),
    min:   +min.toFixed(2),
    max:   +max.toFixed(2),
    median: +median.toFixed(2),
    sum:   +sum.toFixed(2),
  }
}
