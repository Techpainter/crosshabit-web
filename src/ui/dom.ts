/*
 * DOM-hulpjes: scrollen van het hoofdscherm (Ui.scroll / Ui.viewport), velden boven het toetsenbord houden, trillen en geluid
 * (Feedback uit Reminders.kt), eenmalige uitleg (DeviceHints uit Menus.kt) en de systeemkiezers voor tijd en datum.
 */
import { Ui, AppStore } from '../state'
import { HM_RE } from '../core/dates'

/* ---------------- scrollen ---------------- */

/** Het scrollende element van het hoofdscherm: de pagina zelf. */
export function scroller(): HTMLElement { return (document.scrollingElement ?? document.documentElement) as HTMLElement }

/** Zichtbaar deel van het scherm (boven het toetsenbord), in schermcoördinaten. */
export function viewportRect(): DOMRect {
  const vv = window.visualViewport
  return vv ? new DOMRect(0, vv.offsetTop, vv.width, vv.height) : new DOMRect(0, 0, window.innerWidth, window.innerHeight)
}

/** Eenmalig: Ui.scroll en Ui.viewport invullen en bijhouden (ook als het toetsenbord opent of sluit). */
export function startViewport(): void {
  Ui.scroll = scroller()
  const upd = () => { Ui.viewport = viewportRect() }
  upd()
  window.addEventListener('resize', upd)
  window.visualViewport?.addEventListener('resize', upd)
  window.visualViewport?.addEventListener('scroll', upd)
}

/** Naar boven (bijv. bij een bewerkpagina of na een reset). */
export function scrollToTop(smooth: boolean = false): void { window.scrollTo({ top: 0, behavior: smooth ? 'smooth' : 'auto' }) }
/** Scrol het hoofdscherm [dy] pixels (positief = omlaag). */
/**
 * 14 dec (1.1): rustig schuiven in 230 ms met ease-out (de duur van de browser-smooth-scroll verschilt per browser).
 * Een nieuwe beweging of een eigen scroll (aanraken, wiel, toets) stopt de lopende; bij "minder beweging" springt hij meteen.
 */
export const SCROLL_MS = 230
let scrollAnim = 0
let scrollStop: (() => void) | null = null
export function scrollByPx(dy: number, smooth: boolean = true): void {
  if (scrollAnim) cancelAnimationFrame(scrollAnim); scrollAnim = 0; scrollStop?.()
  const reduce = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches
  if (!smooth || reduce || typeof requestAnimationFrame !== 'function') { window.scrollBy({ top: dy, behavior: 'auto' }); return }
  const from = window.scrollY; const max = Math.max(0, document.documentElement.scrollHeight - window.innerHeight)
  const to = Math.min(max, Math.max(0, from + dy)); if (Math.abs(to - from) < 1) return
  const start = performance.now()
  const stop = () => { if (scrollAnim) cancelAnimationFrame(scrollAnim); scrollAnim = 0; off() }
  const evs = ['wheel', 'touchstart', 'keydown'] as const
  const off = () => { evs.forEach(e => window.removeEventListener(e, stop)); if (scrollStop === stop) scrollStop = null }
  evs.forEach(e => window.addEventListener(e, stop, { passive: true }))
  scrollStop = stop
  const step = (t: number) => {
    const k = Math.min(1, (t - start) / SCROLL_MS); const e = 1 - Math.pow(1 - k, 3)
    window.scrollTo(0, from + (to - from) * e)
    if (k < 1) scrollAnim = requestAnimationFrame(step); else { scrollAnim = 0; off() }
  }
  scrollAnim = requestAnimationFrame(step)
}

/** 5.9: hoogte van de veilige zone bovenin (statusbalk, cameragat), gemeten met een onzichtbaar element. */
let safeTopPx: number | null = null
export function safeTop(): number {
  if (safeTopPx != null) return safeTopPx
  try {
    const d = document.createElement('div'); d.style.cssText = 'position:fixed;top:0;left:0;width:0;visibility:hidden;height:env(safe-area-inset-top,0px)'
    document.body.appendChild(d); safeTopPx = d.getBoundingClientRect().height; d.remove()
  } catch { safeTopPx = 0 }
  return safeTopPx
}

/** Zet [el] bovenaan het zichtbare deel (met [margin] ruimte erboven, onder de veilige zone), zoals scrollToTopOnFocus in Ui.kt. */
export function scrollElementToTop(el: Element, margin: number = 8): void {
  const top = el.getBoundingClientRect().top; const vp = viewportRect()
  const delta = top - vp.top - Math.max(0, safeTop() - vp.top) - margin
  if (Math.abs(delta) > 1) scrollByPx(delta)
}
/**
 * 13 dec (7.2): breng [el] rustig in beeld, alleen als hij (deels) achter de browserbalk, de veilige zone of het toetsenbord valt.
 * Staat hij al goed in beeld, dan beweegt er niets.
 */
export function revealIfHidden(el: Element, below: number = 12): void {
  const r = el.getBoundingClientRect(); const vp = viewportRect(); const topEdge = vp.top + Math.max(0, safeTop() - vp.top) + 8
  if (r.top < topEdge) scrollByPx(r.top - topEdge)
  else if (r.bottom + below > vp.bottom) scrollByPx(Math.min(r.bottom + below - vp.bottom, r.top - topEdge))
}
/** Houd [el] plus [below] ruimte eronder in beeld boven het toetsenbord (aboveKeyboard in Ui.kt). */
export function bringIntoView(el: Element, below: number = 88): void {
  const r = el.getBoundingClientRect(); const vp = viewportRect()
  const bottom = r.bottom + below, top = r.top
  if (bottom > vp.bottom) scrollByPx(Math.min(bottom - vp.bottom, top - vp.top - 8))
  else if (top < vp.top) scrollByPx(top - vp.top - 8)
}

/**
 * Focus-handlers voor tekstvelden. Het toetsenbord opent pas na de focus: daarom nog een keer na het verkleinen van het venster.
 *  - "top": het veld schuift naar de bovenkant (zoekvelden: ruimte voor de resultaten eronder);
 *  - "keyboard": het veld (plus knoppen eronder) blijft boven het toetsenbord.
 */
export function focusScroll(mode: 'top' | 'keyboard' | 'none' | 'type', el: HTMLElement, margin: number = mode === 'top' ? 8 : 88): void {
  if (mode === 'none' || mode === 'type') return
  const run = () => { if (document.activeElement && el.contains(document.activeElement)) { if (mode === 'top') scrollElementToTop(el, margin); else bringIntoView(el, margin) } }
  setTimeout(run, 60)
  const vv = window.visualViewport
  if (vv) { const once = () => { vv.removeEventListener('resize', once); setTimeout(run, 40) }; vv.addEventListener('resize', once); setTimeout(() => vv.removeEventListener('resize', once), 1000) }
}

/** Scrollen vergrendelen terwijl een laag of menu open staat (de positie blijft bewaard). */
let locks = 0
export function lockScroll(on: boolean): void {
  locks = Math.max(0, locks + (on ? 1 : -1))
  document.documentElement.classList.toggle('lock', locks > 0)
}

/* ---------------- gebaren ---------------- */

/** Gedeelde stand van gebaren: een sleep (ReorderColumn) blokkeert vegen en scrollen. */
export const Gesture = { dragging: false, swiping: false }
let touchGuard = false
/** Eenmalig: tijdens een sleep scrolt de pagina niet mee met de vinger (touchmove niet passief). */
export function installTouchGuard(): void {
  if (touchGuard || typeof window === 'undefined') return; touchGuard = true
  window.addEventListener('touchmove', e => { if (Gesture.dragging && e.cancelable) e.preventDefault() }, { passive: false })
}
/** Na een sleep of veeg: de klik die de browser daarna nog stuurt, negeren. */
export function swallowNextClick(): void {
  // Alleen de klik die bij deze beweging hoort: na een vingerveeg stuurt de browser vaak géén klik,
  // dus een nieuwe aanraking zet de valstrik meteen uit (anders zou de volgende echte tik verloren gaan).
  const h = (e: Event) => { e.stopPropagation(); e.preventDefault(); off() }
  const off = () => { window.removeEventListener('click', h, { capture: true }); window.removeEventListener('pointerdown', off, { capture: true }); clearTimeout(t) }
  window.addEventListener('click', h, { capture: true })
  window.addEventListener('pointerdown', off, { capture: true })
  const t = setTimeout(off, 350)
}
/** Afstand voordat een beweging telt (touchSlop van Android ≈ 8dp). */
export const SLOP = 8
/** Lang indrukken om te slepen (G, 11 dec: korter, 300 ms; met de muis start slepen al bij een verticale beweging). */
export const LONG_PRESS_MS = 300

/* ---------------- Feedback ---------------- */

let audio: AudioContext | null = null
export const Feedback = {
  /** Briefing 17: afvinken in Dag en Maand: trilling en, bij afvinken (niet bij terugdraaien), hetzelfde geluid met dezelfde schakelaar. */
  tick(nowDone: boolean): void { Feedback.haptic(); if (nowDone) Feedback.pencil() },
  /** Korte trilling (bevestiging). */
  haptic(): void { try { navigator.vibrate?.(12) } catch { /* niet ondersteund */ } },
  /** Zacht pengeluid bij afvinken (uit te zetten in Instellingen; niet tijdens pauze). Getekend met Web Audio. */
  /** [test]: de knop "Test geluid" speelt ook tijdens Pauze. */
  pencil(test: boolean = false): void {
    const s = AppStore.dbRaw.settings; if (!s.sound || (s.paused && !test)) return
    try {
      const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
      if (!Ctx) return
      audio = audio ?? new Ctx(); const ac = audio
      if (ac.state === 'suspended') void ac.resume()
      penStroke(ac, ac.currentTime + 0.01)
    } catch { /* geen geluid */ }
  },
}

/**
 * Penstreek op papier: roze ruis (zachter dan witte) met korrel van de papiervezels, gefilterd tot het schuren van een
 * penpunt (ca. 1–6 kHz), met een toonhoogte die licht oploopt terwijl de streek versnelt. Zacht in- en uitfaden, zodat er
 * geen klik te horen is. Los gehouden van Feedback zodat het ook in een OfflineAudioContext te maken is (beluisteren/testen).
 */
export function penStroke(ac: BaseAudioContext, at: number, volume = 0.22): void {
  const dur = 0.3, sr = ac.sampleRate, n = Math.floor(sr * dur)
  const buf = ac.createBuffer(1, n, sr); const d = buf.getChannelData(0)
  let b0 = 0, b1 = 0, b2 = 0, grain = 1, target = 1
  for (let i = 0; i < n; i++) {
    const w = Math.random() * 2 - 1
    b0 = 0.99765 * b0 + w * 0.0990460; b1 = 0.96300 * b1 + w * 0.2965164; b2 = 0.57000 * b2 + w * 1.0526913
    const pink = (b0 + b1 + b2 + w * 0.1848) * 0.2
    if (i % Math.floor(sr / 180) === 0) target = 0.55 + Math.random() * 0.9      // vezels: ~180 korrels per seconde
    grain += (target - grain) * 0.004
    d[i] = pink * grain
  }
  const src = ac.createBufferSource(); src.buffer = buf
  const hp = ac.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 900; hp.Q.value = 0.5
  const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 0.9
  bp.frequency.setValueAtTime(2300, at); bp.frequency.linearRampToValueAtTime(3600, at + dur * 0.8)
  const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 6500
  const g = ac.createGain()
  g.gain.setValueAtTime(0.0001, at)
  g.gain.exponentialRampToValueAtTime(volume, at + 0.03)                           // zachte aanzet van de pen
  g.gain.setValueAtTime(volume, at + dur * 0.55)
  g.gain.linearRampToValueAtTime(volume * 0.7, at + dur * 0.75)
  g.gain.exponentialRampToValueAtTime(0.0001, at + dur)                            // pen loskomen, zonder klik
  src.connect(hp).connect(bp).connect(lp).connect(g).connect(ac.destination)
  src.start(at); src.stop(at + dur + 0.02)
}

/* ---------------- DeviceHints ---------------- */

const HINTS = 'crosshabit-device-ui'
function hints(): Record<string, unknown> { try { return JSON.parse(localStorage.getItem(HINTS) ?? '{}') ?? {} } catch { return {} } }
function saveHints(h: Record<string, unknown>): void { try { localStorage.setItem(HINTS, JSON.stringify(h)) } catch { /* privémodus */ } }
/** Uitleg die alleen de eerste keren verschijnt; de teller staat op het toestel, los van de gegevens (niet in export). */
export const DeviceHints = {
  /** Telt deze opening mee en zegt of de uitleg nog getoond mag worden (de eerste [times] keer). Roep eenmalig per opening aan. */
  firstOpenings(key: string, times: number = 5): boolean {
    const h = hints(); const n = typeof h[key] === 'number' ? h[key] as number : 0
    if (n < times) { h[key] = n + 1; saveHints(h) }
    return n < times
  },
  /** Alleen op de eerste [days] verschillende dagen dat het scherm geopend wordt. */
  firstDays(key: string, days: number = 5): boolean {
    const h = hints(); const seen = Array.isArray(h[key]) ? (h[key] as string[]) : []
    const d = new Date(); const t = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
    if (!seen.includes(t) && seen.length < days) { seen.push(t); h[key] = seen; saveHints(h) }
    return seen.includes(t)
  },
  /** 19 dec: een uitleg die verdwijnt zodra de gebruiker het één keer gedaan heeft ([done] zet hem uit). */
  seen(key: string): boolean { return hints()[key] === true },
  done(key: string): void { const h = hints(); if (h[key] !== true) { h[key] = true; saveHints(h) } },
}

/* ---------------- tijd- en datumkiezer ---------------- */

type PickAsk = { kind: 'time' | 'date'; value: string; onPick: (v: string) => void; anchor?: DOMRect | null }
/** Kiezer die getoond moet worden als de browser geen eigen kiezer kan openen (zie PickerHost in app.tsx). */
export const pickerFallback: { ask: ((a: PickAsk | null) => void) | null } = { ask: null }

/**
 * iPhone, iPad en Safari op de Mac: showPicker() bestaat daar wel, maar opent bij een onzichtbaar veld vaak niets
 * (of Safari heeft voor tijden geen kiezer). Daar altijd het eigen venster van de app gebruiken.
 */
export function appleWebKit(): boolean {
  const ua = navigator.userAgent
  if (/iPad|iPhone|iPod/.test(ua)) return true
  if (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1) return true          // iPad met desktopweergave
  return /Safari\//.test(ua) && !/Chrome|Chromium|CriOS|FxiOS|Edg|Android/.test(ua)
}

/** Tijdkiezer (24-uurs): start bij [initial] of 09:00; [onPick] krijgt "HH:mm". Aanroepen vanuit een tik. */
export function pickTime(initial: string | null | undefined, onPick: (hm: string) => void): void {
  const v = initial != null && HM_RE.test(initial) ? initial : '09:00'
  // Altijd de eigen kiezer (uren en minuten): de tijdkiezer van de browser werkt niet overal (Firefox op de computer,
  // Vivaldi op Android, iPhone), en zo ziet hij er in elke browser hetzelfde uit.
  pickerFallback.ask?.({ kind: 'time', value: v, onPick })
}
/**
 * Datumkiezer: [initial] = "yyyy-MM-dd"; [onPick] krijgt dezelfde vorm.
 * 5.8 (punt 18): altijd de eigen kalender, die meteen opent op de plek van [anchor] (het aangetikte element).
 */
export function pickDate(initial: string, onPick: (key: string) => void, anchor?: Element | null): void {
  pickerFallback.ask?.({ kind: 'date', value: initial, onPick, anchor: anchor?.getBoundingClientRect() ?? null })
}

/**
 * 19 dec (versie 25): naar een element springen (na het tekenen) en het even laten opvallen.
 * 30 dec (wens van Techpainter, gelijk aan Android): in één vloeiende beweging. Eerst wachten tot de lijst stilstaat (de treffers en het
 * toetsenbord zijn weg, een map is opengeklapt), dan met ease-in/ease-out precies naar de plek onder de zoekbalk (of onder de tabs),
 * zonder na te schuiven. Daarna wordt het resultaat duidelijk even groter, vanaf de bovenkant, boven de andere kaarten.
 * Met "minder beweging": meteen erheen en kort een salie rand.
 */
export function jumpTo(selector: string): void {
  const calm = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches
  let last = NaN; let still = 0; const t0 = performance.now()
  const wait = () => {
    const el = document.querySelector<HTMLElement>(selector)
    if (el != null) { const top = el.getBoundingClientRect().top; if (Math.abs(top - last) < .5) still++; else still = 0; last = top }
    if ((el == null || still < 3) && performance.now() - t0 < 450) { requestAnimationFrame(wait); return }
    if (el != null) go(el)
  }
  const go = (el: HTMLElement) => {
    const max = document.documentElement.scrollHeight - window.innerHeight
    const from = window.scrollY
    const d = Math.max(-from, Math.min(max - from, el.getBoundingClientRect().top - jumpTarget()))
    const show = () => {
      if (calm) { el.classList.add('jump-ring'); setTimeout(() => el.classList.remove('jump-ring'), 900); return }
      el.classList.remove('jump-grow'); void el.offsetWidth; el.classList.add('jump-grow')
      setTimeout(() => el.classList.remove('jump-grow'), 720)
    }
    if (Math.abs(d) <= 1) { show(); return }
    if (calm) { window.scrollTo(0, from + d); show(); return }
    const ms = Math.min(620, 280 + Math.abs(d) * .35)              // verder weg iets langer, nooit traag
    const start = performance.now()
    const ease = (x: number) => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2
    const step = (now: number) => {
      const k = Math.min(1, (now - start) / ms); window.scrollTo(0, from + d * ease(k))
      if (k < 1) requestAnimationFrame(step); else show()
    }
    requestAnimationFrame(step)
  }
  setTimeout(() => requestAnimationFrame(wait), 40)
}

/** Waar de bovenkant van een gevonden resultaat moet komen: net onder het glas van de zoekbalk tijdens het zoeken, anders onder de tabs. */
function jumpTarget(): number {
  const u = underSearch(); if (u != null) return u
  if (document.documentElement.classList.contains('unpinned')) return 12
  const tabs = document.querySelector<HTMLElement>('.tabs')
  return tabs != null ? tabs.getBoundingClientRect().bottom + 6 : 12
}

/** Waar de zachte rand van het glas onder een vaste zoekrij eindigt (in px vanaf de bovenkant van het venster), of null zonder zoekrij. */
function underSearch(): number | null {
  const el = document.querySelector<HTMLElement>('.search-sticky'); if (el == null) return null
  // 30 dec (gelijk aan Android): de zoekrij blijft alleen staan zolang je zoekt (tekst in het veld of het veld actief)
  if (!searchHolds(el)) return null
  const top = parseFloat(getComputedStyle(el).top); if (!Number.isFinite(top)) return null
  const srow = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--srow-h')) || el.offsetHeight
  return top + srow + JUMP_GAP
}
/** 30 dec: blijft de zoekrij staan? Alleen zolang er tekst in het zoekveld staat of het veld actief is. */
export function searchHolds(el: Element | null = document.querySelector('.search-sticky')): boolean {
  const inp = el?.querySelector<HTMLInputElement | HTMLTextAreaElement>('input, textarea'); if (inp == null) return false
  return inp.value.trim() !== '' || document.activeElement === inp
}
/** 22 dec (Techpainter): zoveel loopt het glas met zijn zachte rand onder de zoekrij door (gelijk aan het glas in ui.css) */
const JUMP_GAP = 12

/**
 * 22 dec (wens van Techpainter, ook op Android): tijdens het zoeken liggen de treffers nooit over de lijst heen. Staat de zoekrij vast
 * (je was naar beneden gescrold), dan scrolt de pagina terug tot de zoekrij weer op zijn eigen plek staat; de treffers duwen de lijst omlaag.
 */
export function searchInFlow(): void {
  const el = document.querySelector<HTMLElement>('.search-sticky'); const next = el?.nextElementSibling as HTMLElement | null
  if (el == null || next == null) return
  const mb = parseFloat(getComputedStyle(el).marginBottom) || 0
  const natural = next.getBoundingClientRect().top - mb - el.offsetHeight      // waar de rij zonder vastzetten zou staan
  const now = el.getBoundingClientRect().top
  if (natural < now - 1) window.scrollBy({ top: natural - now, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
}

/**
 * 30 dec (wens van Techpainter, gelijk aan Android): Tabs en bovenkant vastzetten. Per apparaat (localStorage), niet in de export, zodat het
 * exportformaat gelijk blijft aan Android. Standaard aan. Uit: datum, quote en tabs scrollen mee (html.unpinned).
 */
const PIN_TOP_KEY = 'crosshabit-vast'
export const TopPin = {
  on(): boolean { try { return localStorage.getItem(PIN_TOP_KEY) !== '0' } catch { return true } },
  set(v: boolean): void { try { if (v) localStorage.removeItem(PIN_TOP_KEY); else localStorage.setItem(PIN_TOP_KEY, '0') } catch { /* alleen in het geheugen */ } TopPin.apply() },
  apply(): void { document.documentElement.classList.toggle('unpinned', !TopPin.on()) },
}
