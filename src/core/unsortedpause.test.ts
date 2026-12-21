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
