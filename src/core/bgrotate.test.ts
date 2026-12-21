import { describe, expect, it } from 'vitest'
import { BG_ROTATE_MIN, chosenIndex, famousRow, isPinned, makeChoice, pickFamous, rotationAt, tapChoice } from './backgrounds'
import { FAMOUS_BG } from './famous-bg'
import spec from '../../scripts/backgrounds.json'
import nl from '../i18n/nl.json'
import en from '../i18n/en.json'
import de from '../i18n/de.json'
import fr from '../i18n/fr.json'
import es from '../i18n/es.json'

/** 18 dec: bekende personen wisselen elke 10 minuten op de klok; liggende beelden houden de gekozen kant in beeld. */
describe('achtergronden van bekende personen', () => {
  const onDisk = new Set(Object.keys(import.meta.glob('../../public/imageviewer/img/*')).map(p => 'imageviewer/img/' + p.slice(p.lastIndexOf('/') + 1)))
  it('wisselt om :00, :10, :20 ... in vaste volgorde en begint opnieuw', () => {
    expect(BG_ROTATE_MIN).toBe(10)
    expect([0, 9, 10, 19, 20, 29, 30, 40].map(m => rotationAt(m, 3))).toEqual([0, 0, 1, 1, 2, 2, 0, 1])
    expect(rotationAt(23 * 60 + 59, 4)).toBe(143 % 4)
    expect(rotationAt(5, 0)).toBe(-1)
  })
  it('liggend op tablet en computer, staand op telefoon, met de focus als object-position', () => {
    const fb = { l: [{ src: 'a.webp', focus: 'left' as const }, { src: 'b.webp', focus: 'right' as const }], p: ['c-1080.webp'] }
    expect(pickFamous(fb, 0, 1440, 900)).toEqual({ src: 'a.webp', pos: '0% 50%' })
    expect(pickFamous(fb, 10, 1440, 900)).toEqual({ src: 'b.webp', pos: '100% 50%' })
    expect(pickFamous(fb, 10, 390, 844, 2)).toEqual({ src: 'c-1080.webp', pos: '50% 50%' })
    expect(famousRow({ l: [], p: ['c-1080.webp'] }, true)).toEqual([{ src: 'c-1080.webp', pos: '50% 50%' }])
  })
  it('een zelf gekozen beeld geldt 10 minuten, daarna weer op de klok', () => {
    const fb = { l: [{ src: 'a.webp', focus: 'left' as const }, { src: 'b.webp', focus: 'right' as const }, { src: 'c.webp', focus: 'center' as const }], p: [] }
    const t0 = 1_000_000; const c = makeChoice('kant', true, 2, t0)
    expect(chosenIndex(c, 'kant', true, 3, t0 + 60_000)).toBe(2)
    expect(pickFamous(fb, 0, 1440, 900, 1, chosenIndex(c, 'kant', true, 3, t0 + 60_000))?.src).toBe('c.webp')
    expect(chosenIndex(c, 'kant', true, 3, t0 + 10 * 60_000)).toBe(-1)          // na 10 minuten voorbij
    expect(chosenIndex(c, 'darwin', true, 3, t0)).toBe(-1)                    // andere persoon
    expect(chosenIndex(c, 'kant', false, 3, t0)).toBe(-1)                     // ander scherm (staand)
    expect(pickFamous(fb, 0, 1440, 900, 1, -1)?.src).toBe('a.webp')
  })
  it('tweede tik op het huidige beeld zet het vast tot middernacht, nog een tik maakt het los', () => {
    const t0 = new Date(2026, 11, 18, 10, 5).getTime(); const mid = new Date(2026, 11, 19, 0, 0).getTime()
    let c = tapChoice(null, 'kant', true, 2, 0, 4, t0)                 // ander beeld: 10 minuten
    expect([c?.i, c?.pinned, c?.until]).toEqual([2, undefined, t0 + 10 * 60_000])
    c = tapChoice(c, 'kant', true, 2, 2, 4, t0 + 1000)                  // hetzelfde beeld nog eens: vast
    expect([c?.i, c?.pinned, c?.until]).toEqual([2, true, mid]); expect(isPinned(c, 'kant', true, 4, t0 + 3 * 3600_000)).toBe(true)
    const moved = tapChoice(c, 'kant', true, 0, 2, 4, t0 + 2000)        // ander beeld terwijl iets vaststaat: het speldje verhuist
    expect([moved?.i, moved?.pinned]).toEqual([0, true])
    expect(tapChoice(c, 'kant', true, 2, 2, 4, t0 + 3000)).toBeNull()    // nog een tik: los, weer op de klok
    expect(isPinned(c, 'kant', true, 4, mid)).toBe(false)               // na middernacht voorbij
  })
  it('volgt scripts/backgrounds.json en alle bestanden bestaan', () => {
    const s = spec as Record<string, { l: unknown[]; p: unknown[] }>
    expect(Object.keys(FAMOUS_BG).sort()).toEqual(Object.keys(s).sort())
    for (const [k, fb] of Object.entries(FAMOUS_BG)) {
      expect(fb.l.length, k).toBe(s[k].l.length); expect(fb.p.length, k).toBe(s[k].p.length)
      for (const x of fb.l) expect(onDisk.has(x.src), x.src).toBe(true)
      for (const x of fb.p) { expect(onDisk.has(x), x).toBe(true); expect(onDisk.has(x.replace(/-1080\.webp$/, '-1440.webp')), x).toBe(true) }
    }
    // 21 dec (versie 27, Techpainter): Murakami heeft achtergronden zonder hemzelf (plekken en zijn werkkamer, geen gezicht)
    expect(FAMOUS_BG.murakami.l.length).toBe(4); expect(FAMOUS_BG.murakami.p.length).toBe(4)
  })
  it('tekst in vijf talen, zonder gedachtestreepje; geen tekst "Vergrendeld" meer', () => {
    for (const t of [nl, en, de, fr, es] as Record<string, string>[]) {
      for (const k of ['choose_background_0', 'pin_background_0', 'unpin_background_0']) { expect(t[k]).toContain('{0}'); expect(t[k]).not.toMatch(/[–—]/) }
      expect(t.background_pinned).toBeTruthy()
      expect(t.daybg_every_10_min).toBeUndefined(); expect(t.daybg_locked).toBeUndefined()
    }
  })
})
