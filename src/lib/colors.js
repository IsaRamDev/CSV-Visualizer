/** Shared color palette used across all D3 charts. */
export const PALETTE = [
  '#6366f1', '#8b5cf6', '#ec4899', '#f59e0b',
  '#10b981', '#3b82f6', '#ef4444', '#14b8a6',
  '#f97316', '#84cc16',
]

/** Returns a color for a given index, cycling through PALETTE. */
export const color = (i) => PALETTE[i % PALETTE.length]
