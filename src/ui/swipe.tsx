/*
 * Veegkaart (SwipeCard uit Ui.kt). Vegen naar rechts = bewerken; naar links schuift de kaart open met een knop "Verwijderen"
 * (een veeg alleen verwijdert nooit). Alleen een duidelijk horizontale beweging telt (minstens 2,5× zo horizontaal als verticaal);
 * begon de beweging verticaal, dan scrolt de pagina. Een open kaart sluit bij scrollen of bij aanraken van een andere kaart.
 * 5.6.1: [onEdit]/[onDelete] null = die richting doet niets. Met [editButton] toont vegen naar rechts eerst een knop met die tekst.
 */
import type { ComponentChildren, JSX } from 'preact'
import { useEffect, useMemo, useRef, useState } from 'preact/hooks'
import { Ui } from '../state'
import { newId } from '../core/model'
import { tr } from '../core/i18n'
import { Gesture, SLOP, swallowNextClick } from './dom'

const REVEAL = 116

export function SwipeCard({ onEdit, onDelete, deleteLabel, deleteText, editButton, editLabel, class: c, style, children, onSwipeLeft, swipeLeftLabel, radius = 12 }: {
  onEdit: (() => void) | null | undefined; onDelete: (() => void) | null | undefined; deleteLabel?: string
  /** 20 dec (versie 26): andere tekst op de rode knop (standaard Verwijderen) */
  deleteText?: string; editButton?: string; editLabel?: string
  class?: string; style?: JSX.CSSProperties; children?: ComponentChildren
  /** 19 dec (wens van Techpainter): ver genoeg naar links vegen voert dit meteen uit (rood vlak met [swipeLeftLabel]); terugvegen annuleert. */
  onSwipeLeft?: (() => void) | null; swipeLeftLabel?: string; radius?: number }) {
  const me = useMemo(() => newId('sw'), [])
  const [x, setX] = useState(0); const [anim, setAnim] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const st = useRef({ id: -1, sx: 0, sy: 0, base: 0, x: 0, dragging: false, dead: false })
  const cb = useRef({ onEdit, onDelete, onSwipeLeft }); cb.current = { onEdit, onDelete, onSwipeLeft }
  const to = (v: number, animate: boolean = true) => { st.current.x = v; setAnim(animate); setX(v) }
  // 21 dec (versie 27, Techpainter): na vegen naar rechts komt Habit bewerken net zo soepel op als met het potlood: de kaart
  // springt zonder animatie terug (het venster ligt er toch overheen) en het venster opent een beeld later, zodat er niet twee
  // animaties tegelijk lopen
  const openEdit = () => { to(0, false); requestAnimationFrame(() => requestAnimationFrame(() => cb.current.onEdit?.())) }

  // sluiten bij scrollen of als een andere kaart opengaat
  const open = Ui.openSwipe
  useEffect(() => { if (open !== me && st.current.x !== 0 && !st.current.dragging) to(0) }, [open])
  useEffect(() => {
    const h = () => { if (st.current.x !== 0 && !st.current.dragging) to(0) }
    window.addEventListener('scroll', h, { passive: true }); return () => window.removeEventListener('scroll', h)
  }, [])

  const down = (e: PointerEvent) => {
    if (e.button > 0) return
    if ((e.target as Element).closest?.('.swipe-btn')) return                    // tik op Verwijderen/Bewerken zelf
    if (Ui.openSwipe !== me) Ui.openSwipe = null
    st.current = { ...st.current, id: e.pointerId, sx: e.clientX, sy: e.clientY, base: st.current.x, dragging: false, dead: false }
  }
  const move = (e: PointerEvent) => {
    const s = st.current; if (e.pointerId !== s.id || s.dead) return
    if (Gesture.dragging) { s.dead = true; if (s.dragging) { s.dragging = false; Gesture.swiping = false; to(0) } return }
    const dx = e.clientX - s.sx, dy = e.clientY - s.sy
    if (!s.dragging) {
      if (Math.abs(dy) > SLOP) { s.dead = true; return }                    // verticaal begonnen: scrollen
      if (Math.abs(dx) > SLOP * 2 && Math.abs(dx) > 2.5 * Math.abs(dy)) {
        s.dragging = true; Gesture.swiping = true
        try { box.current?.setPointerCapture(e.pointerId) } catch { /* al losgelaten */ }
      }
    }
    if (s.dragging) {
      const w = box.current?.clientWidth ?? 300
      const min = cb.current.onSwipeLeft ? -w * 0.6 : cb.current.onDelete ? -REVEAL * 1.3 : 0
      const max = !cb.current.onEdit ? 0 : editButton != null ? REVEAL * 1.3 : w * 0.6
      to(Math.min(max, Math.max(min, s.base + dx)), false)
    }
  }
  const up = (e: PointerEvent, cancelled: boolean) => {
    const s = st.current; if (e.pointerId !== s.id) return
    s.id = -1
    if (s.dragging) {
      s.dragging = false; Gesture.swiping = false; swallowNextClick()
      const w = box.current?.clientWidth ?? 300; const v = s.x
      if (!cancelled && cb.current.onSwipeLeft) { if (v < -0.35 * w) { to(0, false); cb.current.onSwipeLeft() } else if (v < 0) to(0); else if (editButton == null && v > 0.35 * w && cb.current.onEdit) openEdit(); else to(0) }
      else if (!cancelled && v < -REVEAL * 0.5 && cb.current.onDelete) { to(-REVEAL); Ui.openSwipe = me }
      else if (!cancelled && editButton != null && v > REVEAL * 0.5 && cb.current.onEdit) { to(REVEAL); Ui.openSwipe = me }
      else if (!cancelled && editButton == null && v > 0.35 * w && cb.current.onEdit) openEdit()
      else to(0)
    } else if (!s.dead && !cancelled && s.x !== 0) { swallowNextClick(); to(0) }           // tik op open kaart = dicht
  }
  const press = (f: (() => void) | null | undefined) => () => { to(0, false); Ui.openSwipe = null; f?.() }

  return (
    <div ref={box} class={'swipe' + (c ? ' ' + c : '')} style={style}
      onPointerDown={down} onPointerMove={move} onPointerUp={e => up(e, false)} onPointerCancel={e => up(e, true)}>
      {x > 0 && editButton != null && (
        <div class="swipe-under" style={{ justifyContent: 'flex-start' }}>
          <button type="button" class="swipe-btn" style={{ background: 'var(--acc-btn)', color: 'var(--on-btn)' }} aria-label={editLabel ?? editButton} onClick={press(onEdit)}>{editButton}</button>
        </div>
      )}
      {x > 0 && editButton == null && (
        <div class="swipe-under" style={{ borderRadius: radius, background: 'var(--acc-btn)', padding: '0 18px', alignItems: 'center', color: 'var(--on-btn)', fontWeight: 600, fontSize: 14 }}>{tr('edit')}</div>
      )}
      {x < 0 && onSwipeLeft != null && (
        <div class="swipe-under swipe-remove" style={{ borderRadius: radius }} aria-hidden="true">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
            <path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l.9 12.2a1.5 1.5 0 0 0 1.5 1.3h6.2a1.5 1.5 0 0 0 1.5-1.3L17.5 7M10.2 10.5v6.5M13.8 10.5v6.5" /></svg>
          <span>{swipeLeftLabel}</span>
        </div>
      )}
      {x < 0 && onSwipeLeft == null && (
        <div class="swipe-under" style={{ justifyContent: 'flex-end' }}>
          <button type="button" class="swipe-btn" style={{ background: 'var(--remove)', color: 'var(--on-remove)', borderRadius: radius }} aria-label={deleteLabel ?? deleteText ?? tr('delete')} onClick={press(onDelete)}>{deleteText ?? tr('delete')}</button>
        </div>
      )}
      <div class={'swipe-top' + (anim ? ' anim' : '')} style={{ transform: x !== 0 ? `translateX(${x}px)` : undefined }}>{children}</div>
    </div>
  )
}
