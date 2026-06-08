const zarFormatter = new Intl.NumberFormat('en-ZA', {
  style: 'currency',
  currency: 'ZAR',
  maximumFractionDigits: 0,
})

export function formatZAR(amount) {
  if (amount == null) return '—'
  return zarFormatter.format(amount)
}
