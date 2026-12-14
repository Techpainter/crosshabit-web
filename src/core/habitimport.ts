/*
 * Fixes v3 (45): personen en gewoonten importeren door tekst te plakken.
 * Pure module: alleen strings en lijsten, geen UI- of web-API's, zodat hij later zo naar Kotlin kan.
 * Dagen: 1 = maandag … 7 = zondag (zoals dates.ts). Geen days = elke dag; geen time = geen vaste tijd.
 *
 * Regels voor een gewoonte (zie de briefing, regel 1 t/m 11):
 *  - elke regel is een gewoonte; ";" en een punt gevolgd door een spatie of het regeleinde splitsen ook ("7.30" blijft heel);
 *  - opsommingstekens, nummers, checkboxes en emoji aan het begin vallen weg, van vetgedrukt alleen de tekens ** en __;
 *  - alleen tijden en dagen aan het begin of einde tellen (in elke volgorde, ook meer achter elkaar); een voegwoord ervoor
 *    (at, on, every, each, op, om, elke) en haakjes of komma's eromheen vallen mee weg;
 *  - een losse "Sun"/"Sat" aan het begin telt alleen met ":", "-", "–", "," of een tijd erachter; aan het einde telt een kleine
 *    "sun"/"sat" alleen na on/every/each;
 *  - Nederlands alleen met volle dagnamen, werkdagen, weekend, dagelijks, elke dag, "t/m" en "tot"; geen afkortingen;
 *  - de tekst zelf wordt nooit herschreven of ingekort.
 */

export interface ParsedHabit { text: string; time?: string; days?: number[] }
export interface ParsedPerson { name: string; habits: ParsedHabit[] }
export interface ImportOp { action: 'create' | 'append'; name: string; habits: ParsedHabit[] }

/* ---------------- dagen ---------------- */

const DAY_WORDS: [RegExp, number][] = [
  [/^(mondays?|mon|maandag)$/i, 1], [/^(tuesdays?|tues?|dinsdag)$/i, 2], [/^(wednesdays?|wed|woensdag)$/i, 3],
  [/^(thursdays?|thurs?|thu|donderdag)$/i, 4], [/^(fridays?|fri|vrijdag)$/i, 5], [/^(saturdays?|sat|zaterdag)$/i, 6],
  [/^(sundays?|sun|zondag)$/i, 7],
]
const DAYNAME = '(?:mondays?|mon|tuesdays?|tues?|wednesdays?|wed|thursdays?|thurs?|thu|fridays?|fri|saturdays?|sat|sundays?|sun|' +
  'maandag|dinsdag|woensdag|donderdag|vrijdag|zaterdag|zondag)'
const RANGE_SEP = '(?:\\s*[-–]\\s*|\\s+(?:to|through|t/m|tot en met|tot)\\s+)'
const KEYWORD = '(?:weekdays|weekends?|werkdagen|daily|everyday|every\\s+day|each\\s+day|dagelijks|elke\\s+dag)'
const DAY_ITEM = `(?:${DAYNAME}${RANGE_SEP}${DAYNAME}|${KEYWORD}|${DAYNAME})`
const LIST_SEP = '(?:\\s*[,/&]\\s*|\\s+(?:and|en)\\s+)'
const DAY_EXPR = `${DAY_ITEM}(?:${LIST_SEP}${DAY_ITEM})*`

function dayNum(w: string): number | null {
  for (const [re, n] of DAY_WORDS) if (re.test(w)) return n
  return null
}
const ALL = [1, 2, 3, 4, 5, 6, 7]
/** Dagen van een dagaanduiding (al herkend door DAY_EXPR). */
function daysOf(expr: string): number[] {
  const out = new Set<number>()
  // eerst elk bereik als "-" schrijven: "t/m" en "tot en met" bevatten anders een lijstteken ("/", " en ")
  const items = expr.replace(/\s+(?:t\/m|tot en met|tot|to|through)\s+/gi, '-').split(new RegExp(LIST_SEP, 'i'))
  for (const raw of items) {
    const it = raw.trim().toLowerCase().replace(/\s+/g, ' ')
    if (/^(daily|everyday|every day|each day|dagelijks|elke dag)$/.test(it)) ALL.forEach(d => out.add(d))
    else if (/^(weekdays|werkdagen)$/.test(it)) [1, 2, 3, 4, 5].forEach(d => out.add(d))
    else if (/^weekends?$/.test(it)) [6, 7].forEach(d => out.add(d))
    else {
      const m = new RegExp(`^(${DAYNAME})${RANGE_SEP}(${DAYNAME})$`, 'i').exec(it)
      if (m) {
        const a = dayNum(m[1])!, b = dayNum(m[2])!
        for (let d = a, n = 0; n < 7; d = d % 7 + 1, n++) { out.add(d); if (d === b) break }   // ook rond de week: vr-ma
      } else { const n = dayNum(it); if (n != null) out.add(n) }
    }
  }
  return [...out].sort((x, y) => x - y)
}

/* ---------------- tijden ---------------- */

const TIME_EXPR = '\\d{1,2}(?::\\d{2})?\\s*(?:am|pm)?(?:\\s*(?:[-–]|to|tot)\\s*\\d{1,2}(?::\\d{2})?\\s*(?:am|pm)?)?'
/** "HH:mm" van een tijdaanduiding, of null als het geen tijd is (een kaal getal zonder ":" of am/pm is geen tijd). */
function timeOf(expr: string): string | null {
  const m = /^(\d{1,2})(?::(\d{2}))?\s*(am|pm)?(?:\s*(?:[-–]|to|tot)\s*(\d{1,2})(?::(\d{2}))?\s*(am|pm)?)?$/i.exec(expr.trim())
  if (!m) return null
  const ranged = m[4] != null
  const marked = m[2] != null || m[3] != null || (ranged && (m[5] != null || m[6] != null))
  if (!marked) return null
  let h = Number(m[1]); const min = m[2] != null ? Number(m[2]) : 0
  const ap = (m[3] ?? (ranged ? m[6] : undefined))?.toLowerCase()     // "7-8am": het begin krijgt ook am
  if (ap != null) { if (h < 1 || h > 12) return null; if (ap === 'am') h = h === 12 ? 0 : h; else h = h === 12 ? 12 : h + 12 }
  if (h > 23 || min > 59) return null
  if (ranged) {                                                     // het einde moet ook een geldige tijd zijn
    const h2 = Number(m[4]); const m2 = m[5] != null ? Number(m[5]) : 0
    if (h2 > 24 || m2 > 59) return null
  }
  return `${String(h).padStart(2, '0')}:${String(min).padStart(2, '0')}`
}

/* ---------------- regels ---------------- */

const MARKER = /^\s*(?:[-*•+–·▪◦‣]\s+|\d+[.)]\s+|\[[ xX]\]\s*)/
const EMOJI = /^(?:\p{Extended_Pictographic}|\p{Emoji_Modifier}|\p{Regional_Indicator}|️|‍|⃣)+\s*/u
const CONNECTOR = /\s+(?:at|on|every|each|op|om|elke)$/i

/** Haalt opsommingstekens, nummers, checkboxes en emoji aan het begin weg; [marked] = er stond een opsommingsteken of nummer. */
function stripLead(line: string): { text: string; marked: boolean } {
  let s = line; let marked = false
  for (let i = 0; i < 6; i++) {
    const m = MARKER.exec(s); if (m) { s = s.slice(m[0].length); marked = true; continue }
    const e = EMOJI.exec(s); if (e && e[0].trim() !== '') { s = s.slice(e[0].length); continue }
    break
  }
  return { text: s.trim(), marked }
}
const unbold = (s: string) => s.replace(/\*\*|__/g, '')

interface Tagged { text: string; time?: string; days?: number[]; tagged: boolean }

/** Tijd en dagen aan het begin en einde van één gewoonte (regel 3 t/m 7 en 10). */
function tagLine(input: string): Tagged {
  let s = input.trim(); let time: string | undefined; let days: number[] | undefined; let tagged = false; let cutEnd = false; let cutStart = false
  const addDays = (d: number[]) => { days = [...new Set([...(days ?? []), ...d])].sort((a, b) => a - b) }
  // einde: herhaal zolang er een tijd of dag achteraan staat
  for (let guard = 0; guard < 8; guard++) {
    const t = new RegExp(`(^|[\\s,(])(${TIME_EXPR})[\\s,.)]*$`, 'i').exec(s)
    if (t && timeOf(t[2]) != null) {
      time = timeOf(t[2])!; s = s.slice(0, t.index + t[1].length); tagged = true; cutEnd = true
      s = s.replace(/[\s,(]+$/, ''); s = s.replace(CONNECTOR, ''); continue
    }
    const d = new RegExp(`(^|[\\s,(])(${DAY_EXPR})[\\s,.)]*$`, 'i').exec(s)
    if (d) {
      const before = s.slice(0, d.index + d[1].length)
      if (/^(sun|sat)$/.test(d[2]) && !/(?:^|\s)(?:on|every|each)\s*$/i.test(before)) break        // "Walk in the sun"
      addDays(daysOf(d[2])); s = before.replace(/[\s,(]+$/, ''); s = s.replace(CONNECTOR, ''); tagged = true; cutEnd = true; continue
    }
    break
  }
  // begin: een tijd gevolgd door een scheidingsteken of spatie; dagen alleen met ":", "-", "–", "," of een tijd erachter
  for (let guard = 0; guard < 8; guard++) {
    const t = new RegExp(`^(${TIME_EXPR})(?:\\s*[:\\-–,]\\s*|\\s+|$)`, 'i').exec(s)
    if (t && timeOf(t[1]) != null) { time = time ?? timeOf(t[1])!; s = s.slice(t[0].length); tagged = true; cutStart = true; continue }
    const d = new RegExp(`^(${DAY_EXPR})(\\s*[:\\-–,]\\s*|\\s+(?=${TIME_EXPR}(?:\\s|$|[:\\-–,])))`, 'i').exec(s)
    if (d) { addDays(daysOf(d[1])); s = s.slice(d[0].length); tagged = true; cutStart = true; continue }
    break
  }
  // haakjes, komma's en streepjes vallen alleen weg aan de kant waar een tijd of dag is weggehaald ("Morning routine:" blijft zo)
  let text = s.trim()
  if (cutEnd) text = text.replace(/[\s,;:\-–(]+$/, '')
  if (cutStart) text = text.replace(/^[\s,;:\-–)]+/, '')
  text = text.trim()
  if (text === '') return { text: input.trim(), tagged: false }     // nooit een gewoonte weglaten (regel 8)
  return { text, time, days: days == null || days.length === 7 ? undefined : days, tagged }
}

/** Splitst een regel in zinnen: ";" en een punt gevolgd door een spatie of het einde (regel 1). */
function sentences(s: string): string[] {
  return s.split(/;|\.(?=\s|$)/).map(x => x.trim()).filter(x => x !== '')
}

const toHabit = (t: Tagged): ParsedHabit => ({ text: t.text, ...(t.time != null ? { time: t.time } : {}), ...(t.days != null ? { days: t.days } : {}) })

/** Eén regel als gewoonte(n), zonder kopjes over te slaan (de Habits-tab bij één regel). */
export function parseHabitLine(line: string): ParsedHabit[] {
  const lead = stripLead(line); const body = unbold(lead.text)
  return sentences(body).map(x => toHabit(tagLine(x)))
}

/* ---------------- kopjes (P1) ---------------- */

interface Line { raw: string; text: string; marked: boolean; heading: boolean; name: string; edge: boolean }

function analyse(lines: string[]): Line[] {
  const rows = lines.map(raw => {
    const lead = stripLead(raw)
    const t = lead.text
    const plain = unbold(t).trim()
    const edge = plain !== '' && tagLine(plain.replace(/:$/, '')).tagged
    return { raw, text: t, marked: lead.marked, heading: false, name: '', edge }
  }).filter(r => r.text !== '')
  rows.forEach((r, i) => {
    const t = r.text; const next = rows[i + 1]
    const hash = /^#+\s*/.test(t)
    const colon = /:\s*$/.test(t)
    const bm = /^(\*\*|__)(.+)\1$/.exec(t)
    const bold = !r.marked && bm != null && !/\*\*|__/.test(bm[2])      // helemaal vetgedrukt, niet "**Wake up** 06:30"
    const before = !r.marked && !r.edge && !hash && !colon && next != null && next.marked
    r.heading = hash || colon || bold || before
    if (r.heading) r.name = unbold(t.replace(/^#+\s*/, '')).replace(/\s*:\s*$/, '').trim()
  })
  return rows
}

/** Gewoonten uit een tekst (Habits-tab): kopjes worden overgeslagen en geteld. */
export function scanHabitImport(text: string): { habits: ParsedHabit[]; skipped: number } {
  const rows = analyse(text.split(/\r?\n/))
  const habits: ParsedHabit[] = []; let skipped = 0
  for (const r of rows) {
    if (r.heading) { skipped++; continue }
    habits.push(...sentences(unbold(r.text)).map(x => toHabit(tagLine(x))))
  }
  return { habits, skipped }
}
export function parseHabitImport(text: string): ParsedHabit[] { return scanHabitImport(text).habits }

/* ---------------- personen (P1 t/m P7) ---------------- */

const key = (s: string) => s.trim().toLowerCase()

export function parsePersonImport(text: string): { persons: ParsedPerson[] } | { error: 'name_required' } {
  const rows = analyse(text.split(/\r?\n/))
  if (rows.length === 0) return { persons: [] }
  const out: ParsedPerson[] = []
  const habitsOf = (r: Line) => sentences(unbold(r.text)).map(x => toHabit(tagLine(x)))
  let i = 0
  // P4: regels vóór het eerste kopje; de eerste is de naam als hij geen opsommingsteken, tijd of dag heeft
  if (!rows[0].heading) {
    const first = rows[0]
    if (first.marked || first.edge) return { error: 'name_required' }
    const p: ParsedPerson = { name: unbold(first.text).replace(/\s*:\s*$/, '').trim(), habits: [] }
    i = 1
    while (i < rows.length && !rows[i].heading) { p.habits.push(...habitsOf(rows[i])); i++ }
    out.push(p)
  }
  for (; i < rows.length; i++) {
    const r = rows[i]
    if (r.heading) out.push({ name: r.name, habits: [] })
    else out[out.length - 1].habits.push(...habitsOf(r))
  }
  // P7: dezelfde naam twee keer in de tekst: samen op de plek van de eerste
  const merged: ParsedPerson[] = []
  for (const p of out) {
    const same = merged.find(m => key(m.name) === key(p.name))
    if (same) same.habits.push(...p.habits); else merged.push({ name: p.name, habits: [...p.habits] })
  }
  return { persons: merged.filter(p => p.name !== '') }
}

/** P7: per persoon nieuw (create) of bij een bestaande persoon (append, met de bestaande naam). */
export function planImport(existingNames: string[], persons: ParsedPerson[]): ImportOp[] {
  return persons.map(p => {
    const hit = existingNames.find(n => key(n) === key(p.name))
    return hit != null ? { action: 'append' as const, name: hit, habits: p.habits } : { action: 'create' as const, name: p.name, habits: p.habits }
  })
}

/** Meer dan één regel = import (P5); één regel = gewoon zoeken en toevoegen. */
export function isMultiLine(text: string): boolean { return /\r?\n/.test(text) }
