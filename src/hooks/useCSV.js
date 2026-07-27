import { useState, useCallback } from 'react'
import Papa from 'papaparse'
import { detectColumnTypes } from '../lib/typeDetect'

/**
 * Parses a CSV file with PapaParse and infers column types.
 *
 * PapaParse config choices:
 * - `header: true`        → rows as objects keyed by column name
 * - `dynamicTyping: true` → auto-converts numbers/booleans
 * - `skipEmptyLines: true`→ drops blank rows
 * - `worker: false`       → parsing on main thread is fine for typical CSVs;
 *                           for very large files (>50MB) set to true and handle
 *                           the async worker API
 *
 * @returns {{ csvData, columns, columnTypes, fileName, loading, error, parse, reset }}
 */
export function useCSV() {
  const [csvData,      setCsvData]      = useState(null)   // array of row objects
  const [columns,      setColumns]      = useState([])     // column names
  const [columnTypes,  setColumnTypes]  = useState({})     // { col: 'numeric'|'string' }
  const [fileName,     setFileName]     = useState('')
  const [loading,      setLoading]      = useState(false)
  const [error,        setError]        = useState(null)

  const parse = useCallback((file) => {
    setLoading(true)
    setError(null)
    setFileName(file.name)

    Papa.parse(file, {
      header:         true,
      dynamicTyping:  true,
      skipEmptyLines: true,
      complete: ({ data, meta, errors }) => {
        if (errors.length > 0 && data.length === 0) {
          setError('Could not parse this file. Make sure it is a valid CSV.')
          setLoading(false)
          return
        }

        const fields = meta.fields ?? []
        const types  = detectColumnTypes(data, fields)

        setCsvData(data)
        setColumns(fields)
        setColumnTypes(types)
        setLoading(false)
      },
      error: (err) => {
        setError(err.message)
        setLoading(false)
      },
    })
  }, [])

  const reset = useCallback(() => {
    setCsvData(null)
    setColumns([])
    setColumnTypes({})
    setFileName('')
    setError(null)
  }, [])

  return { csvData, columns, columnTypes, fileName, loading, error, parse, reset }
}
