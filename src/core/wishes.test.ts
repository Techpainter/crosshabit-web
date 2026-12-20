import { describe, expect, it } from 'vitest'
import { Db } from './model'
import { Json } from './store'

/** Wensen van Techpainter (19 dec): gedrag dat niet aan één scherm vastzit. */
describe('wensen van Techpainter', () => {
  it('een getypte habit met een tijd of dagen staat meteen in Dag; zonder beide alleen in de bibliotheek', () => {
    const d = Db.seeded('en')
    const rec = d.importHabits([{ text: 'Alleen tijd', time: '08:00' }, { text: 'Alleen dagen', days: [1, 3] }, { text: 'Niets erbij' }])
    const [t, ds, none] = rec.habits.map(id => d.habit(id)!)
    expect(t.active).toBe(true); expect(t.days.size).toBe(7); expect(t.times).toEqual(['08:00'])
    expect(ds.active).toBe(true); expect([...ds.days].sort()).toEqual([1, 3])
    expect(none.active).toBe(false)
  })

  it('schakelaar Gepland: uit onthoudt de dagen, aan zet ze terug, nooit gepland wordt elke dag', () => {
    const d = Db.seeded('en')
    const h = d.createHabit('Schema', null, new Set([1, 2, 3, 4, 5, 6, 7]), null)
    expect(d.formDays(h).size).toBe(0)                                   // nooit gepland: geen dagen in het scherm
    d.setSchedule(h.id, true, new Set(), '2026-12-19')
    expect(h.active).toBe(true); expect(h.days.size).toBe(7)
    d.setSchedule(h.id, true, new Set([1, 3, 5]), '2026-12-19')
    d.setSchedule(h.id, false, new Set([1, 3, 5]), '2026-12-20')
    expect(h.active).toBe(false); expect([...d.formDays(h)].sort()).toEqual([1, 3, 5])
    d.setSchedule(h.id, true, new Set(), '2026-12-21')
    expect(h.active).toBe(true); expect([...h.days].sort()).toEqual([1, 3, 5])
  })

  it('een to-do onthoudt zijn deadline, ook na exporteren en inlezen; oudere gegevens zonder deadline blijven werken', () => {
    const d = Db.seeded('en'); const t = d.addTask('Rapport', '2026-12-19')!
    expect(d.setTaskDeadline(t.id, '2026-12-21')).toBe(true); expect(d.setTaskDeadline(t.id, 'morgen')).toBe(false)
    const back = Json.readV2(JSON.parse(JSON.stringify(Json.writeV2(d))))!
    expect(back.task(t.id)?.deadline).toBe('2026-12-21')
    const o: any = JSON.parse(JSON.stringify(Json.writeV2(d))); delete o.tasks[0].deadline
    expect(Json.readV2(o)!.task(t.id)?.deadline).toBeNull()
  })

  it('Leef als blijft aan tot je hem uitzet: Mezelf laat hem aan, een nieuwe dag gaat door, uitzetten haalt de knop weg', () => {
    const d = Db.seeded('en'); const p = d.persons.find(x => d.personHabits(x).length > 0)!
    d.startOverride(p.id, '2026-12-19')
    d.endOverride()                                                     // Mezelf
    expect(d.overridePerson('2026-12-19')).toBeNull(); expect(d.livePerson()?.id).toBe(p.id)
    d.expireOverride('2026-12-20')                                      // nieuwe dag: weer als die persoon, ook na Mezelf
    expect(d.overridePerson('2026-12-20')?.id).toBe(p.id)
    d.endOverride(true)                                                 // schakelaar uit
    expect(d.livePerson()).toBeNull()
  })

  it('avatar of icoon: een gekozen icoon gaat voor, terugwisselen kan, en het blijft bewaard', () => {
    const d = Db.seeded('en'); const p = d.persons[0]
    d.setPersonEmoji(p.id, '⚡'); expect(p.iconFirst).toBe(true)
    d.setPersonIconFirst(p.id, false); expect(p.iconFirst).toBe(false); expect(p.emoji()).toBe('⚡')
    d.setPersonIconFirst(p.id, true)
    expect(Json.readV2(JSON.parse(JSON.stringify(Json.writeV2(d))))!.person(p.id)?.iconFirst).toBe(true)
    d.setPersonEmoji(p.id, null); expect(p.iconFirst).toBe(false)
  })
})
