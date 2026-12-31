/**
 * 11 dec: achtergrondafbeelding achter de hele app, alleen zolang "Leef vandaag als" aan staat voor een persoon met een beeld:
 * een bekende persoon wisselt elke 10 minuten van beeld (18 dec), een eigen persoon toont zijn foto van het dagdeel. Twee gestapelde lagen: de nieuwe
 * laag vervaagt in 2,5 s over de oude (zonder flits); bij "Verminder beweging" wisselt hij meteen.
 * De zichtbaarheid (instelling "Achtergrondafbeelding") werkt alleen op deze laag, nooit op de inhoud.
 */
import type { JSX } from 'preact'
import { useEffect, useRef, useState } from 'preact/hooks'
import { AppStore, Ui } from '../state'
import { today } from '../core/dates'
import { signal } from '@preact/signals'
import { chosenIndex, famousImages, isWide, isPinned, tapChoice, minuteOfDay, pickFamous, rotationAt, BG_ROTATE_MIN, POS_CENTER, slotAt, type BgChoice, type BgPick } from '../core/backgrounds'
import { bgSetOf, ownBg } from '../core/personbg'
import type { FamousBg } from '../core/famous-bg'
import type { Pal } from '../core/colors'
import type { Person } from '../core/model'
import { alpha, reducedMotion } from './theme'
import { OvClock } from './persona'

export const BG_FADE_MS = 2500
export const BG_OUT_MS = 800
/** 14 dec (9.1): bij het wisselen tussen Leef-als en eigen dag vervaagt de achtergrond in 800 ms (anders, bij een nieuw dagdeel, in 2,5 s). */
export const BG_SWITCH_MS = 700
/** 30 dec (Techpainter, gelijk aan Android): onder deze helderheid van de foto (licht thema) worden grijze teksten op de foto wit */
export const DARK_PAGE = 0.64
/** 30 dec: boven deze helderheid (donker thema) worden lichte teksten op de foto bijna zwart */
export const LIGHT_PAGE = 0.58

/**
 * Minuut van de dag: één gedeelde klok voor de achtergrond en de persoonskaart, die precies op de minuut tikt (19 dec: twee losse klokjes
 * liepen tot een minuut uit elkaar, waardoor de groene rand om een ander beeld stond dan de achtergrond). Loopt alleen zolang de app zichtbaar is.
 */
const minuteNow = signal(minuteOfDay())
let minuteTimer: ReturnType<typeof setTimeout> | null = null
let minuteUsers = 0
function nextMinute(): void {
  const d = new Date(); const ms = 60_000 - (d.getSeconds() * 1000 + d.getMilliseconds()) + 50
  minuteTimer = setTimeout(() => { minuteNow.value = minuteOfDay(); nextMinute() }, ms)
}
function minuteVis(): void {
  if (document.visibilityState === 'visible') { if (minuteTimer == null) { minuteNow.value = minuteOfDay(); nextMinute() } }
  else if (minuteTimer != null) { clearTimeout(minuteTimer); minuteTimer = null }
}
export function useMinute(): number {
  useEffect(() => {
    if (minuteUsers++ === 0) { document.addEventListener('visibilitychange', minuteVis); minuteVis() }
    return () => { if (--minuteUsers === 0) { document.removeEventListener('visibilitychange', minuteVis); if (minuteTimer != null) { clearTimeout(minuteTimer); minuteTimer = null } } }
  }, [])
  return minuteNow.value
}

/** Het dagdeel (voor eigen personen), afgeleid van de minuut. */
export function useSlot(): number {
  return slotOfMinute(useMinute())
}

/** Schermmaat (voor telefoon- of tabletvariant). */
export function useScreen(): [number, number] {
  const [s, setS] = useState<[number, number]>(() => [window.innerWidth, window.innerHeight])
  useEffect(() => { const on = () => setS([window.innerWidth, window.innerHeight]); window.addEventListener('resize', on); return () => window.removeEventListener('resize', on) }, [])
  return s
}

/** 18 dec: het beeld dat je zelf koos in de persoonskaart. Een vastgezet beeld wordt bewaard (los van je gegevens en de export) tot middernacht. */
const PIN_KEY = 'crosshabit-achtergrond-vast'
function loadPin(): BgChoice | null {
  try { const c = JSON.parse(localStorage.getItem(PIN_KEY) ?? 'null') as BgChoice | null; return c != null && c.pinned === true && Date.now() < c.until ? c : null } catch { return null }
}
export const bgChoice = signal<BgChoice | null>(loadPin())
/** Tik op beeld [i] uit de rij van bekende persoon [key] ([nowI] is het huidige, [n] beelden): kiezen, vastzetten of losmaken. */
export function tapBg(key: string, i: number, nowI: number, n: number): void {
  const c = tapChoice(bgChoice.value, key, isWide(window.innerWidth, window.innerHeight), i, nowI, n)
  bgChoice.value = c
  try { if (c?.pinned === true) localStorage.setItem(PIN_KEY, JSON.stringify(c)); else localStorage.removeItem(PIN_KEY) } catch { /* geen opslag: alleen in het geheugen */ }
}
/** Staat er voor [key] op dit scherm een beeld vast? */
/** 19 dec (Rik): Standaardinhoud herstellen zet gekozen en vastgezette beelden terug naar wisselen op de klok. */
export function clearBgChoice(): void { bgChoice.value = null; try { localStorage.removeItem(PIN_KEY) } catch { /* geen opslag */ } }
export function pinnedFor(key: string | null | undefined, w: number, h: number, n: number): boolean { return isPinned(bgChoice.value, key, isWide(w, h), n) }
/** Plek van het gekozen beeld voor [key] op dit scherm, of -1. */
export function chosenFor(key: string | null | undefined, w: number, h: number, n: number): number { return chosenIndex(bgChoice.value, key, isWide(w, h), n) }

/*
 * 31 dec (wens van Techpainter, gelijk aan Android): bij een bekend persoon staan de meegeleverde foto's in de vier vakjes van Persoon bewerken.
 * Een eigen foto in een vakje gaat voor; een meegeleverde foto weghalen bewaart dat op dit apparaat (localStorage, niet in de export).
 */
const HIDDEN_KEY = 'crosshabit-achtergrond-weg'
function loadHidden(): string[] { try { const a = JSON.parse(localStorage.getItem(HIDDEN_KEY) ?? '[]') as unknown; return Array.isArray(a) ? a.filter((x): x is string => typeof x === 'string') : [] } catch { return [] } }
export const bgHidden = signal<string[]>(loadHidden())
/** Is de meegeleverde foto in vakje [slot] van bekend persoon [key] weggehaald? */
export function isBgHidden(key: string, slot: number): boolean { return bgHidden.value.includes(key + ':' + slot) }
/** Per vakje weghalen (true) of terugzetten (false). */
export function setBgHidden(key: string, changes: Record<number, boolean>): void {
  const now = new Set(bgHidden.peek())
  for (const [k, on] of Object.entries(changes)) { const id = key + ':' + k; if (on) now.add(id); else now.delete(id) }
  bgHidden.value = [...now]
  try { if (now.size === 0) localStorage.removeItem(HIDDEN_KEY); else localStorage.setItem(HIDDEN_KEY, JSON.stringify([...now])) } catch { /* alleen in het geheugen */ }
}
/** Reset en Standaardinhoud herstellen: alle meegeleverde foto's weer terug. */
export function clearBgHidden(): void { bgHidden.value = []; try { localStorage.removeItem(HIDDEN_KEY) } catch { /* geen opslag */ } }
/** Aantal meegeleverde foto's van een bekend persoon (hoogstens vier vakjes). */
export function famousCount(fam: FamousBg): number { return Math.min(4, Math.max(fam.l.length, fam.p.length)) }

/** Eén beeld in de rij van een persoon: een meegeleverde foto (plek [fam]) of een eigen foto (vakje [own]). */
export type RowItem = { fam: number } | { own: number }
/** De beelden van deze persoon in vaste volgorde: per vakje de eigen foto, anders (bij een bekend persoon) de meegeleverde, tenzij weggehaald. */
export function personRow(p: Person, w: number, h: number): RowItem[] {
  void bgHidden.value
  const own = ownSlots(p.id, w, h); const fam = famousImages(p.key)
  if (fam == null || p.key == null) return own.map(k => ({ own: k }))
  const set = bgSetOf(p.id, p.id); const n = famousCount(fam); const out: RowItem[] = []
  for (let k = 0; k < MOMENTS_N; k++) {
    if (set?.slots[k] != null) { if (own.includes(k)) out.push({ own: k }) }
    else if (k < n && !isBgHidden(p.key, k)) out.push({ fam: k })
  }
  return out
}
const MOMENTS_N = 4
/** Het beeld voor [item] van persoon [p] op dit scherm. */
export function rowPick(p: Person, item: RowItem, w: number, h: number): BgPick | null {
  if ('fam' in item) { const fam = famousImages(p.key); return fam == null ? null : pickFamous(fam, 0, w, h, window.devicePixelRatio || 1, item.fam) }
  return own(ownBg(p.id, item.own, w, h, p.id))
}
/** Welke plek in de rij nu aan de beurt is (zelf gekozen, anders op de klok), of -1. */
export function rowIndexNow(p: Person, row: RowItem[], minute: number, w: number, h: number): number {
  if (row.length === 0) return -1
  const chosen = chosenFor(p.key ?? p.id, w, h, row.length)
  return chosen >= 0 ? chosen : rotationAt(minute, row.length)
}

/** Beeld voor deze persoon nu (zelf gekozen, anders het beeld van deze 10 minuten), of null. */
export function personBg(p: Person | null, minute: number, w: number, h: number): BgPick | null {
  if (p == null) return null
  // 19 dec (versie 25): eigen foto's wisselen net als bij bekende personen elke 10 minuten op de klok, en zijn te kiezen en vast te zetten
  // 31 dec: bij een bekend persoon één rij van vier vakjes: meegeleverde foto's en eigen foto's samen
  const row = personRow(p, w, h); const i = rowIndexNow(p, row, minute, w, h)
  return i < 0 ? null : rowPick(p, row[i], w, h)
}
/** Dagdelen (0–3) waarvoor een eigen persoon een foto heeft, in volgorde. */
export function ownSlots(owner: string, w: number, h: number): number[] {
  // 19 dec (versie 25): dezelfde foto in meer vakjes ("één foto voor alle") telt één keer
  const set = bgSetOf(owner, owner); const seen = new Set<string>()
  return [0, 1, 2, 3].filter(k => { const s = set?.slots[k]; if (s == null || seen.has(s.bron) || ownBg(owner, k, w, h, owner) == null) return false; seen.add(s.bron); return true })
}
const own = (src: string | null): BgPick | null => (src == null ? null : { src, pos: POS_CENTER })
const slotOfMinute = (m: number): number => slotAt(`${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`)
/** 14 dec (D5, 6.3): eigenaar van de app-achtergrond uit Instellingen (één foto, staand en liggend kader). */
export const APP_BG = 'app'

/**
 * De bron van de achtergrond nu (of null als er geen is). Volgorde: persoon die je vandaag bent (met beeld voor dit moment),
 * dan de app-achtergrond uit Instellingen, anders geen.
 */
export function useBgSource(): BgPick | null {
  const db = AppStore.db; void Ui.clock
  const minute = useMinute(); const [w, h] = useScreen()
  const p = db.overridePerson(today())
  // 18 dec: het volgende beeld van een bekende persoon wordt in de laatste minuut alvast geladen, zodat het wisselen niet hapert
  useEffect(() => {
    const fam = famousImages(p?.key); if (fam == null || minute % BG_ROTATE_MIN !== BG_ROTATE_MIN - 1) return
    const next = pickFamous(fam, minute + 1, w, h, window.devicePixelRatio || 1); if (next != null) new Image().src = next.src
  }, [minute, p?.key, w, h])
  return personBg(p, minute, w, h) ?? own(ownBg(APP_BG, 0, w, h))
}

/**
 * 31 dec (Techpainter, gelijk aan Android): hoe ver de foto nu te zien is (0..1). De kaarten worden in hetzelfde tempo als de foto dicht of
 * doorzichtig, zonder abrupt laatste stukje (in stapjes van 5 %, zodat de pagina niet elk beeld opnieuw opbouwt).
 */
export const bgShown = signal(0)
let shownAnim = 0
function animateShown(to: number, ms: number): void {
  cancelAnimationFrame(shownAnim)
  const from = bgShown.peek(); if (ms <= 0 || from === to) { bgShown.value = to; return }
  const t0 = performance.now()
  const ease = (x: number) => x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2          // ease-in-out, zoals de foto
  const step = (now: number) => {
    const k = Math.min(1, (now - t0) / ms); const v = Math.round((from + (to - from) * ease(k)) * 20) / 20
    if (v !== bgShown.peek()) bgShown.value = v
    if (k < 1) shownAnim = requestAnimationFrame(step)
  }
  shownAnim = requestAnimationFrame(step)
}

/** Kaarten en balkjes met [pct] % doorzichtigheid (alleen de vlakken, nooit de inhoud); [shown] = hoe ver de foto te zien is (31 dec). */
export function cardVars(p: Pal, pct: number, shown = 1): JSX.CSSProperties {
  const a = 1 - (1 - Math.max(0, Math.min(1, 1 - pct / 100))) * Math.max(0, Math.min(1, shown))
  return {
    '--surface': alpha(p.surface, a), '--date-bg': alpha(p.dateBg, a), '--bar-bg': alpha(p.bg, a),
    '--seg-bg': alpha(p.dark ? '#333840' : '#F8F3EA', a),
    // 19 dec (versie 25): ook de habitkaarten (met mapkleur), de kaarten bij personen en alles met --card-a doen mee
    '--card-a': String(a), '--insp-card': alpha(p.dark ? '#16191D' : '#F0E8DB', a * 0.82),   // habits bij personen iets doorzichtiger
  } as unknown as JSX.CSSProperties
}

interface Layer { id: number; src: string; pos: string; shown: boolean }
let seq = 0

/** De vaste laag achter alles. [pick] null = vervaagt weg. */
export function BgLayer({ pick }: { pick: BgPick | null }) {
  const src = pick?.src ?? null; const pos = pick?.pos ?? POS_CENTER
  const [layers, setLayers] = useState<Layer[]>([])
  const [switching, setSwitching] = useState(false)
  const timers = useRef<ReturnType<typeof setTimeout>[]>([])
  useEffect(() => () => timers.current.forEach(clearTimeout), [])
  useEffect(() => {
    const later = (f: () => void, ms: number) => { timers.current.push(setTimeout(f, ms)) }
    const sw = OvClock.busy(); setSwitching(sw)
    const fast = reducedMotion() && !sw         // fixes v3 (36): de wissel houdt ook bij Verminder beweging de cross-dissolve
    if (src == null) {
      animateShown(0, fast ? 0 : sw ? BG_SWITCH_MS : BG_OUT_MS)
      setLayers(l => l.map(x => ({ ...x, shown: false })))
      // 13 dec (3.4): bij uitzetten vervaagt de achtergrond meteen en snel; pas daarna gaat de laag weg
      later(() => setLayers(l => l.filter(x => x.shown)), fast ? 0 : BG_OUT_MS + 50)
      return
    }
    const id = ++seq; const img = new Image()
    img.onload = () => {
      animateShown(1, fast ? 0 : sw ? BG_SWITCH_MS : BG_FADE_MS)
      setLayers(l => [...l.filter(x => x.shown).slice(-1), { id, src, pos, shown: fast }])
      if (!fast) requestAnimationFrame(() => requestAnimationFrame(() => setLayers(l => l.map(x => (x.id === id ? { ...x, shown: true } : x)))))
      later(() => setLayers(l => l.filter(x => x.id >= id)), fast ? 0 : (sw ? BG_SWITCH_MS : BG_FADE_MS) + 50)          // daarna alleen de nieuwe (of nog nieuwere)
    }
    img.src = src
  }, [src])
  const pct = AppStore.db.settings.bgImage
  // zolang er een laag staat, is de pagina zelf doorzichtig (anders bedekt hij de laag, ook tijdens het wegvagen)
  const any = layers.length > 0
  useEffect(() => { document.documentElement.classList.toggle('has-bg', any) }, [any])
  // 22 dec: met een sterke foto (80 % of meer) worden de tabbladen lichtgrijs
  useEffect(() => { document.documentElement.classList.toggle('bg-strong', any && pct >= 80) }, [any, pct])
  // 22 dec: is de achtergrond bovenin (waar "Leef als …" staat) donker, dan wordt die tekst wit, ook in licht.
  // 30 dec (Techpainter, gelijk aan Android): teksten en icoontjes die los op de foto staan, volgen de helderheid van de hele foto: in licht
  // al bij een middeldonkere foto wit (bg-dark-page), in donker bij een lichte foto bijna zwart (bg-light-page). Zijn de kaarten zelf (met
  // de foto erdoor) echt donker in licht of licht in donker, dan krijgen de teksten de kleuren van het andere thema (cards-flip).
  // 31 dec: bij het verschijnen of verdwijnen van de foto vagen de teksten in 0,9 s mee (photo-fade); bij de schuifregelaar meteen.
  const cards = AppStore.db.settings.bgCards
  const present = any && src != null
  const wasPresent = useRef(present)
  useEffect(() => {
    if (wasPresent.current === present) return; wasPresent.current = present
    const root = document.documentElement; root.classList.add('photo-fade')
    const t = setTimeout(() => root.classList.remove('photo-fade'), 1500); return () => clearTimeout(t)
  }, [present])
  useEffect(() => {
    const root = document.documentElement
    const clear = () => root.classList.remove('bg-dark', 'bg-dark-page', 'bg-light-page', 'cards-flip')
    if (!present || src == null) { clear(); return }
    const img = new Image(); img.crossOrigin = 'anonymous'; let done = false
    img.onload = () => {
      if (done) return
      try {
        const c = document.createElement('canvas'); c.width = 24; c.height = 36; const g = c.getContext('2d'); if (!g) return
        g.drawImage(img, 0, 0, 24, 36)
        const lumOf = (d: Uint8ClampedArray) => { let sum = 0; for (let i = 0; i < d.length; i += 4) sum += (0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]) / 255; return sum / (d.length / 4) }
        const top = lumOf(g.getImageData(0, 0, 24, 12).data); const lum = lumOf(g.getImageData(0, 0, 24, 36).data)
        const dark = root.getAttribute('data-theme') === 'dark' || (root.getAttribute('data-theme') == null && matchMedia('(prefers-color-scheme: dark)').matches)
        const k = pct / 100; const page = dark ? 0.15 : 0.9
        root.classList.toggle('bg-dark', page + (top - page) * k < 0.5)
        root.classList.toggle('bg-dark-page', !dark && page + (lum - page) * k < DARK_PAGE)
        root.classList.toggle('bg-light-page', dark && page + (lum - page) * k > LIGHT_PAGE)
        const cardA = Math.max(0, Math.min(1, 1 - cards / 100)); const surf = dark ? 0.14 : 0.96
        const eff = cardA * surf + (1 - cardA) * (page + (lum - page) * k)
        root.classList.toggle('cards-flip', dark ? eff > 0.55 : eff < 0.5)
      } catch { /* geen toegang tot de pixels */ }
    }
    img.src = src
    return () => { done = true }
  }, [present, src, pct, cards])
  if (!any) return null
  return (
    <div class={'app-bg' + (src == null ? ' out' : '') + (switching ? ' bgswitch' : '')} aria-hidden="true" style={{ opacity: pct / 100 }} data-testid="achtergrond">
      {layers.map(x => <img key={x.id} src={x.src} alt="" class={x.shown ? 'on' : undefined} style={{ objectPosition: x.pos }} />)}
    </div>
  )
}
