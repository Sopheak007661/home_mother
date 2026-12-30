const KHMER_DIGITS = ['០', '១', '២', '៣', '៤', '៥', '៦', '៧', '៨', '៩']

const KHMER_MONTHS = [
  'មករា',
  'កុម្ភៈ',
  'មីនា',
  'មេសា',
  'ឧសភា',
  'មិថុនា',
  'កក្កដា',
  'សីហា',
  'កញ្ញា',
  'តុលា',
  'វិច្ឆិកា',
  'ធ្នូ',
]

const ENGLISH_MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
]

export function toKhmerDigits(value) {
  return String(value).replace(/\d/g, (digit) => KHMER_DIGITS[Number(digit)])
}

export function formatNumber(value, lang = 'km') {
  const str = String(value)
  return lang === 'km' ? toKhmerDigits(str) : str
}

function addCommas(intPart) {
  const negative = intPart.startsWith('-')
  const digits = negative ? intPart.slice(1) : intPart
  const grouped = digits.replace(/\B(?=(\d{3})+(?!\d))/g, ',')
  return negative ? `-${grouped}` : grouped
}

function decimalStringToBigInt(value, scale = 4) {
  const trimmed = String(value ?? '0').trim()
  const negative = trimmed.startsWith('-')
  const unsigned = trimmed.replace(/^[+-]/, '')
  const [wholeRaw = '0', fracRaw = ''] = unsigned.split('.')
  const whole = wholeRaw.replace(/\D/g, '') || '0'
  const frac = fracRaw.replace(/\D/g, '').padEnd(scale, '0').slice(0, scale)
  const raw = BigInt(`${whole}${frac}`)
  return negative ? -raw : raw
}

function formatScaledBigInt(value, scale, outDecimals) {
  const negative = value < 0n
  const abs = negative ? -value : value
  const divisor = 10n ** BigInt(scale)
  let whole = abs / divisor
  let remainder = abs % divisor

  if (outDecimals === 0) {
    if (remainder * 2n >= divisor) {
      whole += 1n
    }
    const str = addCommas(whole.toString())
    return negative && whole > 0n ? `-${str}` : str
  }

  const outScale = 10n ** BigInt(outDecimals)
  const scaled = (remainder * outScale + divisor / 2n) / divisor
  if (scaled >= outScale) {
    whole += 1n
  }
  const frac = (scaled % outScale).toString().padStart(outDecimals, '0')
  const str = `${addCommas(whole.toString())}.${frac}`
  return negative && (whole > 0n || scaled > 0n) ? `-${str}` : str
}

/**
 * Format a USD decimal string into either USD or KHR using exact BigInt math.
 */
export function formatFromUsd(amountUsd, displayCurrency = 'USD', exchangeRate = '4000', lang = 'km') {
  const usdScaled = decimalStringToBigInt(amountUsd, 4)

  if (displayCurrency === 'KHR') {
    const rateScaled = decimalStringToBigInt(exchangeRate, 2)
    // usdScaled (1e4) * rateScaled (1e2) = khrScaled (1e6)
    const khrScaled = usdScaled * rateScaled
    const formatted = formatScaledBigInt(khrScaled, 6, 0)
    const localized = lang === 'km' ? toKhmerDigits(formatted) : formatted
    return `${localized} ៛`
  }

  const formatted = formatScaledBigInt(usdScaled, 4, 2)
  const localized = lang === 'km' ? toKhmerDigits(formatted) : formatted
  return `$${localized}`
}

/**
 * Format an amount stored in its own native currency (USD or KHR).
 */
export function formatNativeMoney(amount, currency = 'USD', lang = 'km') {
  const scaled = decimalStringToBigInt(amount, 2)
  if (currency === 'KHR') {
    const formatted = formatScaledBigInt(scaled, 2, 0)
    return `${lang === 'km' ? toKhmerDigits(formatted) : formatted} ៛`
  }
  const formatted = formatScaledBigInt(scaled, 2, 2)
  return `$${lang === 'km' ? toKhmerDigits(formatted) : formatted}`
}

export function formatDate(isoDate, lang = 'km') {
  if (!isoDate) return '—'
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(isoDate))
  if (!match) return String(isoDate)
  const year = Number(match[1])
  const monthIdx = Number(match[2]) - 1
  const day = Number(match[3])
  if (monthIdx < 0 || monthIdx > 11) return String(isoDate)

  if (lang === 'km') {
    return `${toKhmerDigits(day)} ${KHMER_MONTHS[monthIdx]} ${toKhmerDigits(year)}`
  }
  return `${ENGLISH_MONTHS[monthIdx]} ${day}, ${year}`
}

export function formatMonth(yearMonth, lang = 'km') {
  const match = /^(\d{4})-(\d{2})$/.exec(String(yearMonth ?? ''))
  if (!match) return String(yearMonth ?? '')
  const year = Number(match[1])
  const monthIdx = Number(match[2]) - 1
  if (monthIdx < 0 || monthIdx > 11) return String(yearMonth)

  if (lang === 'km') {
    return `${KHMER_MONTHS[monthIdx]} ${toKhmerDigits(year)}`
  }
  return `${ENGLISH_MONTHS[monthIdx]} ${year}`
}

export function toChartNumber(amountUsd, displayCurrency = 'USD', exchangeRate = '4000') {
  const usd = Number(amountUsd || 0)
  if (displayCurrency === 'KHR') {
    return Math.round(usd * Number(exchangeRate || 4000))
  }
  return Number(usd.toFixed(2))
}
