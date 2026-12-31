/*
 * Taken / To-do's (Tasks.kt): eenmalige taken, alleen in Dag en alleen voor vandaag. Tik op het rondje = afvinken,
 * tik op de tekst = bewerken, vegen → bewerken, ← verwijderen, lang indrukken = slepen (dat regelt Dag via [row]).
 * G1 (11 dec): open to-do's schuiven elke nieuwe dag door naar vandaag (Db.rollTasks); er is geen archief meer.
 */
import type { ComponentChildren, VNode } from 'preact'
import { useLayoutEffect, useRef, useState } from 'preact/hooks'
import { AppStore, Ui } from '../state'
import { Feedback, bringIntoView } from '../ui/dom'
import { TASK_MAX, DayFonts } from '../core/model'
import type { Task } from '../core/model'
import { tr } from '../core/i18n'
import { today, Days } from '../core/dates'
import { taskProblemText } from '../core/labels'
import { Btn, CLOCK_PLUS, DayTokens, FoldHeader, PlusMark, SvgPaths, SwipeCard, TextField, TimeField, TRASH, dayFontFamily, pickDate, pickTime } from '../ui'
import type { DragHandle } from '../ui'
import { CheckCard, useTodayCss } from './today-card'

/**
 * Het blok Taken: kop (lang indrukken = heel blok verslepen) met rechts het plusje, de actieve taken, het invoerveld voor een
 * nieuwe taak. [row] wikkelt elke actieve taak in de sleepbare buitenkant/binnenlaag van Dag.
 */
export function TasksSection({ tasks, all, date, iconSlot = false, headerHandle, headerExtra, row, onToggled }: {
  tasks: Task[]; all: Task[]; date: string; iconSlot?: boolean; headerHandle?: DragHandle; headerExtra?: ComponentChildren
  row: (task: Task, i: number, child: VNode) => VNode; onToggled: (task: Task, nowDone: boolean) => void }) {
  const db = AppStore.db; const now = today()
  const canCheck = date === now        // 5.8: een to-do voor later kun je pas op die dag afvinken
  const open = db.settings.tasksOpen
  // briefing 11: [tasks] zijn de open to-do's (afgeronde staan in Gedaan); de telling in de kop gaat over alle to-do's van de dag
  const edit = Ui.taskEdit
  const move = (t: Task, to: number) => { db.moveTask(t.id, to); Ui.commit() }
  const loose = tasks.filter(t => t.dueTime == null)
  // 19 dec (wens van Techpainter): to-do's met een tijd staan tussen de geplande habits; hier alleen die zonder tijd (en een to-do die je bewerkt)
  const shown = tasks.filter(t => t.dueTime == null || edit === t.id)
  const dayAll = all.filter(t => t.dueTime == null); const dayDone = dayAll.filter(t => t.done).length
  return (
    <>
      {/* 5.6: het plusje staat er ook als Taken is ingeklapt; tikken klapt dan open en begint een nieuwe taak */}
      <FoldHeader day title={tr('tasks_title')} badge={`${dayDone}/${dayAll.length}`} badgeDesc={tr('0_of_1_done', dayDone, dayAll.length)} open={open} handle={headerHandle}
        onToggle={() => { db.settings.tasksOpen = !open; if (open) Ui.taskEdit = null; Ui.commit() }}
        trailing={<span style={{ paddingRight: 8, flex: '0 0 auto' }}><AddTaskButton onClick={() => { if (!db.settings.tasksOpen) { db.settings.tasksOpen = true; Ui.commit() }; Ui.taskEdit = 'new' }} /></span>} />
      {headerExtra}
      {open && shown.map((task, i) => (
        edit === task.id ? <TaskEditor key={task.id} task={task} date={date} /> : row(task, i, (
          // 5.6.2: de ruimte eronder staat buiten de veegkaart, zodat Bewerken/Verwijderen precies even hoog zijn als het blokje
          <div style={{ paddingBottom: 6 }}>
            <SwipeCard onEdit={() => { Ui.taskEdit = task.id }} onDelete={() => deleteTask(task)} deleteLabel={tr('delete_to_do_0', task.text)}>
              <CheckCard name={task.text} done={task.done} canCheck={canCheck} style="task" iconSlot={iconSlot} onNameClick={() => { Ui.taskEdit = task.id }} nameLabel={tr('edit')}
                onToggle={() => AppStore.dbRaw.toggleTask(task.id, now)} onToggled={d => onToggled(task, d)} middle={<><TaskDeadline task={task} />{task.dueTime == null ? <TaskClock task={task} /> : <TaskTime task={task} />}</>} />
            </SwipeCard>
            {task.dueTime == null && loose.indexOf(task) > 0 && <button type="button" class="sr" onClick={() => move(task, loose.indexOf(task) - 1)}>{tr('move_up') + ': ' + task.text}</button>}
            {task.dueTime == null && loose.indexOf(task) < loose.length - 1 && <button type="button" class="sr" onClick={() => move(task, loose.indexOf(task) + 1)}>{tr('move_down') + ': ' + task.text}</button>}
          </div>
        ))
      ))}
      {open && edit === 'new' && <TaskEditor key="new" task={null} date={date} />}
    </>
  )
}

/**
 * Briefing 17: to-do terugzetten (vanuit Gedaan): open in de lijst van vandaag, zonder tijd; een afronding van vandaag verdwijnt.
 * Lukt opslaan niet, dan blijft alles zoals het was.
 */
export function reopenTaskNow(task: Task, now: string): void {
  const db = AppStore.dbRaw; const t = db.task(task.id); if (!t) return
  const snap = { completions: [...t.completions], status: t.status, done: t.done, doneOn: t.doneOn, day: t.day, dueTime: t.dueTime, seq: t.seq, at: db.tasks.indexOf(t) }
  const order = db.doneOrder.get(now)
  db.reopenTask(t.id, now)
  if (!AppStore.trySave()) {
    Object.assign(t, { completions: snap.completions, status: snap.status, done: snap.done, doneOn: snap.doneOn, day: snap.day, dueTime: snap.dueTime, seq: snap.seq })
    db.tasks.splice(db.tasks.indexOf(t), 1); db.tasks.splice(snap.at, 0, t)
    if (order) db.doneOrder.set(now, order); else db.doneOrder.delete(now)
    Ui.fb = tr('archive_restore_failed'); return
  }
  AppStore.bump(); Feedback.haptic(); Ui.fb = tr('0_is_back_in_to_do', t.text)
}

/** Alleen een plusje (Hindeloopen-blauw, zonder cirkel); tikvlak zo groot als het vinkrondje eronder. */
function AddTaskButton({ onClick }: { onClick: () => void }) {
  const t = DayTokens.of(AppStore.db.settings.dayView)
  return (
    // fixes 30: alleen het plusje; de tekst staat in aria-label en tooltip
    <button type="button" class="addtask" style={{ minHeight: t.touch, minWidth: t.touch }} aria-label={tr('add_to_do')} title={tr('add_to_do')} data-testid="taak-toevoegen" onClick={onClick}>
      <PlusMark size={18} stroke={2.6} color="var(--acc)" />
    </button>
  )
}

/**
 * Invoer of bewerken op de plek van de taak: tekstveld (met microfoon en, bij bewerken, prullenbak in het veld), Opslaan en Annuleren.
 * Het veld krijgt meteen focus; veld en knoppen blijven boven het toetsenbord in beeld.
 */
/** Briefing 5: zo lang blijft "Gepland voor …" minstens staan. */
export const TODO_TOAST_MS = 5000

export function TaskEditor({ task, date }: { task: Task | null; date: string }) {
  useTodayCss()
  const db = AppStore.db; const now = today(); const lang = db.lang
  const [text, setText] = useState(task?.text ?? ''); const [error, setError] = useState<string | null>(null)
  // 5.8: optionele tijd en de dag (vandaag of later); bij bewerken de huidige waarden
  const [time, setTime] = useState<string | null>(task?.dueTime ?? null)
  const [day, setDay] = useState<string>(task?.day ?? (date >= now ? date : now))
  const [deadline, setDeadline] = useState<string | null>(task?.deadline ?? null)
  const d = DayTokens.of(db.settings.dayView)
  const btns = useRef<HTMLDivElement>(null)
  const when = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const el = when.current; if (!el) return
    const fit = () => { for (const c of ['', 'tight', 'tighter', 'tightest', 'micro']) { el.dataset.fit = c; if (el.scrollWidth <= el.clientWidth + 1) return } }
    fit(); const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(fit) : null; ro?.observe(el); return () => ro?.disconnect()
  })
  const showBtns = () => setTimeout(() => { if (btns.current?.isConnected) bringIntoView(btns.current, 16) }, 80)
  const save = () => {
    const problem = AppStore.dbRaw.taskProblem(text, task?.id ?? null, day)
    if (problem != null) { setError(taskProblemText(problem)); return }
    if (task == null) { const t = AppStore.dbRaw.addTask(text, day, time); if (t) AppStore.dbRaw.setTaskDeadline(t.id, deadline) }
    else { AppStore.dbRaw.editTask(task.id, text); AppStore.dbRaw.setTaskTime(task.id, time); AppStore.dbRaw.setTaskDeadline(task.id, deadline); if (task.active) AppStore.dbRaw.setTaskDay(task.id, day, now) }
    Ui.taskEdit = null; Ui.commit()
    // briefing 5: gepland voor een andere dag: melding met de datum en "Bekijk" (zet Dag op die dag); minstens 4 s
    if (day !== date) void Ui.toast(tr('todo_planned_for', Days.longLabel(day, now, lang)), tr('todo_view'), TODO_TOAST_MS).then(acted => { if (acted) { Ui.day = day; Ui.commit() } })
  }
  const label = task == null ? tr('new_to_do') : tr('edit_to_do')
  return (
    <div class="taskedit" style={{ paddingBottom: 6, ['--te-font' as string]: dayFontFamily(db.settings.dayFont),
      ['--te-size' as string]: d.taskSp * DayFonts.scale(db.settings.dayFont) + 'px', ['--te-label' as string]: d.labelSp + 'px' }}>
      <TextField value={text} onValue={v => { setText(v); setError(null) }} max={TASK_MAX} label={label} mic={label} autoFocus focusMargin={120}
        capitalize="sentences" enterKey="done" onEnter={save} testId="taak-veld"
        trailing={task == null ? undefined : (
          <button type="button" class="iconbtn" aria-label={tr('delete_to_do')} onPointerDown={e => e.preventDefault()} onClick={() => deleteTask(task)}>
            <SvgPaths paths={TRASH} size={22} color="var(--remove)" />
          </button>
        )} />
      {error != null && <div role="alert" style={{ color: 'var(--remove)', fontSize: 13, lineHeight: '18px', padding: '2px 0 0 4px' }}>{error}</div>}
      {/* 19 dec (wens van Techpainter): Tijd, Dag en Deadline op één regel; past het niet, dan wordt de hele regel kleiner */}
      <div ref={when} class="row taskedit-when" style={{ paddingTop: 6 }} data-testid="taak-wanneer">
        <TimeField label={tr('time')} value={time} clearable onPick={v => { setTime(v); showBtns() }} />
        {(task == null || task.active) && (
          <div class="row">
            <span style={{ fontSize: 14, paddingRight: 6 }}>{tr('task_day')}</span>
            <button type="button" class="timefield" data-testid="taak-dag" aria-label={tr('task_day') + ' ' + Days.spoken(day, lang) + tr('choose_date_2')}
              onClick={e => pickDate(day, k => { if (k < now) Ui.fb = tr('task_day_past'); else { setDay(k); showBtns() } }, e.currentTarget as Element)}>{Days.label(day, now, lang)}</button>
          </div>
        )}
        {/* 19 dec (wens van Techpainter): deadline naast Tijd en Dag */}
        <div class="row">
          <span style={{ fontSize: 14, paddingRight: 6 }}>{tr('task_deadline')}</span>
          <button type="button" class="timefield" data-testid="taak-deadline" aria-label={tr('task_deadline') + ' ' + (deadline != null ? Days.spoken(deadline, lang) : tr('none')) + tr('choose_date_2')}
            onClick={e => pickDate(deadline ?? day, k => { setDeadline(k); showBtns() }, e.currentTarget as Element)}>{deadline != null ? Days.short(deadline, now, lang) : '--'}</button>
          {deadline != null && <button type="button" class="iconbtn" aria-label={tr('remove_deadline')} onClick={() => setDeadline(null)} style={{ width: 36, height: 44, color: 'var(--muted)' }}>✕</button>}
        </div>
      </div>
      {/* U9: Annuleren links, Opslaan rechts; B8: na het kiezen van tijd of dag schuift deze rij in beeld */}
      <div ref={btns} class="row" style={{ paddingTop: 6, gap: 8 }} data-testid="taak-knoppen">
        <Btn text={tr('cancel')} onClick={() => { Ui.taskEdit = null }} />
        <Btn text={'✓  ' + tr('save')} primary enabled={text.trim() !== ''} onClick={save} />
      </div>
    </div>
  )
}

/** 19 dec (wens van Techpainter): deadline klein links van het afvinkrondje; voorbij en nog niet af = rood. */
export function TaskDeadline({ task }: { task: Task }) {
  if (task.deadline == null) return null
  const now = today(); const lang = AppStore.db.lang; const late = !task.done && task.deadline < now
  return <span class={'taskdeadline' + (late ? ' late' : '')} data-testid="taak-deadline-label"
    aria-label={tr(late ? 'deadline_passed_0' : 'deadline_0', Days.spoken(task.deadline, lang))} role="img">
    {/* 19 dec (versie 25): een vlagje ervoor, zodat het niet leest als de datum van de to-do zelf */}
    <svg class="flag" viewBox="0 0 24 24" width="12" height="12" aria-hidden="true"><path d="M6 21V4M6 4h10l-2 4 2 4H6" /></svg>{Days.short(task.deadline, now, lang)}</span>
}

/** 19 dec (wens van Techpainter): klokje met plus bij een to-do zonder tijd; een tijd kiezen zet hem tussen de geplande habits. */
export function TaskClock({ task }: { task: Task }) {
  return (
    <button type="button" class="iconbtn" aria-label={tr('add_time') + ': ' + task.text} data-testid="taak-klok"
      onClick={e => { e.stopPropagation(); pickTime(null, tm => { AppStore.dbRaw.setTaskTime(task.id, tm); Ui.commit() }) }}>
      <SvgPaths paths={CLOCK_PLUS} size={20} color="var(--muted)" stroke={1.7} />
    </button>
  )
}

/** 5.8: de tijd van een to-do, rechts in de rij, in de opmaak van de to-do-tekst (geen habit-stijl). */
function TaskTime({ task }: { task: Task }) {
  const s = AppStore.db.settings; const d = DayTokens.of(s.dayView)
  if (task.dueTime == null) return null
  return <span class="tasktime" data-testid="taak-tijd" style={{ fontSize: d.taskSp * DayFonts.scale(s.dayFont) * 0.82, opacity: task.done ? 0.55 : 0.8 }}>{task.dueTime}</span>
}

/** 30 dec (wens van Techpainter, gelijk aan Android): een to-do met een tijd verwijder je met naar links vegen, met Ongedaan maken. */
export function deleteTaskWithUndo(task: Task): void {
  const removed = AppStore.dbRaw.deleteTask(task.id); if (removed == null) return
  Ui.taskEdit = null; Ui.commit()
  void Ui.toast(tr('0_deleted', task.text), tr('undo')).then(undo => { if (undo) { AppStore.dbRaw.undoDeleteTask(removed); Ui.commit() } })
}

/** Prullenbak in het bewerkveld of vegen naar links: taak direct weg (4.9: zonder melding of Ongedaan maken). */
function deleteTask(task: Task): void {
  if (AppStore.dbRaw.deleteTask(task.id) == null) return
  Ui.taskEdit = null; Ui.commit()
}
