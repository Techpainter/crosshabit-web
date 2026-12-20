import { describe, expect, it } from 'vitest'
import { Db } from './model'
import { parsePersonImport, planImport } from './habitimport'

/** Wensen van Techpainter, ronde 2 (19 dec). */
describe('wensen van Techpainter, ronde 2', () => {
  it('plakken bij een bestaande persoon zet habits met een tijd op hun plek; zonder tijd achteraan', () => {
    const d = Db.seeded('en'); const p = d.persons.find(x => x.key === 'kant')!
    const t = (id: string) => d.habit(id)!.times[0] ?? null
    const before = [...p.habitIds]
    const text = `${p.name(d.lang)}\n- Lecture 07:00\n- Early tea 04:00\n- Think a bit`
    const parsed = parsePersonImport(text); if ('error' in parsed) throw new Error()
    d.importPersons(planImport(d.persons.map(x => x.name(d.lang)), parsed.persons))
    const timed = p.habitIds.map(t).filter((x): x is string => x != null)
    expect(timed).toEqual([...timed].sort())                              // tijden op volgorde
    expect(d.habit(p.habitIds[p.habitIds.length - 1])!.name(d.lang)).toBe('Think a bit')
    expect(p.habitIds.filter(id => before.includes(id))).toEqual(before)    // bestaande houden hun volgorde
  })

  it('standaardinhoud herstellen haalt eigen habits bij een bekend persoon weg en zet avatar/icoon terug', () => {
    const d = Db.seeded('en'); const p = d.persons.find(x => x.key === 'kant')!
    const std = [...p.habitIds]
    const extra = d.createHabit('Mijn extra', null, new Set([1]), null, `person:${p.id}`); extra.inLibrary = false; p.habitIds.push(extra.id)
    d.setPersonIconFirst(p.id, true)
    d.restoreDefaults()
    expect(p.habitIds).toEqual(std); expect(d.habit(extra.id)).toBeUndefined(); expect(p.iconFirst).toBe(false)
  })
})
