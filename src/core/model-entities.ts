/*
 * 20 dec (versie 26, W-14): de klassen van het datamodel (Habit, Person, Task, Folder, Settings …), uit model.ts gehaald.
 * model.ts geeft ze door, dus bestaande imports blijven werken.
 */
import { BG_DEFAULTS } from './backgrounds'
import { trl } from './i18n'
import { ALL_DAYS } from './dates'
import { STD_CATEGORIES, STD_FOLDERS, STD_SORT_KEYS, STD_SHORT_NAMES, stdHabit, stdPerson, StdPerson } from './content'
import { surnameKey, NEW_FOLDER, sortedBy, checkKey, BLOCKS } from './model-base'
/* ---------------- klassen ---------------- */

/** B11 (11 dec): standaardicoon van een categorie. */
export const DEFAULT_CATEGORY_ICON = '🌱'

export class Category {
  readonly id: string
  readonly key: string | null
  customName: string | null
  emoji: string | null
  constructor(id: string, key: string | null, customName: string | null = null, emoji: string | null = null) {
    this.id = id; this.key = key; this.customName = customName; this.emoji = emoji
  }
  /** B11 (11 dec): zonder eigen keuze is het icoon het zaadplantje. */
  /** 14 dec (1.2): zonder emoji leeg; de UI toont dan de smiley met plusje (geen zaadje meer). */
  get icon(): string { return this.emoji != null && this.emoji !== '' ? this.emoji : '' }
  /** Standaardcategorieën wisselen mee met de taal; een zelf gekozen naam blijft in elke taal. */
  name(lang: string): string { return this.customName ?? STD_CATEGORIES.find(c => c[0] === this.key)?.[1].of(lang) ?? '?' }
}

export interface HabitInit {
  key?: string | null; customName?: string | null; times?: string[]; days?: Set<number>; categoryId?: string | null; active?: boolean
  source?: string; legacyIcon?: string | null; legacyEmoji?: string | null; inLibrary?: boolean; folderId?: string | null; goal?: string | null
  startDate?: string | null; below?: boolean; created?: number; origin?: string | null; icon?: string | null; pickedFrom?: string | null; libraryHabitId?: string | null
  onceDates?: string[]; skipDates?: string[]; timeDays?: Record<string, number[]>
}
export class Habit {
  readonly id: string
  /** standaardsuggestie (vertaald) of null */
  key: string | null
  /** eigen naam: wordt niet vertaald */
  customName: string | null
  /** tijdstippen "HH:mm" (gesorteerd); leeg = geen melding. Elk tijdstip = eigen afvinkregel. */
  times: string[]
  days: Set<number>
  categoryId: string | null
  /** actief in de planning (verschijnt in Dag) */
  active: boolean
  /** "standard" | "own" | "person:<id>" */
  source: string
  legacyIcon: string | null
  legacyEmoji: string | null
  /** staat in de bibliotheek (Habits) */
  inLibrary: boolean
  /** map in Habits (alleen overzicht; los van categorieën) */
  folderId: string | null
  /** Doel (optioneel), klein onder de naam */
  goal: string | null
  /** eerste dag in Dag ("yyyy-MM-dd"); null = onbekend (oude data), dan geen grens */
  startDate: string | null
  /** zonder tijdstip: onder het kader met tijden (anders erboven) */
  below: boolean
  /** 4.9: aangemaakt (ms sinds 1970); 0 = standaardhabit of onbekend */
  created: number
  /** 4.9: kopie van deze habit bij een persoon (alleen om de boekjes-knop te tonen) */
  origin: string | null
  /** 5.4: icoon (één emoji) links van de naam in Dag; null = geen icoon */
  icon: string | null
  /** 5.4 (alleen om oude gegevens in te lezen; zie HabitLinks.migrate) */
  pickedFrom: string | null
  /** 5.5: habit bij een persoon: verwijst naar deze habit in de bibliotheek (alleen herkennen, nooit synchroniseren) */
  libraryHabitId: string | null
  /** Vandaag-lijst: eenmalig gepland op deze dagen (plus), los van de vaste weekdagen. */
  onceDates: string[]
  /** Vandaag-lijst: op deze dagen overgeslagen (min), terwijl de vaste weekdagen hem plannen. */
  skipDates: string[]
  /** 19 dec (versie 25): eigen dagen per tijd ("07:00" → [1..5]); ontbreekt een tijd, dan geldt hij op alle dagen van de habit. */
  timeDays: Record<string, number[]>
  constructor(id: string, o: HabitInit = {}) {
    this.id = id
    this.key = o.key ?? null; this.customName = o.customName ?? null; this.times = o.times ?? []; this.days = o.days ?? new Set(ALL_DAYS)
    this.categoryId = o.categoryId ?? null; this.active = o.active ?? false; this.source = o.source ?? 'own'
    this.legacyIcon = o.legacyIcon ?? null; this.legacyEmoji = o.legacyEmoji ?? null; this.inLibrary = o.inLibrary ?? true
    this.folderId = o.folderId ?? null; this.goal = o.goal ?? null; this.startDate = o.startDate ?? null; this.below = o.below ?? false
    this.created = o.created ?? 0; this.origin = o.origin ?? null; this.icon = o.icon ?? null; this.pickedFrom = o.pickedFrom ?? null
    this.libraryHabitId = o.libraryHabitId ?? null
    this.onceDates = [...new Set(o.onceDates ?? [])].sort(); this.skipDates = [...new Set(o.skipDates ?? [])].sort()
    this.timeDays = { ...(o.timeDays ?? {}) }
  }
  /** Eerste tijdstip; zetten vervangt alle tijden door deze ene. */
  get time(): string | null { return this.times[0] ?? null }
  set time(v: string | null) { this.times = v == null ? [] : [v] }
  name(lang: string): string { return this.customName ?? stdHabit(this.key)?.name.of(lang) ?? '' }
  hint(lang: string): string | null { return this.customName == null ? stdHabit(this.key)?.hint.of(lang) ?? null : null }
  copy(): Habit {
    return new Habit(this.id, { key: this.key, customName: this.customName, times: [...this.times], days: new Set(this.days), categoryId: this.categoryId,
      active: this.active, source: this.source, legacyIcon: this.legacyIcon, legacyEmoji: this.legacyEmoji, inLibrary: this.inLibrary, folderId: this.folderId,
      goal: this.goal, startDate: this.startDate, below: this.below, created: this.created, origin: this.origin, icon: this.icon,
      pickedFrom: this.pickedFrom, libraryHabitId: this.libraryHabitId, onceDates: [...this.onceDates], skipDates: [...this.skipDates],
      timeDays: Object.fromEntries(Object.entries(this.timeDays).map(([k, v]) => [k, [...v]])) })
  }
}

/** 5.6.1: een verwijderde habit met zijn laatste instellingen en de personen waar hij bij stond ([links]: persoon-id en plek). */
export class Archived {
  readonly habit: Habit; readonly links: [string, number][]; readonly at: number
  constructor(habit: Habit, links: [string, number][], at: number) { this.habit = habit; this.links = links; this.at = at }
}

/** Afvinking: per datum, met momentopname van naam en categorie (blijft ook als de habit later verandert). */
export class Check {
  readonly habitId: string; readonly date: string; readonly name: string; readonly categoryId: string | null; readonly categoryName: string | null; readonly time: string | null
  constructor(habitId: string, date: string, name: string, categoryId: string | null, categoryName: string | null, time: string | null = null) {
    this.habitId = habitId; this.date = date; this.name = name; this.categoryId = categoryId; this.categoryName = categoryName; this.time = time
  }
  get key(): string { return checkKey(this.date, this.habitId, this.time) }
}

/**
 * Eén regel in Dag. [owner] is alleen gezet bij een regel van gisteren die na middernacht valt (5.6):
 * die staat vandaag in Dag, maar afvinken en de tijd horen bij [owner].
 */
export class Slot {
  readonly habit: Habit; readonly time: string | null; readonly owner: string | null
  constructor(habit: Habit, time: string | null, owner: string | null = null) { this.habit = habit; this.time = time; this.owner = owner }
  get id(): string { return `${this.habit.id}|${this.time ?? ''}` + (this.owner != null ? `|${this.owner}` : '') }
  dateOn(date: string): string { return this.owner ?? date }
}

export class Line {
  readonly time: string; readonly text: string
  constructor(time: string, text: string) { this.time = time; this.text = text }
}

export interface PersonInit { key?: string | null; customName?: string | null; customAbout?: string | null; customLines?: Line[] | null; habitIds?: string[]; customEmoji?: string | null }
export class Person {
  readonly id: string
  /** bekende persoon (vertaalde inhoud) of null */
  key: string | null
  customName: string | null
  customAbout: string | null
  customLines: Line[] | null
  readonly habitIds: string[]
  /** "" = bewust geen icoon; null = standaardicoon */
  customEmoji: string | null
  /** 19 dec (wens van Techpainter): het icoon staat op de kaart in plaats van de avatar (wat je het laatst koos, wint). */
  iconFirst = false
  constructor(id: string, o: PersonInit = {}) {
    this.id = id; this.key = o.key ?? null; this.customName = o.customName ?? null; this.customAbout = o.customAbout ?? null
    this.customLines = o.customLines ?? null; this.habitIds = o.habitIds ?? []; this.customEmoji = o.customEmoji ?? null
  }
  private get std(): StdPerson | undefined { return stdPerson(this.key) }
  name(_lang: string): string { return this.customName ?? this.std?.name ?? '' }
  /** 5.5: sorteersleutel op achternaam. Bekende personen (met hun eigen naam) hebben een vaste sleutel. */
  sortKey(lang: string): string {
    if (this.customName == null) { const k = this.std?.key; if (k != null && k in STD_SORT_KEYS) return STD_SORT_KEYS[k] }
    return surnameKey(this.name(lang))
  }
  /**
   * 13 dec (2.1): naam in de persoonsmodus. Bekende personen: de achternaam; eigen personen: de voornaam (het eerste woord).
   * Hangt af van het soort persoon, niet van hoe de naam is ingevoerd.
   */
  shortName(lang: string): string {
    const full = this.name(lang).trim()
    if (this.key != null) {
      if (this.customName == null && this.key in STD_SHORT_NAMES) return STD_SHORT_NAMES[this.key]
      return surnameKey(full).split(/\s+/)[0] || full
    }
    return full.split(/\s+/)[0] || full
  }
  about(lang: string): string { return this.customAbout ?? this.std?.about.of(lang) ?? '' }
  /** Leeg = smiley met plus (nog geen icoon gekozen). */
  emoji(): string { return this.customEmoji ?? this.std?.emoji ?? '' }
  /** Dagschema, altijd gesorteerd op tijd. Alleen weergave. */
  lines(lang: string): Line[] {
    return sortedBy(this.customLines ?? this.std?.lines.map(([t, x]) => new Line(t, x.of(lang))) ?? [], l => l.time)
  }
}

export class Settings {
  lang = 'nl'
  paused = false
  /** false = Dag staat op tijdstip; true = na de eerste keer slepen geldt de eigen volgorde. */
  customOrder = false
  /** 4.9: sortering in Habits: "az", "za", "new" (standaard), "old" of "manual". */
  sort = 'new'
  /** 4.9: sortering in Inspiratie (personen). */
  personSort = 'new'
  /** Startmappen zijn eenmalig aangemaakt. */
  foldersSeeded = false
  /** 4.9: habits van personen zijn eenmalig losgemaakt van die in Habits. */
  personCopies = false
  /** "auto", "light" of "dark". */
  theme = 'auto'
  /** Niet meer gebruikt sinds 3.4; blijft voor oude exports. */
  looseExpanded = true
  /** Geluid bij afvinken. */
  sound = true
  goalsFromHints = false
  startDates = false
  todayZones = false
  /** 4.0: Taken opengeklapt (standaard open) en Archief opengeklapt (standaard dicht). */
  tasksOpen = true
  /** 4.0: volgorde van de drie blokken in Dag. */
  blocks: string[] = [...BLOCKS]
  blocksSeeded = false
  /** Teller voor de archiefvolgorde van taken. */
  taskSeq = 0
  /** 4.3: groepen in Dag opengeklapt. */
  timedOpen = true
  untimedOpen = true
  /** 4.3: regenboogkleurige voortgangsbalk. */
  rainbow = false
  /** 4.5: quote-blok. */
  quotes = false
  /** 5.5: "compact" of "large". */
  dayView = 'compact'
  /** "hand" of "standard". */
  dayFont = 'hand'                          // 30 dec (wens van Techpainter): bij de eerste keer het handschrift (nieuwe installatie en reset), gelijk aan Android
  /** 5.5: aantal keer dat de app is geopend (uitleg in Dag alleen de eerste 5 openingen). */
  introOpens = 0
  /** 5.6: aantal sleep- of klapacties terwijl de uitleg er stond. */
  introActs = 0
  /** 5.8 (audit G4/G5): tijdstip (ms) van de laatste export; 0 = nog nooit. */
  lastExport = 0
  /** 5.8: tijdstip (ms) waarop de export-herinnering het laatst is weggetikt (of het eerste gebruik); 0 = nog niet gezet. */
  exportNag = 0
  /** 5.5: eigen volgorde in Maand bij "Handmatig" (habit-id's). */
  monthOrder: string[] = []
  /** 5.6: welke kalenders in Maand zijn uitgeklapt. */
  monthOpen: Set<string> = new Set()
  /** Briefing 7: gepauzeerde categorieën (id's). Hun habits staan niet in Dag en sturen geen meldingen; bewaard blijft alles. */
  pausedCategories: Set<string> = new Set()
  migrated55 = false
  /** 5.4: "color" of een van SORTS. */
  monthSort = 'color'
  iconsSeeded = false
  pickedSeeded = false
  /** 5.4: verwijderde standaardpersonen (sleutels). */
  removedPeople: Set<string> = new Set()
  /** 5.6.1: verwijderde standaardhabits (sleutels). */
  removedHabits: Set<string> = new Set()
  /** 5.6.1: groep "Archief" onderaan Maand uitgeklapt. */
  monthArchiveOpen = false
  /** 11 dec: transparantie van kaarten en balkjes (0-60 %) en zichtbaarheid van de achtergrondafbeelding (0-100 %). */
  bgCards: number = BG_DEFAULTS.cards
  bgImage: number = BG_DEFAULTS.image
  /** 12-2026: de inspiratiebibliotheek is eenmalig bijgewerkt (zie Db.migratePeople1226). */
  people1226 = false
  /** fixes v3 (37): de dagen van de beroemde personen zijn eenmalig bijgewerkt uit famous-days.json (zie Db.migrateFamousDays). */
  famousDays1412 = false
}

/** Lettertype van de dagplanning (DayFonts uit Ui.kt; alleen de pure delen). */
export const DayFonts = {
  HAND: 'hand',
  STANDARD: 'standard',
  scale(font: string): number { return font === DayFonts.STANDARD ? 0.76 : 1 },
  /** Oude keuzes ("serif" uit 5.5) worden het standaardlettertype; al het andere: handschrift. */
  /** Een bewaarde keuze blijft; al het andere wordt het standaardlettertype. 30 dec (wens van Techpainter): niets bewaard (een nieuwe gebruiker) = het handschrift. */
  migrate(stored: string | null | undefined): string { return stored == null || stored === '' || stored === DayFonts.HAND ? DayFonts.HAND : DayFonts.STANDARD },
}

/**
 * Taak (4.0): eenmalig, alleen in Dag. Eén record dat van "active" naar "archived" gaat en terug (nooit gekopieerd).
 * [day] = de geplande dag (5.8: mag in de toekomst liggen); [seq] = archiefvolgorde (hoger = later gearchiveerd = bovenaan).
 * 5.8: [dueTime] = optionele tijd "HH:mm" (lokale tijd; null = geen tijd), [doneOn] = dag waarop hij is afgerond (null = niet,
 * of afgerond vóór 5.8). Taken tellen nooit mee als habit en worden niet herhaald.
 */
export class Task {
  readonly id: string; text: string; done: boolean; status: string; day: string; seq: number
  dueTime: string | null; doneOn: string | null
  /** 19 dec (wens van Techpainter): de dag waarop de to-do af moet zijn ("yyyy-MM-dd") of null. */
  deadline: string | null = null
  /** Briefing 13: elke afronding als datum (oplopend, uniek), zoals afvinkingen bij habits. Terugzetten voegt er een toe. */
  completions: string[]
  constructor(id: string, text: string, done: boolean = false, status: string = 'active', day: string = '', seq: number = 0,
    dueTime: string | null = null, doneOn: string | null = null, completions: string[] | null = null) {
    this.id = id; this.text = text; this.done = done; this.status = status; this.day = day; this.seq = seq
    this.dueTime = dueTime; this.doneOn = doneOn
    // oude taken (vóór briefing 13): één afronding op de afrondingsdag, of (zonder doneOn) op de geplande dag
    this.completions = completions != null ? [...new Set(completions)].sort() : done ? [doneOn ?? day].filter(x => x !== '') : []
  }
  get active(): boolean { return this.status === 'active' }
  /** Dag die telt bij opschonen: de afrondingsdag, of (oude taken zonder) de geplande dag. */
  get finishedDay(): string { return this.doneOn ?? this.day }
}

/**
 * Map in Habits: alleen om overzicht te houden. "Ongesorteerd" ([NEW_FOLDER]) is de vaste standaardmap: altijd bovenaan.
 * Let op: het Kotlin-veld `name` heet hier `customName`.
 */
export class Folder {
  readonly id: string
  customName: string | null
  expanded: boolean
  readonly key: string | null
  /** 4.3: pastelkleur (hex "RRGGBB", zie PASTELS) of null. */
  color: string | null
  /** 19 dec (wens van Techpainter): gepauzeerd = de habits in deze map staan tijdelijk niet in Dag. */
  paused = false
  constructor(id: string, customName: string | null = null, expanded: boolean = true, key: string | null = null, color: string | null = null) {
    this.id = id; this.customName = customName; this.expanded = expanded; this.key = key; this.color = color
  }
  get system(): boolean { return this.id === NEW_FOLDER }
  /** Startmappen vertalen mee; een zelf gekozen of hernoemde naam niet. */
  name(lang: string): string {
    return this.system ? trl(lang, 'unsorted') : this.customName ?? STD_FOLDERS.find(f => f.key === this.key)?.name.of(lang) ?? ''
  }
}

/** Regels van Dag in twee habitblokken: zonder tijd (eigen volgorde) en met tijd (op tijd). */
/** D (11 dec): probeer-modus voor één dag. [personId] null = eigen schema; [done] = persoonId -> afgevinkte habit-ids. */
export interface DayOverride { date: string; personId: string | null; done: Record<string, string[]> }

export class TodayParts {
  readonly untimed: Slot[]; readonly timed: Slot[]
  constructor(untimed: Slot[], timed: Slot[]) { this.untimed = untimed; this.timed = timed }
  get all(): Slot[] { return [...this.untimed, ...this.timed] }
}
export class RemovedTask { readonly index: number; readonly task: Task; constructor(index: number, task: Task) { this.index = index; this.task = task } }
export class RemovedCategory {
  readonly index: number; readonly category: Category; readonly habitIds: string[]
  constructor(index: number, category: Category, habitIds: string[]) { this.index = index; this.category = category; this.habitIds = habitIds }
}
/** [linkedFrom]: habits bij personen die op het moment van verwijderen naar deze habit in de bibliotheek verwezen. */
export class Removed {
  readonly index: number; readonly habit: Habit; readonly links: [string, number][]; readonly linkedFrom: string[]
  constructor(index: number, habit: Habit, links: [string, number][], linkedFrom: string[] = []) { this.index = index; this.habit = habit; this.links = links; this.linkedFrom = linkedFrom }
}
export class RemovedPerson { readonly index: number; readonly person: Person; constructor(index: number, person: Person) { this.index = index; this.person = person } }
/** days = helemaal gedaan (alle tijdstippen), partial = een deel van de tijdstippen afgevinkt. */
export class MonthRow {
  readonly habitId: string; readonly name: string; readonly days: Set<number>; readonly partial: Set<number>; readonly archived: boolean
  /** 22 dec: aantal keer afgevinkt deze maand (elk tijdstip telt), en per dag het deel dat af is (1 = alle tijdstippen van die dag). */
  readonly checks: number; readonly credit: Map<number, number>
  constructor(habitId: string, name: string, days: Set<number>, partial: Set<number> = new Set(), archived: boolean = false,
              checks?: number, credit?: Map<number, number>) {
    this.habitId = habitId; this.name = name; this.days = days; this.partial = partial; this.archived = archived
    this.checks = checks ?? days.size
    this.credit = credit ?? new Map([...days].map(d => [d, 1] as [number, number]))
  }
}

