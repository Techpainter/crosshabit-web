/* 21 dec (versie 27): ook Ongesorteerd is te pauzeren. */
import { describe, expect, test } from 'vitest'
import { Db, NEW_FOLDER } from './model'
import { Json } from './store'

describe('Ongesorteerd pauzeren', () => {
  test('habits zonder map verdwijnen uit Dag en komen terug na hervatten; de pauze blijft bewaard', () => {
    const d = Db.seeded(); const h = d.createHabit('Lezen', '07:00', new Set([1, 2, 3, 4, 5, 6, 7]), null); d.setActive(h.id, true)
    expect(h.folderId ?? NEW_FOLDER).toBe(NEW_FOLDER)
    const day = '2026-12-21'
    expect(d.todayHabits(day).some(x => x.id === h.id)).toBe(true)
    d.setFolderPaused(NEW_FOLDER, true)
    expect(d.isPausedHabit(h)).toBe(true); expect(d.todayHabits(day).some(x => x.id === h.id)).toBe(false)
    const back = Json.readV2(JSON.parse(JSON.stringify(Json.writeV2(d))))!
    expect(back.folder(NEW_FOLDER)?.paused).toBe(true)
    d.setFolderPaused(NEW_FOLDER, false); expect(d.todayHabits(day).some(x => x.id === h.id)).toBe(true)
  })
})

describe('Leef als een bekend persoon (21 dec)', () => {
  test('alle habits van een bekend persoon staan in Dag, ook die met geschatte dagen; eigen personen volgen hun dagen', () => {
    const d = Db.seeded(); d.setLang('nl')
    const p = d.persons.find(x => x.key != null && d.personHabits(x).some(h => h.days.size < 7))!
    const day = '2026-12-21'; const wd = d.weekday(day)
    const skipped = d.personHabits(p).filter(h => !h.days.has(wd))
    d.startOverride(p.id, day)
    const shown = new Set([...d.todayParts(day).timed, ...d.todayParts(day).untimed].map(s => s.habit.id))
    expect(d.personHabits(p).every(h => shown.has(h.id))).toBe(true)
    if (skipped.length > 0) expect(skipped.every(h => shown.has(h.id))).toBe(true)
    // eigen persoon: alleen op zijn dagen
    const own = d.addPerson('Oma', [])
    const h1 = d.createHabit('Breien', '10:00', new Set([wd === 1 ? 2 : 1]), null); own.habitIds.push(h1.id); h1.inLibrary = false
    const h2 = d.createHabit('Koffie', '09:00', new Set([wd]), null); own.habitIds.push(h2.id); h2.inLibrary = false
    d.startOverride(own.id, day)
    const ids = d.todayParts(day).timed.map(s => s.habit.id)
    expect(ids).toContain(h2.id); expect(ids).not.toContain(h1.id)
  })
})
