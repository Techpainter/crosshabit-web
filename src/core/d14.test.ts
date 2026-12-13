import { describe, expect, it } from 'vitest'
import { Db, Habit, NEW_FOLDER, Person } from './model'
import { STD_HABITS } from './content'
import { daysLineParts } from './labels'
import { habitCandidates } from '../screens/habit-search'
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

describe('D3: habits toevoegen via de zoekrij', () => {
  it('eigen habit onderaan in Ongesorteerd, zonder planning, geen dubbele naam', () => {
    const d = Db.seeded(); const n = d.habits.length
    const h = d.addToLibrary('Fietsen naar werk')!
    expect(h.folderId).toBe(NEW_FOLDER); expect(h.active).toBe(false); expect(d.habits[d.habits.length - 1]).toBe(h)
    expect(d.addToLibrary('fietsen NAAR werk')).toBeNull(); expect(d.habits.length).toBe(n + 1)
  })
  it('standaardhabit uit de bibliotheek krijgt icoon en Doel; kandidaten tonen hem daarna als "al in je lijst"', () => {
    const d = Db.seeded(); const sh = STD_HABITS.find(s => s.key.startsWith('p.'))!
    const before = habitCandidates(d).find(c => c.id === 'std:' + sh.key)!
    expect(before.atPerson).toBe(false)
    const h = d.addToLibrary('', sh.key)!
    expect(h.icon).toBe(sh.emoji); expect(h.goal).toBe(sh.hint.of(d.lang)); expect(h.inLibrary).toBe(true)
    expect(habitCandidates(d).some(c => c.id === 'std:' + sh.key)).toBe(false)
    expect(habitCandidates(d).find(c => c.id === h.id)?.atPerson).toBe(true)
  })
  it('planregel in delen: "+ vandaag" apart', () => {
    const d = Db.seeded(); const h = d.addToLibrary('Test')!
    const date = '2026-12-13'                                   // zondag
    d.setPlanDays(h.id, new Set([1, 3]), date); h.times = ['09:00']
    expect(daysLineParts(h, d, date, 'nl')).toEqual({ text: '09:00 · Ma · Wo', extra: null })
    d.setInToday(h.id, true, date)
    expect(daysLineParts(h, d, date, 'nl')?.extra).toBe('+ vandaag')
  })
})
