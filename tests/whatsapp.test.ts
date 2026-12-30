import { describe, expect, it } from 'vitest'
import { buildWhatsAppUrl, formatWhatsAppDigits } from '../src/lib/whatsapp'

describe('formatWhatsAppDigits', () => {
  it('formats 10-digit Indian numbers using location', () => {
    expect(formatWhatsAppDigits('98765 43210', 'Mumbai, India')).toBe('919876543210')
    expect(formatWhatsAppDigits('09876543210', 'Bengaluru')).toBe('919876543210')
  })

  it('formats 10-digit US numbers using location or default', () => {
    expect(formatWhatsAppDigits('(512) 555-0192', 'Austin, TX')).toBe('15125550192')
    expect(formatWhatsAppDigits('512-555-0192')).toBe('15125550192')
  })

  it('preserves existing country code and strips + or 00', () => {
    expect(formatWhatsAppDigits('+91 98765-43210')).toBe('919876543210')
    expect(formatWhatsAppDigits('00447911123456')).toBe('447911123456')
  })

  it('extracts number from wa.me or whatsapp.com URLs without text digits', () => {
    expect(formatWhatsAppDigits('https://wa.me/919876543210?text=Hello%20123')).toBe('919876543210')
    expect(formatWhatsAppDigits('https://api.whatsapp.com/send?phone=+15125550192&text=hi')).toBe('15125550192')
  })

  it('builds wa.me URL with encoded message', () => {
    expect(buildWhatsAppUrl('09876543210', 'Hi there!', 'Delhi')).toBe(
      'https://wa.me/919876543210?text=Hi%20there!'
    )
  })
})
