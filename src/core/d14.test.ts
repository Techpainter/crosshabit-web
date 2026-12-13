import { describe, expect, it } from 'vitest'
import { Db, Habit, Person } from './model'
import { Json } from './store'

function setup() {
  const db = new Db()
  db.habits.push(new Habit('p1', { customName: 'Opstaan', inLibrary: false, times: ['06:00'] }))
  db.persons.push(new Person('ben', { customName: 'Ben', habitIds: ['p1'] }))
  db.persons.push(new Person('leeg', { customName: 'Leeg', habitIds: [] }))
  return db
}
const T = '2026-12-14'
const roundTrip = (db: Db) => Json.readV2(JSON.parse(JSON.stringify(Json.writeV2(db))))!

describe('14 dec: wisselknop naar de laatst actieve persoon', () => {
  it('onthoudt de laatste persoon, ook na Mezelf en na opslaan en laden', () => {
    const db = setup()
    expect(db.lastPerson()).toBeNull()
    db.startOverride('ben', T); db.endOverride()
    expect(db.overridePerson(T)).toBeNull()
    expect(db.lastPerson()?.id).toBe('ben')
    expect(roundTrip(db).lastPerson()?.id).toBe('ben')
  })
  it('verdwijnt als de persoon wordt verwijderd, en blijft weg na Ongedaan maken', () => {
    const db = setup(); db.startOverride('ben', T); db.endOverride()
    const r = db.deletePerson('ben')!
    expect(db.lastPerson()).toBeNull(); expect(db.lastPersonId).toBeNull()
    db.undoDeletePerson(r); expect(db.lastPerson()).toBeNull()
  })
  it('geen knop voor een persoon zonder habits, en een onbekende id wordt niet geladen', () => {
    const db = setup(); db.lastPersonId = 'leeg'
    expect(db.lastPerson()).toBeNull()
    const o = Json.writeV2(setup()) as Record<string, unknown>; o.lastPerson = 'bestaat-niet'
    expect(Json.readV2(JSON.parse(JSON.stringify(o)))!.lastPersonId).toBeNull()
  })
})

import { handCovers } from '../ui/basics'
describe('14 dec: handschrift en tekens', () => {
  it('kent de tekens van de vijf talen; emoji tellen niet mee; een onbekend teken geeft false', () => {
    expect(handCovers('Élan, garçon, Straße, niño ¿qué? ¡sí! naïef, Köln, œuvre 💪🏽')).toBe(true)
    expect(handCovers('Łódź')).toBe(false)
  })
})
