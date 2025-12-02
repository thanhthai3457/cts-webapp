export type FormatCurrencyOptions = {
  locale?: string
  currency?: string
  useCurrencySymbol?: boolean
  minimumFractionDigits?: number
  maximumFractionDigits?: number
}

export const formatCurrency = (
  value: number | string | null | undefined,
  options: FormatCurrencyOptions = {},
): string => {
  if (value === null || value === undefined || value === '') return ''

  const amount = typeof value === 'string' ? Number(value) : value
  if (!Number.isFinite(amount)) return ''

  const {
    locale = 'en-US',
    currency = 'VND',
    useCurrencySymbol = false,
    minimumFractionDigits = 0,
    maximumFractionDigits = 0,
  } = options

  const formatOptions: Intl.NumberFormatOptions = {
    minimumFractionDigits,
    maximumFractionDigits,
    useGrouping: true,
  }

  if (useCurrencySymbol) {
    formatOptions.style = 'currency'
    formatOptions.currency = currency
  }

  return new Intl.NumberFormat(locale, formatOptions).format(amount)
}
