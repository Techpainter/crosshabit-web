import { describe, expect, it } from 'vitest'
import { Db } from './model'

/** Wensen van Job (19 dec): gedrag dat niet aan één scherm vastzit. */
describe('wensen van Job', () => {
  it('een getypte habit met een tijd of dagen staat meteen in Dag; zonder beide alleen in de bibliotheek', () => {
    const d = Db.seeded('en')
    const rec = d.importHabits([{ text: 'Alleen tijd', time: '08:00' }, { text: 'Alleen dagen', days: [1, 3] }, { text: 'Niets erbij' }])
    const [t, ds, none] = rec.habits.map(id => d.habit(id)!)
    expect(t.active).toBe(true); expect(t.days.size).toBe(7); expect(t.times).toEqual(['08:00'])
    expect(ds.active).toBe(true); expect([...ds.days].sort()).toEqual([1, 3])
    expect(none.active).toBe(false)
  })
})
