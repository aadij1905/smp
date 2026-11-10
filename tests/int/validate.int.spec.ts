import { describe, it, expect } from 'vitest'
import { gstinError, indianMobile } from '@/lib/validate'

describe('gstinError', () => {
  it('accepts valid GSTINs', () => {
    expect(gstinError('27AAPFU0939F1ZV')).toBeNull() // GSTN's published example
    expect(gstinError('07AAACA1234A1ZM')).toBeNull()
  })
  it('rejects bad format, state code and check digit', () => {
    expect(gstinError('ABCDEFGHIJKLMNO')).toMatch(/15 characters/)
    expect(gstinError('27AAPFU0939F0ZV')).toMatch(/15 characters/) // entity number can't be 0
    expect(gstinError('45AAPFU0939F1ZV')).toMatch(/state code/)
    expect(gstinError('27AAPFU0939F1ZW')).toMatch(/check digit/)
    expect(gstinError('27AAPFU0939F1YV')).toMatch(/15 characters/)
  })
})

describe('indianMobile', () => {
  it('normalises common formats', () => {
    for (const p of ['9876543210', '+91 98765 43210', '91-9876543210', '09876543210', '(+91) 98765-43210'])
      expect(indianMobile(p)).toBe('+919876543210')
  })
  it('rejects landlines, short, foreign and junk numbers', () => {
    for (const p of ['5876543210', '987654321', '98765432101', '+1 415 555 0100', '+11111111', 'abc', ''])
      expect(indianMobile(p)).toBeNull()
  })
})
