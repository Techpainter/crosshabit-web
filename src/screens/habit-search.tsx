/*
 * 14 dec (D3): zoekrij van Habits. Eén veld "Zoek of typ habit": typen filtert je habits eronder en opent een dropdown met treffers uit
 * je eigen habits en de ingebouwde bibliotheek. Per treffer "al in je lijst" (niet klikbaar) of een groene plus; onderaan de stippellijn
 * "Habit toevoegen". Enter voegt de eerste toevoegbare treffer toe, anders de getypte tekst. Nieuwe habits komen onderaan in Ongesorteerd.
 * Na toevoegen: veld leeg, focus blijft. Escape wist en sluit; tikken buiten de dropdown sluit hem (de tekst blijft).
 */
import type { ComponentChildren } from 'preact'
import { AppStore, Ui } from '../state'
import type { Db } from '../core/model'
import { STD_HABITS } from '../core/content'
import { tr } from '../core/i18n'
import { capitalizeFirst, norm, search, type Candidate } from '../core/personsearch'
import { FilterButton, jumpTo } from '../ui'
import { NEW_FOLDER } from '../core/model'
import { SearchAddBar } from './search-add'
import { addHabitLine } from '../ui/importfield'

/** Zoveel treffers in de dropdown (de stippellijn komt eronder). */
export const HABIT_HITS = 4

/** Kandidaten: je eigen habits (al in je lijst) en de standaardhabits die je nog niet hebt (id "std:<sleutel>"). */
export function habitCandidates(db: Db): Candidate[] {
  const lang = db.lang; const lib = db.library()
  const names = new Set(lib.map(h => norm(h.name(lang)))); const keys = new Set(lib.map(h => h.key).filter(k => k != null))
  return [
    ...lib.map(h => ({ id: h.id, name: h.name(lang), atPerson: true })),
    ...STD_HABITS.filter(sh => !keys.has(sh.key)).map(sh => { const n = sh.name.of(lang); return { id: 'std:' + sh.key, name: n, atPerson: names.has(norm(n)), std: true } }),
  ]
}

export function HabitSearchBar({ query, setQuery, icons }: { query: string; setQuery: (v: string) => void; icons?: ComponentChildren }) {
  const db = AppStore.db
  const q = query.trim()
  const res = search(habitCandidates(db), q, HABIT_HITS)
  const done = (name: string) => { Ui.commit(); void Ui.toast(tr('0_added', name)); return name }
  return (
    <SearchAddBar query={query} setQuery={setQuery} placeholder={tr('search_or_add_habits')} hint={tr('paste_hint_habits')} variant="habitsearch" testId="habits-zoekveld" listId="habit-treffers"
      hits={res.hits.map(c => ({ id: c.id, name: c.name, inList: c.atPerson }))} showAdd={res.showAdd} addRowLabel={t => tr('add_habit_0', t)}
      leading={<FilterButton tabKey="insp" />} icons={icons}
      onAdd={c => { const d = AppStore.dbRaw; const h = c.id.startsWith('std:') ? d.addToLibrary(c.name, c.id.slice(4)) : null; return h ? done(h.name(d.lang)) : null }}
      onJump={c => { const d = AppStore.dbRaw; const h = d.habit(c.id); if (!h) return; const f = d.folder(h.folderId ?? NEW_FOLDER); if (f) f.expanded = true; Ui.commit(); jumpTo(`[data-habit="${h.id}"]`) }}
      importMode="habits"
      // fixes v3 (45): een getypte regel krijgt zijn tijd en dagen ("Lezen 21:00 ma-vr"), nooit overgeslagen
      onCreate={t => addHabitLine(capitalizeFirst(t))} />
  )
}
