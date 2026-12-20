/*
 * Thema (AppTheme uit Ui.kt): de kleuren van Pal (core/colors.ts) als CSS-variabelen op :root, licht of donker volgens
 * settings.theme ("auto" volgt prefers-color-scheme). In CSS: var(--bg), var(--ink), var(--acc) … (zie PAL_VARS).
 * In code: usePal() geeft het actieve palet (voor canvas, pastel() en berekende kleuren).
 */
import { effect, signal } from '@preact/signals'
import { LightPal, DarkPal, SCRIM_ALPHA, pastel as pastelCore, textOn } from '../core/colors'
export { textOn } from '../core/colors'
import type { Pal } from '../core/colors'
import { Ui, AppStore } from '../state'
import type { Habit } from '../core/model'

/** Pal-veld → CSS-variabele. */
export const PAL_VARS: Record<string, string> = {
  bg: '--bg', surface: '--surface', ink: '--ink', muted: '--muted', line: '--line',
  acc: '--acc', on: '--on', add: '--add', onAdd: '--on-add', remove: '--remove', onRemove: '--on-remove',
  accPressed: '--acc-pressed', disabledBg: '--disabled-bg', disabledFg: '--disabled-fg', chipBg: '--chip-bg', chipText: '--chip-text', dateBg: '--date-bg',
  tabText: '--tab-text', tabDivider: '--tab-divider', menuBg: '--menu-bg', menuLine: '--menu-line', selTint: '--sel-tint', softText: '--soft-text',
  todayCell: '--today-cell', accBtn: '--acc-btn', onBtn: '--on-btn', green: '--green', addPlus: '--add-plus',
}

/** Het actieve palet; leest signals, dus een component tekent opnieuw bij een themawissel. */
export function usePal(): Pal { return Ui.isDark() ? DarkPal : LightPal }
/** Zelfde, zonder te abonneren (event handlers). */
export function palNow(): Pal {
  const t = AppStore.dbRaw.settings.theme
  return (t === 'dark' || (t !== 'light' && (Ui.systemDark || Ui.powerSave))) ? DarkPal : LightPal
}

/** Pastelkleur (mapkleur) voor het actieve thema, of null. */
export function pastel(hex: string | null | undefined, p: Pal = usePal()): string | null { return pastelCore(hex, p) }
/** Achtergrond van een habitkaart: de kleur van zijn map, anders het gewone kaartvlak. */
export function habitBg(h: Habit, p: Pal = usePal()): string {
  const c = pastelCore(AppStore.db.habitColor(h), p)
  return c == null ? plainBg() : colorBg(c)
}
/** 20 dec (versie 26, Techpainter): een habit zonder mapkleur: de kaartkleur met een subtiel grijs verloop van boven naar onder. */
export function plainBg(): string {
  return 'linear-gradient(180deg, var(--sheen-hi), var(--plain-lo)), color-mix(in srgb, var(--surface) calc(var(--color-a, .85) * 100%), transparent)'
}
/** Dezelfde kleur zonder verloop (voor SVG-vullingen die de kaartkleur nodig hebben). */
export function habitFlat(h: Habit, p: Pal = usePal()): string {
  const c = pastelCore(AppStore.db.habitColor(h), p)
  return c == null ? 'var(--surface)' : `color-mix(in srgb, ${c} calc(var(--card-a, 1) * var(--color-a, .85) * 100%), transparent)`
}
/**
 * 20 dec (versie 26, Techpainter): achtergrond van een gekleurde habit. De kleur volgt de schuif "Gekleurde habits" (--color-a) en
 * op een foto ook "Kaarten en balkjes" (--card-a). Links loopt hij zacht uit; daarover een licht verloop van boven (licht)
 * naar onder (iets donkerder) (--sheen-hi / --sheen-lo per thema).
 */
export function colorBg(c: string): string {
  const a = (k: number) => `color-mix(in srgb, ${c} calc(var(--card-a, 1) * var(--color-a, .85) * ${k}%), transparent)`
  // 20 dec (versie 26, Techpainter): alleen een verloop van boven (licht) naar onder (donker); geen uitloop meer naar links
  return `linear-gradient(180deg, var(--sheen-hi), var(--sheen-lo)), ${a(100)}`
}

const ALPHA_KEY = 'crosshabit-kleur-alpha'
function readAlpha(): number { try { const v = Number(localStorage.getItem(ALPHA_KEY)); return v >= 0.3 && v <= 1 ? v : 0.85 } catch { return 0.85 } }
/** 20 dec (versie 26): hoe dekkend gekleurde habits en balken zijn (0,3 tot 1), per apparaat. */
export const ColorAlpha = signal(readAlpha())
export function setColorAlpha(v: number): void {
  ColorAlpha.value = Math.min(1, Math.max(0.3, v)); try { localStorage.setItem(ALPHA_KEY, String(ColorAlpha.value)) } catch { /* privé-modus */ }
}
if (typeof document !== 'undefined') effect(() => { document.documentElement.style.setProperty('--color-a', String(ColorAlpha.value)) })

/** Kleur met doorzichtigheid: "#RRGGBB" + alpha → rgba(…). */
export function alpha(hex: string, a: number): string {
  const m = /^#?([0-9a-fA-F]{6})$/.exec(hex); if (!m) return hex
  const n = parseInt(m[1], 16)
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`
}

/** Zet de variabelen op :root, plus data-theme, color-scheme en de theme-color van de browserbalk. */
export function applyPal(p: Pal): void {
  const root = document.documentElement
  for (const [k, v] of Object.entries(PAL_VARS)) root.style.setProperty(v, (p as unknown as Record<string, string>)[k])
  // fixes v3 (13): tekst direct op een foto staat op een egale scrim in de kaartkleur; de tekstkleur volgt uit textOn()
  root.style.setProperty('--onbg-scrim', alpha(p.surface, SCRIM_ALPHA)); root.style.setProperty('--onbg-ink', textOn(p.surface))
  root.dataset.theme = p.dark ? 'dark' : 'light'
  root.style.colorScheme = p.dark ? 'dark' : 'light'
  document.querySelectorAll('meta[name="theme-color"]').forEach(m => { m.setAttribute('content', p.bg); m.removeAttribute('media') })
  root.style.backgroundColor = p.bg
  // briefing 17 (5): onthouden voor de eerste tekening bij de volgende keer openen (index.html)
  try { localStorage.setItem('crosshabit-theme', p.dark ? 'dark' : 'light') } catch { /* geen opslag */ }
}

let started = false
/** Eenmalig: systeemthema volgen en het palet live toepassen. */
export function startTheme(): void {
  if (started) return; started = true
  const mq = typeof matchMedia === 'function' ? matchMedia('(prefers-color-scheme: dark)') : null
  if (mq) {
    Ui.systemDark = mq.matches
    const on = () => { Ui.systemDark = mq.matches }
    if (mq.addEventListener) mq.addEventListener('change', on); else mq.addListener(on)
  }
  effect(() => { applyPal(Ui.isDark() ? DarkPal : LightPal) })
}

/** "Animaties verwijderen" (prefers-reduced-motion). */
export function reducedMotion(): boolean {
  try { return typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches } catch { return false }
}
