/**
 * 11 dec: achtergronden. Bekende personen hebben een vaste rij beelden (alleen zichtbaar zolang "Leef vandaag als" voor die persoon aan staat);
 * 18 dec: die wisselen elke 10 minuten op de klok, met een eigen rij voor liggend en staand. Eigen personen hebben een eigen foto per dagdeel
 * (zie photos.ts). Alle grenzen en standaarden staan hier bij elkaar.
 */
import { FAMOUS_BG, type FamousBg, type BgFocus } from './famous-bg'

/** Dagdelen (lokale tijd): beeld 1 = ochtend 05:00, 2 = middag 12:00, 3 = avond 17:00, 4 = nacht 21:00 (tot 04:59). */
export const TIME_SLOTS = [
  { key: 'morning', from: '05:00' },
  { key: 'afternoon', from: '12:00' },
  { key: 'evening', from: '17:00' },
  { key: 'night', from: '21:00' },
] as const

/** Index in [TIME_SLOTS] voor een tijd "HH:mm". */
export function slotAt(hm: string): number {
  let i = TIME_SLOTS.length - 1                         // voor 05:00 is het nog nacht
  for (let k = 0; k < TIME_SLOTS.length; k++) if (hm >= TIME_SLOTS[k].from) i = k
  return i
}

/** Standaardwaarden van de kaart "Transparantie & achtergrond" (procenten). */
export const BG_DEFAULTS = { cards: 0, image: 20 } as const
export const BG_CARDS_MAX = 60
export const BG_STEP = 5

/** Eigen foto: tip onder de kiezer en de harde grens (MB); opgeslagen als JPEG, staand 9:20, langste zijde [PHOTO_H]. */
export const PHOTO_TIP_MB = 3
export const PHOTO_MAX_MB = 20
export const PHOTO_W = 1080
export const PHOTO_H = 2400
export const PHOTO_QUALITY = 0.8

/** De beelden van een bekende persoon (of null). */
export function famousImages(key: string | null | undefined): FamousBg | null { return key != null ? FAMOUS_BG[key] ?? null : null }

/** 18 dec: bekende personen wisselen elke zoveel minuten van beeld, op de klok (:00, :10, :20 ...), in de vaste volgorde. */
export const BG_ROTATE_MIN = 10

/** Minuut van de dag (0 tot 1439, lokale tijd). */
export function minuteOfDay(d: Date = new Date()): number { return d.getHours() * 60 + d.getMinutes() }

/** Welk beeld van een rij van [n] op minuut [minute] aan de beurt is (-1 als de rij leeg is). */
export function rotationAt(minute: number, n: number): number { return n > 0 ? Math.floor(minute / BG_ROTATE_MIN) % n : -1 }

/** Liggend en breder dan 900 px = tablet of computer, anders telefoon. */
export function isWide(width: number, height: number): boolean { return width > 900 && width > height }

/** Eén getoond beeld: adres en welk deel zichtbaar blijft (CSS object-position). */
export interface BgPick { src: string; pos: string }
const POS: Record<BgFocus, string> = { left: '0% 50%', center: '50% 50%', right: '100% 50%' }
export const POS_CENTER = POS.center

/** De rij voor dit scherm (liggend of staand), met de andere als terugval als die rij leeg is. */
export function famousRow(fb: FamousBg, wide: boolean): BgPick[] {
  const l = fb.l.map(x => ({ src: x.src, pos: POS[x.focus] })); const p = fb.p.map(src => ({ src, pos: POS.center }))
  return wide ? (l.length > 0 ? l : p) : (p.length > 0 ? p : l)
}

/**
 * 18 dec: zelf gekozen beeld in de persoonskaart. Het geldt [BG_ROTATE_MIN] minuten vanaf het kiezen; daarna wisselt het weer op de klok.
 * Vastgezet ([pinned], tweede tik op het huidige beeld) geldt het tot middernacht of tot je het losmaakt.
 */
export interface BgChoice { key: string; wide: boolean; i: number; until: number; pinned?: boolean }
export function makeChoice(key: string, wide: boolean, i: number, nowMs: number = Date.now(), pinned: boolean = false): BgChoice {
  return { key, wide, i, until: pinned ? endOfDay(nowMs) : nowMs + BG_ROTATE_MIN * 60_000, ...(pinned ? { pinned: true } : {}) }
}
/** Middernacht (lokale tijd) na [ms]. */
function endOfDay(ms: number): number { const d = new Date(ms); d.setHours(24, 0, 0, 0); return d.getTime() }

/** Is beeld [i] vastgezet voor [key] op dit scherm? */
export function isPinned(c: BgChoice | null, key: string | null | undefined, wide: boolean, n: number, nowMs: number = Date.now()): boolean {
  return c?.pinned === true && chosenIndex(c, key, wide, n, nowMs) >= 0
}

/**
 * De keuze na een tik op beeld [i] (de rij heeft [n] beelden, [nowI] is het huidige):
 * een ander beeld = dat beeld 10 minuten (of vast, als er al iets vaststond); het huidige beeld = vastzetten, of losmaken als het al vaststond.
 */
export function tapChoice(c: BgChoice | null, key: string, wide: boolean, i: number, nowI: number, n: number, nowMs: number = Date.now()): BgChoice | null {
  const pinned = isPinned(c, key, wide, n, nowMs)
  if (i !== nowI) return makeChoice(key, wide, i, nowMs, pinned)
  return pinned ? null : makeChoice(key, wide, i, nowMs, true)
}

/** Plek van het zelf gekozen beeld in de rij van [key] voor dit scherm, of -1 als er geen (geldige) keuze is. */
export function chosenIndex(c: BgChoice | null, key: string | null | undefined, wide: boolean, n: number, nowMs: number = Date.now()): number {
  return c != null && c.key === key && c.wide === wide && nowMs < c.until && c.i < n ? c.i : -1
}

/** Het beeld van een bekende persoon voor dit scherm op minuut [minute], of op plek [chosen] als die zelf gekozen is. Hoog scherm (meer dan 2424 beeldpunten): de staande foto van 1440 breed. */
export function pickFamous(fb: FamousBg, minute: number, width: number, height: number, dpr: number = 1, chosen: number = -1): BgPick | null {
  const row = famousRow(fb, isWide(width, height)); const i = chosen >= 0 && chosen < row.length ? chosen : rotationAt(minute, row.length)
  if (i < 0) return null
  const pk = row[i]
  return !isWide(width, height) && height * dpr > 2424 ? { ...pk, src: pk.src.replace(/-1080\.webp$/, '-1440.webp') } : pk
}

/** Procent naar een veilige stap tussen [lo] en [hi]. */
export function clampPct(v: number, lo: number, hi: number): number {
  if (!Number.isFinite(v)) return lo
  return Math.min(hi, Math.max(lo, Math.round(v / BG_STEP) * BG_STEP))
}
