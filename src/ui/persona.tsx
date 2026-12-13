/**
 * 13 dec: balk "Leef vandaag als" bovenaan Dag. Vaste maten (balk 64, avatar 80 op 16 van links, tekst vanaf 104, knop rechts), zodat er
 * niets verspringt. Bij het wisselen van persoon vervagen alleen avatar en naam (300 ms, twee gestapelde lagen); bij "Mezelf" vervaagt de
 * hele balk (300 ms) en wordt hij pas daarna weggehaald. De avatar komt uit het persoonsrecord (geen kopie), dus een nieuwe avatar staat
 * er na Bevestigen meteen.
 */
import { useEffect, useRef, useState } from 'preact/hooks'
import type { Person } from '../core/model'
import { tr } from '../core/i18n'
import { Photos, photoVersion } from '../core/photos'
import { reducedMotion } from './theme'

export const PERSONA_FADE_MS = 300

/** Sleutel van de avatar van een persoon in de fotoopslag. */
export const avatarKey = (personId: string): string => 'avatar:' + personId

/** De avatar van [p] (eigen foto), of null. Bekende personen hebben nog geen avatarbestanden. */
export function personAvatar(p: Person): string | null {
  void photoVersion.value
  return Photos.url(avatarKey(p.id))
}

/** Twee letters: voornaam en achternaam (of de eerste twee letters van één woord). */
export function initials(name: string): string {
  const w = name.trim().split(/\s+/).filter(x => x !== '')
  if (w.length === 0) return '?'
  if (w.length === 1) return w[0].slice(0, 2).toUpperCase()
  return (w[0][0] + w[w.length - 1][0]).toUpperCase()
}

interface Face { key: string; name: string; full: string; avatar: string | null; leaving: boolean; fresh: boolean }

export function PersonaBar({ person, lang, onMe }: { person: Person | null; lang: string; onMe: () => void }) {
  const face = (p: Person, fresh: boolean): Face => ({ key: p.id, name: p.shortName(lang), full: p.name(lang), avatar: personAvatar(p), leaving: false, fresh })
  const [faces, setFaces] = useState<Face[]>(() => (person ? [face(person, false)] : []))
  const [out, setOut] = useState(false)
  const gen = useRef(0)
  const timers = useRef<ReturnType<typeof setTimeout>[]>([])
  useEffect(() => () => timers.current.forEach(clearTimeout), [])
  const later = (f: () => void) => { timers.current.push(setTimeout(f, reducedMotion() ? 0 : PERSONA_FADE_MS)) }
  const cur = person ? face(person, true) : null
  const sig = cur ? `${cur.key}|${cur.name}|${cur.avatar ?? ''}` : ''
  useEffect(() => {
    if (cur == null) {
      if (faces.length === 0) return
      const g = ++gen.current; setOut(true); later(() => { if (g === gen.current) { setFaces([]); setOut(false) } })
      return
    }
    gen.current++; setOut(false)
    const live = faces.filter(f => !f.leaving); const top = live[live.length - 1]
    if (top == null) { setFaces([{ ...cur, fresh: faces.length > 0 }]); return }
    if (top.key === cur.key && top.name === cur.name && top.avatar === cur.avatar) return
    setFaces(fs => [...fs.filter(f => !f.leaving).map(f => ({ ...f, leaving: true })), cur])
    later(() => setFaces(fs => fs.filter(f => !f.leaving)))
  }, [sig])
  if (faces.length === 0) return null
  return (
    <div class={'persona-wrap' + (out ? ' out' : ' ov-in')} data-testid="leef-als-balk" inert={out}>
      <div class="persona-bar">
        {faces.map(f => (
          <div key={f.key + (f.avatar ?? '')} class={'persona-swap' + (f.leaving ? ' leave' : f.fresh ? ' enter' : '')} aria-hidden={f.leaving ? 'true' : undefined}>
            {f.avatar != null
              ? <img class="persona-avatar" src={f.avatar} alt="" />
              : <span class="persona-avatar persona-initials" aria-hidden="true">{initials(f.full)}</span>}
            <div class={'persona-text' + (f.name.length > 14 ? ' long' : '')} data-testid="leef-als-tekst" title={f.full}>
              {tr('ov_bar_line1')}<br />{f.name}
            </div>
          </div>
        ))}
        <button type="button" class="persona-btn" data-testid="mezelf" aria-label={tr('ov_me_description')} onClick={onMe}>
          {tr('ov_me')}
          <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" /></svg>
        </button>
      </div>
    </div>
  )
}
