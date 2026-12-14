/*
 * fixes v3 (45): plakken in het zoekveld van Habits ("habits") en Inspiratie ("persons").
 * Eén regel = zoeken zoals altijd. Meer regels = niet filteren; Enter voegt alles in één keer toe, Shift+Enter is een nieuwe regel.
 * Daarna: veld en filter leeg, een melding met Ongedaan maken (minstens 10 s) die alles in één keer terugdraait. Geen voorbeeldweergave.
 */
import { AppStore, Ui } from '../state'
import { tr } from '../core/i18n'
import { isMultiLine, parseHabitLine, parsePersonImport, planImport, scanHabitImport, type ParsedHabit } from '../core/habitimport'
import type { ImportRecord } from '../core/model'

export type ImportMode = 'habits' | 'persons'

/** Zo lang staat de melding met Ongedaan maken. */
export const IMPORT_UNDO_MS = 10_000

export { isMultiLine }

function fill(s: string, v: Record<string, number>): string { return s.replace(/\{(\w+)\}/g, (m, k: string) => k in v ? String(v[k]) : m) }

function offerUndo(text: string, rec: ImportRecord) {
  void Ui.toast(text, tr('undo'), IMPORT_UNDO_MS).then(undo => { if (undo) { AppStore.dbRaw.undoImport(rec); Ui.commit() } })
}

/** Gewoonten (al ontleed) bovenaan in Ongesorteerd zetten, met melding. Geeft false als er niets nieuws was. */
export function addParsedHabits(items: readonly ParsedHabit[], skipped = 0): boolean {
  const rec = AppStore.dbRaw.importHabits(items)
  if (rec.habits.length === 0) return false
  Ui.commit()
  const msg = rec.habits.length === 1 && skipped === 0 ? tr('0_added', AppStore.dbRaw.habit(rec.habits[0])?.name(AppStore.dbRaw.lang) ?? '')
    : fill(tr('import_done_habits'), { h: rec.habits.length }) + (skipped > 0 ? ' ' + fill(tr('import_skipped_headings'), { s: skipped }) : '')
  offerUndo(msg, rec)
  return true
}

/** Eén getypte regel in Habits: gesplitst met tijd en dagen, nooit overgeslagen. Geeft de naam (voor de schermlezer) of null. */
export function addHabitLine(line: string): string | null {
  const items = parseHabitLine(line)
  return addParsedHabits(items) ? items.map(i => i.text).join(', ') : null
}

/**
 * Meerregelige tekst toevoegen. Geeft null bij succes (veld leegmaken), anders de foutmelding voor onder het veld (tekst blijft staan).
 */
export function runImport(mode: ImportMode, text: string): string | null {
  const db = AppStore.dbRaw
  if (mode === 'habits') {
    const { habits, skipped } = scanHabitImport(text)
    if (habits.length === 0) return tr('import_nothing_found')
    if (!addParsedHabits(habits, skipped)) return tr('already_in_list')
    return null
  }
  const parsed = parsePersonImport(text)
  if ('error' in parsed) return tr('import_name_required')
  const ops = planImport(db.persons.map(p => p.name(db.lang)), parsed.persons)
  const rec = db.importPersons(ops)
  if (rec.persons.length === 0 && rec.habits.length === 0) return tr('already_in_list')
  Ui.commit()
  offerUndo(fill(tr('import_done'), { p: rec.persons.length + rec.touched, h: rec.habits.length }), rec)
  return null
}
