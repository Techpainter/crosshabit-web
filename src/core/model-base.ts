/*
 * 20 dec (versie 26, W-14): vaste waarden, kleine hulpjes en losse functies van het datamodel (uit model.ts gehaald).
 * model.ts geeft alles wat hier geëxporteerd wordt door, dus bestaande imports blijven werken.
 */
import { I18n } from './i18n'
import { HM_RE, addDaysKey, toMin, hmFromMin, zonedEpoch, localZone } from './dates'

/** fixes v3 (45): wat een import toevoegde (voor Ongedaan maken). */
export interface ImportRecord { persons: string[]; habits: string[] }
export { ALL_DAYS } from './dates'
export { STD_FOLDERS, StdFolder } from './content'

/** Filterwaarde "Alles". */
export const ALL = ''

export function newId(prefix: string = 'h'): string {
  return prefix + Date.now().toString(36) + Math.floor(Math.random() * 1_679_615).toString(36)
}
/** 4.9: aanmaakmoment uit een id van [newId] (habit "h…" of persoon "p…"); 0 als dat niet kan. */
export function createdFromId(id: string): number {
  if ((id[0] !== 'h' && id[0] !== 'p') || id.length < 9) return 0
  const s = id.substring(1, 9)
  if (!/^[+-]?[0-9a-zA-Z]+$/.test(s)) return 0
  const ms = parseInt(s, 36)
  if (!Number.isFinite(ms)) return 0
  return ms >= 1_300_000_000_000 && ms <= Date.now() + 86_400_000 ? ms : 0
}

/**
 * 5.4: sorteersleutel op achternaam: "Albert Einstein" → "Einstein Albert", "Vincent van Gogh" → "Gogh Vincent".
 * Tussenvoegsels en achtervoegsels (jr., sr., II) tellen niet mee; een naam van één woord blijft zoals hij is.
 */
const NAME_PARTICLES = new Set(['van', 'de', 'der', 'den', 'het', "'t", 'te', 'ten', 'ter', 'da', 'di', 'du', 'do', 'dos', 'das', 'von', 'zu', 'la', 'le', 'del', 'della', 'des', 'al', 'el', 'bin', 'ibn', 'mac', 'st.'])
const NAME_SUFFIXES = new Set(['jr', 'jr.', 'sr', 'sr.', 'ii', 'iii', 'iv'])
export function surnameKey(name: string): string {
  const w = name.trim().split(/\s+/).filter(x => x.length > 0)
  while (w.length > 1 && NAME_SUFFIXES.has(w[w.length - 1].toLowerCase().replace(/,+$/, ''))) w.pop()
  if (w.length <= 1) return name.trim()
  const rest = w.slice(0, -1).filter(x => !NAME_PARTICLES.has(x.toLowerCase()))
  return (w[w.length - 1] + ' ' + rest.join(' ')).trim()
}
/** 4.9: sorteren in Habits. 5.2: "manual" = eigen volgorde (slepen). */
export const SORTS = ['az', 'za', 'new', 'old', 'manual']
/** 5.4: sorteerkeuzes in Maand: eerst "op kleur", dan dezelfde als in de andere tabbladen. */
export const MONTH_SORTS = ['color', ...SORTS]
/** Briefing 11: zo veel dagen volgorde van Gedaan bewaren. */
export const DONE_ORDER_DAYS = 62
/** Sleutel van een afgevinkte habit in de volgorde van Gedaan. */
export function doneKeyHabit(habitId: string, time: string | null): string { return `h:${habitId}|${time ?? ''}` }
export const BLOCKS = ['timed', 'untimed', 'tasks', 'done']     // 5.8: 'done' = Gedaan, standaard onderaan
/** 4.3/5.6: pastelkleuren voor mappen (hex, zonder #), 19 tinten in regenboogvolgorde. 20 dec (versie 26): frisser (oude tinten: zie FRESH in colors.ts). */
export const PASTELS = ['FFCBC0', 'FFD9B8', 'ECDDCF', 'F8E6BC', 'FFF0A8', 'DCEBC4', 'E4F7A8', 'D6F2BC', 'C6F2D5', 'B9EDDC',
  'BDF2EA', 'C4E4FF', 'C9D4FF', 'D9CEFF', 'DAD6EE', 'E6D3FF', 'FAD2F0', 'FFD3DF', 'E6E3DE']
/** 20 dec (versie 26): de oude tinten blijven geldig (opgeslagen mappen en Android-exports); ze worden frisser getoond. */
export const OLD_PASTELS = ['F6D6DC', 'F8D0C8', 'FADCC6', 'F3E3C3', 'F7EBB5', 'E6F0B8', 'E3E7CC', 'D3ECD9', 'C9ECE6', 'CFE4F4', 'CDD6F4', 'D8D2F4', 'E0D6F2', 'F2D9EC', 'E4E1DC', 'EBD8C8', 'DCEBC5', 'C6E5DA', 'DCD8E6']
export const TASK_MAX = 100
export const NEW_FOLDER = 'folder:new'
/** E (11 dec): gecombineerd filter in Habits en Maand. Binnen categorieën OF, binnen mappen OF, ertussen EN. Leeg = alles. */
export interface HabitFilter { cats: readonly string[]; folders: readonly string[] }
/** Eén categorie (Dag) of een gecombineerd filter (Habits, Maand). */
export type FilterArg = string | HabitFilter
/** Habits: '' = alles, 'active' = ingepland en niet gepauzeerd, 'paused' = in een gepauzeerde categorie. */
export type HabitStatus = '' | 'active' | 'paused'
export function catPass(f: FilterArg, categoryId: string | null): boolean {
  return typeof f === 'string' ? f === ALL || categoryId === f : f.cats.length === 0 || (categoryId != null && f.cats.includes(categoryId))
}
export function folderPass(f: FilterArg, folderId: string | null | undefined): boolean {
  return typeof f === 'string' || f.folders.length === 0 || f.folders.includes(folderId ?? NEW_FOLDER)
}
export function filterOff(f: FilterArg): boolean { return typeof f === 'string' ? f === ALL : f.cats.length === 0 && f.folders.length === 0 }
/** 5.6: tijden vóór 04:00 horen bij de nacht. */
export const NIGHT_END = 4 * 60

/* ---------------- kleine hulpjes ---------------- */

export function sameSet<T>(a: ReadonlySet<T>, b: ReadonlySet<T>): boolean {
  if (a.size !== b.size) return false
  for (const x of a) if (!b.has(x)) return false
  return true
}
export function eqIgnoreCase(a: string, b: string): boolean { return a.toLowerCase() === b.toLowerCase() }
export function distinct<T>(l: readonly T[]): T[] { return [...new Set(l)] }
export function sortedBy<T>(l: readonly T[], key: (x: T) => string): T[] {
  return [...l].sort((a, b) => { const x = key(a), y = key(b); return x < y ? -1 : x > y ? 1 : 0 })
}
export function coerceAtMost(n: number, max: number): number { return n > max ? max : n }
export function coerceIn(n: number, min: number, max: number): number { return n < min ? min : n > max ? max : n }
export function collator(lang: string): Intl.Collator { return new Intl.Collator(I18n.locale(lang), { sensitivity: 'base' }) }
export function removeAll<T>(l: T[], pred: (x: T) => boolean): boolean {
  let changed = false
  for (let i = l.length - 1; i >= 0; i--) if (pred(l[i])) { l.splice(i, 1); changed = true }
  return changed
}
export function removeItem<T>(l: T[], x: T): boolean { const i = l.indexOf(x); if (i < 0) return false; l.splice(i, 1); return true }
export function insertAt<T>(l: T[], i: number, x: T): void { l.splice(i, 0, x) }
export function move<T>(l: T[], from: number, to: number): void { const [x] = l.splice(from, 1); l.splice(to, 0, x) }

export function checkKey(date: string, habitId: string, time: string | null | undefined): string { return `${date}|${habitId}|${time ?? ''}` }

/**
 * 5.6 (één regel voor A2 en A3): een tijdstip dat normaal overdag of 's avonds valt (vanaf 04:00) en voor één dag
 * naar 00:00–03:59 is verschoven, ligt na middernacht en komt dus op de volgende dag te staan.
 */
export function nightCarry(std: string | null | undefined, shown: string | null | undefined): boolean {
  return std != null && shown != null && HM_RE.test(std) && HM_RE.test(shown) && toMin(std) >= NIGHT_END && toMin(shown) < NIGHT_END
}
/** Moment van een regel: de getoonde tijd op zijn eigen dag, of op de dag erna als hij na middernacht is verschoven. */
export function slotEpoch(date: string, std: string, shown: string, zone: string = localZone()): number {
  return zonedEpoch(nightCarry(std, shown) ? addDaysKey(date, 1) : date, shown, zone)
}
export function normTimes(t: Iterable<string | null | undefined>): string[] {
  const l: string[] = []
  for (const x of t) if (x != null && HM_RE.test(x)) l.push(x)
  return distinct(l).sort()
}
/**
 * 5.6: voorstel voor "+ Tijd": een uur na de laatste tijd, maar nooit een tijd die er al is.
 * Is het uur erna bezet of voorbij middernacht, dan het eerstvolgende vrije hele uur (rondom), dan halve uren, enz.
 */
export function suggestNextTime(times: Iterable<string>): string | null {
  const used = new Set<number>(); for (const t of times) used.add(toMin(t))
  if (used.size === 0) return null
  const last = Math.max(...used)
  if (last + 60 < 24 * 60 && !used.has(last + 60)) return hmFromMin(last + 60)
  for (const step of [60, 30, 15, 5, 1]) {
    const start = (Math.floor(last / step) + 1) * step
    for (let k = 0; k < Math.floor(24 * 60 / step); k++) { const m = (start + k * step) % (24 * 60); if (m % step === 0 && !used.has(m)) return hmFromMin(m) }
  }
  return null
}

