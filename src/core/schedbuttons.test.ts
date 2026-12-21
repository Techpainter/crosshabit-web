import { describe, expect, it } from 'vitest'
import { Db } from './model'

/** Specificatie van Techpainter (19 dec): dagknoppen, Once en de agendaknop op de habitkaart. 2026-12-19 is een zaterdag (6). */
const SAT = '2026-12-19', SUN = '2026-12-20'
describe('dagknoppen en Once', () => {
  it('een dag tikken maakt een habit zonder dagen meteen actief; uit onthoudt de dagen; dan verandert een tik alleen de dagen (blijft uit)', () => {
    const d = Db.seeded('en'); const h = d.createHabit('Lezen', null, new Set([1, 2, 3, 4, 5, 6, 7]), null)
    d.toggleDay(h.id, 1, SAT)
    expect(d.schedOn(h)).toBe(true); expect([...h.days]).toEqual([1])
    d.toggleDay(h.id, 3, SAT)
    expect([...h.days].sort()).toEqual([1, 3]); expect(d.scheduledOn(h, SAT)).toBe(false)
    expect(d.deactivateSchedule(h.id, SAT)).toBe(false)
    expect(h.active).toBe(false); expect([...d.formDays(h)].sort()).toEqual([1, 3])
    d.toggleDay(h.id, 5, SAT)
    expect(d.schedOn(h)).toBe(false); expect([...h.days].sort()).toEqual([1, 3, 5])
    d.toggleDay(h.id, 1, SAT); d.toggleDay(h.id, 3, SAT); d.toggleDay(h.id, 5, SAT)
    expect(h.active).toBe(false)
  })

  it('tikken bij een actief schema werkt meteen; zonder dagen gaat het schema uit', () => {
    const d = Db.seeded('en'); const h = d.createHabit('Wandelen', null, new Set([1, 2, 3, 4, 5, 6, 7]), null)
    d.toggleDay(h.id, 2, SAT); d.activateSchedule(h.id, SAT, false)
    d.toggleDay(h.id, 6, SAT)
    expect(d.scheduledOn(h, SAT)).toBe(true)                             // zaterdag erbij: vandaag in Dag
    d.toggleDay(h.id, 6, SAT); d.toggleDay(h.id, 2, SAT)
    expect(h.active).toBe(false); expect(d.inAgenda(h, SAT)).toBe(false)
  })

  it('Once gaat alleen vandaag mee met de plus, verandert het schema niet en geldt niet morgen', () => {
    const d = Db.seeded('en'); const h = d.createHabit('Dagboek', null, new Set([1, 2, 3, 4, 5, 6, 7]), null)
    d.toggleDay(h.id, 1, SAT); d.activateSchedule(h.id, SAT, true)
    expect(d.onceAdded(h, SAT)).toBe(true); expect([...h.days]).toEqual([1]); expect(d.scheduledOn(h, SUN)).toBe(false)
    expect(d.deactivateSchedule(h.id, SAT)).toBe(true)                  // Once was toegevoegd: weer klaarzetten (blauw)
    expect(d.onceAdded(h, SAT)).toBe(false); expect([...h.days]).toEqual([1])
  })

  it('plus zonder dagen: elke dag; alleen Once en geen dagen: alleen vandaag', () => {
    const d = Db.seeded('en')
    const a = d.createHabit('A', null, new Set([1, 2, 3, 4, 5, 6, 7]), null); d.activateSchedule(a.id, SAT, false)
    expect(d.schedOn(a)).toBe(true); expect(a.days.size).toBe(7)
    const b = d.createHabit('B', null, new Set([1, 2, 3, 4, 5, 6, 7]), null); d.activateSchedule(b.id, SAT, true)
    expect(d.schedOn(b)).toBe(false); expect(d.onceAdded(b, SAT)).toBe(true); expect(d.inAgenda(b, SAT)).toBe(true)
  })

  it('ongedaan zet de hele planning terug', () => {
    const d = Db.seeded('en'); const h = d.createHabit('C', null, new Set([1, 2, 3, 4, 5, 6, 7]), null)
    d.toggleDay(h.id, 4, SAT); d.deactivateSchedule(h.id, SAT); const snap = d.schedSnap(h.id)!
    d.activateSchedule(h.id, SAT, true); d.schedRestore(h.id, snap)
    expect(h.active).toBe(false); expect(h.onceDates).toEqual([]); expect([...d.formDays(h)]).toEqual([4])
  })

  // 21 dec (versie 27): geldt voor eigen personen; een bekend persoon toont in Leef als altijd al zijn habits
  it('Leef als een eigen persoon toont alleen zijn habits op hun dagen', () => {
    const d = Db.seeded('en'); const p = d.addPerson('Oma', [])
    for (const [n, t] of [['Knit', '10:00'], ['Coffee', '09:00']] as const) { const h = d.createHabit(n, t, new Set([1, 2, 3, 4, 5, 6, 7]), null); h.inLibrary = false; p.habitIds.push(h.id) }
    const [h1, h2] = d.personHabits(p)
    h1.days = new Set([1, 2, 3, 4, 5, 6, 7]); h2.days = new Set([1, 2, 3, 4, 5, 6, 7])
    d.startOverride(p.id, SAT)
    const before = d.todaySlots(SAT).length
    d.togglePersonDay(h2.id, 6)
    expect(d.todaySlots(SAT).length).toBe(before - h2.times.length - (h2.times.length === 0 ? 1 : 0))
  })
})

describe('tijden per dag (versie 25)', () => {
  it('een tijd met eigen dagen staat alleen op die dagen in Dag, en blijft bewaard', async () => {
    const { Json } = await import('./store')
    const d = Db.seeded('en'); const h = d.createHabit('Hardlopen', null, new Set([1, 2, 3, 4, 5, 6, 7]), null)
    d.addTime(h.id, '07:00'); d.addTime(h.id, '09:00'); d.setSchedule(h.id, true, new Set([1, 2, 3, 4, 5, 6, 7]), SAT)
    d.setTimeDays(h.id, { '07:00': [1, 2, 3, 4, 5], '09:00': [6, 7] })
    expect(d.timesOn(h, SAT)).toEqual(['09:00'])
    expect(d.timesOn(h, '2026-12-21')).toEqual(['07:00'])
    const slots = d.todaySlots(SAT).filter(s => s.habit.id === h.id).map(s => s.time)
    expect(slots).toEqual(['09:00'])
    const back = Json.readV2(JSON.parse(JSON.stringify(Json.writeV2(d))))!
    expect(back.habit(h.id)!.timeDays).toEqual({ '07:00': [1, 2, 3, 4, 5], '09:00': [6, 7] })
  })
})

describe('tijdknopjes in de kaart (versie 25)', () => {
  it('dagen per tijd tikken, tijd wijzigen en weghalen', () => {
    const d = Db.seeded('en'); const h = d.createHabit('Deken', null, new Set([1, 2, 3, 4, 5, 6, 7]), null)
    d.addTime(h.id, '08:30'); d.addTime(h.id, '21:30'); d.setSchedule(h.id, true, new Set([1, 2, 3, 4, 5, 6, 7]), SAT)
    d.toggleTimeDay(h.id, '21:30', 6, SAT); d.toggleTimeDay(h.id, '21:30', 7, SAT)
    expect(h.timeDays['21:30']).toEqual([1, 2, 3, 4, 5]); expect(d.timesOn(h, SAT)).toEqual(['08:30'])
    d.toggleTimeDay(h.id, '21:30', 6, SAT); d.toggleTimeDay(h.id, '21:30', 7, SAT)
    expect(h.timeDays['21:30']).toBeUndefined()                         // weer alle dagen = geen eigen dagen
    d.toggleTimeDay(h.id, '21:30', 1, SAT); expect(d.renameTime(h.id, '21:30', '22:00')).toBe(true)
    expect(h.timeDays['22:00']).toEqual([2, 3, 4, 5, 6, 7]); expect(d.renameTime(h.id, '22:00', '08:30')).toBe(false)
    d.removeTime(h.id, '22:00'); expect(h.times).toEqual(['08:30']); expect(h.timeDays).toEqual({})
  })
})
