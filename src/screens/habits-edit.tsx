/*
 * Habitonderdelen uit ScreenInspo.kt die ook andere schermen gebruiken: habit bewerken (EditHabitDialog/EditHabitLayer),
 * de ronde planknop (PlanToggle), verwijderen met "Ongedaan maken" (deleteWithUndo) en LibraryCard.
 */
import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks'
import { AppStore, Ui } from '../state'
import { NEW_FOLDER } from '../core/model'
import type { Habit } from '../core/model'
import { tr } from '../core/i18n'
import { today } from '../core/dates'
import { HabitLinks } from '../core/links'
import { OncePick, WeekButtons, Feedback, FolderDropdown, HabitForm, HabitRow, reducedMotion, useBackHandler, useEscape, useVisualViewport } from '../ui'
import type { JSX } from 'preact'
import { signal } from '@preact/signals'
import { daysLine, daysLineParts } from '../core/labels'

/** Verwijderen met een melding onderin en "Ongedaan maken" (herstelt ook koppelingen; nooit een tweede exemplaar). */
export function deleteWithUndo(id: string): void {
  const db = AppStore.dbRaw; const name = db.habit(id)?.name(db.lang) ?? ''
  // 4.9: een kopie van een habit van een persoon is zelfstandig: verwijderen raakt de habit bij de persoon niet
  const removed = db.deleteHabit(id); if (!removed) return
  Ui.commit()
  void Ui.toast(tr('0_deleted', name), tr('undo')).then(acted => {
    if (acted && db.canUndoDelete(removed)) { db.undoDelete(removed); Ui.commit() }
  })
}

/**
 * 19 dec (specificatie van Techpainter): agendaknop op de habitkaart. Plus (groen): het schema gaat aan op de gekozen dagen (geen dagen = elke dag);
 * staat Once klaar (blauw), dan komt hij ook eenmalig vandaag erbij. Min (rood): het schema gaat uit, de dagen blijven onthouden; een
 * eenmalige toevoeging gaat eraf en Once staat weer klaar. Na elke actie een melding met "Ongedaan" (minstens 4 s).
 */
export function PlanToggle({ h }: { h: Habit }) {
  const db = AppStore.db; const now = today()
  const on = db.inAgenda(h, now)
  const name = h.name(db.lang)
  const label = tr(on ? 'deactivate_schedule' : 'activate_schedule')
  const tap = () => {
    const d = AppStore.dbRaw; const before = d.schedSnap(h.id); if (!before) return
    const pickBefore = OncePick.has(h.id, now)
    if (on) { if (d.deactivateSchedule(h.id, now)) OncePick.set(h.id, now, true) }
    else { d.activateSchedule(h.id, now, pickBefore); OncePick.set(h.id, now, false) }
    Ui.commit(); Feedback.haptic()
    if (!on) Ui.circle(0)                      // 5.5: handgetekende groene cirkel om Dag
    void Ui.toast(tr(on ? 'schedule_deactivated' : 'schedule_activated'), tr('habit_undo'), TODAY_TOAST_MS).then(undo => {
      if (undo) { AppStore.dbRaw.schedRestore(h.id, before); OncePick.set(h.id, now, pickBefore); Ui.commit() }
    })
  }
  // 19 dec (wens van Techpainter): agenda met + (groen) of − (rood); uitleg als tooltip bij hover of lang indrukken
  const [tip, setTip] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null); const long = useRef(false)
  const clear = () => { if (timer.current) { clearTimeout(timer.current); timer.current = null } }
  useEffect(() => clear, [])
  // 19 dec (versie 25): aanzetten = het groene rondje veert met groene lijntjes en wordt na een kwart seconde rood;
  // uitzetten = rustig, zonder veren en lijntjes. De stand staat buiten de knop, want de kaart kan na de tik opnieuw worden opgebouwd.
  const anim = PlanAnim.value[h.id]
  const hold = anim?.hold === true
  const press = () => {
    const turningOn = !on
    if (!reducedMotion()) {
      const n = (PlanAnim.value[h.id]?.n ?? 0) + 1
      PlanAnim.value = { ...PlanAnim.value, [h.id]: { kind: turningOn ? 'pop' : 'calm', n, hold: turningOn } }
      if (turningOn) setTimeout(() => {
        const cur = PlanAnim.value[h.id]; if (cur?.n === n) PlanAnim.value = { ...PlanAnim.value, [h.id]: { ...cur, hold: false } }
      }, PLAN_HOLD_MS)
      // daarna weg, zodat de animatie niet opnieuw speelt als de kaart later weer verschijnt
      setTimeout(() => { const cur = PlanAnim.value[h.id]; if (cur?.n === n) { const next = { ...PlanAnim.value }; delete next[h.id]; PlanAnim.value = next } }, 700)
    }
    tap()
  }
  const shown = on && !hold
  return (
    <button type="button" class={'planswitch' + (shown ? ' on' : '') + (anim ? ' ' + anim.kind : '')} aria-label={`${label}: ${name}`} data-testid="daglijst-knop"
      onClick={() => { if (long.current) { long.current = false; return } setTip(false); press() }}
      onContextMenu={e => e.preventDefault()}
      onMouseEnter={() => { clear(); timer.current = setTimeout(() => setTip(true), 450) }} onMouseLeave={() => { clear(); setTip(false) }}
      onPointerDown={e => { e.stopPropagation(); if (e.pointerType === 'mouse') return; long.current = false; clear(); timer.current = setTimeout(() => { long.current = true; setTip(true) }, 500) }}
      onPointerUp={e => { if (e.pointerType === 'mouse') return; clear(); if (long.current) timer.current = setTimeout(() => setTip(false), 1500) }}
      onPointerCancel={() => { clear(); setTip(false) }}>
      <span class="plandisc" key={'d' + (anim?.n ?? 0)} aria-hidden="true" />
      {anim?.kind === 'pop' && <span class="planrays" key={'r' + anim.n} aria-hidden="true">{[120, 160, 200, 240, 280].map(a => <i key={a} style={{ '--a': a + 'deg' } as JSX.CSSProperties} />)}</span>}
      <svg class="planicon" width="30" height="30" viewBox="0.9 1.05 24 24" aria-hidden="true">
        <rect x="2.6" y="5" width="14.6" height="13.4" rx="2.4" /><path d="M2.6 9.4h14.6" /><path d="M6.6 2.9v4M13.2 2.9v4" />
        <circle class="gap0" cx="17.6" cy="17.6" r="5.6" /><circle class="gap" cx="17.6" cy="17.6" r="5.6" /><circle class="badge" cx="17.6" cy="17.6" r="4.6" />
        <path class="mark" d={shown ? 'M15.3 17.6h4.6' : 'M15.3 17.6h4.6M17.6 15.3v4.6'} />
      </svg>
      {tip && <span class="plantip" aria-hidden="true">{label}</span>}
    </button>
  )
}
/** 19 dec (versie 25): zo lang blijft het rondje groen met het plusje voordat het rood wordt. */
const PLAN_HOLD_MS = 240
/** Animatiestand van de agendaknoppen, per habit. */
const PlanAnim = signal<Record<string, { kind: 'pop' | 'calm'; n: number; hold: boolean }>>({})
/** Vandaag-lijst: melding na plus of min blijft minstens 4 seconden staan. */
export const TODAY_TOAST_MS = 5000

/** Vandaag-lijst: de dagen-regel onder de naam; tikken opent het bewerkscherm (daar wijzig je de vaste dagen). */
export function planLineOf(h: Habit, split = false): { text: string; extra?: string | null; onClick: () => void } | null {
  const onClick = () => openEditHabit(h.id)
  // 14 dec (D3): [split] = "+ vandaag" apart, voor de lichtgroene pil op de kaart in Habits
  if (split) { const p = daysLineParts(h, AppStore.db, today(), AppStore.db.lang); return p == null ? null : { text: p.text, extra: p.extra, onClick } }
  const text = daysLine(h, AppStore.db, today(), AppStore.db.lang)
  return text == null ? null : { text, onClick }
}

/** Habit-kaart zonder gebaren (bijv. in lijsten elders): de gedeelde habitrij met de ronde knop. */
export function LibraryCard({ h, bg }: { h: Habit; bg?: string }) {
  return <HabitRow h={h} bg={bg} showPlan={false} titleTime={h.times.join(', ')} chips={<WeekButtons h={h} />} trailing={<PlanToggle h={h} />} />
}

/**
 * Habit bewerken: geen apart venster maar een laag over het app-scherm (Ui.overlay), net als het toevoegscherm.
 * [onClose] wordt aangeroepen na sluiten of opslaan.
 */
export function openEditHabit(id: string, onClose?: () => void, planOnSave = false): void {
  const close = () => { if (Ui.overlay === render) Ui.overlay = null; onClose?.() }
  const render = () => <EditHabitLayer id={id} onClose={close} planOnSave={planOnSave} />
  Ui.overlay = render
}

export function EditHabitLayer({ id, onClose, planOnSave = false }: { id: string; onClose: () => void; planOnSave?: boolean }) {
  const db = AppStore.db; const h = db.habit(id)
  useBackHandler(true, onClose); useEscape(onClose)
  const root = useRef<HTMLDivElement>(null)
  // de gedeelde laag (.overlay) heeft een effen achtergrond; deze laag is een donker scherm over de app
  useLayoutEffect(() => {
    const par = root.current?.parentElement; if (!par) return
    const old = par.style.background; par.style.background = 'transparent'
    return () => { par.style.background = old }
  }, [])
  // 5.5: bij een habit van een persoon staat de mapkeuze vooraf op de map van de gekoppelde habit in Habits (alleen een voorselectie)
  const [folder, setFolder] = useState<string | null>(() => h == null ? NEW_FOLDER
    : !h.inLibrary && (h.folderId ?? NEW_FOLDER) === NEW_FOLDER ? HabitLinks.libraryHabitOf(db, h.id)?.folderId ?? h.folderId : h.folderId)
  const [error, setError] = useState<string | null>(null)
  const vv = useVisualViewport()
  useEffect(() => { if (h == null) onClose() }, [h == null])
  if (h == null) return null
  return (
    <div ref={root} data-testid="bewerken-laag"
      style={{ position: 'absolute', left: 0, right: 0, top: vv.top, height: vv.height, background: 'rgba(0, 0, 0, .45)', display: 'flex', justifyContent: 'center',
        alignItems: vv.ime ? 'flex-start' : 'center', boxSizing: 'border-box',
        padding: 'calc(16px + var(--safe-top)) calc(16px + var(--safe-right)) calc(16px + var(--safe-bottom)) calc(16px + var(--safe-left))' }}
      onClick={e => { if (e.target === e.currentTarget) onClose() }}>
      {/* 5.5: geen titel "Habit bewerken" meer (meer ruimte); de schermlezer hoort hem nog wel */}
      <div role="dialog" aria-modal="true" aria-label={tr('edit_habit')}
        style={{ width: '100%', maxWidth: 520, maxHeight: '100%', borderRadius: 16, background: 'var(--bg)', padding: 16, display: 'flex', flexDirection: 'column', minHeight: 0, boxSizing: 'border-box' }}>
        <style>{'.edit-habit-form > div:first-child { padding-top: 8px; margin-top: -8px; }'}</style>
        <HabitForm class="edit-habit-form" initName={h.name(db.lang)} initTimes={h.times} initDays={h.inLibrary || planOnSave ? db.formDays(h) : h.days} initCat={h.categoryId} initGoal={h.goal} initIcon={h.icon} onCancel={onClose}
          scheduleSwitch={h.inLibrary || planOnSave} initScheduled={h.active && h.days.size > 0} initTimeDays={h.timeDays}
          extra={<FolderDropdown value={folder} onChange={setFolder} />} style={{ flex: '0 1 auto', maxHeight: '100%' }}
          onSave={(name, times, days, cat, goal, icon, scheduled, timeDays) => {
            // 5.2: alleen een nieuwe naam wordt gecontroleerd; het bijwerken gebeurt altijd op het id van deze habit
            const renamed = name.trim().toLowerCase() !== h.name(db.lang).trim().toLowerCase()
            if (renamed && db.nameTakenFor(h, name)) { setError(tr('a_habit_with_that_name_already')); return }
            const wasActive = h.active
            db.editHabit(h.id, name, times, days, cat, goal); db.setHabitIcon(h.id, icon); db.setHabitFolder(h.id, folder); db.setTimeDays(h.id, timeDays)
            // B1-B3: dagen gekozen = gepland op die dagen (ook morgen); geen dagen = niet gepland. Eén bron: h.days + h.active.
            if (h.inLibrary || planOnSave) db.setSchedule(h.id, scheduled, days, today())
            const plan = !wasActive && h.active
            Ui.commit(); onClose()
            if (plan) Ui.circle(0)
          }} />
        {/* de melding staat in het venster zelf, zodat je ziet waarom er niet is opgeslagen */}
        <div role="status" aria-live="polite" style={{ color: 'var(--remove)', fontSize: 13, fontWeight: 600, paddingTop: error ? 6 : 0, flex: '0 0 auto' }}>{error}</div>
      </div>
    </div>
  )
}
