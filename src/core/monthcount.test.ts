import { describe, expect, it } from 'vitest'
import { Db, Habit } from './model'

// 22 dec (Techpainter): na het toevoegen van een tweede tijd stond Voortgang op "0× afgevinkt", terwijl er wel was afgevinkt.
describe('22 dec: Voortgang telt elk afgevinkt tijdstip; een deels afgevinkte dag telt naar verhouding', () => {
  const setup = () => {
    const db = new Db()
    const h = new Habit('y', { customName: 'Yoga', inLibrary: true, active: true, times: ['09:00'] })
    db.habits.push(h)
    return { db, h }
  }
  it('één tijd afgevinkt, daarna een tweede tijd erbij: 1× afgevinkt, dag deels af', () => {
    const { db, h } = setup()
    db.toggleCheck('y', '2026-12-22', '09:00')
    h.times = ['09:00', '12:00']
    const r = db.month('2026-12-01').find(x => x.habitId === 'y')!
    expect(r.checks).toBe(1)
    expect(r.days.has(22)).toBe(false); expect(r.partial.has(22)).toBe(true)
    expect(r.credit.get(22)).toBe(0.5)
  })
  it('beide tijden afgevinkt: 2× afgevinkt, dag helemaal af', () => {
    const { db, h } = setup()
    h.times = ['09:00', '12:00']
    db.toggleCheck('y', '2026-12-22', '09:00'); db.toggleCheck('y', '2026-12-22', '12:00')
    const r = db.month('2026-12-01').find(x => x.habitId === 'y')!
    expect(r.checks).toBe(2); expect(r.days.has(22)).toBe(true); expect(r.credit.get(22)).toBe(1)
  })
  it('tijden per dag: geldt de tweede tijd niet op die dag, dan is één vinkje de hele dag', () => {
    const { db, h } = setup()
    h.times = ['09:00', '12:00']; h.timeDays = { '12:00': [1] }          // 12:00 alleen op maandag; 22 dec 2026 is een dinsdag
    db.toggleCheck('y', '2026-12-22', '09:00')
    const r = db.month('2026-12-01').find(x => x.habitId === 'y')!
    expect(r.days.has(22)).toBe(true); expect(r.checks).toBe(1)
  })
})

describe('31 dec: Voortgang toont alleen habits die ooit zijn afgevinkt', () => {
  it('everTicked: afvinken telt, uitvinken tot nul haalt hem weer weg', () => {
    const d = Db.seeded('nl'); const h = d.habits[0]
    expect(d.everTicked().has(h.id)).toBe(false)
    d.toggleCheck(h.id, '2026-12-01'); expect(d.everTicked().has(h.id)).toBe(true)
    d.toggleCheck(h.id, '2026-12-01'); expect(d.everTicked().has(h.id)).toBe(false)
  })
})
