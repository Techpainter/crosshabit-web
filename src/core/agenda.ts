/*
 * 19 dec (wens van Techpainter): afspraken uit een agendabestand (.ics, RFC 5545) alleen lezen, om ze in Dag tussen de geplande habits te tonen.
 * Een website kan je agenda niet zelf lezen; je importeert een bestand en importeert opnieuw om bij te werken. Alles blijft op het
 * apparaat en gaat niet mee in de export. Herhalingen: dagelijks, wekelijks (met dagen), maandelijks (dag van de maand of "2e dinsdag"),
 * jaarlijks; met INTERVAL, COUNT, UNTIL, EXDATE en losse wijzigingen (RECURRENCE-ID). Tijden met TZID of in UTC worden omgezet naar de
 * tijdzone van het toestel; "zwevende" tijden blijven zoals ze zijn.
 */
import { addDaysKey, dayKey, hmOf, localZone, weekday, zonedEpoch } from './dates'

export interface AgRule { f: 'D' | 'W' | 'M' | 'Y'; i: number; c?: number; u?: string; by?: [number, number][] }
/** Eén afspraak, met begin in de eigen tijdzone ([zone] '' = zwevend, de tijd van het toestel). */
export interface AgEvent {
  uid: string; title: string; loc: string; allDay: boolean
  /** 19 dec (versie 25): notities (DESCRIPTION), opgeschoond: zonder vergaderlinks, hoogstens twee regels. */
  notes?: string
  date: string; hm: string; zone: string; dur: number
  rule: AgRule | null; ex: string[]
}
/** Afspraak op één dag, zoals Dag hem toont (tijden in de tijdzone van het toestel). */
export interface AgItem { key: string; title: string; loc: string; allDay: boolean; start: string; end: string; notes?: string }

const DAYS = ['MO', 'TU', 'WE', 'TH', 'FR', 'SA', 'SU']
const MAX_EVENTS = 3000

/** Regels samenvoegen (een regel die met een spatie of tab begint hoort bij de vorige) en splitsen in naam, parameters en waarde. */
function lines(text: string): { name: string; params: Record<string, string>; value: string }[] {
  const raw = text.replace(/\r\n?/g, '\n').split('\n')
  const joined: string[] = []
  for (const l of raw) { if ((l.startsWith(' ') || l.startsWith('\t')) && joined.length > 0) joined[joined.length - 1] += l.slice(1); else joined.push(l) }
  return joined.filter(l => l.trim() !== '').map(l => {
    const c = l.indexOf(':'); const head = c < 0 ? l : l.slice(0, c); const value = c < 0 ? '' : l.slice(c + 1)
    const [name, ...ps] = head.split(';'); const params: Record<string, string> = {}
    for (const p of ps) { const e = p.indexOf('='); if (e > 0) params[p.slice(0, e).toUpperCase()] = p.slice(e + 1).replace(/^"|"$/g, '') }
    return { name: name.toUpperCase(), params, value }
  })
}
function unescape(v: string): string { return v.replace(/\\n/gi, ' ').replace(/\\([,;\\])/g, '$1').trim() }
function validZone(z: string): boolean { try { new Intl.DateTimeFormat('en', { timeZone: z }); return true } catch { return false } }

/** Een datum of datum-tijd uit het bestand, omgezet naar datum en tijd in [zone] (of zwevend). */
function when(value: string, params: Record<string, string>): { date: string; hm: string; zone: string; allDay: boolean } | null {
  const m = /^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})?(Z)?)?$/.exec(value.trim()); if (!m) return null
  const date = `${m[1]}-${m[2]}-${m[3]}`
  if (m[4] == null || params.VALUE === 'DATE') return { date, hm: '00:00', zone: '', allDay: true }
  const hm = `${m[4]}:${m[5]}`
  if (m[7] === 'Z') return { date, hm, zone: 'UTC', allDay: false }
  const tz = params.TZID
  return { date, hm, zone: tz != null && validZone(tz) ? tz : '', allDay: false }
}
const epochOf = (date: string, hm: string, zone: string) => zonedEpoch(date, hm, zone === '' ? localZone() : zone)

function duration(v: string): number {
  const m = /^([+-])?P(?:(\d+)W)?(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?)?$/.exec(v.trim()); if (!m) return 0
  return ((+(m[2] ?? 0)) * 7 * 1440) + (+(m[3] ?? 0)) * 1440 + (+(m[4] ?? 0)) * 60 + (+(m[5] ?? 0))
}

function rule(v: string, zone: string): AgRule | null {
  const p: Record<string, string> = {}
  for (const part of v.split(';')) { const e = part.indexOf('='); if (e > 0) p[part.slice(0, e).toUpperCase()] = part.slice(e + 1).toUpperCase() }
  const f = ({ DAILY: 'D', WEEKLY: 'W', MONTHLY: 'M', YEARLY: 'Y' } as const)[p.FREQ as 'DAILY']; if (f == null) return null
  const r: AgRule = { f, i: Math.max(1, parseInt(p.INTERVAL ?? '1', 10) || 1) }
  if (p.COUNT) r.c = Math.max(1, parseInt(p.COUNT, 10) || 1)
  if (p.UNTIL) { const u = when(p.UNTIL, {}); if (u) r.u = u.zone === 'UTC' && zone !== 'UTC' ? dayKey(epochOf(u.date, u.hm, 'UTC'), zone === '' ? localZone() : zone) : u.date }
  if (p.BYDAY) {
    const by = p.BYDAY.split(',').flatMap(x => { const mm = /^([+-]?\d)?(MO|TU|WE|TH|FR|SA|SU)$/.exec(x.trim()); return mm ? [[mm[1] ? parseInt(mm[1], 10) : 0, DAYS.indexOf(mm[2]) + 1] as [number, number]] : [] })
    if (by.length > 0) r.by = by
  }
  return r
}

/** Leest een agendabestand. Afgezegde afspraken vallen weg; losse wijzigingen vervangen die ene keer van de reeks. */
export function parseIcs(text: string): AgEvent[] {
  const out: AgEvent[] = []; const overrides: { uid: string; date: string; ev: AgEvent | null }[] = []
  let cur: Record<string, { params: Record<string, string>; value: string }[]> | null = null
  for (const l of lines(text)) {
    if (l.name === 'BEGIN' && l.value.toUpperCase() === 'VEVENT') { cur = {}; continue }
    if (l.name === 'END' && l.value.toUpperCase() === 'VEVENT') {
      const c = cur; cur = null; if (c == null) continue
      const one = (k: string) => c[k]?.[0]
      const s = one('DTSTART'); const start = s ? when(s.value, s.params) : null; if (!start) continue
      const uid = one('UID')?.value.trim() ?? ''
      const cancelled = (one('STATUS')?.value ?? '').toUpperCase() === 'CANCELLED'
      let dur = 0
      const e = one('DTEND'); const end = e ? when(e.value, e.params) : null
      if (end) dur = start.allDay ? Math.round((Date.UTC(+end.date.slice(0, 4), +end.date.slice(5, 7) - 1, +end.date.slice(8)) - Date.UTC(+start.date.slice(0, 4), +start.date.slice(5, 7) - 1, +start.date.slice(8))) / 60000)
        : Math.round((epochOf(end.date, end.hm, end.zone) - epochOf(start.date, start.hm, start.zone)) / 60000)
      else if (one('DURATION')) dur = duration(one('DURATION')!.value)
      else dur = start.allDay ? 1440 : 0
      const ex = (c.EXDATE ?? []).flatMap(x => x.value.split(',').flatMap(v => {
        const w = when(v, x.params); if (!w) return []
        return [w.zone === 'UTC' && start.zone !== 'UTC' ? dayKey(epochOf(w.date, w.hm, 'UTC'), start.zone === '' ? localZone() : start.zone) : w.date]
      }))
      const rr = one('RRULE')
      const ev: AgEvent = { uid, title: unescape(one('SUMMARY')?.value ?? ''), loc: unescape(one('LOCATION')?.value ?? ''), notes: cleanNotes(unescape(one('DESCRIPTION')?.value ?? '')) || undefined, allDay: start.allDay,
        date: start.date, hm: start.hm, zone: start.zone, dur: Math.max(0, dur), rule: rr ? rule(rr.value, start.zone) : null, ex }
      const rid = one('RECURRENCE-ID')
      if (rid) { const w = when(rid.value, rid.params); if (w) overrides.push({ uid, date: w.zone === 'UTC' && start.zone !== 'UTC' ? dayKey(epochOf(w.date, w.hm, 'UTC'), start.zone === '' ? localZone() : start.zone) : w.date, ev: cancelled ? null : { ...ev, rule: null } }); continue }
      if (!cancelled) out.push(ev)
      continue
    }
    if (cur != null) (cur[l.name] ??= []).push({ params: l.params, value: l.value })
  }
  for (const o of overrides) {
    const master = out.find(x => x.uid === o.uid && x.rule != null); if (master && !master.ex.includes(o.date)) master.ex.push(o.date)
    if (o.ev) out.push(o.ev)
  }
  return out
}

const daysBetween = (a: string, b: string) => Math.round((Date.UTC(+b.slice(0, 4), +b.slice(5, 7) - 1, +b.slice(8)) - Date.UTC(+a.slice(0, 4), +a.slice(5, 7) - 1, +a.slice(8))) / 86400000)
const monthsBetween = (a: string, b: string) => (+b.slice(0, 4) - +a.slice(0, 4)) * 12 + (+b.slice(5, 7) - +a.slice(5, 7))

/** Valt een herhaling (zonder COUNT, EXDATE en UNTIL) op deze datum? Datums in de tijdzone van de afspraak. */
function matches(ev: AgEvent, r: AgRule, k: string): boolean {
  const diff = daysBetween(ev.date, k); if (diff < 0) return false
  const wd = weekday(k)
  switch (r.f) {
    case 'D': return diff % r.i === 0
    case 'W': {
      const days = r.by ? r.by.map(([, d]) => d) : [weekday(ev.date)]
      if (!days.includes(wd)) return false
      const weekStart = addDaysKey(ev.date, -(weekday(ev.date) - 1))
      return Math.floor(daysBetween(weekStart, k) / 7) % r.i === 0
    }
    case 'M': {
      if (monthsBetween(ev.date, k) % r.i !== 0) return false
      if (r.by && r.by.some(([n]) => n !== 0)) {
        const dom = +k.slice(8); const dim = new Date(Date.UTC(+k.slice(0, 4), +k.slice(5, 7), 0)).getUTCDate()
        return r.by.some(([n, d]) => d === wd && (n > 0 ? Math.ceil(dom / 7) === n : n < 0 ? Math.ceil((dim - dom + 1) / 7) === -n : true))
      }
      return k.slice(8) === ev.date.slice(8)
    }
    case 'Y': return k.slice(5) === ev.date.slice(5) && (+k.slice(0, 4) - +ev.date.slice(0, 4)) % r.i === 0
  }
}
/** Begint de afspraak op datum [k] (in zijn eigen tijdzone)? */
export function occursOn(ev: AgEvent, k: string): boolean {
  const r = ev.rule
  if (r == null) return k === ev.date
  if (k < ev.date || (r.u != null && k > r.u) || ev.ex.includes(k) || !matches(ev, r, k)) return false
  if (r.c != null) {                                                       // COUNT: tel de keren vanaf het begin (EXDATE telt mee)
    let n = 0; let d = ev.date
    for (let guard = 0; guard < 40000 && d <= k; guard++, d = addDaysKey(d, 1)) { if (matches(ev, r, d)) { n++; if (n > r.c) return false } }
  }
  return true
}

/** De afspraken van één dag in de tijdzone [zone] van het toestel: eerst de hele dagen, daarna op begintijd. */
export function itemsOn(events: readonly AgEvent[], date: string, zone: string = localZone()): AgItem[] {
  const all: AgItem[] = []; const timed: AgItem[] = []
  for (const ev of events) {
    if (ev.allDay) {
      const span = Math.max(1, Math.round(ev.dur / 1440))
      for (let back = 0; back < Math.min(span, 60); back++) {
        if (occursOn(ev, addDaysKey(date, -back))) { all.push({ key: `${ev.uid}|${date}|d`, title: ev.title, loc: ev.loc, notes: ev.notes, allDay: true, start: '', end: '' }); break }
      }
      continue
    }
    for (const k of [addDaysKey(date, -1), date, addDaysKey(date, 1)]) {
      if (!occursOn(ev, k)) continue
      const s = epochOf(k, ev.hm, ev.zone === '' ? zone : ev.zone); if (dayKey(s, zone) !== date) continue
      const e = s + ev.dur * 60000
      timed.push({ key: `${ev.uid}|${k}|${ev.hm}`, title: ev.title, loc: ev.loc, notes: ev.notes, allDay: false, start: hmOf(s, zone), end: ev.dur > 0 && dayKey(e, zone) === date ? hmOf(e, zone) : '' })
    }
  }
  return [...all, ...timed.sort((a, b) => a.start.localeCompare(b.start))]
}

/** Houdt alleen wat nog kan voorkomen (niets dat al langer dan 60 dagen voorbij is), hoogstens [MAX_EVENTS]. */
export function keepRelevant(events: readonly AgEvent[], today: string): AgEvent[] {
  const from = addDaysKey(today, -60)
  return events.filter(ev => ev.rule == null ? addDaysKey(ev.date, Math.ceil(ev.dur / 1440)) >= from : ev.rule.u == null || ev.rule.u >= from)
    .slice(0, MAX_EVENTS)
}

/**
 * 19 dec (versie 25): notities van een afspraak voor de melding: regels met links of vergaderteksten (Teams, Zoom, Meet, inbellen) vallen weg,
 * lege regels ook; hoogstens twee regels en 160 tekens. Leeg = geen notities.
 */
export function cleanNotes(raw: string): string {
  const junk = /(https?:\/\/|www\.|teams\.microsoft|zoom\.us|meet\.google|microsoft teams|join (the )?meeting|deelnemen aan|meeting id|vergadering-id|passcode|wachtwoord:|dial[- ]in|inbellen|^[-_=*~]{3,}$)/i
  const lines = raw.split(/\r?\n/).map(l => l.trim()).filter(l => l !== '' && !junk.test(l))
  const out = lines.slice(0, 2).join('\n')
  return out.length > 160 ? out.slice(0, 159).trimEnd() + '…' : out
}
