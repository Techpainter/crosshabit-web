/* Briefing 7: pauzeren; sinds 19 dec per map in plaats van per categorie. */
import { expect, test } from 'vitest'
import { Db, ALL_DAYS } from './model'
import { Json } from './store'
import { Planner } from './planner'
import { Calendar } from './calendar'
import { trnl } from './i18n'

const T = '2026-12-11'
function setup() {
  const d = Db.seeded(); d.settings.lang = 'nl'
  const work = d.addFolder('Kantoor')!; const hol = d.addFolder('Reizen')!
  const mk = (n: string, folder: string | null, time: string | null = null) => {
    const h = d.createHabit(n, time, ALL_DAYS, null); h.active = true; if (folder) d.setHabitFolder(h.id, folder); return h
  }
  return { d, work, hol, a: mk('Mail', work.id, '08:00'), b: mk('Rapport', work.id), c: mk('Strand', hol.id), free: mk('Lezen', null) }
}

test('pauze: geen regel als er vandaag niets verborgen is', () => {
  const { d, work, a, b } = setup(); a.days = new Set([1]); b.days = new Set([1])            // 11 dec 2026 is een vrijdag
  d.setFolderPaused(work.id, true); expect(d.pausedToday(T)).toBeNull()
})
test('pauze: verborgen habits tellen, ook afgevinkt, en staan niet in Dag of Gedaan', () => {
  const { d, work, a, b, free } = setup()
  d.toggleCheck(b.id, T)
  d.setFolderPaused(work.id, true)
  expect(d.pausedToday(T)).toEqual({ names: ['Kantoor'], hidden: 2 })
  const ids = d.todayParts(T).all.map(s => s.habit.id)
  expect(ids).not.toContain(a.id); expect(ids).not.toContain(b.id); expect(ids).toContain(free.id)
  expect(trnl('nl', 'category_paused_banner', 2, 'Werk')).toBe('Werk gepauzeerd · 2 verborgen')
})
test('pauze: twee categorieën in één regel met de som', () => {
  const { d, work, hol } = setup(); d.setFolderPaused(work.id, true); d.setFolderPaused(hol.id, true)
  expect(d.pausedToday(T)).toEqual({ names: ['Kantoor', 'Reizen'], hidden: 3 })
})
test('pauze: voortgang telt alleen niet-gepauzeerde habits', () => {
  const { d, work } = setup(); const before = d.progress(T)[1]
  d.setFolderPaused(work.id, true); expect(d.progress(T)[1]).toBe(before - 2)
})
test('pauze: geen meldingen of agenda-afspraken; uit = weer ingepland', () => {
  const { d, work, a } = setup(); const from = Date.parse(T + 'T06:00:00Z')
  const has = () => Planner.upcoming(d, from, 'UTC', 2).some(([k]) => k.includes(a.id))
  expect(has()).toBe(true)
  d.setFolderPaused(work.id, true); expect(has()).toBe(false); expect(Calendar.reminders(d).some(r => r.habit.id === a.id)).toBe(false)
  d.setFolderPaused(work.id, false); expect(has()).toBe(true)
})
test('pauze: bewaard bij opslaan; nieuwe map niet gepauzeerd', () => {
  const { d, work } = setup(); d.setFolderPaused(work.id, true)
  const back = Json.readV2(JSON.parse(JSON.stringify(Json.writeV2(d))))!
  expect(back.folder(work.id)?.paused).toBe(true)
  const n = back.addFolder('Nieuw')!; expect(n.paused).toBe(false)
})
test('pauze: een oude gepauzeerde categorie verbergt niets meer, maar blijft in de export', () => {
  const { d, a } = setup(); const cat = d.addCategory('Oud')!; a.categoryId = cat.id; d.setCategoryPaused(cat.id, true)
  expect(d.todayParts(T).all.some(s => s.habit.id === a.id)).toBe(true)
  expect(Json.readV2(JSON.parse(JSON.stringify(Json.writeV2(d))))!.settings.pausedCategories.has(cat.id)).toBe(true)
})
test('pauze: bestaande gegevens zonder veld: niets gepauzeerd', () => {
  const d = Db.seeded(); const o: any = JSON.parse(JSON.stringify(Json.writeV2(d))); delete o.settings.pausedCategories
  expect(Json.readV2(o)!.settings.pausedCategories.size).toBe(0)
})
