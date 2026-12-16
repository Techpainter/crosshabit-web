import { describe, expect, it } from 'vitest'
import { Db, Habit, Person } from './model'

/** 5.16: uitzetten bij de persoon haalt ook de wisselknop in Dag weg; "Mezelf" in Dag houdt hem. */
function setup() {
  const db = new Db()
  db.habits.push(new Habit('p1', { customName: 'Opstaan', inLibrary: false, times: ['06:00'] }))
  db.persons.push(new Person('ben', { customName: 'Ben', habitIds: ['p1'] }))
  return db
}
const T = '2026-12-16'

describe('Leef vandaag als: uitzetten', () => {
  it('"Mezelf" in Dag laat de wisselknop staan', () => {
    const db = setup(); db.startOverride('ben', T)
    db.endOverride()
    expect(db.overridePerson(T)).toBeNull()
    expect(db.lastPerson()?.id).toBe('ben')
  })
  it('uitzetten bij de persoon haalt de wisselknop weg', () => {
    const db = setup(); db.startOverride('ben', T)
    db.endOverride(true)
    expect(db.overridePerson(T)).toBeNull()
    expect(db.lastPerson()).toBeNull()
  })
})
