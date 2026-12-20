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

type Mode = 'bar' | 'pill' | 'none'

export function PersonaBar({ person, last, lang, onMe, onBack }: { person: Person | null; last: Person | null; lang: string; onMe: () => void; onBack: () => void }) {
  const mode: Mode = person ? 'bar' : last ? 'pill' : 'none'
  // wat er getoond wordt blijft even staan als het wegvaagt (de inhoud van de vorige stand)
  const [shown, setShown] = useState<{ mode: Mode; p: Person | null }>({ mode, p: person ?? last })
  const [busy, setBusy] = useState(false)
  const inner = useRef<HTMLDivElement>(null); const [h, setH] = useState<number | null>(null)
  const timers = useRef<ReturnType<typeof setTimeout>[]>([])
  useEffect(() => () => timers.current.forEach(clearTimeout), [])
  const key = mode + ':' + (person?.id ?? last?.id ?? '')
  const first = useRef(true)
  useEffect(() => {
    if (first.current) { first.current = false; return }
    const fast = reducedMotion()
    setBusy(true); timers.current.forEach(clearTimeout); timers.current = []
    // eerst vervaagt de oude inhoud (150 ms), dan komt de nieuwe stand
    timers.current.push(setTimeout(() => setShown({ mode, p: person ?? last }), fast ? 0 : PERSONA_FADE_MS))
    timers.current.push(setTimeout(() => setBusy(false), fast ? PERSONA_FADE_MS : OV_SWITCH_MS))
  }, [key])
  // de hoogte volgt de inhoud (ook als een lange naam over twee regels gaat)
  useLayoutEffect(() => {
    const el = inner.current; if (!el) { setH(0); return }
    const m = () => setH(el.offsetHeight); m()
    const ro = new ResizeObserver(m); ro.observe(el); return () => ro.disconnect()
  }, [shown.mode])
  const fading = shown.mode !== mode || shown.p?.id !== (person ?? last)?.id
  const p = shown.p
  return (
    <div class="persona-wrap" style={{ height: shown.mode === 'none' ? 0 : h ?? undefined }} data-testid="leef-als-zone">
      {shown.mode !== 'none' && p != null && (
        <div ref={inner} class={'persona-in' + (fading ? ' fading' : ' shown')} key={shown.mode + p.id}>
          {shown.mode === 'bar'
            ? (
              <div class="persona-bar" data-testid="leef-als-balk">
                <PersonAvatar person={p} lang={lang} size={64} />
                <div class="persona-text onbg" data-testid="leef-als-tekst">
                  <span class="persona-l1">{tr('ov_bar_line1')}</span>
                  <span class="persona-name">{p.name(lang)}</span>
                </div>
                <button type="button" class="persona-btn" data-testid="mezelf" aria-label={tr('ov_me_description')} disabled={busy || fading} onClick={onMe}>
                  <span class="persona-btn-t">{tr('ov_me')}</span>
                  <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" /></svg>
                </button>
              </div>
            )
            : (
              <div class="persona-pillrow">
                <button type="button" class="persona-btn" data-testid="leef-als-terug" aria-label={tr('ov_back_description_0', p.name(lang))} disabled={busy || fading} onClick={onBack}>
                  <span class="persona-btn-t">{tr('ov_back_0', backName(p, lang))}</span>
                  <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v4.5h4.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" /></svg>
                </button>
              </div>
            )}
        </div>
      )}
    </div>
  )
}
