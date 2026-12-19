import { describe, expect, it } from 'vitest'
import { parseTypedTime } from './dates'

describe('parseTypedTime', () => {
  it('leest gangbare schrijfwijzen', () => {
    expect(parseTypedTime('930')).toBe('09:30'); expect(parseTypedTime('0930')).toBe('09:30'); expect(parseTypedTime('9:30')).toBe('09:30')
    expect(parseTypedTime('9.30')).toBe('09:30'); expect(parseTypedTime('9')).toBe('09:00'); expect(parseTypedTime('21')).toBe('21:00')
    expect(parseTypedTime(' 2145 ')).toBe('21:45'); expect(parseTypedTime('7:5')).toBe('07:05'); expect(parseTypedTime('0')).toBe('00:00')
  })
  it('weigert ongeldige tijden', () => {
    for (const x of ['', '24', '2400', '960', '12:60', 'abc', '12345', '1:2:3']) expect(parseTypedTime(x)).toBeNull()
  })
})
