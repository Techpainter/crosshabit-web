import { describe, expect, it } from 'vitest'
import { Db, Habit, NEW_FOLDER, Person } from './model'
import { STD_HABITS } from './content'
import { daysLineParts } from './labels'
import { habitCandidates } from '../screens/habit-search'
import { CENTER, PHONE_RATIO, WIDE_RATIO, bgSetOf, clampCrop, cropPx, frameSize, isWide, slotCrop } from './personbg'
import { Photos } from './photos'
import { ROLE_MODEL_COUNT, loadRoleModels, roleLine, roleModelHits, type RoleModel } from './rolemodels'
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

describe('D4: rolmodellen via het zoekveld', () => {
  const list: RoleModel[] = [
    { n: 'Anne Frank', b: 1929, d: 1945, c: 'lit', nl: true, a: ['Frank'], r: { nl: 'Dagboekschrijfster', en: 'Diarist', de: 'Tagebuchautorin', fr: 'Diariste', es: 'Diarista' } },
    { n: 'Johan Cruijff', b: 1947, d: 2016, c: 'sport', nl: true, a: ['Cruyff'], r: { nl: 'Voetballer', en: 'Footballer', de: 'Fußballer', fr: 'Footballeur', es: 'Futbolista' } },
    { n: 'Jane Goodall', b: 1934, d: null, c: 'sci', a: ['Goodall'], r: { nl: 'Primatoloog', en: 'Primatologist', de: 'Primatologin', fr: 'Primatologue', es: 'Primatóloga' } },
  ]
  it('rol met jaartallen, ook voor levenden', () => {
    expect(roleLine(list[0], 'nl')).toBe('Dagboekschrijfster, 1929–1945')
    expect(roleLine(list[2], 'en')).toBe('Primatologist, born 1934')
  })
  it('zoekt op woordbegin en alias, eigen personen eerst, geen dubbele', () => {
    expect(roleModelHits(list, [], 'cruyff', 'nl').hits.map(h => h.name)).toEqual(['Johan Cruijff'])
    expect(roleModelHits(list, [], 'frank', 'nl').hits.map(h => h.name)).toEqual(['Anne Frank'])
    const own = [{ id: 'x', name: 'Anne Frank', about: '' }]
    const r = roleModelHits(list, own, 'anne', 'nl')
    expect(r.hits).toHaveLength(1); expect(r.hits[0].inList).toBe(true); expect(r.exact).toBe(false)
    expect(roleModelHits(list, own, 'ANNE FRANK', 'nl').exact).toBe(true)
    expect(roleModelHits(list, [], 'jane goodall', 'nl').exact).toBe(true)
  })
  it('addRoleModel: bovenaan (fixes v3, 18), geen dubbele, standaardpersoon komt terug met habits', () => {
    const d = Db.seeded()
    const p = d.addRoleModel('Oma Riek', '')!
    expect(d.persons[0]).toBe(p); expect(p.about('nl')).toBe(''); expect(p.customEmoji).toBe('')
    expect(d.addRoleModel('oma riek', '')).toBeNull()
    const kant = d.persons.find(x => x.key === 'kant')!; d.deletePerson(kant.id)
    const back = d.addRoleModel('Immanuel Kant', 'Filosoof, 1724–1804')!
    expect(back.key).toBe('kant'); expect(d.persons[0]).toBe(back); expect(back.habitIds.length).toBeGreaterThan(0)
  })
  it('de ingebouwde lijst heeft 500 personen met een rol in vijf talen en een alias', async () => {
    const all = await loadRoleModels()
    expect(all).toHaveLength(ROLE_MODEL_COUNT)
    for (const m of all) { expect(m.a.length).toBeGreaterThan(0); for (const l of ['nl', 'en', 'de', 'fr', 'es']) expect(m.r[l]).toBeTruthy() }
    expect(all.filter(m => m.nl).length).toBeGreaterThanOrEqual(75)
  })
})

describe('D5: uitsneden', () => {
  it('kader op zoom 1 is het grootste kader binnen de foto, en blijft binnen de foto', () => {
    expect(frameSize(2400, 1350, WIDE_RATIO, 1)).toEqual({ fw: 1, fh: 1 })
    const f = frameSize(2400, 1350, PHONE_RATIO, 1); expect(f.fh).toBe(1); expect(f.fw).toBeCloseTo((0.45 * 1350) / 2400)
    const c = clampCrop({ x: 0, y: 2, zoom: 9 }, 2400, 1350, PHONE_RATIO)
    expect(c.zoom).toBe(3); const g = frameSize(2400, 1350, PHONE_RATIO, 3)
    expect(c.x).toBeCloseTo(g.fw / 2); expect(c.y).toBeCloseTo(1 - g.fh / 2)
    const px = cropPx(CENTER, 2400, 1350, WIDE_RATIO); expect(px).toEqual({ sx: 0, sy: 0, sw: 2400, sh: 1350 })
  })
  it('computer vanaf 768 px en liggend; zonder computerkader het midden', () => {
    expect(isWide(1280, 800)).toBe(true); expect(isWide(700, 400)).toBe(false); expect(isWide(1024, 1366)).toBe(false)
    const s = { moment: 0, bron: 'x', telefoon: { x: 0.3, y: 0.5, zoom: 2 }, computer: null }
    expect(slotCrop(s, true)).toEqual(CENTER); expect(slotCrop(s, false)).toEqual(s.telefoon)
  })
  it('een oude eigen foto geldt voor alle vier momenten, zonder computerkader', async () => {
    await Photos.put('oud1', new Blob(['x'], { type: 'image/jpeg' }))
    const set = bgSetOf('oud1', 'oud1')!
    expect(set.slots).toHaveLength(4); expect(set.slots.every(s => s?.bron === 'oud1' && s.computer == null)).toBe(true)
    expect(bgSetOf('niemand', 'niemand')).toBeNull()
  })
})
