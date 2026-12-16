import { describe, expect, it } from 'vitest'
import { MAX_IMPORT_BYTES, importTooLarge } from './settings-parts'

/** 5.16 (audit W-11): te grote importbestanden worden niet gelezen. */
describe('grootte van een importbestand', () => {
  it('weigert boven 20 MB en laat 20 MB en minder door', () => {
    expect(MAX_IMPORT_BYTES).toBe(20 * 1024 * 1024)
    expect(importTooLarge(MAX_IMPORT_BYTES)).toBe(false)
    expect(importTooLarge(MAX_IMPORT_BYTES + 1)).toBe(true)
    expect(importTooLarge(50 * 1024 * 1024)).toBe(true)
    expect(importTooLarge(0)).toBe(false)
  })
})
