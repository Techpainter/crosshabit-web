/**
 * 14 dec: balk "Leef vandaag als" bovenaan Dag en de wisselknop.
 * - Persoon actief: links de avatar (dezelfde als op de persoonskaart, binnen de balk), "Leef vandaag als" met daaronder de volledige naam,
 *   rechts de knop "Mezelf".
 * - Eigen dag, maar er was eerder een persoon actief: alleen de knop "Leef als [naam]" rechts (zelfde knopstijl). Te lange naam: alleen de achternaam.
 * - Nog nooit een persoon actief: niets.
 * Wisselen: de tekst vervaagt (150 ms), de balk klapt in of uit (250 ms), de achtergrond vervaagt (800 ms) en de groepen in Dag komen na elkaar
 * in beeld. Tijdens de overgang (ongeveer 1 seconde) staan de knoppen uit, zodat dubbel tikken niets doet. Alleen opacity en transform bewegen,
 * de hoogte van de balk gaat via een vaste overgang. Bij "Verminder beweging" alleen een korte fade.
 */
import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks'
import type { Person } from '../core/model'
import { AppStore } from '../state'
import { tr } from '../core/i18n'
import { Photos, photoVersion } from '../core/photos'
import { avatarUrl } from '../core/avatars'
import { reducedMotion } from './theme'

/** Duur van de hele wissel (tekst, achtergrond, habits). */
export const OV_SWITCH_MS = 1000
export const PERSONA_FADE_MS = 150

/** Sleutel van de avatar van een persoon in de fotoopslag. */
export const avatarKey = (personId: string): string => 'avatar:' + personId

/** De eigen foto van [p] als avatar, of null. */
export function ownAvatar(p: Person): string | null {
  void photoVersion.value
  return Photos.url(avatarKey(p.id))
}

/** 5.16: de avatar van [p]: eigen foto, anders de aangeleverde avatar bij de naam, of null. */
export function personAvatar(p: Person, lang: string): string | null { return ownAvatar(p) ?? avatarUrl(p.name(lang)) }

/** Twee letters: voornaam en achternaam (of de eerste twee letters van één woord). */
export function initials(name: string): string {
  const w = name.trim().split(/\s+/).filter(x => x !== '')
  if (w.length === 0) return '?'
  if (w.length === 1) return w[0].slice(0, 2).toUpperCase()
  return (w[0][0] + w[w.length - 1][0]).toUpperCase()
}

/** Eén avatar voor overal (kaart en balk): eigen foto, anders de aangeleverde avatar, anders het icoon, anders de initialen; altijd binnen de cirkel. */
export function PersonAvatar({ person, lang, size }: { person: Person; lang: string; size: number }) {
  // 19 dec (wens van Techpainter): heb je het laatst een icoon gekozen, dan staat het icoon er in plaats van de avatar.
  // AppStore.db lezen: anders slaat de signals-optimalisatie dit onderdeel over bij ongewijzigde props
  void AppStore.db
  const emoji = person.emoji(); const url = person.iconFirst && emoji !== '' ? null : personAvatar(person, lang)
  return (
    <span class={'pavatar' + (url == null && emoji === '' ? ' ini' : '')} style={{ width: size, height: size, fontSize: Math.round(size * 0.55) }} aria-hidden="true">
      {url != null ? <img src={url} alt="" /> : emoji !== '' ? <span class="pavatar-emoji">{emoji}</span> : <span class="pavatar-ini" style={{ fontSize: Math.round(size * 0.36) }}>{initials(person.name(lang))}</span>}
    </span>
  )
}

/** Naam op de knop "Leef als …": de volledige naam, of alleen de achternaam als die te lang is. */
export function backName(p: Person, lang: string): string {
  const full = p.name(lang); return full.length > 18 ? p.shortName(lang) : full
}

/** Wanneer de laatste wissel begon (voor de achtergrondlaag en de lijst in Dag). */
export const OvClock = { at: 0, busy(): boolean { return Date.now() - OvClock.at < OV_SWITCH_MS } }

/**
 * 31 dec (wens van Techpainter, gelijk aan Android): alleen nog de balk (avatar, "Leef vandaag als" en de naam) zolang je vandaag als iemand
 * leeft, in een matglazen pil in het midden: in licht een dichte warme mist met bijna zwarte tekst, in donker een rookmist met lichte tekst.
 * De knoppen "Mezelf" en "Leef als [naam]" zijn vervangen door de theatermaskers in de bovenbalk ([MasksButton]).
 * De pil komt rustig op in de stijl van het Apple TV-menu (van klein naar zijn maat terwijl hij invaagt, met een zachte doorschiet) terwijl de
 * habits er met een ease-out plaats voor maken; weg gaat hij als spiegelbeeld, al bij de tik. Met "minder beweging" alleen een korte fade.
 */
export function PersonaBar({ person, lang }: { person: Person | null; lang: string }) {
  const [p, setP] = useState<Person | null>(person)
  const [phase, setPhase] = useState<'from' | 'in' | 'out'>(person ? 'in' : 'out')
  const inner = useRef<HTMLDivElement>(null); const [h, setH] = useState(0)
  const timers = useRef<ReturnType<typeof setTimeout>[]>([])
  useEffect(() => () => timers.current.forEach(clearTimeout), [])
  const id = person?.id ?? null
  const first = useRef(true)
  useEffect(() => {
    if (first.current) { first.current = false; return }
    timers.current.forEach(clearTimeout); timers.current = []
    if (person != null) {
      const wasShown = p != null && phase !== 'out'
      setP(person)
      if (wasShown) return                       // een andere persoon terwijl de pil er al staat: kort overvloeien (zie key hieronder)
      setPhase('from')
      requestAnimationFrame(() => requestAnimationFrame(() => setPhase('in')))
    } else {
      setPhase('out')
      timers.current.push(setTimeout(() => setP(null), reducedMotion() ? 120 : 1260))
    }
  }, [id])
  useLayoutEffect(() => {
    const el = inner.current; if (!el) return
    const m = () => setH(el.offsetHeight); m()
    const ro = new ResizeObserver(m); ro.observe(el); return () => ro.disconnect()
  }, [p?.id])
  return (
    <div class={'lp-wrap lp-' + phase} style={{ height: p == null || phase !== 'in' ? 0 : h }} data-testid="leef-als-zone">
      {p != null && (
        <div ref={inner} class="lp-row" data-testid="leef-als-balk">
          <div class="lp-pill" key={p.id} data-testid="leef-als-pil">
            <PersonAvatar person={p} lang={lang} size={64} />
            <div class="lp-text" data-testid="leef-als-tekst">
              <span class="lp-l1">{tr('ov_bar_line1')}</span>
              <span class="lp-name">{p.name(lang)}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

/** Wisselpijlen (Material "swap_horiz") voor het groene rondje bij de maskers. */
const SWAP_ARROWS = 'M280-160 80-360l200-200 56 57-103 103h287v80H233l103 103-56 57Zm400-240-56-57 103-103H440v-80h287L624-743l56-57 200 200-200 200Z'
const THEATER_D = 'M760-660q17 0 28.5-11.5T800-700q0-17-11.5-28.5T760-740q-17 0-28.5 11.5T720-700q0 17 11.5 28.5T760-660Zm-160 0q17 0 28.5-11.5T640-700q0-17-11.5-28.5T600-740q-17 0-28.5 11.5T560-700q0 17 11.5 28.5T600-660Zm-20 136h200q0-35-30.5-55.5T680-600q-39 0-69.5 20.5T580-524ZM280-80q-100 0-170-70T40-320v-280h480v280q0 100-70 170T280-80Zm0-80q66 0 113-47t47-113v-200H120v200q0 66 47 113t113 47Zm400-200q-26 0-51.5-5.5T580-382v-94q22 17 47.5 26.5T680-440q66 0 113-47t47-113v-200H520v140h-80v-220h480v280q0 100-70 170t-170 70Zm-480-20q17 0 28.5-11.5T240-420q0-17-11.5-28.5T200-460q-17 0-28.5 11.5T160-420q0 17 11.5 28.5T200-380Zm160 0q17 0 28.5-11.5T400-420q0-17-11.5-28.5T360-460q-17 0-28.5 11.5T320-420q0 17 11.5 28.5T360-380Zm-80 136q39 0 69.5-20.5T380-320H180q0 35 30.5 55.5T280-244Zm0-96Zm400-280Z'
let masksSeq = 0

/**
 * 31 dec (wens van Techpainter, gelijk aan Android): de theatermaskers, aan = in het groen van de quoteknop, uit = in de kleur van de andere
 * iconen met rechtsonder een groen rondje met wisselpijlen (in een uitsparing). Het rondje vaagt in en uit, tegelijk met de kleur.
 */
export function MasksIcon({ on, size = 28, dim = false }: { on: boolean; size?: number; dim?: boolean }) {
  const [mid] = useState(() => 'mk' + (++masksSeq))
  return (
    <svg class={'masks' + (on ? ' on' : '')} width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" style={{ overflow: 'visible', opacity: dim ? .45 : 1 }}>
      <defs><mask id={mid}><rect x="-2" y="-2" width="28" height="28" fill="#fff" /><circle class="masks-cut" cx="19.2" cy="19.2" r="7.6" fill="#000" /></mask></defs>
      <g mask={`url(#${mid})`}><path class="masks-face" d={THEATER_D} transform="translate(0 24) scale(.025)" /></g>
      <g class="masks-badge">
        <circle cx="19.2" cy="19.2" r="6.4" />
        <path d={SWAP_ARROWS} fill="#fff" transform="translate(14.4 24) scale(.01)" />
      </g>
    </svg>
  )
}

/**
 * 31 dec (wens van Techpainter, gelijk aan Android): de knop in de bovenbalk. Alleen zichtbaar als er een laatste persoon is (uitzetten bij
 * de persoon in Inspiratie haalt hem weg; dan vaagt hij weg zoals hij was, zonder dat het wisselrondje nog even verschijnt). Bij elke tik wordt
 * het icoon kort iets groter. [onTap] wisselt; [otherDay]: op een andere dag dan vandaag in Dag lichter, met een korte melding.
 */
export function MasksButton({ last, on, otherDay, onTap }: { last: Person | null; on: boolean; otherDay: boolean; onTap: () => void }) {
  const [kept, setKept] = useState<{ p: Person; on: boolean } | null>(last ? { p: last, on } : null)
  const [vis, setVis] = useState(last != null)
  const btn = useRef<HTMLButtonElement>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  useEffect(() => {
    if (timer.current) { clearTimeout(timer.current); timer.current = null }
    if (last != null) { setKept({ p: last, on }); requestAnimationFrame(() => setVis(true)); return }
    setVis(false); timer.current = setTimeout(() => setKept(null), reducedMotion() ? 0 : 950)
  }, [last?.id, on])
  if (kept == null) return null
  const lang = AppStore.db.lang; const name = kept.p.name(lang)
  return (
    <span class={'masks-slot' + (vis ? ' shown' : '')}>
      <button ref={btn} type="button" class="iconbtn masks-btn" role="switch" aria-checked={kept.on} data-testid="maskers"
        aria-label={tr(kept.on ? 'ov_status_on_0' : 'ov_status_off_0', name)} title={tr(kept.on ? 'ov_me' : 'ov_on_0', kept.p.shortName(lang))}
        onClick={() => { const el = btn.current; if (el && !reducedMotion()) { el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop') } onTap() }}>
        <MasksIcon on={kept.on} dim={otherDay} />
      </button>
    </span>
  )
}
