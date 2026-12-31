/*
 * Tabblad Dag (ScreenToday.kt): afvinklijst met drie blokken in de volgorde van settings.blocks: Gepland (habits met tijd, één kader,
 * op tijd), Ongepland (habits zonder tijd, los te verslepen binnen hun blok) en Taken (alleen vandaag). Bovenaan filter, voortgangsbalk
 * (3 s ingedrukt houden = regenboog) en de voortgang in cijfers. [onAllDone]: alles van vandaag gedaan (de app toont confetti).
 * Slepen: lang indrukken; het item volgt de vinger, een lijntje in de accentkleur toont de neerzetplek; bij de rand scrolt de pagina mee.
 */
import type { ComponentChildren, JSX, VNode } from 'preact'
import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks'
import { AppStore, Ui } from '../state'
import { ALL, DayFonts, TodayParts, doneKeyHabit } from '../core/model'
import type { Db, Habit, Slot, Task } from '../core/model'
import { freshHex } from '../core/colors'
import { tr, trn } from '../core/i18n'
import { today, Days } from '../core/dates'
import { Planner } from '../core/planner'
import { OvClock, PersonaBar } from '../ui/persona'
import { useMinute } from '../ui/bglayer'
import { AgendaStore } from '../ui/agendastore'
import type { AgItem } from '../core/agenda'
import { CAL_ICON, CLOCK, DASHED_CIRCLE, dayFontFamily,
  Body, CLOCK_PLUS, DayTokens, Feedback, FilterButton, FilterChip, FoldHeader, Gesture, IconSlot, LONG_PRESS_MS, MenuPopup, MenuRow, Muted, SLOP, SvgPaths,
  SwipeCard, pastel, colorBg, plainBg, pickTime, swallowNextClick, usePal, viewportRect,
} from '../ui'
import type { DragHandle } from '../ui'
import { Emoji } from '../core/emoji'
import { installTouchGuard } from '../ui/dom'
import { reducedMotion } from '../ui/theme'
import { signal } from '@preact/signals'
import { CheckCard, useTodayCss } from './today-card'
import { TasksSection, TaskDeadline, TaskEditor, deleteTaskWithUndo, reopenTaskNow } from './tasks'
import { TODAY_TOAST_MS } from './habits-edit'

export function TodayScreen({ onAllDone }: { onAllDone: () => void }) {
  useTodayCss()
  const db = AppStore.db; const rt = AppStore.rt; const now = today(); const date = Ui.selDate(); const filter = Ui.habitFilter()
  void Ui.clock
  const past = date < now, future = date > now
  // taak intussen gearchiveerd of weg: bewerkveld dicht
  const te = Ui.taskEdit
  useEffect(() => { if (te != null && te !== 'new' && db.task(te)?.active !== true) Ui.taskEdit = null })

  // na "Over 1 uur" of een eigen tijd voor die dag staat de regel op zijn nieuwe tijd
  const raw = db.todayParts(date, filter)
  const key = (s: Slot) => Planner.shownTime(rt, s.dateOn(date), s.habit.id, s.time, db) ?? ''
  const parts = new TodayParts(raw.untimed, [...raw.timed].sort((a, b) => (key(a) < key(b) ? -1 : key(a) > key(b) ? 1 : 0)))
  const list = parts.all; const [done, total] = db.progress(date, filter)
  // 5.8 (19): afgevinkte habits staan in de groep Gedaan; even na het afvinken blijven ze nog op hun plek staan
  const isDone = (s: Slot) => DoneMove.inDone(date + '|' + s.id, db.isChecked(s.habit.id, s.dateOn(date), s.time))
  const open = new TodayParts(parts.untimed.filter(s => !isDone(s)), parts.timed.filter(s => !isDone(s)))
  // briefing 11: in Gedaan de laatst afgevinkte bovenaan (of de volgorde die je zelf sleepte); habits vóór to-do's
  const rankOf = (s: Slot) => db.doneRank(s.dateOn(date), doneKeyHabit(s.habit.id, s.time))
  // briefing 17: een regel die je in Gedaan terugvinkt, verdwijnt op zijn eigen plek (niet eerst onderaan Gedaan)
  const doneSlots = DoneMove.keepPlace('h|' + date, [...parts.timed, ...parts.untimed].filter(isDone).map((s, i) => ({ s, i, r: rankOf(s) }))
    .sort((a, b) => a.r - b.r || a.i - b.i).map(x => x.s), s => date + '|' + s.id)
  const isDoneTask = (t: Task) => DoneMove.inDone(date + '|task:' + t.id, t.completions.includes(date))
  const dayTasks = db.tasksOn(date)
  const doneTasks = DoneMove.keepPlace('t|' + date, [...new Map([...dayTasks, ...db.completedOn(date)].map(t => [t.id, t])).values()].filter(isDoneTask)
    .map((t, i) => ({ t, i, r: db.doneRank(date, 't:' + t.id) })).sort((a, b) => a.r - b.r || a.i - b.i).map(x => x.t), t => date + '|task:' + t.id)
  const openTasks = dayTasks.filter(t => !isDoneTask(t))

  const toggled = (sl: Slot, nowDone: boolean) => {
    if (nowDone && date === now && trying == null) Planner.dismiss(rt, sl.habit.id, sl.time)
    DoneMove.moved(date + '|' + sl.id, nowDone)
    const [d, t] = AppStore.dbRaw.progress(date, ALL); const allDone = d === t && t > 0
    Ui.commit()
    if (nowDone && allDone && date === now) onAllDone()
  }
  const countLabel = date === now ? tr('0_of_1_done_today', done, total) : tr('0_of_1_done', done, total)
  const pausedInfo = db.pausedToday(date)
  // D (11 dec): probeer-modus van vandaag (alleen op de echte vandaag)
  const trying = date === now ? db.overridePerson(now) : null
  return (
    <div>
      {/* 31 dec (wens van Techpainter, gelijk aan Android): alleen de pil "Leef vandaag als" (avatar en naam); wisselen gaat met de maskers in de bovenbalk */}
      <div role="status" aria-live="polite">
        <PersonaBar person={trying} lang={db.lang} />
      </div>
      {/* briefing 7: regel boven de voortgangsbalk als er vandaag habits van een gepauzeerde categorie verborgen zijn */}
      {pausedInfo && (
        <button type="button" class="paused-line" data-testid="pauze-regel" onClick={() => { Ui.goto = 'habits:map-gepauzeerd' }}>
          {trn('category_paused_banner', pausedInfo.hidden, pausedInfo.names.join(', '))}
        </button>
      )}
      {/* één regel: filtertrechter (met chip zolang er een filter actief is), de voortgangsbalk, rechts de voortgang in cijfers */}
      <div class="row onphoto" style={{ paddingBottom: past || future ? 6 : 8 }}>
        <FilterButton tabKey="today" />
        <div class="grow" style={{ padding: '0 6px' }}><ProgressBar done={done} total={total} /></div>
        {db.settings.paused && <Muted text={tr('paused_no_reminders')} size={12} style={{ paddingRight: 8 }} />}
        {total > 0 && (
          <span style={{ paddingRight: 2, color: done === total ? 'var(--chip-text)' : 'var(--muted)', fontSize: 13, fontWeight: 600, flex: '0 0 auto' }}>
            <span aria-hidden="true">{`${done}/${total}`}</span><span class="sr">{countLabel}</span>
          </span>
        )}
      </div>
      {/* 21 dec (versie 27): de gekozen mappen als kleine chips onder de voortgangsbalk, zodat ze er nooit overheen vallen */}
      <FilterChip tabKey="today" style={{ margin: "-2px 0 8px" }} />
      {/* andere dag: korte uitleg; in de toekomst kijk je alleen vooruit */}
      {(past || future) && (
        <div aria-live="polite" style={{ marginBottom: 10, borderRadius: 10, background: 'var(--chip-bg)', padding: '6px 10px' }}>
          <Body text={past ? tr('you_are_editing_0', Days.long(date, now, db.lang)) : tr('you_are_looking_ahead_to_0', Days.long(date, now, db.lang))} size={13} />
        </div>
      )}
      {list.length === 0 && (
        <Muted text={!db.habits.some(h => h.active) ? tr('no_habits_planned_yet_pick_habits') : date === now ? tr('no_habits_planned_for_today') : tr('no_habits_planned_for_this_day')}
          size={15} class="onbg" style={{ padding: '12px 4px' }} />
      )}
      <OvIn key={trying ? 'p:' + trying.id : 'eigen'} on={!OvSwitch.seen(trying?.id ?? null)}>
      <TodayList parts={open} full={parts} done={doneSlots} doneTasks={doneTasks} openTasks={openTasks} allTasks={dayTasks} date={date} canCheck={!future}
        toggled={toggled} taskToggled={(t, d) => { DoneMove.moved(date + '|task:' + t.id, d); Ui.commit() }} showTasks={date >= now} readOnly={trying != null} />
      </OvIn>
      {/* 5.5: de uitleg staat er alleen tijdens de eerste 5 keer dat de app wordt geopend */}
      {AppStore.introThisOpening && <Muted text={tr('day_hint_short')} size={11} class="onbg" style={{ paddingTop: 6 }} />}
    </div>
  )
}

/** D: zachte overgang alleen als de weergave echt wisselt (niet bij het openen van het scherm). */
/**
 * fixes v3 (36): na het wisselen tussen jezelf en een persoon komen de kaarten in Dag één voor één in beeld (40 ms verschil, 6 px omhoog),
 * terwijl de achtergrond in 700 ms overvloeit. Bij Verminder beweging vervaagt alleen de lijst als geheel.
 */
export const OV_CARD_STAGGER_MS = 40
function OvIn({ on, children }: { on: boolean; children: ComponentChildren }) {
  const ref = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const box = ref.current; if (!on || !box || typeof box.animate !== 'function') return
    if (reducedMotion()) { box.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, easing: 'ease-in-out' }); return }
    const cards = [...box.querySelectorAll<HTMLElement>('[data-flip]')].filter(el => el.querySelector('[data-flip]') == null)
    cards.forEach((el, i) => el.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }],
      { duration: 400, delay: 150 + i * OV_CARD_STAGGER_MS, easing: 'ease-out', fill: 'backwards' }))
  }, [])
  return <div ref={ref}>{children}</div>
}

const OvSwitch = {
  last: undefined as string | null | undefined,
  seen(id: string | null): boolean { const first = OvSwitch.last === undefined; const same = OvSwitch.last === id; OvSwitch.last = id; return first || same },
}

/* ---------------- voortgangsbalk ---------------- */

const RAINBOW = ['#E85D75', '#F29E4C', '#F1D45B', '#6CC48A', '#4FA3E0', '#8A7BD8', '#C77DD1']

/**
 * Voortgangsbalk. Verstopt extraatje: 3 seconden ingedrukt houden zet de regenboogmodus aan (blijft na loslaten);
 * nog eens 3 seconden zet hem weer uit. Een korte tik of scrollen doet niets. De stand wordt bewaard.
 */
function ProgressBar({ done, total }: { done: number; total: number }) {
  const rainbow = AppStore.db.settings.rainbow
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const stop = () => { if (timer.current) { clearTimeout(timer.current); timer.current = null } }
  useEffect(() => stop, [])
  const frac = total > 0 ? Math.min(1, done / total) : 0
  return (
    <div class="pbar" role="progressbar" aria-label={tr('progress')} aria-valuemin={0} aria-valuemax={Math.max(total, 0)} aria-valuenow={done} aria-valuetext={`${done}/${total}`}
      data-testid="voortgang" onContextMenu={e => e.preventDefault()}
      onPointerDown={e => {
        if (e.button > 0) return
        stop()
        timer.current = setTimeout(() => {                         // 3 seconden vastgehouden
          timer.current = null
          const db = AppStore.dbRaw; db.settings.rainbow = !db.settings.rainbow; Ui.commit(); Feedback.haptic()
          Ui.say(db.settings.rainbow ? tr('rainbow_mode_on') : tr('rainbow_mode_off'), 2000)       // 5.6: 2 seconden
        }, 3000)
      }}
      onPointerUp={stop} onPointerCancel={stop} onPointerLeave={stop}>
      <div class="pbar-track">
        {total > 0 && frac > 0 && (
          <div class="pbar-fill" style={rainbow
            ? { width: `${frac * 100}%`, background: `linear-gradient(to right, ${RAINBOW.join(', ')})`, backgroundSize: `${100 / frac}% 100%` }
            : { width: `${frac * 100}%`, background: 'var(--acc)' }} />
        )}
      </div>
    </div>
  )
}

/* ---------------- slepen ---------------- */

/** Neerzetplek: index tussen de andere items en de hoogte van het lijntje (schermcoördinaten). */
type Drop = [number, number]
interface Spec { rect: () => DOMRect | null; inner: () => HTMLElement | null; calc: () => Drop | null; drop: (i: number) => void }

/**
 * Snelheid van meescrollen tijdens slepen (px per seconde; min = omhoog). Nul zolang de vinger niet bij de rand is;
 * binnen 80 van de boven- of onderrand van het zichtbare deel loopt hij zacht op tot maximaal 900 per seconde.
 */
function edgeScrollSpeed(fingerY: number): number {
  const v = Ui.viewport ?? viewportRect(); const zone = 80, max = 900
  let depth = fingerY < v.top + zone ? -(v.top + zone - fingerY) / zone : fingerY > v.bottom - zone ? (fingerY - (v.bottom - zone)) / zone : 0
  depth = Math.max(-1, Math.min(1, depth))
  return depth * Math.abs(depth) * max
}

/**
 * Lang indrukken en slepen (liftDrag uit ScreenToday.kt). Na het lang indrukken neemt de sleep alle aanrakingen over (ook het loslaten),
 * zodat lang indrukken + loslaten nooit ook nog een tik wordt. Werkt met de plek van de vinger op het scherm, zodat het ook klopt
 * als de pagina intussen meescrolt.
 */
function useLift(box: { current: HTMLDivElement | null }, line: { current: HTMLDivElement | null }) {
  const [dragId, setDragId] = useState<string | null>(null)
  const specs = useRef(new Map<string, () => Spec>())
  const st = useRef({ id: null as string | null, fingerY: 0, startY: 0, grab: 0, pointer: -1, raf: 0, last: 0, acc: 0, mouse: false })
  const spec = (): Spec | null => { const id = st.current.id; const f = id != null ? specs.current.get(id) : undefined; return f ? f() : null }

  const paint = () => {
    const s = st.current; const sp = spec(); if (!sp) return
    const r = sp.rect(); const inn = sp.inner()
    if (r && inn) inn.style.transform = `translateY(${s.fingerY - s.grab - r.top}px)`      // 5.0: geen schaduw of vergroting
    const t = sp.calc(); Ui.dragTarget = t ? t[0] : null
    const ln = line.current, b = box.current
    if (ln && b) { if (t) { ln.style.display = 'block'; ln.style.top = `${t[1] - b.getBoundingClientRect().top - 1.5}px` } else ln.style.display = 'none' }
  }
  // meescrollen (pas als de vinger echt bewogen heeft: alleen lang indrukken vlak bij de rand scrolt nog niet)
  const frame = (ts: number) => {
    const s = st.current; if (s.id == null) return
    const v = Math.abs(s.fingerY - s.startY) < 12 ? 0 : edgeScrollSpeed(s.fingerY)
    const dt = s.last ? Math.min(0.05, (ts - s.last) / 1000) : 0; s.last = ts
    if (v !== 0 && dt > 0) {
      s.acc += v * dt; const whole = Math.trunc(s.acc)
      if (whole !== 0) { const before = window.scrollY; window.scrollBy(0, whole); s.acc -= whole; if (window.scrollY !== before) paint(); else s.acc = 0 }
    } else s.acc = 0
    s.raf = requestAnimationFrame(frame)
  }
  const moveTo = (y: number) => { if (st.current.id == null) return; st.current.fingerY = y; paint() }
  const end = (cancel: boolean) => {
    const s = st.current; if (s.id == null) return
    const sp = spec()
    cancelAnimationFrame(s.raf)
    if (!cancel && sp) { const t = sp.calc(); if (t) sp.drop(t[0]) }
    s.id = null; s.pointer = -1; Gesture.dragging = false; Ui.dragTarget = null
    if (line.current) line.current.style.display = 'none'
    // de klik die de browser na loslaten nog stuurt (touch alleen zonder te bewegen; muis ook als hij nog boven dezelfde knop kan staan)
    // mag niets afvinken of openen; na een echte verplaatsing komt er geen klik, en dan mag de volgende tik niet verloren gaan
    if (Math.abs(s.fingerY - s.startY) < (s.mouse ? 48 : SLOP)) swallowNextClick()
    setDragId(null); detach()
  }
  const onMove = (e: PointerEvent) => { if (st.current.id != null && e.pointerId === st.current.pointer) { e.preventDefault(); moveTo(e.clientY) } }
  const onUp = (e: PointerEvent) => { if (e.pointerId === st.current.pointer) end(false) }
  // vinger: verder via touch-events; muis of pen (Firefox op de Mac na een native sleepbegin): neerzetten op de laatste plek
  const onCancel = (e: PointerEvent) => { if (e.pointerId !== st.current.pointer) return; if (e.pointerType === 'touch') st.current.pointer = -2; else end(false) }
  const noNative = (e: Event) => { if (st.current.id != null) e.preventDefault() }
  const onTouch = (e: TouchEvent) => { if (st.current.id != null && e.touches[0]) moveTo(e.touches[0].clientY) }
  const onTouchEnd = (e: TouchEvent) => { if (st.current.id != null && st.current.pointer === -2 && e.touches.length === 0) end(e.type === 'touchcancel') }
  const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') end(true) }
  const listeners: [string, EventListener, AddEventListenerOptions?][] = [
    ['pointermove', onMove as EventListener], ['pointerup', onUp as EventListener], ['pointercancel', onCancel as EventListener],
    ['touchmove', onTouch as EventListener, { passive: true }], ['touchend', onTouchEnd as EventListener], ['touchcancel', onTouchEnd as EventListener],
    ['keydown', onKey as EventListener], ['dragstart', noNative as EventListener],
  ]
  const attached = useRef<typeof listeners | null>(null)
  function attach() { attached.current = listeners; for (const [n, f, o] of listeners) window.addEventListener(n, f, o) }
  function detach() { const l = attached.current; attached.current = null; if (l) for (const [n, f] of l) window.removeEventListener(n, f) }
  useEffect(() => { installTouchGuard(); return () => { if (st.current.id != null) { cancelAnimationFrame(st.current.raf); Gesture.dragging = false; Ui.dragTarget = null; detach() } } }, [])

  /** Sleepgreep voor item [id]; [make] geeft de nieuwste meet- en neerzetfuncties. */
  const handle = (id: string, make: () => Spec): DragHandle => {
    specs.current.set(id, make)
    return {
      'data-drag': id,
      onContextMenu: (e: Event) => e.preventDefault(),
      onDragStart: (e: Event) => e.preventDefault(),
      onPointerDown: (e: PointerEvent) => {
        if (e.button > 0 || st.current.id != null) return
        if (e.pointerType === 'mouse' && !(e.target as Element).closest?.('input')) e.preventDefault()      // geen tekstselectie met de muis
        const sx = e.clientX, sy = e.clientY, pid = e.pointerId; let lastY = sy
        const cancel = () => { clearTimeout(t); window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', cancel); window.removeEventListener('pointercancel', cancel) }
        // G (11 dec): met de muis start slepen meteen bij een verticale beweging; met een vinger na een korte druk
        const mv = (ev: PointerEvent) => {
          if (ev.pointerId !== pid) return; lastY = ev.clientY
          const dx = ev.clientX - sx, dy = ev.clientY - sy
          if (Math.hypot(dx, dy) <= SLOP || Gesture.swiping) { if (Gesture.swiping) cancel(); return }
          if (e.pointerType === 'mouse' && Math.abs(dy) > Math.abs(dx)) start(); else cancel()
        }
        const t = setTimeout(() => start(), id.startsWith('block:') ? BLOCK_HOLD_MS : LONG_PRESS_MS)          // 31 dec (Techpainter): een groep verslepen na kort vasthouden
        const start = () => {
          cancel()
          const sp = specs.current.get(id)?.(); const r = sp?.rect(); if (!sp || !r) return
          const s = st.current
          s.id = id; s.pointer = pid; s.fingerY = lastY; s.startY = lastY; s.grab = lastY - r.top; s.last = 0; s.acc = 0; s.mouse = e.pointerType === 'mouse'
          Gesture.dragging = true; Ui.openSwipe = null; Feedback.haptic(); try { getSelection()?.removeAllRanges() } catch { /* geen selectie */ }
          setDragId(id); attach(); paint(); s.raf = requestAnimationFrame(frame)
        }
        window.addEventListener('pointermove', mv); window.addEventListener('pointerup', cancel); window.addEventListener('pointercancel', cancel)
      },
    }
  }
  return { dragId, handle, st }
}

/* ---------------- briefing 12: afvinkanimatie ---------------- */

/** Briefing 12: de tijdlijn (ms). De bandduur hangt af van het aantal rijen dat meebeweegt. Alles instelbaar. */
/** A1 (11 dec): geen stoot of pop meer: zacht naar achteren (0,97) met een cross dissolve, 260 ms ease-out; landen 260 ms ease-in. */
export const DM = { STOOT: 0, HOLD: 700, LEAVE: 360, LAND_DELAY: 0, LAND: 260, BAND_BASE: 400, BAND_STEP: 20, BAND_MAX: 600, BAND_FREE: 5, POP: 260, REDUCED: 200, BACK: 0.94 }

/** Duur D van de band: 400 ms bij 1 tot 5 rijen, daarna 20 ms per extra rij, hoogstens 600 ms (bij 15 rijen). */
export function bandDuration(rows: number): number {
  return rows <= DM.BAND_FREE ? DM.BAND_BASE : Math.min(DM.BAND_MAX, DM.BAND_BASE + (rows - DM.BAND_FREE) * DM.BAND_STEP)
}
/** Totale duur van afvinken tot stilstand: terugtrekken plus band. */
export function totalDuration(rows: number): number { return DM.HOLD + DM.LEAVE + bandDuration(rows) }

/**
 * Landing van de habit op zijn nieuwe plek, als keyframes over de bandduur [d] (start = begin van de band). Hij staat op 0,97 tot
 * [DM.POP] ms voor het einde en groeit dan met ease-in naar 1, zonder overschot (A1, 11 dec). [undo]: de 4 px gaan mee terug naar 0.
 */
export function landingFrames(d: number, undo: boolean): Keyframe[] {
  const y = undo ? 'translateY(4px) ' : ''
  const hold = Math.max(0, (d - DM.POP) / d)
  return [
    { offset: 0, transform: `${y}scale(${DM.BACK})` },
    { offset: hold, transform: `${y}scale(${DM.BACK})`, easing: 'ease-in' },
    { offset: 1, transform: 'none' },
  ]
}

/**
 * Briefing 17 (9): dezelfde verschijning als een habit die in Dag landt (fade en pop), ook voor andere lijsten (nieuwe persoon).
 * Minder beweging: alleen een korte fade.
 */
export function playArrive(el: HTMLElement): void {
  if (typeof el.animate !== 'function') return
  if (reducedMotion()) { el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: DM.REDUCED, easing: 'ease-out' }); return }
  const d = bandDuration(1)
  el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: DM.LAND, delay: Math.max(0, d - DM.LAND), easing: 'ease-in', fill: 'backwards' })
  el.animate(landingFrames(d, false), { duration: d, fill: 'backwards' })
}

/**
 * Overgang naar en uit Gedaan (briefing 12, A1 van 11 dec). Afvinken: in 260 ms gaat de rij zacht naar achteren (0,97) en vervaagt
 * (ease-out; CSS-klasse row-leave). Dan schuift de band (alle rijen die van plek veranderen, groepskoppen inbegrepen) als één blok
 * met duur D en ease-in-out (FLIP), en landt de habit in de laatste 260 ms van de band: fade in en 0,97 → 1 (ease-in), geen pop. Ongedaan maken spiegelt dit (row-leave-undo, zonder stoot). De invoer blijft vrij: animaties lopen naast elkaar, een
 * nieuwe meting gaat uit van wat er op dat moment te zien is. Minder beweging: alleen een fade van 200 ms.
 */
const DoneMove = {
  open: true,
  /** Regels die nog op hun oude plek terugtrekken: sleutel -> soort en timer. */
  pending: new Map<string, { undo: boolean; timer: number }>(),
  /** Regels die net op hun nieuwe plek staan en nog moeten landen. */
  arrived: new Map<string, boolean>(),
  started: new WeakSet<Element>(),
  running: new Set<Animation>(),
  /** Posities (t.o.v. de lijst) vlak vóór de verplaatsing. */
  before: null as Map<string, number> | null,
  box: null as HTMLElement | null,
  /** Laatst getoonde volgorde van Gedaan (sleutels), per lijst. */
  shown: new Map<string, string[]>(),
  /**
   * Briefing 17: regels die uit Gedaan vertrekken (terugvinken, nog aan het terugtrekken) houden hun getoonde plek; de rest staat
   * in de gewone volgorde. Zonder dit sprong de vertrekkende regel naar de onderkant van Gedaan (de "spookbalk").
   */
  keepPlace<T>(list: string, items: T[], keyOf: (x: T) => string): T[] {
    const prev = this.shown.get(list) ?? []
    const leaving = items.filter(x => { const p = this.pending.get(keyOf(x)); return p != null && p.undo && prev.includes(keyOf(x)) })
    const out = items.filter(x => !leaving.includes(x))
    for (const x of leaving.sort((a, b) => prev.indexOf(keyOf(a)) - prev.indexOf(keyOf(b)))) out.splice(Math.min(prev.indexOf(keyOf(x)), out.length), 0, x)
    this.shown.set(list, out.map(keyOf))
    return out
  },
  /** Staat de regel (nu) in Gedaan? Tijdens het terugtrekken nog in de oude groep. */
  inDone(key: string, checked: boolean): boolean { return this.pending.has(key) ? !checked : checked },
  moved(key: string, nowDone: boolean) {
    const was = this.pending.get(key)
    if (was) { clearTimeout(was.timer); this.pending.delete(key); AppStore.bump(); return }      // tweede tik tijdens het terugtrekken: blijft staan
    if (reducedMotion()) { this.arrived.set(key, !nowDone); AppStore.bump(); return }
    // 13 dec (5): afvinken laat de regel eerst DM.HOLD ms staan (de afgeronde status is dan goed te zien); terugvinken gaat meteen
    const timer = window.setTimeout(() => { if (this.pending.has(key)) this.move(key) }, (nowDone ? DM.HOLD : 0) + DM.LEAVE)
    this.pending.set(key, { undo: !nowDone, timer }); AppStore.bump()
    // fixes v3 (1): terwijl de regel vervaagt, schuift de ruimte eronder al dicht (geen lege kaart); de band hoeft daarna alleen Gedaan te vullen
    if (nowDone) window.setTimeout(() => { if (this.pending.get(key)?.undo === false) this.collapse(key.slice(key.indexOf('|') + 1)) }, DM.HOLD)
  },
  collapsing: new Set<Animation>(),
  collapse(flipKey: string) {
    const el = this.box?.querySelector<HTMLElement>(`[data-flip="${CSS.escape(flipKey)}"]`); if (!el || typeof el.animate !== 'function') return
    const h = el.getBoundingClientRect().height
    const a = el.animate([{ height: h + 'px', overflow: 'hidden' }, { height: '0px', overflow: 'hidden' }], { duration: DM.LEAVE, easing: 'cubic-bezier(.4, 0, .2, 1)', fill: 'forwards' })
    this.collapsing.add(a)
  },
  /** Teller van Gedaan: telt een regel mee zodra hij is afgevinkt (en niet meer zodra hij is teruggevinkt), ook tijdens de overgang. */
  pendingDelta(date: string): number {
    let d = 0; for (const [k, p] of this.pending) if (k.startsWith(date + '|')) d += p.undo ? -1 : 1
    return d
  },
  move(key: string) {
    // 31 dec (Techpainter, gelijk aan Android): is Dag intussen weg (een ander tabblad), dan staat de regel meteen op zijn nieuwe plek
    if (this.box == null || !this.box.isConnected) { this.pending.delete(key); this.arrived.delete(key); this.before = null; AppStore.bump(); return }
    this.before = this.measure()
    const p = this.pending.get(key); this.pending.delete(key); this.arrived.set(key, p?.undo ?? false)
    AppStore.bump()
  },
  measure(): Map<string, number> {
    const m = new Map<string, number>(); const box = this.box; if (!box) return m
    const top = box.getBoundingClientRect().top
    box.querySelectorAll<HTMLElement>('[data-flip]').forEach(el => m.set(el.dataset.flip!, el.getBoundingClientRect().top - top))
    return m
  },
  play(el: Element, frames: Keyframe[], opts: KeyframeAnimationOptions): void {
    if (typeof (el as HTMLElement).animate !== 'function') return
    const a = (el as HTMLElement).animate(frames, opts); this.running.add(a)
    a.onfinish = a.oncancel = () => { this.running.delete(a) }
  },
  /** Na het tekenen: de band schuift als één blok vanaf zijn oude plek; de nieuwe regel landt. Regels buiten de band staan stil. */
  flip() {
    const box = this.box; if (!box) return
    const arrivals = [...box.querySelectorAll<HTMLElement>('.row-arrive')].filter(el => !this.started.has(el))
    if (reducedMotion()) {
      for (const el of arrivals) { this.started.add(el); this.play(el, [{ opacity: 0 }, { opacity: 1 }], { duration: DM.REDUCED, easing: 'ease-out' }) }
      if (arrivals.length > 0) this.settle(DM.REDUCED)
      this.before = null; return
    }
    const old = this.before; this.before = null
    for (const a of this.collapsing) a.cancel(); this.collapsing.clear()
    if (!old) return
    // lopende bandbewegingen stoppen en vanaf de huidige (zichtbare) plek verder: geen sprongen bij snel achter elkaar tikken
    for (const a of [...this.running]) if ((a as Animation & { dmBand?: boolean }).dmBand) a.cancel()
    const now = this.measure()
    const moves: [HTMLElement, number][] = []
    box.querySelectorAll<HTMLElement>('[data-flip]').forEach(el => {
      const k = el.dataset.flip!; const was = old.get(k), is = now.get(k)
      if (was == null || is == null || Math.abs(was - is) < 1) return
      // binnen een blok dat zelf meeschuift, alleen het verschil met dat blok
      const parent = el.parentElement?.closest<HTMLElement>('[data-flip]')
      const pk = parent?.dataset.flip; const pd = pk != null && old.get(pk) != null && now.get(pk) != null ? old.get(pk)! - now.get(pk)! : 0
      moves.push([el, was - is - pd])
    })
    const d = bandDuration(moves.length)
    for (const [el, delta] of moves) {
      if (Math.abs(delta) < 1) continue
      if (typeof el.animate !== 'function') continue
      const a = el.animate([{ transform: `translateY(${delta.toFixed(1)}px)` }, { transform: 'none' }], { duration: d, easing: 'ease-in-out' }) as Animation & { dmBand?: boolean }
      a.dmBand = true; this.running.add(a); a.onfinish = a.oncancel = () => { this.running.delete(a) }
    }
    for (const el of arrivals) {
      this.started.add(el)
      const undo = el.classList.contains('row-arrive-undo')
      this.play(el, [{ opacity: 0 }, { opacity: 1 }], { duration: DM.LAND, delay: Math.max(0, d - DM.LAND), easing: 'ease-in', fill: 'backwards' })
      this.play(el, landingFrames(d, undo), { duration: d, fill: 'backwards' })
    }
    this.settle(d)
  },
  /** 31 dec: alle lopende overgangen stoppen (Dag verdwijnt): geen oude metingen, geen half weggezakte regels. */
  stopAll() {
    for (const p of this.pending.values()) clearTimeout(p.timer)
    this.pending.clear(); this.arrived.clear(); this.before = null
    for (const a of this.collapsing) a.cancel(); this.collapsing.clear()
    for (const a of [...this.running]) a.cancel(); this.running.clear()
    this.box = null
  },
  /** Na de landing: de regels zijn gewoon weer regels. */
  settle(ms: number) {
    const keys = [...this.arrived.keys()]
    window.setTimeout(() => { keys.forEach(k => this.arrived.delete(k)) }, ms + 50)
  },
  cls(date: string, sl: Slot): string | undefined { return this.clsKey(date + '|' + sl.id) },
  taskCls(date: string, id: string): string | undefined { return this.clsKey(date + '|task:' + id) },
  clsKey(k: string): string | undefined {
    const p = this.pending.get(k)
    return p ? (p.undo ? 'row-leave-undo' : 'row-leave') : this.arrived.has(k) ? (this.arrived.get(k) ? 'row-arrive row-arrive-undo' : 'row-arrive') : undefined
  },
}

/* ---------------- de drie blokken ---------------- */

/**
 * Drie blokken in de volgorde van settings.blocks. Een heel blok verplaats je door het kader met tijden of de kop lang in te drukken;
 * habits zonder tijd en taken versleep je los binnen hun blok. Een lijntje in de accentkleur toont de neerzetplek.
 */
function TodayList({ parts, full, done, doneTasks, openTasks, allTasks, date, canCheck, toggled, taskToggled, showTasks, readOnly = false }: {
  parts: TodayParts; full: TodayParts; done: Slot[]; doneTasks: Task[]; openTasks: Task[]; allTasks: Task[]; date: string; canCheck: boolean
  toggled: (sl: Slot, nowDone: boolean) => void; taskToggled: (t: Task, nowDone: boolean) => void; showTasks: boolean
  /** D: habits van een persoon in de probeer-modus: alleen afvinken (niet slepen, geen tijd wijzigen). */
  readOnly?: boolean }) {
  const db = AppStore.db; const p = usePal()
  const box = useRef<HTMLDivElement>(null); const line = useRef<HTMLDivElement>(null)
  // vaste buitenkant (gemeten) en de meeschuivende binnenlaag van regels ("task:id" of slot-id) en blokken
  const rows = useRef(new Map<string, HTMLElement>()); const rowIn = useRef(new Map<string, HTMLElement>())
  const blocks = useRef(new Map<string, HTMLElement>()); const blockIn = useRef(new Map<string, HTMLElement>())
  const { dragId, handle, st } = useLift(box, line)
  const reg = (m: { current: Map<string, HTMLElement> }, k: string) => (el: HTMLElement | null) => { if (el) m.current.set(k, el); else m.current.delete(k) }
  // na het neerzetten (de nieuwe volgorde staat er): de verschuivingen weg
  useLayoutEffect(() => { DoneMove.box = box.current; if (dragId == null) DoneMove.flip() })
  // 31 dec (Techpainter, gelijk aan Android: terug naar Dag verdween een afgevinkte habit opnieuw en schoof de lijst vanaf de bovenkant in
  // beeld): wissel je van tabblad terwijl een regel nog wegzakt, dan stopt die beweging en staat de regel meteen op zijn nieuwe plek
  useEffect(() => () => DoneMove.stopAll(), [])
  useLayoutEffect(() => { if (dragId == null) { rowIn.current.forEach(el => { el.style.transform = '' }); blockIn.current.forEach(el => { el.style.transform = '' }) } })

  const tasks = openTasks                  // 5.8: de open to-do's van de gekozen dag (met tijd eerst); afgeronde staan in Gedaan
  // briefing 11: Gedaan staat er altijd, ook leeg
  // 19 dec (versie 25): Leef als toont de dag van de persoon zonder je eigen afspraken; 20 dec (versie 26, Techpainter): je eigen To-do's blijven wel zichtbaar
  const live = readOnly
  const visible = db.settings.blocks.filter(b => b === 'timed' ? parts.timed.length > 0 || openTasks.some(t => t.dueTime != null) || (!live && AgendaStore.itemsOn(date).length > 0) : b === 'untimed' ? parts.untimed.length > 0 : b === 'done' ? true : showTasks)
  const rect = (m: Map<string, HTMLElement>, k: string) => m.get(k)?.getBoundingClientRect() ?? null
  const half = 6, rowGap = 3

  /** Meetpunt van een gesleept blok: omhoog de bovenrand, omlaag de onderrand. */
  const probe = (r: DOMRect) => { const top = st.current.fingerY - st.current.grab; return top < r.top ? top : top > r.top ? top + r.height : r.top + r.height / 2 }
  /** Neerzetplek binnen een lijst regels: het lijntje volgt de vinger zelf (staat altijd vlak bij de vinger). */
  const dropIn = (ids: string[], id: string): Drop | null => {
    const r = rect(rows.current, id); if (!r) return null; const cy = st.current.fingerY
    const others = ids.filter(k => k !== id && rows.current.has(k)).map(k => rect(rows.current, k)!)
    const idx = others.filter(o => o.top + o.height / 2 < cy).length
    const y = others.length === 0 ? r.top : idx > 0 ? others[idx - 1].bottom - rowGap : others[0].top - rowGap
    return [idx, y]
  }
  const dropBlock = (b: string): Drop | null => {
    const r = rect(blocks.current, b); if (!r) return null; const cy = probe(r)
    const others = visible.filter(k => k !== b && blocks.current.has(k)).map(k => rect(blocks.current, k)!)
    const idx = others.filter(o => o.top + o.height / 2 < cy).length
    const y = others.length === 0 ? r.top : idx > 0 ? others[idx - 1].bottom + half : others[0].top - half
    return [idx, y]
  }
  const placeBlock = (b: string, idx: number) => {
    const others = visible.filter(k => k !== b); others.splice(Math.max(0, Math.min(idx, others.length)), 0, b)
    AppStore.dbRaw.moveBlocks(others); AppStore.introAct(); Ui.commit(); Feedback.haptic()
  }
  const blockDrag = (b: string) => handle('block:' + b, () => ({
    rect: () => rect(blocks.current, b), inner: () => blockIn.current.get(b) ?? null, calc: () => dropBlock(b),
    drop: i => { if (i !== visible.indexOf(b)) placeBlock(b, i) },
  }))
  /** Toegankelijk alternatief voor blokslepen: blok omhoog of omlaag (verborgen knoppen voor de schermlezer). */
  const blockActions = (b: string, name: string) => {
    const i = visible.indexOf(b)
    return (
      <>
        {i > 0 && <button type="button" class="sr" onClick={() => placeBlock(b, i - 1)}>{tr('move_block_0_up', name)}</button>}
        {i >= 0 && i < visible.length - 1 && <button type="button" class="sr" onClick={() => placeBlock(b, i + 1)}>{tr('move_block_0_down', name)}</button>}
      </>
    )
  }
  const header = (title: string, slots: Slot[], open: boolean, h: DragHandle | undefined, onToggle: () => void, icon?: readonly string[], extra: Task[] = []) => {
    const n = slots.filter(s => db.isChecked(s.habit.id, s.dateOn(date), s.time)).length + extra.filter(t => t.done).length
    const all = slots.length + extra.length
    // 19 dec (versie 25): gepland en ongepland zonder icoon: een greepje (tik = in- of uitklappen, ingedrukt houden = slepen), het getal
    // rechts en ingeklapt een regel met de iconen van de habits erin. De naam blijft er voor de schermlezer bij.
    if (icon != null) {
      const icons = [...new Set(slots.map(s => s.habit.icon).filter((x): x is string => x != null && x !== ''))]
      return <GripHeader title={title} badge={`${n}/${all}`} badgeDesc={tr('0_of_1_done', n, all)} open={open} handle={h} onToggle={onToggle} icons={icons} more={all - icons.length} />
    }
    return <FoldHeader day title={title} icon={icon} badge={`${n}/${all}`} badgeDesc={tr('0_of_1_done', n, all)} open={open} handle={h} onToggle={onToggle} />
  }

  // 19 dec (wens van Techpainter): geplande regels op tijd, met een nu-lijn op de plek van het huidige tijdstip (alleen vandaag, schuift elke minuut mee)
  const nowMin = useMinute()
  // 5.6.2: één besluit voor de hele groep; 22 dec (Techpainter): zonder iconen bij de habits heeft alleen een afspraak een icoon (zonder icoonvak)
  const timedSlot = parts.timed.some(s => !!s.habit.icon)
  const minOf = (t: string | null | undefined) => t != null && /^\d\d:\d\d$/.test(t) ? parseInt(t.slice(0, 2), 10) * 60 + parseInt(t.slice(3), 10) : 0
  const timedEntries: { key: string; min: number; el: VNode; tint?: string | null }[] = parts.timed.map(sl => {
    const on = sl.dateOn(date); const shown = Planner.shownTime(AppStore.rt, on, sl.habit.id, sl.time, db)
    return { key: sl.id, min: minOf(shown) - (on < date ? 1440 : 0), tint: pastel(db.habitColor(sl.habit), p), el: (
      <div class={DoneMove.cls(date, sl)}>
        <TodayCard slot={sl} screenDate={date} canCheck={canCheck} framed={false} iconSlot={timedSlot} onToggled={d => toggled(sl, d)} readOnly={readOnly} />
      </div>
    ) }
  })
  // to-do's met een tijd: tussen de habits op hun tijd, met de chip To-do; de volgorde wijzig je alleen met de tijd
  for (const t of openTasks) {
    if (t.dueTime == null || Ui.taskEdit === t.id) continue
    timedEntries.push({ key: 'ttask:' + t.id, min: minOf(t.dueTime), el: <TimedTask task={t} date={date} iconSlot={timedSlot} onToggled={d => taskToggled(t, d)} /> })
  }
  // 19 dec (wens van Techpainter): afspraken uit je agenda (alleen lezen) op hun tijd; hele dagen als smalle regel boven het klokje
  const agenda = live ? [] : AgendaStore.itemsOn(date)
  const allDay = agenda.filter(a => a.allDay)
  for (const a of agenda) if (!a.allDay) timedEntries.push({ key: 'ag:' + a.key, min: minOf(a.start), el: <AgendaRow item={a} slot={timedSlot} /> })
  timedEntries.sort((a, b) => a.min - b.min)
  const nowAt = date === today() ? timedEntries.filter(e => e.min <= nowMin).length : -1
  const untimedIds = parts.untimed.map(s => s.id)
  const untimedSlot = parts.untimed.some(s => !!s.habit.icon)
  const Untimed = (sl: Slot, i: number) => {
    const k = sl.id
    const place = (to: number) => {
      const others = parts.untimed.filter(s => s.id !== k)
      AppStore.dbRaw.placeToday(sl.habit.id, others[to]?.habit.id ?? null, others[to - 1]?.habit.id ?? null); AppStore.introAct(); Ui.commit(); Feedback.haptic()
    }
    const h = handle(k, () => ({ rect: () => rect(rows.current, k), inner: () => rowIn.current.get(k) ?? null, calc: () => dropIn(untimedIds, k), drop: to => { if (to !== i) place(to) } }))
    return (
      <div key={k} ref={reg(rows, k)} data-flip={k} {...(readOnly ? {} : h as JSX.HTMLAttributes<HTMLDivElement>)} style={{ position: 'relative', zIndex: dragId === k ? 1 : undefined }}>
        <div ref={reg(rowIn, k)} class={DoneMove.cls(date, sl)} style={{ paddingBottom: 6 }}>
          <TodayCard slot={sl} screenDate={date} canCheck={canCheck} framed iconSlot={untimedSlot} onToggled={d => toggled(sl, d)} readOnly={readOnly} />
        </div>
        {!readOnly && i > 0 && <button type="button" class="sr" onClick={() => place(i - 1)}>{tr('move_up') + ': ' + sl.habit.name(db.lang)}</button>}
        {!readOnly && i < parts.untimed.length - 1 && <button type="button" class="sr" onClick={() => place(i + 1)}>{tr('move_down') + ': ' + sl.habit.name(db.lang)}</button>}
      </div>
    )
  }
  // 5.8: to-do's met een tijd staan op tijd en zijn niet te verslepen; alleen die zonder tijd hebben een eigen volgorde
  const loose = tasks.filter(t => t.dueTime == null)
  const taskIds = loose.map(t => 'task:' + t.id)
  const taskRow = (task: Task, _i: number, child: VNode) => {
    const k = 'task:' + task.id
    if (task.dueTime != null) return <div key={k} data-flip={k}><div class={DoneMove.taskCls(date, task.id)}>{child}</div></div>
    const i = loose.indexOf(task)
    const h = handle(k, () => ({ rect: () => rect(rows.current, k), inner: () => rowIn.current.get(k) ?? null, calc: () => dropIn(taskIds, k),
      drop: to => { if (to !== i) { AppStore.dbRaw.moveTask(task.id, to); Ui.commit(); Feedback.haptic() } } }))
    return (
      <div key={k} ref={reg(rows, k)} data-flip={k} {...(h as JSX.HTMLAttributes<HTMLDivElement>)} style={{ position: 'relative', zIndex: dragId === k ? 1 : undefined }}>
        <div ref={reg(rowIn, k)} class={DoneMove.taskCls(date, task.id)}>{child}</div>
      </div>
    )
  }

  /**
   * Briefing 11: één regel in Gedaan. Slepen kan alleen binnen dezelfde soort (habits of to-do's) en binnen Gedaan; buiten de groep
   * loslaten zet hem terug. Er verandert nooit een status. Voor de schermlezer: omhoog en omlaag.
   */
  const DoneItem = (kind: 'h' | 't', k: string, i: number, count: number, name: string, child: VNode, cls: string | undefined) => {
    const ids = kind === 'h' ? done.map(s => 'done:' + s.id) : doneTasks.map(t => 'done:task:' + t.id)
    const place = (to: number) => { placeDone(kind, i, to); Feedback.haptic() }
    const fixed = readOnly && kind === 'h'         // D: persoon-habits in Gedaan staan vast
    const h = handle(k, () => ({ rect: () => rect(rows.current, k), inner: () => rowIn.current.get(k) ?? null, calc: () => dropIn(ids, k), drop: to => { if (to !== i) place(to) } }))
    return (
      <div key={k} ref={reg(rows, k)} data-flip={k} {...(fixed ? {} : h as JSX.HTMLAttributes<HTMLDivElement>)} style={{ position: 'relative', zIndex: dragId === k ? 1 : undefined }}>
        <div ref={reg(rowIn, k)} class={cls} style={{ paddingBottom: 6 }}>{child}</div>
        {!fixed && i > 0 && <button type="button" class="sr" onClick={() => place(i - 1)}>{tr('move_up') + ': ' + name}</button>}
        {!fixed && i < count - 1 && <button type="button" class="sr" onClick={() => place(i + 1)}>{tr('move_down') + ': ' + name}</button>}
      </div>
    )
  }
  const placeDone = (kind: 'h' | 't', from: number, to: number) => {
    const d = AppStore.dbRaw
    if (kind === 't') {
      const keys = doneTasks.map(t => 't:' + t.id); const [x] = keys.splice(from, 1); keys.splice(to, 0, x)
      d.setDoneOrder(date, keys)
    } else {
      const list = [...done]; const [x] = list.splice(from, 1); list.splice(to, 0, x)
      // per afvinkdatum (een regel van na middernacht hoort bij de dag ervoor)
      for (const day of new Set(list.map(s => s.dateOn(date)))) d.setDoneOrder(day, list.filter(s => s.dateOn(date) === day).map(s => doneKeyHabit(s.habit.id, s.time)))
    }
    Ui.commit()
  }

  return (
    <div ref={box} class="today-list">
      {visible.map((b, bi) => {
        // het blok met de gesleepte regel ligt bovenop de andere blokken
        const front = dragId === 'block:' + b || (b === 'tasks' && !!dragId?.startsWith('task:')) || (b === 'untimed' && parts.untimed.some(s => s.id === dragId))
          || (b === 'done' && !!dragId?.startsWith('done:'))
        const outer = { ref: reg(blocks, b), style: { position: 'relative', zIndex: front ? 2 : undefined } as JSX.CSSProperties }
        let content: VNode
        if (b === 'timed') {
          const open = db.settings.timedOpen
          // het hele blok (kop en kader) is de sleepgreep
          content = (
            <div {...outer} {...(blockDrag(b) as JSX.HTMLAttributes<HTMLDivElement>)} style={outer.style}>
              <div ref={reg(blockIn, b)}>
                {allDay.map(a => <AgendaAllDay key={a.key} item={a} slot={timedSlot} />)}
                {header(tr('scheduled'), full.timed, open, undefined, () => { db.settings.timedOpen = !open; Ui.commit() }, CLOCK, allTasks.filter(t => t.dueTime != null))}
                {blockActions(b, tr('with_time'))}
                {open && (
                  <>
                  {/* 20 dec (versie 26, Techpainter): de nu-lijn zonder eigen vlak: boven of onder het kader als hij voor de eerste of na de laatste
                      habit valt, anders precies op de grens tussen twee habits (hij neemt geen ruimte in) */}
                  {nowAt === 0 && timedEntries.length > 0 && <NowLine minute={nowMin} place="before" />}
                  <div role="group" class="daybox" aria-label={tr('habits_with_a_time')} style={{ position: 'relative', borderRadius: 16, overflow: 'hidden', background: 'var(--surface)' }}>
                    {timedEntries.map((e, i) => (
                      <div key={e.key} data-flip={e.key} style={{ position: 'relative' }}>
                        {i === nowAt && i > 0 && <NowLine minute={nowMin} place="between" />}
                        {/* 20 dec (versie 26, Techpainter): tussen geplande habits een subtiele ingedrukte lijn (niet waar de nu-lijn staat) */}
                        {i > 0 && i !== nowAt && <div class="tdiv" aria-hidden="true" />}
                        {e.el}
                      </div>
                    ))}
                    {/* 20 dec (versie 26, Techpainter): glasrandje over de habits heen (een rand binnen de kaart zou onder de gekleurde regels verdwijnen) */}
                    <div aria-hidden="true" class="glass-over" style={{ position: 'absolute', inset: 0, borderRadius: 16, pointerEvents: 'none', zIndex: 4 }} />
                  </div>
                  {nowAt === timedEntries.length && timedEntries.length > 0 && <NowLine minute={nowMin} place="after" />}
                  </>
                )}
              </div>
            </div>
          )
        } else if (b === 'untimed') {
          const open = db.settings.untimedOpen
          // hier alleen de kop als sleepgreep: de regels zelf versleep je los binnen de groep
          content = (
            <div {...outer}>
              <div ref={reg(blockIn, b)}>
                {header(tr('unscheduled'), full.untimed, open, blockDrag(b), () => { db.settings.untimedOpen = !open; Ui.commit() }, DASHED_CIRCLE)}
                {blockActions(b, tr('without_time'))}
                {open && parts.untimed.map((sl, i) => Untimed(sl, i))}
              </div>
            </div>
          )
        } else if (b === 'done') {
          const open = DoneMove.open
          const n = Math.max(0, done.length + doneTasks.length + DoneMove.pendingDelta(date))
          const now = today()
          content = (
            <div {...outer}>
              <div ref={reg(blockIn, b)} data-testid="gedaan">
                {/* 14 dec: "Gedaan 0", net als de andere koppen (zonder punt); de kop is de sleepgreep van de hele groep */}
                <FoldHeader day title={tr('done_group')} badge={String(n)} badgeDesc={String(n)} open={open} handle={blockDrag(b)}
                  onToggle={() => { DoneMove.open = !open; AppStore.bump() }} />
                {blockActions(b, tr('done_group'))}
                {open && n === 0 && <p class="done-empty" data-testid="gedaan-leeg">{tr(date === now ? 'day_done_empty' : 'day_done_empty_day')}</p>}
                {open && n > 0 && (
                  <div role="group" aria-label={tr('done_group')}>
                    {done.map((sl, i) => DoneItem('h', 'done:' + sl.id, i, done.length, sl.habit.name(db.lang), (
                      <TodayCard slot={sl} screenDate={date} canCheck={canCheck} framed iconSlot={done.some(s => !!s.habit.icon)} onToggled={d => toggled(sl, d)} readOnly={readOnly} />
                    ), DoneMove.cls(date, sl)))}
                    {doneTasks.map((t, i) => DoneItem('t', 'done:task:' + t.id, i, doneTasks.length, t.text, (
                      <DoneTaskCard t={t} date={date} now={now} iconSlot={done.some(s => !!s.habit.icon)} onToggled={d => taskToggled(t, d)} />
                    ), DoneMove.taskCls(date, t.id)))}
                  </div>
                )}
              </div>
            </div>
          )
        } else {
          content = (
            <div {...outer}>
              <div ref={reg(blockIn, b)}>
                <TasksSection tasks={tasks} all={allTasks} date={date} iconSlot={[...parts.timed, ...parts.untimed].some(s => !!s.habit.icon)} headerHandle={blockDrag(b)} headerExtra={blockActions(b, tr('tasks_title'))} row={taskRow} onToggled={taskToggled} />
              </div>
            </div>
          )
        }
        return <div key={b} data-flip={'block:' + b} class={TvSwap.fresh() ? 'tv-in' : undefined} style={TvSwap.fresh() ? { animationDelay: `${bi * TV_IN_STEP}ms` } : undefined}>{bi > 0 && <div style={{ height: 12 }} />}{content}</div>
      })}
      {/* neerzetplek: een lijntje in de accentkleur, nooit binnen het kader */}
      <div ref={line} class="drop-line" aria-hidden="true" />
      {live && <MyselfLine date={date} />}
    </div>
  )
}

/** 19 dec (versie 25): onder Leef als één kleine regel met wat er vandaag bij Mezelf staat; een tik brengt je naar Mezelf. */
function MyselfLine({ date }: { date: string }) {
  const appts = AgendaStore.itemsOn(date).length
  // 20 dec (versie 26): je To-do's staan nu gewoon in de lijst; deze regel noemt alleen nog je afspraken
  if (appts === 0) return null
  const parts = [tr(appts === 1 ? 'myself_appt_1' : 'myself_appts_0', appts)]
  const text = tr('myself_line_0', parts.join(tr('and_join')))
  return (
    <button type="button" class="myself-line" data-testid="mezelf-regel" onClick={() => TvSwap.run(() => { OvClock.at = Date.now(); AppStore.dbRaw.endOverride() })}>
      {text} <span aria-hidden="true">›</span>
    </button>
  )
}

/**
 * Briefing 17: een to-do in Gedaan. Tik op de naam: "Terug naar To-do's" (zelfde functie als Terugzetten in het archief): de afronding
 * van vandaag verdwijnt en de to-do staat weer open bij de to-do's van vandaag.
 */
function DoneTaskCard({ t, date, now, iconSlot, onToggled }: { t: Task; date: string; now: string; iconSlot: boolean; onToggled: (nowDone: boolean) => void }) {
  const [anchor, setAnchor] = useState<Element | null>(null)
  const today = date === now && t.completions.includes(now)
  return (
    <>
      <CheckCard name={t.text} done={t.completions.includes(date)} canCheck={date === now && t.active} style="task" iconSlot={iconSlot}
        onToggle={() => AppStore.dbRaw.toggleTask(t.id, now)} onToggled={onToggled}
        onNameClick={today ? (e => setAnchor((e?.currentTarget as Element | undefined) ?? null)) : undefined}
        nameLabel={today ? `${t.text}: ${tr('todo_undo_done')}` : undefined}
        middle={<span class="type-label" data-testid="todo-label">{tr('todo_type_label')}</span>} />
      {anchor && (
        <MenuPopup anchor={anchor} up={false} onDismiss={() => setAnchor(null)} testId="gedaan-todo-menu" style={{ minWidth: 200 }}>
          <MenuRow label={tr('todo_undo_done')} selected={false} onClick={() => {
            setAnchor(null); reopenTaskNow(t, now); DoneMove.moved(now + '|task:' + t.id, false); AppStore.bump()
          }} />
        </MenuPopup>
      )}
    </>
  )
}

/* ---------------- één habitregel ---------------- */

/** 19 dec (wens van Techpainter): to-do met een tijd tussen de geplande habits: kleinere tekst, chip To-do, tijd tikbaar; naam tikken = bewerken. */
function TimedTask({ task, date, iconSlot, onToggled }: { task: Task; date: string; iconSlot: boolean; onToggled: (nowDone: boolean) => void }) {
  const now = today()
  const time = (
    <>
      <TaskDeadline task={task} />
      <span class="rowchip" aria-hidden="true">{tr('chip_todo')}</span>
      <button type="button" class="dtime" aria-label={tr('change_time_0', task.dueTime ?? '')}
        onClick={() => pickTime(task.dueTime, tm => { AppStore.dbRaw.setTaskTime(task.id, tm); Ui.commit() })}>
        <span style={{ color: 'var(--muted)', fontSize: 13, lineHeight: '18px' }}>{task.dueTime}</span>
      </button>
    </>
  )
  // 30 dec (wens van Techpainter, gelijk aan Android): bewerken op de plek zelf (tik op de tekst of naar rechts vegen); naar links vegen haalt hem weg
  if (Ui.taskEdit === task.id) return <div style={{ padding: '6px 2px' }}><TaskEditor task={task} date={date} /></div>
  return (
    <div class={DoneMove.taskCls(date, task.id)} data-testid="geplande-taak">
      <SwipeCard onEdit={() => { Ui.taskEdit = task.id }} onDelete={() => deleteTaskWithUndo(task)} deleteLabel={tr('delete_0', task.text)} deleteText={tr('delete')} radius={0}>
        <CheckCard name={task.text} done={task.done} canCheck={date === now} style="plain" small iconSlot={iconSlot} onNameClick={() => { Ui.taskEdit = task.id; Ui.commit() }}
          nameLabel={tr('edit')} onToggle={() => AppStore.dbRaw.toggleTask(task.id, now)} onToggled={onToggled} middle={time} />
      </SwipeCard>
    </div>
  )
}

/** 19 dec (wens van Techpainter): afspraak uit je agenda tussen de geplande habits: alleen lezen (geen rondje, niet te slepen, telt niet mee). Tik = tijd en plaats. */
function AgendaRow({ item, slot }: { item: AgItem; slot: boolean }) {
  const s = AppStore.db.settings; const d = DayTokens.of(s.dayView)
  const range = item.end !== '' ? `${item.start} – ${item.end}` : item.start
  // 19 dec (versie 25): tik = de notities van de afspraak, of anders "Afspraak uit je agenda, 16:00 tot 17:00"
  // 21 dec (versie 27, Techpainter): de tijden staan niet meer klein in de regel, dus de melding noemt ze altijd (ook bij notities)
  const info = () => void Ui.toast(item.notes != null && item.notes !== '' ? `${range} · ${item.notes}`
    : item.end !== '' ? tr('agenda_tap_0_1', item.start, item.end) : tr('agenda_tap_at_0', item.start))
  return (
    <button type="button" class="agendarow" data-testid="agenda-afspraak" style={s.dayView !== 'large' ? { paddingTop: 10, paddingBottom: 10 } : undefined} aria-label={tr('agenda_item_0', `${item.title}, ${range}${item.loc ? ', ' + item.loc : ''}`)} onClick={info}>
      <AgendaIcon slot={slot} />
      <span class="agendarow-text">
        <span class="agendarow-name" style={{ fontSize: d.nameSp * DayFonts.scale(s.dayFont), fontFamily: dayFontFamily(s.dayFont) }}>{item.title}</span>
      </span>
      {/* 22 dec (Techpainter): de tijd rechts in een vak van 44 breed, op één lijn met de tijden van de habits */}
      <span class="agendarow-time">{item.start}</span>
      <span style={{ width: d.touch + 6, flex: '0 0 auto' }} />
    </button>
  )
}
/** 22 dec (Techpainter): kalendericoon van een afspraak: 14 in Compact, 18 in Groot; met [slot] in een vak zo breed als het icoonvak van de habits. */
function AgendaIcon({ slot, allDay = false }: { slot: boolean; allDay?: boolean }) {
  const s = AppStore.db.settings; const d = DayTokens.of(s.dayView)
  const emojiSp = Math.round((s.dayFont === DayFonts.STANDARD && s.dayView === 'large' ? d.nameSp * d.iconFactor : d.nameSp * DayFonts.scale(s.dayFont) * d.iconFactor) * 1.12)
  return <IconSlot icon="cal" slot={slot} sizeSp={emojiSp} emptyTag="agenda-icoonvak"><SvgPaths paths={CAL_ICON} size={s.dayView === 'large' ? (allDay ? 21 : 18) : (allDay ? 17 : 14)} color="var(--muted)" /></IconSlot>
}
/** 19 dec (wens van Techpainter): hele-dag-afspraak als smalle regel boven het klokje van Gepland. */
function AgendaAllDay({ item, slot }: { item: AgItem; slot: boolean }) {
  return (
    <button type="button" class="agendaday" data-testid="agenda-hele-dag" aria-label={tr('agenda_item_0', `${item.title}, ${tr('agenda_all_day')}`)}
      onClick={() => { const t = item.notes ? item.notes : item.loc; if (t) void Ui.toast(t) }}>
      {/* 22 dec (Techpainter, ook op Android): bij een afspraak voor de hele dag een iets groter icoon */}
      <AgendaIcon slot={slot} allDay />
      {/* 22 dec (Techpainter): in het lettertype van Dag, net als de andere regels (handschrift oogt bij dezelfde grootte kleiner) */}
      <span class="agendaday-name" style={{ fontFamily: dayFontFamily(AppStore.db.settings.dayFont), fontSize: Math.round(DayTokens.of(AppStore.db.settings.dayView).nameSp * DayFonts.scale(AppStore.db.settings.dayFont) * 10) / 10, lineHeight: 1.25 }}>{item.title}</span>
      {/* 22 dec (Techpainter): geen tekst "Hele dag" (de schermlezer zegt het wel) en geen chip Cal: het icoon zegt al dat het uit je agenda komt */}
    </button>
  )
}

/** 19 dec (wens van Techpainter): lijn op de plek van het huidige tijdstip in Gepland, met links een pil "Nu 13:00". */
/** 20 dec (versie 26, Techpainter): de nu-lijn: alleen de pil "Nu 13:00" en de lijn, zonder vlak erachter. */
function NowLine({ minute, place }: { minute: number; place: 'before' | 'between' | 'after' }) {
  const hm = String(Math.floor(minute / 60)).padStart(2, '0') + ':' + String(minute % 60).padStart(2, '0')
  const label = tr('now_0', hm)
  return (
    <div class={'nowline ' + place} role="separator" aria-label={label} data-testid="nu-lijn">
      <span class="nowline-pill" aria-hidden="true">{label}</span><span class="nowline-bar" aria-hidden="true" />
    </div>
  )
}

/** 13 dec (6): accentkleur van de map van [h] ("#RRGGBB"), of null (geen map of een map zonder kleur). */
export function folderFill(db: Db, h: Habit): string | null {
  const c = db.folder(h.folderId)?.color; return c ? '#' + freshHex(c) : null
}

function TodayCard({ slot, screenDate, canCheck, framed, iconSlot, onToggled, readOnly = false }: { slot: Slot; screenDate: string; canCheck: boolean; framed: boolean; iconSlot: boolean; onToggled: (nowDone: boolean) => void; readOnly?: boolean }) {
  const db = AppStore.db; const p = usePal()
  const date = slot.dateOn(screenDate)          // 5.6: een regel van gisteren na middernacht hoort bij gisteren
  const h = slot.habit; const time = slot.time
  const done = db.isChecked(h.id, date, time); const name = h.name(db.lang)
  const shownTime = Planner.shownTime(AppStore.rt, date, h.id, time, db); const moved = shownTime !== time
  // nu aan de beurt: tijd binnen het huidige uur, alleen vandaag en zolang hij niet gedaan is (elk uur bijgewerkt via Ui.clock)
  void Ui.clock
  const nowHour = new Date().getHours()
  const current = !done && shownTime != null && screenDate === today() && parseInt(shownTime.slice(0, 2), 10) === nowHour
  const d = DayTokens.of(db.settings.dayView)
  let middle: VNode
  if (time != null) {
    // tijdstip rechts; vandaag en later direct tikbaar: de tijdkiezer verandert alleen de tijd van deze dag (Habits blijft gelijk)
    const canEdit = screenDate >= today() && !readOnly
    const label = tr('change_time_0', shownTime) + (moved ? tr('usually_0', time) : '')
    const text = (
      <span style={{ color: moved ? 'var(--chip-text)' : current ? 'var(--ink)' : 'var(--muted)', fontSize: d.timeSp, fontWeight: current ? 700 : moved ? 600 : 400, lineHeight: `${d.timeSp * 1.4}px` }}>{shownTime}</span>
    )
    middle = canEdit
      ? <button type="button" class="dtime" aria-label={label} aria-description={tr('change')}
          onClick={() => pickTime(shownTime, tm => { AppStore.dbRaw.setDayTime(date, h.id, time, tm); Planner.clearSlot(AppStore.rt, h.id, time, date); Ui.commit() })}>{text}</button>
      : <span class="dtime" role={moved ? 'img' : undefined} aria-label={moved ? tr('time_0_usually_1', shownTime, time) : undefined}>{text}</span>
  } else if (readOnly) {
    middle = <span />                                  // D: persoon-habit zonder tijd: niets om te kiezen
  } else {
    // zonder tijdstip: klein klokje met plus op de plek van de tijd; een tik opent de tijdkiezer
    middle = (
      <button type="button" class="iconbtn" aria-label={tr('add_time')} onClick={() => pickTime(null, tm => { AppStore.dbRaw.addTime(h.id, tm); Ui.commit() })}>
        <SvgPaths paths={CLOCK_PLUS} size={20} color="var(--muted)" stroke={1.7} />
      </button>
    )
  }
  const card = (
    <CheckCard name={name} done={done} canCheck={canCheck} style={framed ? 'framed' : 'plain'} bold={current} tint={(() => { const c = pastel(db.habitColor(h), p); return c == null ? plainBg() : colorBg(c) })()} icon={h.icon} iconSlot={iconSlot}
      fill={folderFill(db, h)}
      state={current ? tr('due_now') : null} onToggle={() => AppStore.dbRaw.toggleCheck(h.id, date, time)} onToggled={onToggled} middle={middle} />
  )
  // 19 dec (wens van Techpainter): naar links vegen haalt de habit alleen uit deze dag (niet uit Habits); met Ongedaan maken. Niet bij Leef als of een dag in het verleden.
  if (readOnly || date < today()) return card
  const remove = () => {
    const before = AppStore.dbRaw.setInToday(h.id, false, date); if (!before) return
    Ui.commit(); Feedback.haptic()
    void Ui.toast(tr('habit_removed_today'), tr('habit_undo'), TODAY_TOAST_MS).then(undo => { if (undo) { AppStore.dbRaw.restoreToday(h.id, before); Ui.commit() } })
  }
  return (
    <>
      {/* 20 dec (versie 26, Techpainter): naar links vegen toont een rode knop, net als bij personen; pas een tik erop haalt de habit uit vandaag */}
      <SwipeCard onEdit={null} onDelete={remove} deleteText={tr('swipe_remove')} deleteLabel={tr('swipe_remove') + ': ' + name} radius={framed ? 12 : 0}>{card}</SwipeCard>
      <button type="button" class="sr" onClick={remove}>{tr('habit_remove_today_description') + ': ' + name}</button>
    </>
  )
}

/** 19 dec (versie 25): kop van een groep in Dag als greepje; ingeklapt de iconen van de habits erin met een v-tje. */
function GripHeader({ title, badge, badgeDesc, open, handle, onToggle, icons, more }: {
  title: string; badge: string; badgeDesc: string; open: boolean; handle?: DragHandle; onToggle: () => void; icons: string[]; more: number }) {
  return (
    <div class="griphead">
      <button type="button" {...(handle as unknown as JSX.HTMLAttributes<HTMLButtonElement>)} class="grip" aria-expanded={open} aria-label={`${title}, ${badgeDesc}`}
        data-testid="groep-greep" onClick={() => { AppStore.introAct(); onToggle() }}>
        <span class="grip-bar" aria-hidden="true" />
        {/* 20 dec (versie 26, Techpainter): geen tellertjes meer in Dag (alleen bij de voortgangsbalk) */}
      </button>
      {!open && (
        <button type="button" class="foldrow" aria-hidden="true" tabIndex={-1} onClick={() => { AppStore.introAct(); onToggle() }} data-testid="groep-ingeklapt">
          <span class="foldrow-icons">{icons.slice(0, 8).map(e => <span key={e}>{Emoji.show(e, '')}</span>)}{icons.length === 0 || more > 0 ? <span class="foldrow-more">{icons.length === 0 ? badge : '+' + Math.max(0, more)}</span> : null}</span>
          <svg class="foldrow-chev" viewBox="0 0 24 24"><path d="M6 9l6 6 6-6" /></svg>
        </button>
      )}
    </div>
  )
}

/*
 * 19 dec (versie 25): wisselen tussen Mezelf en een persoon, zoals het menu van Apple TV. Eerst zakken de huidige groepen naar achteren
 * (kleiner, wazig, vervagen, kort na elkaar); dan komen de nieuwe van iets dichterbij binnen en zakken met een lichte veer op hun plek.
 * De balk "Leef als" schuift mee. Met "animaties beperken" meteen wisselen.
 */
const TV_IN_STEP = 70, TV_IN_WINDOW = 1400
/** 31 dec (Techpainter, gelijk aan Android): zo kort hoef je een groep in Dag vast te houden om hem te verslepen */
const BLOCK_HOLD_MS = 250
const tvAt = signal(0)
/**
 * 31 dec (Techpainter, gelijk aan Android: de fades moeten overal op hetzelfde moment beginnen als je op de maskers tikt): niet eerst de oude
 * groepen laten wegzakken en pas daarna wisselen, maar meteen wisselen; de nieuwe groepen komen binnen terwijl de foto, de teksten en de pil
 * tegelijk in- of uitvagen. Kort daarna (0,4 s) telt een tweede tik pas weer.
 */
export const TvSwap = {
  busy: false,
  fresh(): boolean { return tvAt.value > 0 && Date.now() - tvAt.value < TV_IN_WINDOW },
  run(change: () => void): void {
    if (TvSwap.busy) return
    OvClock.at = Date.now()
    change(); tvAt.value = reducedMotion() ? 0 : Date.now(); Ui.commit(); if (tvAt.value) setTimeout(() => { tvAt.value = 0 }, TV_IN_WINDOW)
    if (reducedMotion()) return
    TvSwap.busy = true; setTimeout(() => { TvSwap.busy = false }, 400)
  },
}
