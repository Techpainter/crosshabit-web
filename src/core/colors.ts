/*
 * Kleuren als data (uit Ui.kt): de twee paletten en de pastelberekening voor mappen. Geen DOM: de UI zet ze om in CSS-variabelen.
 * Kleuren zijn CSS-tekst: "#RRGGBB" of "rgba(r, g, b, a)".
 */
import { tr } from './i18n'

export interface Pal {
  bg: string; surface: string; ink: string; muted: string; line: string
  acc: string; on: string; add: string; onAdd: string; remove: string; onRemove: string
  accPressed: string; disabledBg: string; disabledFg: string; chipBg: string; chipText: string; dateBg: string
  confetti: string[]; dark: boolean
  tabText: string; tabDivider: string; menuBg: string; menuLine: string; selTint: string; softText: string
  todayCell: string; accBtn: string; onBtn: string; green: string; addPlus: string
}
/** 5.5: Hindeloopen blauw, de centrale accentkleur. */
export const HINDELOOPEN = '#7895AC'
export const LightPal: Pal = {
  bg: '#F3EDE2', surface: '#FFFCF5', ink: '#2B2620', muted: '#4A443C', line: '#E2D8C6',
  acc: HINDELOOPEN, on: '#FFFFFF', add: '#2F7D47', onAdd: '#FFFFFF', remove: '#B03F37', onRemove: '#FFFFFF',
  accPressed: '#55738A', disabledBg: '#E2D8C6', disabledFg: '#5E5446', chipBg: 'rgba(120, 149, 172, 0.15)', chipText: '#4F6B80', dateBg: '#E8E0D2',
  confetti: [HINDELOOPEN, '#F2B134', '#E4572E', '#7BC47F', '#6C8CFF'], dark: false,
  tabText: '#5E5347', tabDivider: '#D3C6B1', menuBg: '#FAF7F1', menuLine: 'rgba(43, 33, 24, 0.12)', selTint: '#ECE9E4', softText: '#766B5E',
  todayCell: '#D3C6B1', accBtn: '#55738A', onBtn: '#FFFFFF', green: '#2E7B46', addPlus: '#6A6052',
}
export const DarkPal: Pal = {
  // 14 dec (7.2): neutraal grijsblauw in plaats van bruin
  bg: '#2B3036', surface: '#23272D', ink: '#EEF1F4', muted: '#AEB6C0', line: '#3A3F47',
  acc: HINDELOOPEN, on: '#16191D', add: '#5FC07C', onAdd: '#16191D', remove: '#E07A70', onRemove: '#16191D',
  accPressed: '#55738A', disabledBg: '#3A3F47', disabledFg: '#C3CAD3', chipBg: 'rgba(120, 149, 172, 0.15)', chipText: '#8FA9BD', dateBg: '#333840',
  confetti: [HINDELOOPEN, '#F2B134', '#E4572E', '#7BC47F', '#8CA4FF'], dark: true,
  tabText: '#D5DBE2', tabDivider: '#454B54', menuBg: '#2A2E35', menuLine: 'rgba(238, 241, 244, 0.12)', selTint: '#363B43', softText: '#9AA3AD',
  todayCell: '#4A515B', accBtn: '#55738A', onBtn: '#FFFFFF', green: '#2E7B46', addPlus: '#FFFFFF',
}

type RGB = [number, number, number]
/** "#RRGGBB" of "RRGGBB" → [r, g, b] (0–1); null bij iets anders. */
export function parseHex(hex: string | null | undefined): RGB | null {
  if (hex == null) return null
  const m = /^#?([0-9a-fA-F]{6})$/.exec(hex.trim()); if (!m) return null
  const n = parseInt(m[1], 16)
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]
}
export function toHex(c: RGB): string {
  return '#' + c.map(v => Math.round(Math.min(1, Math.max(0, v)) * 255).toString(16).padStart(2, '0')).join('').toUpperCase()
}
/** HSL (h 0–360, s en l 0–1) → RGB, zoals Color.hsl in Compose. */
function hsl(h: number, s: number, l: number): RGB {
  const c = (1 - Math.abs(2 * l - 1)) * s
  const f = (n: number) => { const k = (n + h / 30) % 12; return l - c / 2 * Math.max(-1, Math.min(k - 3, 9 - k, 1)) }
  return [f(0), f(8), f(4)]
}
function lum(c: RGB): number {
  const ch = (v: number) => (v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4))
  return 0.2126 * ch(c[0]) + 0.7152 * ch(c[1]) + 0.0722 * ch(c[2])
}
function ratio(a: RGB, b: RGB): number { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05) }
/**
 * fixes v3 (13): tekstkleur op een vlak: zwart of wit, wat het meeste contrast geeft (relatieve luminantie, WCAG).
 * Met de vaste scrim (SCRIM_ALPHA) onder tekst op een foto blijft het contrast altijd minstens 4,5 : 1.
 */
export function textOn(background: string): '#000000' | '#FFFFFF' {
  return contrastRatio(background, '#000000') >= contrastRatio(background, '#FFFFFF') ? '#000000' : '#FFFFFF'
}
/** Dekking van de egale scrim onder tekst die direct op een achtergrondfoto staat. */
export const SCRIM_ALPHA = 0.85
/** Mengsel van [top] met dekking [a] over [under] ("#RRGGBB"). */
export function over(top: string, a: number, under: string): string {
  const t = parseHex(top)!, u = parseHex(under)!
  return toHex([0, 1, 2].map(i => t[i] * a + u[i] * (1 - a)) as RGB)
}
/** Contrastverhouding volgens WCAG tussen twee "#RRGGBB"-kleuren. */
export function contrastRatio(a: string, b: string): number { return ratio(parseHex(a)!, parseHex(b)!) }

/**
 * Pastelkleur (PASTELS) als achtergrond. In donker: dezelfde tint, maar donkerder en voller, zodat de kleuren van elkaar
 * te onderscheiden zijn én de lichte tekst leesbaar blijft (minstens 4,6 : 1). Geeft "#RRGGBB" of null (geen kleur).
 */
/** 20 dec (versie 26, Techpainter): de oude, wat doffe maptinten worden bij het tonen de nieuwe, frissere tint. De opgeslagen kleur blijft gelijk. */
export const FRESH: Record<string, string> = {'F6D6DC': 'FFD3DF', 'F8D0C8': 'FFCBC0', 'FADCC6': 'FFD9B8', 'F3E3C3': 'F8E6BC', 'F7EBB5': 'FFF0A8', 'E6F0B8': 'E4F7A8', 'E3E7CC': 'DCEBC4', 'D3ECD9': 'C6F2D5', 'C9ECE6': 'BDF2EA', 'CFE4F4': 'C4E4FF', 'CDD6F4': 'C9D4FF', 'D8D2F4': 'D9CEFF', 'E0D6F2': 'E6D3FF', 'F2D9EC': 'FAD2F0', 'E4E1DC': 'E6E3DE', 'EBD8C8': 'ECDDCF', 'DCEBC5': 'D6F2BC', 'C6E5DA': 'B9EDDC', 'DCD8E6': 'DAD6EE'}
/** De tint die getoond wordt: een oude tint wordt zijn frissere opvolger. */
export function freshHex(hex: string): string { const k = hex.replace('#', '').toUpperCase(); return FRESH[k] ?? k }
export function pastel(hex: string | null | undefined, p: Pal): string | null {
  const c = parseHex(hex == null ? hex : freshHex(hex)); if (!c) return null
  if (!p.dark) return toHex(c)
  const [r, g, b] = c
  const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2, d = max - min
  const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1))
  let h = d === 0 ? 0 : max === r ? 60 * (((g - b) / d) % 6) : max === g ? 60 * ((b - r) / d + 2) : 60 * ((r - g) / d + 4)
  if (h < 0) h += 360
  // 20 dec (versie 26): in donker voller dan eerst, maar niet fel (was 0,24 + 0,62 × s, hoogstens 0,72); de contrastlus houdt de tekst leesbaar
  const sat = Math.min(0.16 + 0.38 * s, 0.48)
  const ink = parseHex(p.ink)!
  let lt = 0.36; let out = hsl(h, sat, lt)
  while (lt > 0.18 && ratio(out, ink) < 4.6) { lt -= 0.01; out = hsl(h, sat, lt) }
  return toHex(out)
}
/** Namen van de pasteltinten (voor de schermlezer). */
export function pastelName(hex: string): string {
  switch (freshHex(hex)) {
    case 'FFD3DF': return tr('pink'); case 'FFCBC0': return tr('coral'); case 'FFD9B8': return tr('peach'); case 'F8E6BC': return tr('sand')
    case 'FFF0A8': return tr('yellow'); case 'E4F7A8': return tr('lime'); case 'DCEBC4': return tr('sage'); case 'C6F2D5': return tr('mint')
    case 'BDF2EA': return tr('aqua'); case 'C4E4FF': return tr('blue'); case 'C9D4FF': return tr('cornflower'); case 'D9CEFF': return tr('lavender')
    case 'E6D3FF': return tr('lilac'); case 'FAD2F0': return tr('orchid'); case 'E6E3DE': return tr('stone')
    case 'ECDDCF': return tr('latte'); case 'D6F2BC': return tr('pistachio'); case 'B9EDDC': return tr('seafoam'); case 'DAD6EE': return tr('lilac_grey')
    default: return hex
  }
}
