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
export function LibraryToggle({ inLibrary, addLabel, presentLabel, onAdd, onPresent }: { inLibrary: boolean; addLabel: string; presentLabel: string; onAdd: () => void; onPresent?: () => void }) {
  const [writing, setWriting] = useState(false)
  const was = useRef(inLibrary)
  useEffect(() => {
    if (inLibrary && !was.current && !reducedMotion()) { setWriting(true); const t = setTimeout(() => setWriting(false), LIB_ANIM_MS + 200); was.current = inLibrary; return () => clearTimeout(t) }
    was.current = inLibrary
  }, [inLibrary])
  // 21 dec (versie 27, Techpainter): staat hij al in je habits, dan brengt een tik je naar de plek waar hij staat
  const tap = () => { if (!inLibrary) onAdd(); else onPresent?.() }
  const live = !inLibrary || onPresent != null
  return (
    <div role={live ? 'button' : 'img'} tabIndex={live ? 0 : undefined} aria-label={inLibrary ? presentLabel : addLabel}
      data-testid={inLibrary ? 'boek-vinkje' : 'boek-plus'} class={'libtoggle' + (inLibrary ? ' ok' : '') + (writing ? ' writing' : '')} style={{ position: 'relative' }}
      onClick={live ? e => { e.stopPropagation(); tap() } : undefined} onPointerDown={e => e.stopPropagation()}
      onKeyDown={live ? e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tap() } } : undefined}>
      <svg class="libicon" width="30" height="30" viewBox="0.9 1.05 24 24" aria-hidden="true" style={{ overflow: 'visible' }}>
        <path d="M3.4 4.8v13.4M6.8 4.8v13.4M3.4 4.8h3.4" /><path d="M8.6 6.2v12M11.6 6.2v12M8.6 6.2h3" /><path d="M13 7.4l3.1-.9 2.3 8" /><path d="M1.8 19.4h14.6" />
        {/* 22 dec (wens van Techpainter, ook op Android): het plusje en vinkje iets groter */}
        <g transform="translate(17.6 17.6) scale(1.25) translate(-17.6 -17.6)">
        <circle class="gap" cx="17.6" cy="17.6" r="6.3" /><circle class="badge" cx="17.6" cy="17.6" r="5.4" />
        {!inLibrary && <path class="mark" d="M14.9 17.6h5.4M17.6 14.9v5.4" />}
        {inLibrary && <path class="mark ck" pathLength={1} d="M15 17.8l1.9 1.9 3.5-3.7" />}
        </g>
      </svg>
      {/* 30 dec (wens van Techpainter): bij het toevoegen groene streepjes rond het rondje, net als bij afvinken in Dag */}
      {writing && <span class="librays" aria-hidden="true">{[0, 1, 2, 3, 4, 5, 6, 7].map(k => <i key={k} style={{ '--a': `${k * 45 + 22.5 + 90}deg` }} />)}</span>}
    </div>
  )
}
