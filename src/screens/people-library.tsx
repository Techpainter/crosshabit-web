/*
 * Knop "naar je Habits" bij een habit van een persoon.
 * 19 dec (versie 25): een boekenplank met rechtsonder een rond plusje, in dezelfde verhouding als de agendaknop en zonder rondje erachter.
 * Tik: het plusje springt even op en er wordt een vinkje in geschreven. Staat hij al in Habits, dan staat er het vinkje (alleen een teken).
 */
import { useEffect, useRef, useState } from 'preact/hooks'
import { reducedMotion } from '../ui'

/** Duur van het schrijven van het vinkje. */
export const LIB_ANIM_MS = 640

/**
 * De knop zelf: tikvlak 48, tekening 30. Niet in Habits: knop (aria-label [addLabel], data-testid "boek-plus").
 * In Habits: alleen een teken (role img, [presentLabel], data-testid "boek-vinkje"), niet aan te tikken.
 */
export function LibraryToggle({ inLibrary, addLabel, presentLabel, onAdd }: { inLibrary: boolean; addLabel: string; presentLabel: string; onAdd: () => void }) {
  const [writing, setWriting] = useState(false)
  const was = useRef(inLibrary)
  useEffect(() => {
    if (inLibrary && !was.current && !reducedMotion()) { setWriting(true); const t = setTimeout(() => setWriting(false), LIB_ANIM_MS + 200); was.current = inLibrary; return () => clearTimeout(t) }
    was.current = inLibrary
  }, [inLibrary])
  const tap = () => { if (!inLibrary) onAdd() }
  return (
    <div role={inLibrary ? 'img' : 'button'} tabIndex={inLibrary ? undefined : 0} aria-label={inLibrary ? presentLabel : addLabel}
      data-testid={inLibrary ? 'boek-vinkje' : 'boek-plus'} class={'libtoggle' + (inLibrary ? ' ok' : '') + (writing ? ' writing' : '')}
      onClick={inLibrary ? undefined : tap} onPointerDown={e => e.stopPropagation()}
      onKeyDown={inLibrary ? undefined : e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tap() } }}>
      <svg class="libicon" width="30" height="30" viewBox="0.9 1.05 24 24" aria-hidden="true">
        <path d="M3.4 4.8v13.4M6.8 4.8v13.4M3.4 4.8h3.4" /><path d="M8.6 6.2v12M11.6 6.2v12M8.6 6.2h3" /><path d="M13 7.4l3.1-.9 2.3 8" /><path d="M1.8 19.4h14.6" />
        <circle class="gap" cx="17.6" cy="17.6" r="5.6" /><circle class="badge" cx="17.6" cy="17.6" r="4.6" />
        {!inLibrary && <path class="mark" d="M15.3 17.6h4.6M17.6 15.3v4.6" />}
        {inLibrary && <path class="mark ck" pathLength={1} d="M15.3 17.8l1.6 1.6 3.1-3.3" />}
      </svg>
    </div>
  )
}
