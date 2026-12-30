/**
 * Normalizes a scraped phone number or `wa.me` / `whatsapp.com` link into E.164 digits
 * (no `+`, no leading trunk `0`) suitable for `https://wa.me/<digits>`.
 */

const INDIA_HINTS = /\b(india|in|mumbai|delhi|new delhi|bangalore|bengaluru|hyderabad|chennai|pune|kolkata|ahmedabad|jaipur|surat|lucknow|chandigarh|kochi|noida|gurgaon|gurugram|indore|bhopal|nagpur|coimbatore|vadodara|ludhiana|patna|agra|nashik|rajkot|varanasi|srinagar|guwahati|maharashtra|karnataka|tamil nadu|telangana|gujarat|rajasthan|kerala|punjab|uttar pradesh|west bengal|haryana)\b/i
const UK_HINTS = /\b(uk|united kingdom|england|scotland|wales|london|manchester|birmingham|leeds|glasgow|liverpool|bristol|edinburgh|sheffield)\b/i
const AU_HINTS = /\b(australia|au|sydney|melbourne|brisbane|perth|adelaide|canberra|queensland|victoria|nsw)\b/i
const UAE_HINTS = /\b(uae|united arab emirates|dubai|abu dhabi|sharjah|ajman)\b/i
const US_CA_HINTS = /\b(usa|united states|us|canada|ca|new york|ny|los angeles|austin|tx|texas|california|florida|chicago|seattle|miami|boston|san francisco|toronto|vancouver|montreal|calgary|ottawa)\b/i

function inferCountryCode(digits10: string, location?: string): string {
  if (location) {
    if (INDIA_HINTS.test(location)) return '91'
    if (UK_HINTS.test(location)) return '44'
    if (AU_HINTS.test(location)) return '61'
    if (UAE_HINTS.test(location)) return '971'
    if (US_CA_HINTS.test(location)) return '1'
  }
  // Indian mobile numbers start with 6-9; if location is unknown, default to 1 for US-style
  // area codes unless it looks like an Indian mobile prefix? Keep 1 as standard NANP fallback
  // when location isn't India, or 91 if no location and starts with 6-9? Actually NANP also uses
  // 6-9 (e.g. 617, 713, 805, 917), so default to '1' when location is absent.
  void digits10
  return '1'
}

export function formatWhatsAppDigits(raw: string | undefined | null, location?: string): string {
  if (!raw) return ''
  let source = raw.trim()

  // Extract phone from existing wa.me or whatsapp.com links without grabbing digits in ?text=
  if (/wa\.me\/|whatsapp\.com/i.test(source)) {
    try {
      const url = new URL(source.startsWith('http') ? source : `https://${source}`)
      const phoneParam = url.searchParams.get('phone')
      if (phoneParam) {
        source = phoneParam
      } else {
        source = url.pathname.replace(/^\/+/, '').split('/')[0] || ''
      }
    } catch {
      // Fallback to raw digit extraction below
    }
  }

  let digits = source.replace(/\D/g, '')
  if (!digits) return ''

  // Strip international dialing prefix `00`
  if (digits.startsWith('00')) {
    digits = digits.slice(2)
  }

  // Strip single leading local trunk `0` (e.g. 09876543210 -> 9876543210)
  if (digits.startsWith('0') && digits.length >= 10) {
    digits = digits.slice(1)
  }

  // 10-digit local number without country code: prepend inferred country code
  if (digits.length === 10) {
    digits = `${inferCountryCode(digits, location)}${digits}`
  }

  // Valid E.164 numbers are 8–15 digits
  if (digits.length < 8 || digits.length > 15) return ''
  return digits
}

export function buildWhatsAppUrl(
  raw: string | undefined | null,
  message?: string,
  location?: string
): string {
  const digits = formatWhatsAppDigits(raw, location)
  if (!digits) return ''
  if (!message) return `https://wa.me/${digits}`
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`
}
