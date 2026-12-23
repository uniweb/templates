/** An amount in the documents' currency, as the site's locale writes it: the page and its files say the same. */
export function formatCurrency(amount, { currency = 'CAD', locale = 'en-CA' } = {}) {
  const n = Number(amount)
  if (!Number.isFinite(n)) return ''
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    maximumFractionDigits: 2,
  }).format(n)
}
