import { describe, expect, it } from 'vitest'
import { Db, Habit } from './model'
import { Ui } from '../state'
import nl from '../i18n/nl.json'
import en from '../i18n/en.json'
import de from '../i18n/de.json'
import fr from '../i18n/fr.json'
import es from '../i18n/es.json'

/** 5.16: in Habits onder Alles ook Actief en Gepauzeerd. */
function setup() {
  const db = new Db()
  const werk = db.addCategory('Werk')!; const sport = db.addCategory('Sport')!
  db.habits.push(new Habit('a', { customName: 'Gepland', inLibrary: true, active: true, categoryId: werk.id }))
  db.habits.push(new Habit('b', { customName: 'Niet gepland', inLibrary: true, active: false, categoryId: werk.id }))
  db.habits.push(new Habit('c', { customName: 'Gepland in pauze', inLibrary: true, active: true, categoryId: sport.id }))
  db.habits.push(new Habit('d', { customName: 'Niet gepland in pauze', inLibrary: true, active: false, categoryId: sport.id }))
  db.setCategoryPaused(sport.id, true)
  return db
}
const pick = (db: Db, s: '' | 'active' | 'paused') => db.habits.filter(h => db.statusPass(h, s)).map(h => h.id)

describe('Habits: filter Actief en Gepauzeerd', () => {
  it('Alles laat alles zien', () => { const db = setup(); expect(pick(db, '')).toEqual(['a', 'b', 'c', 'd']) })
  it('Actief: ingepland met de plus en niet in een gepauzeerde categorie', () => { const db = setup(); expect(pick(db, 'active')).toEqual(['a']) })
  it('Gepauzeerd: alles in een gepauzeerde categorie, ook als het ingepland is', () => { const db = setup(); expect(pick(db, 'paused')).toEqual(['c', 'd']) })
  it('nog eens kiezen zet de keuze uit, de andere kiezen wisselt', () => {
    Ui.clearHabitFilter()
    Ui.toggleHabitStatus('active'); expect(Ui.habitStatus()).toBe('active')
    Ui.toggleHabitStatus('paused'); expect(Ui.habitStatus()).toBe('paused')
    Ui.toggleHabitStatus('paused'); expect(Ui.habitStatus()).toBe('')
  })
  it('Alles in Habits wist de keuze, Alles in Maand laat hem staan', () => {
    Ui.toggleHabitStatus('active'); Ui.clearHabitFilter(false); expect(Ui.habitStatus()).toBe('active')
    Ui.clearHabitFilter(); expect(Ui.habitStatus()).toBe('')
  })
  it('teksten in alle 5 talen, zonder gedachtestreepje', () => {
    for (const t of [nl, en, de, fr, es] as Record<string, string>[]) {
      for (const k of ['filter_active', 'filter_paused', 'no_habits_with_this_filter']) {
        expect(t[k], k).toBeTruthy(); expect(t[k]).not.toMatch(/[–—]/)
      }
    }
    expect([nl.filter_active, nl.filter_paused]).toEqual(['Actief', 'Gepauzeerd'])
  })
})
