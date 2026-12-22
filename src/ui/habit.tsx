/*
 * Habitonderdelen die meerdere schermen gebruiken: de habitrij (Components.kt), het habitformulier en de habitkiezer (Ui.kt)
 * en de icoonkiezer (EmojiButton/EmojiSheet uit Emoji.kt; de webapp heeft geen systeemkiezer: een vaste lijst plus een invulveld
 * waarin je met het emoji-toetsenbord elke emoji kunt kiezen).
 */
import type { ComponentChildren, JSX } from 'preact'
import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks'
import { AppStore, Ui } from '../state'
import { ALL_DAYS, normTimes, suggestNextTime } from '../core/model'
import type { Habit } from '../core/model'
import { tr } from '../core/i18n'
import { planLabel, planSummary } from '../core/labels'
import { SUGGESTION_LIMIT, norm, wordStartAt } from '../core/personsearch'
import { Emoji } from '../core/emoji'
import { today, dayLetters, parseTypedTime } from '../core/dates'
import { Body, Btn, Layer, LayerHeader, Legend, Muted, SmallChip, SmileyPlus, WeekdayPicker } from './basics'
import { SwipeCard } from './swipe'
import type { DragHandle } from './reorder'
import { TextField } from './fields'
import { habitBg, habitFlat, reducedMotion } from './theme'
import { Feedback } from './dom'
import { OncePick } from './oncepick'
import { DaysOpen } from './daysopen'
import { webText } from './webtext'

/** Welk handvat is met het toetsenbord opgepakt (blijft staan als de rij door verplaatsen opnieuw wordt getekend). */
let gripHeld: string | null = null
let moving = false

/**
 * 14 dec (D3): handvat van zes stippen (12 × 18) in een sleepvlak van 36 × 44. Alleen dit vlak sleept ([handle] uit ReorderColumn met
 * handleOnly). Toetsenbord: Spatie pakt op of zet neer, pijltjes omhoog en omlaag verplaatsen ([onKey]), Escape zet neer.
 */
export function Grip({ handle, onKey, label }: { handle: DragHandle; onKey?: (dir: -1 | 1) => void; label?: string }) {
  const id = handle['data-drag'] ?? ''
  const [held, setHeldState] = useState(() => gripHeld === id && id !== '')
  const setHeld = (f: boolean | ((x: boolean) => boolean)) => setHeldState(x => { const v = typeof f === 'function' ? f(x) : f; gripHeld = v ? id : gripHeld === id ? null : gripHeld; return v })
  const ref = useRef<HTMLSpanElement>(null)
  // na verplaatsen naar een andere map staat het handvat op een nieuwe plek: daar de focus en de opgepakte stand terugzetten
  useEffect(() => { if (gripHeld === id && id !== '') ref.current?.focus() }, [])
  return (
    <span {...(handle as JSX.HTMLAttributes<HTMLSpanElement>)} ref={ref} role="button" tabIndex={0} class={'grip' + (held ? ' held' : '')} aria-label={label ?? tr('move')} aria-pressed={held}
      data-testid="handvat" style={handle.style} onClick={e => e.stopPropagation()} onBlur={() => { if (moving || !ref.current?.isConnected) return; setHeld(false) }}
      onKeyDown={e => {
        if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); setHeld(x => !x) }
        else if (held && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
          e.preventDefault(); e.stopPropagation(); moving = true; onKey?.(e.key === 'ArrowUp' ? -1 : 1); setTimeout(() => { moving = false }, 300)
        }
        else if (held && e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); setHeld(false) }
      }}>
      <svg width="12" height="18" viewBox="0 0 12 18" aria-hidden="true">
        {[3, 9].map(x => [3, 9, 15].map(y => <circle key={`${x}-${y}`} cx={x} cy={y} r="1.6" />))}
      </svg>
    </span>
  )
}

/**
 * Habitrij: naam, Doel (klein eronder) en planning ("08:00 · ma wo vr"). Met [onEdit]/[onDelete]: veeg rechts = bewerken,
 * veeg links = knop "Verwijderen". [handle] = lang indrukken om te slepen (ReorderColumn). [inDay]: "· In dag" als hij in de planning staat.
 * 14 dec (D3, tab Habits): met [grip] een handvat links (alleen dat sleept), met [onIcon] een icoonknop tussen handvat en tekst
 * (de icoonregel eronder vervalt), titel 15/600, Doel 13 en de planning op één regel met "+ vandaag" in een lichtgroene pil.
 */
export function HabitRow({ h, handle, grip, onIcon, bg, onEdit, onDelete, showPlan = true, subline, deleteLabel, inDay = false, planLine, badge, trailing, class: c, style, chips, titleTime, nameSize }: {
  h: Habit; handle?: DragHandle; grip?: { handle: DragHandle; onKey?: (dir: -1 | 1) => void }; onIcon?: (e: string | null) => void
  bg?: string; onEdit?: (() => void) | null; onDelete?: (() => void) | null; showPlan?: boolean; subline?: string | null
  deleteLabel?: string; inDay?: boolean; planLine?: { text: string; extra?: string | null; onClick: () => void } | null; badge?: ComponentChildren; trailing?: ComponentChildren; class?: string; style?: JSX.CSSProperties
  /** 19 dec (wens van Techpainter): statuschips met de dagen onder de habit (tab Habits). */
  chips?: ComponentChildren; titleTime?: string | null
  /** 22 dec (wens van Techpainter, ook op Android): kleinere tekst bij personen in Inspiratie. */
  nameSize?: number }) {
  const db = AppStore.db; const name = h.name(db.lang); const fill = bg ?? habitBg(h)
  const tab = grip != null || onIcon != null
  const plain = subline ?? (showPlan ? planLabel(h, db.lang) : null)
  // 5.6.2: "· In dag" achter tijd en dagen; afbreken alleen na een middenpunt (harde spaties binnen een onderdeel)
  const dayTag = inDay && h.active ? tr('in_day') : null
  const line = dayTag == null ? plain : [...(plain ? plain.split(' · ') : []), dayTag].map(x => x.replace(/ /g, '\u00a0')).join(' · ')
  const small = !tab && (showPlan || planLine !== undefined) && h.icon ? h.icon : null
  // 19 dec (wens van Techpainter): geen grijpstipjes meer; de hele rij is de sleepgreep (ingedrukt houden), het toetsenbord gebruikt verborgen knoppen
  const rowHandle = grip == null ? handle : grip.handle
  // 19 dec (specificatie van Techpainter): in de tab Habits een groene rand zolang de habit in de agenda staat (schema aan of eenmalig vandaag)
  const now = today()
  const marked = tab ? db.inAgenda(h, now) : h.active
  const content = (
    <div {...(rowHandle as JSX.HTMLAttributes<HTMLDivElement>)} class={'habitrow nosel' + (tab ? ' tab' : '') + (marked ? '' : ' nob')} style={{ background: fill, '--rowbg': bg ?? habitFlat(h),
      // 19 dec (wens van Techpainter): staat hij vandaag in Dag, dan één dikke groene rand
      border: marked ? (tab ? '3px solid var(--plan-green)' : '2.5px solid color-mix(in srgb, var(--acc) 70%, transparent)') : 'none',
      // 20 dec (versie 26): zonder rand geen kleur buiten het glasrandje; de ruimte van de rand zit dan in de opvulling
      ...(marked ? { backgroundClip: 'padding-box', backgroundOrigin: 'padding-box' } : {}),
      ...rowHandle?.style } as JSX.CSSProperties}>
      {grip?.onKey != null && <>
        <button type="button" class="sr" onClick={e => { e.stopPropagation(); grip.onKey?.(-1) }}>{tr('move_up') + ': ' + name}</button>
        <button type="button" class="sr" onClick={e => { e.stopPropagation(); grip.onKey?.(1) }}>{tr('move_down') + ': ' + name}</button>
      </>}
      {/* fixes v3 (20): het icoon is alleen een icoon (geen rondje, tikken doet niets); kiezen gaat via Bewerken */}
      {onIcon != null && <span class="rowicon" aria-hidden="true" data-testid="habit-icoon">{h.icon ? Emoji.show(h.icon, '') : null}</span>}
      <div class="grow" style={{ minWidth: 0 }}>
        <Body text={name} size={nameSize ?? (tab ? 15 : 16)} weight={600} style={{ overflowWrap: 'anywhere', lineHeight: tab ? '20px' : nameSize != null ? `${nameSize + 6}px` : undefined }}>{titleTime != null && titleTime !== '' && <span class="rowtime" style={nameSize != null ? { fontSize: nameSize * 0.75 } : undefined}>{titleTime}</span>}</Body>
        {/* punt F: naam en doel altijd volledig (geen afkappen); lange teksten lopen door op meer regels */}
        {h.goal != null && h.goal.trim() !== '' && <div data-testid="habit-doel" style={{ color: 'var(--muted)', fontSize: nameSize != null ? 12 : 13, lineHeight: nameSize != null ? '16px' : '18px', padding: tab ? '1px 0 0' : '3px 0', overflowWrap: 'anywhere' }}>{h.goal}</div>}
        {/* U1 (11 dec): het icoontje staat links onderin, op dezelfde regel als de dagen en tijden */}
        {((line != null && line !== '') || small != null || planLine != null || badge != null) && (
          <div class="row" style={{ paddingTop: tab ? 0 : 2, alignItems: 'center' }}>
            {small != null && <span aria-hidden="true" data-testid="habit-icoontje" style={{ fontSize: 16, lineHeight: '20px', paddingRight: 6, whiteSpace: 'nowrap', flex: '0 0 auto' }}>{Emoji.show(small, '')}</span>}
            {line != null && line !== '' && <span data-testid={dayTag != null ? 'habit-infoline' : undefined}
              style={{ color: 'var(--muted)', fontSize: 12, lineHeight: '20px', minWidth: 0, whiteSpace: 'pre-wrap' }}>{line}</span>}
            {/* Vandaag-lijst: de dagen-regel (0,75rem); tikken opent het bewerkscherm */}
            {planLine != null && (
              // 13 dec (11): staat er al tekst voor, dan een spatie ertussen (anders plakte "Alleen vandaag" eraan vast)
              <button type="button" class={'daysline' + (tab ? ' one' : '')} data-testid="dagen-regel" style={line != null && line !== '' ? { marginLeft: 6 } : undefined} onClick={e => { e.stopPropagation(); planLine.onClick() }}
                onPointerDown={e => e.stopPropagation()} aria-label={`${planLine.text}${planLine.extra ? ' ' + planLine.extra : ''}. ${tr('edit')}: ${name}`}>
                {planLine.text}{planLine.extra != null && <span class="today-pill" data-testid="vandaag-pil" style={planLine.text === "" ? { marginLeft: 0 } : undefined}>{planLine.extra}</span>}
              </button>
            )}
            {badge}
          </div>
        )}
        {chips}
      </div>
      <span style={{ width: tab ? 4 : 8, flex: '0 0 auto' }} />
      {trailing}
    </div>
  )
  if (onEdit != null || onDelete != null) return <SwipeCard onEdit={onEdit} onDelete={onDelete} deleteLabel={deleteLabel ?? tr('delete_0', name)} class={c} style={style}>{content}</SwipeCard>
  return <div class={c} style={style}>{content}</div>
}

/**
 * 19 dec (versie 25): habitkaart in de tab Habits. Dicht: icoon, naam, rechts de tijd van vandaag met "Vandaag" of "Eenmalig", een vast
 * v-tje en de agendaknop. Het v-tje (of de kalenderknop boven de lijst) laat de kaart open veren: het doel en daaronder de dagknoppen met
 * Eenmalig. De hele kaart is de sleepgreep; vegen = bewerken of verwijderen. Groene rand zolang de habit in de agenda staat.
 */
export function HabitCard({ h, grip, onEdit, onDelete, subline, trailing, style }: {
  h: Habit; grip: { handle: DragHandle; onKey?: (dir: -1 | 1) => void }; onEdit: () => void; onDelete: () => void
  subline?: string | null; trailing?: ComponentChildren; style?: JSX.CSSProperties }) {
  const db = AppStore.db; const name = h.name(db.lang); const now = today()
  const marked = db.inAgenda(h, now)
  // 19 dec (Rik): rechts één tijd, met "+2" als er meer zijn; de open kaart toont alleen het doel en de dagknoppen (tijden in Habit bewerken)
  const times = [...h.times].sort()
  const [open, setOpen] = useState(DaysOpen.all.value)
  const [pickIcon, setPickIcon] = useState(false)
  const stamp = DaysOpen.stamp.value
  const first = useRef(true)
  useEffect(() => { if (first.current) { first.current = false; return } setOpen(DaysOpen.all.value) }, [stamp])
  const drawer = useRef<HTMLDivElement>(null)
  const was = useRef(open)
  useLayoutEffect(() => {
    const el = drawer.current; if (!el || was.current === open) return
    was.current = open
    const inner = el.firstElementChild as HTMLElement | null; if (!inner) return
    if (reducedMotion() || typeof el.animate !== 'function') { el.style.height = open ? 'auto' : '0px'; el.style.overflow = open ? 'visible' : 'hidden'; return }
    const from = el.getBoundingClientRect().height; const to = open ? inner.getBoundingClientRect().height : 0
    el.style.height = to + 'px'; el.style.overflow = 'hidden'
    // 20 dec (versie 26): hetzelfde rustige uitklappen als in Voortgang (340 ms open, 300 ms dicht, de inhoud vervaagt mee)
    // 21 dec (versie 27): veer (korte, gedempte spring zonder storende bounce)
    const a = el.animate([{ height: from + 'px', opacity: open ? 0 : 1 }, { height: to + 'px', opacity: open ? 1 : 0 }],
      { duration: open ? 320 : 280, easing: open ? 'cubic-bezier(.22, 1.18, .36, 1)' : 'cubic-bezier(.4, 0, .2, 1)' })
    // open: niets meer afknippen, zodat de randen van de dagenbalk heel blijven
    a.onfinish = () => { if (open) { el.style.height = 'auto'; el.style.overflow = 'visible' } }
  }, [open])
  const stop = (e: Event) => e.stopPropagation()
  const hasGoal = h.goal != null && h.goal.trim() !== ''
  const rowHandle = grip.handle
  const content = (
    <div {...(rowHandle as JSX.HTMLAttributes<HTMLDivElement>)} class={'habitrow hcard nosel' + (marked ? ' marked' : '') + (open ? ' open' : '') + (h.goal != null && h.goal.trim() !== '' ? ' hasgoal' : '') + (times.length === 0 ? ' notime' : '')}
      style={{ background: habitBg(h), '--rowbg': habitFlat(h), ...rowHandle?.style } as JSX.CSSProperties} data-testid="habitkaart" data-habit={h.id}
>
      {grip.onKey != null && <>
        <button type="button" class="sr" onClick={e => { e.stopPropagation(); grip.onKey?.(-1) }}>{tr('move_up') + ': ' + name}</button>
        <button type="button" class="sr" onClick={e => { e.stopPropagation(); grip.onKey?.(1) }}>{tr('move_down') + ': ' + name}</button>
      </>}
      {/* 20 dec (versie 26, Techpainter): een tik op het icoon opent meteen de icoonkiezer */}
      {/* 20 dec (versie 26): vegen mag ook vanaf het icoon; de tijd staat klein onderin het icoonvak */}
      <button type="button" class="rowicon" aria-label={tr('choose_icon_for_0', name)} data-testid="habit-icoon"
        onClick={e => { e.stopPropagation(); setPickIcon(true) }}>
        <span class="ri-emoji">{h.icon ? Emoji.show(h.icon, '') : <SmileyPlus size={20} />}</span>
      </button>
      {pickIcon && <EmojiSheet clearable={h.icon != null && h.icon !== ''} onDismiss={() => setPickIcon(false)}
        onPick={e => { AppStore.dbRaw.setHabitIcon(h.id, e); Ui.commit(); setPickIcon(false) }} />}
      {/* 20 dec (versie 26): alleen de naam en het v-tje klappen de habit open of dicht; de agendaschakelaar nooit */}
      <div class="hc-name" onClick={e => { e.stopPropagation(); setOpen(o => !o) }}>
        <span class="hc-title">{name}</span>
        {/* 20 dec (versie 26, Techpainter): onder de naam klein en grijs de tijd, met "+4" als er meer tijden zijn */}
        {times.length > 0 && <span class="hc-when" data-testid="habit-tijd">{times[0]}{times.length > 1 && <span class="hc-more">{' +' + (times.length - 1)}</span>}</span>}
        {subline != null && subline !== '' && <span class="hc-sub">{subline}</span>}
      </div>
      <button type="button" class="hc-chev" aria-expanded={open} aria-label={tr(open ? 'days_hide_0' : 'days_show_0', name)} data-testid="habit-uitklap"
        onPointerDown={stop} onClick={e => { e.stopPropagation(); setOpen(o => !o) }}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
      </button>
      {/* 20 dec (versie 26, Techpainter): dicht geen tijd; open staat hij met een klokje naast de dagenbalk */}
      <div class="hc-agenda">{trailing}</div>
      <div class="hc-drawer" ref={drawer} style={{ height: open ? 'auto' : '0px', overflow: open ? 'visible' : 'hidden' }} aria-hidden={!open}>
        <div class="hc-inner" onPointerDown={stop}>
          {/* 19 dec (versie 25, Rik): rechtsonder een klein potlood: Habit bewerken (naast vegen naar rechts) */}
          {/* 20 dec (versie 26): het doel klapt mee open, direct onder de naam; zonder doel staan de dagknoppen en het potlood er meteen */}
          {/* 20 dec (versie 26, Techpainter): onder icoon en naam het doel over de volle breedte, rechts ernaast de tijd met een klokje */}
          {hasGoal && <div class="hc-goalrow"><div class="hc-goal" data-testid="habit-doel">{h.goal}</div></div>}
          {<div class="hc-foot"><WeekButtons h={h} />
            <button type="button" class="hc-edit" aria-label={tr('edit') + ': ' + name} data-testid="habit-bewerk" onClick={e => { e.stopPropagation(); onEdit() }}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 19.5h3.8L18.6 9.2a2.2 2.2 0 0 0-3.1-3.1L5.2 16.4z" /><path d="M14 7.6l3.1 3.1" /></svg>
            </button></div>}
        </div>
      </div>
    </div>
  )
  return <SwipeCard onEdit={onEdit} onDelete={onDelete} deleteLabel={tr('delete_0', name)} style={style}>{content}</SwipeCard>
}

/**
 * 19 dec (specificatie van Techpainter): zeven tikbare dagknoppen en Once op de habitkaart. Grijs = niet gekozen, blauw = gekozen (schema uit),
 * groen = in de agenda. Ze bewerken hetzelfde schema als Habit bewerken. Once staat er alleen als vandaag geen gekozen dag is en verandert
 * het schema nooit. [person]: habit bij een persoon in Inspiratie; groen als Leef als voor die persoon aan staat, geen Once.
 */
export function WeekButtons({ h, person, time = null }: { h: Habit; person?: { live: boolean }; time?: string | null }) {
  const db = AppStore.db; const now = today(); const wd = db.weekday(now); const lang = db.lang; const letters = dayLetters(lang)
  const long = (d: number) => { try { return new Intl.DateTimeFormat(lang, { weekday: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(2024, 0, d))) } catch { return letters[d - 1] } }
  const picked = person != null ? h.days : time != null && h.timeDays[time]?.length ? new Set(h.timeDays[time]) : db.formDays(h)
  const green = person != null ? person.live : db.schedOn(h)
  const stop = (e: Event) => e.stopPropagation()
  const tapDay = (d: number) => {
    const x = AppStore.dbRaw
    if (person != null) x.togglePersonDay(h.id, d); else if (time != null) x.toggleTimeDay(h.id, time, d, now); else x.toggleDay(h.id, d, now)
    Ui.commit(); Feedback.haptic()
  }
  const showOnce = person == null && time == null && !picked.has(wd)
  const onceOn = showOnce && db.onceAdded(h, now)
  const oncePick = showOnce && !onceOn && OncePick.has(h.id, now)
  const tapOnce = () => {
    const x = AppStore.dbRaw
    if (onceOn) { x.setOnce(h.id, false, now); OncePick.set(h.id, now, false) }
    // 20 dec (versie 26, Techpainter): Once zet de habit meteen eenmalig in vandaag (de schakelaar gaat aan); geen tussenstap meer
    else { x.setOnce(h.id, true, now); OncePick.set(h.id, now, false); Ui.circle(0) }
    Ui.commit(); Feedback.haptic()
  }
  return (
    <div class="wkbtns" data-testid="dagknoppen" onPointerDown={stop}>
      <div class="wkseg" role="group" aria-label={tr('weekdays')}>
      {[1, 2, 3, 4, 5, 6, 7].map(d => {
        const on = picked.has(d)
        return (
          // 21 dec (versie 27): staat Once aan, dan tonen onthouden dagen niet meer blauw (Once is dan de actieve stand)
          <button key={d} type="button" class={'wk' + (on ? (green ? ' on' : onceOn ? '' : ' pick') : '')} aria-pressed={on} aria-label={long(d)} data-testid={'dagknop-' + d}
            onClick={e => { e.stopPropagation(); tapDay(d) }}>{letters[d - 1]}</button>
        )
      })}
      </div>
      {showOnce && (
        <button type="button" class={'wk once' + (onceOn ? ' on' : oncePick ? ' pick' : '')} aria-pressed={onceOn || oncePick}
          aria-label={onceOn ? tr('chip_once_sr') : tr('once_pick_sr')} data-testid="once-knop" onClick={e => { e.stopPropagation(); tapOnce() }}><OnceIcon /></button>
      )}
      {/* 20 dec (versie 26, Techpainter): zonder Once houdt een onzichtbare plaatshouder de dagenbalk even breed */}
      {!showOnce && person == null && <span class="wk once wk-ghost" aria-hidden="true"><OnceIcon /></span>}
    </div>
  )
}

/** Invulveld om een bestaande habit uit Habits te kiezen (geen dubbel exemplaar); resultaten onder het veld. */
export function HabitPicker({ exclude, onPick }: { exclude: readonly string[]; onPick: (h: Habit) => void }) {
  const db = AppStore.db; const [q, setQ] = useState('')
  const matches = q.trim() === '' ? [] : db.library().filter(h => !exclude.includes(h.id) && wordStartAt(norm(h.name(db.lang)), norm(q)) != null).slice(0, SUGGESTION_LIMIT)
  return (
    <div style={{ width: '100%' }}>
      <TextField value={q} onValue={setQ} max={40} label={tr('choose_an_existing_habit')} placeholder={tr('type_to_search')} mic />
      {q.trim() !== '' && matches.length === 0 && <Muted text={tr('nothing_found_in_habits')} size={12} style={{ paddingTop: 4 }} />}
      {matches.map(h => (
        <button key={h.id} type="button" class="row" onClick={() => { onPick(h); setQ('') }}
          style={{ width: '100%', marginTop: 4, borderRadius: 10, background: 'var(--surface)', border: 'var(--bw) solid var(--line)', padding: '10px 12px', textAlign: 'left' }}>
          <Body text={h.name(db.lang)} size={14} class="grow" /><span style={{ color: 'var(--acc)', fontSize: 18, fontWeight: 700 }}>+</span>
        </button>
      ))}
    </div>
  )
}

/**
 * Habit bewerken, zo compact mogelijk: icoon + naam, Doel, tijden als chips (tik = wijzigen, ✕ = weg, "+ Tijd"), weekdagen, categorie
 * (en [extra], bijv. de mapkeuze). Opslaan blijft altijd eerst en in beeld. In een begrensde ouder scrollen alleen de velden.
 */
export function HabitForm({ initName = '', initTimes = [], initDays = ALL_DAYS, initCat = null, initGoal = null, initIcon = null, onCancel, extra, onSave, class: c, style, scheduleSwitch = false, initScheduled, initTimeDays }: {
  initName?: string; initTimes?: readonly string[]; initDays?: ReadonlySet<number>; initCat?: string | null; initGoal?: string | null; initIcon?: string | null
  onCancel?: () => void; extra?: ComponentChildren
  /** 19 dec (wens van Techpainter): schakelaar Gepland in plaats van "Alles uit"; uit = de dagen blijven onthouden. */
  scheduleSwitch?: boolean; initScheduled?: boolean
  /** 19 dec (versie 25): eigen dagen per tijd. */
  initTimeDays?: Readonly<Record<string, readonly number[]>>
  onSave: (name: string, times: string[], days: Set<number>, cat: string | null, goal: string | null, icon: string | null, scheduled: boolean, timeDays: Record<string, number[]>) => void
  class?: string; style?: JSX.CSSProperties }) {
  const [name, setName] = useState(initName); const [times, setTimes] = useState<string[]>(() => normTimes(initTimes))
  const [icon, setIcon] = useState<string | null>(initIcon); const [days, setDays] = useState<Set<number>>(() => new Set(initDays))
  const [cat] = useState<string | null>(initCat); const [goal, setGoal] = useState(initGoal ?? '')
  const [scheduled, setScheduled] = useState(() => initScheduled ?? initDays.size > 0)
  // 19 dec (versie 25): tik op een tijd = de dagenrij geldt voor alleen die tijd; nog een tik = de tijd wijzigen
  const [timeDays, setTimeDays] = useState<Record<string, number[]>>(() => Object.fromEntries(Object.entries(initTimeDays ?? {}).map(([k, v]) => [k, [...v]])))
  const [selTime, setSelTime] = useState<string | null>(null)
  const [typeTime, setTypeTime] = useState<string | null>(null)
  const cleanTD = (td: Record<string, number[]>, ts: string[], ds: Set<number>) => {
    const out: Record<string, number[]> = {}
    for (const t of ts) { const v = (td[t] ?? []).filter(d => ds.has(d)).sort((a, b) => a - b); if (v.length > 0 && v.length < ds.size) out[t] = v }
    return out
  }
  const box = useRef<HTMLDivElement>(null); const [fixed, setFixed] = useState(false)
  // 5.4: categorie en map vast boven Opslaan zolang daar ruimte voor is (alleen in een begrensde ouder)
  useEffect(() => {
    const el = box.current; if (!el || typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(() => { const cs = getComputedStyle(el); setFixed((cs.maxHeight !== 'none' || el.style.height !== '' || cs.flexGrow !== '0') && el.clientHeight >= 280) })
    ro.observe(el); return () => ro.disconnect()
  }, [])
  const set = (l: string[]) => setTimes(normTimes(l))
  // een tijd die er al staat wordt niet dubbel toegevoegd: zeg dat in het formulier zelf (de melding bovenin valt achter het venster)
  const [timeMsg, setTimeMsg] = useState(''); const msgTimer = useRef<number>()
  const say = (t: string) => { setTimeMsg(t); window.clearTimeout(msgTimer.current); msgTimer.current = window.setTimeout(() => setTimeMsg(''), 3000) }
  useEffect(() => () => window.clearTimeout(msgTimer.current), [])
  const pickers = (
    <div style={{ paddingTop: 8, display: 'flex', flexDirection: 'column', gap: 6, alignItems: 'stretch' }}>
      {/* 19 dec (wens van Techpainter): geen categorie meer, alleen de map */}
      {extra}
    </div>
  )
  // briefing 2: alleen een lege naam blokkeert Opslaan; zonder dagen is de habit "Niet gepland"
  const ok = name.trim() !== ''
  const noDays = scheduleSwitch ? !scheduled || days.size === 0 : days.size === 0
  const letters = dayLetters(AppStore.db.lang)
  const summary = scheduleSwitch && !scheduled
    ? (days.size > 0 ? tr('schedule_off_days_0', [...days].sort((a, b) => a - b).map(d => letters[d - 1]).join(', ')) : tr('habit_not_scheduled'))
    : planSummary(days, times, AppStore.db.lang)
  const flip = () => { if (scheduled) setScheduled(false); else { setScheduled(true); if (days.size === 0) setDays(new Set(ALL_DAYS)) } }
  return (
    <div ref={box} class={c} style={{ display: 'flex', flexDirection: 'column', minHeight: 0, ...style }}>
      <div style={{ flex: '0 1 auto', minHeight: 0, overflowY: fixed ? 'auto' : undefined }}>
        <div class="row">
          <EmojiButton emoji={icon} fallback="" description={icon ? tr('icon_0_2', icon) : tr('choose_icon')} size={40} clearable onPick={setIcon} />
          <TextField class="grow" style={{ marginLeft: 4 }} value={name} onValue={setName} max={60} label={tr('name')} mic={tr('name')} />
        </div>
        <TextField style={{ marginTop: 6 }} value={goal} onValue={setGoal} max={80} label={tr('goal_optional')} placeholder={webText('goal_placeholder')} mic={tr('goal')} testId="doelveld" />
        <div class="flow" style={{ paddingTop: 8 }}>
          {times.map(tm => (
            <span key={tm} class={'row timechip' + (selTime === tm ? ' sel' : '')} style={{ height: 40, borderRadius: 20, background: 'var(--chip-bg)' }}>
              {/* 19 dec (versie 25, Rik): eerste tik kiest de tijd (de dagenrij geldt dan voor die tijd); de gekozen tijd is een veld waarin je typt */}
              {selTime === tm
                ? <TimeInput value={tm} focus={typeTime === tm} onFocused={() => setTypeTime(null)}
                    onCommit={nv => {
                      if (nv === tm) return
                      if (times.includes(nv)) { say(webText('time_exists', nv)); return }
                      set(times.map(x => x === tm ? nv : x)); setSelTime(nv)
                      setTimeDays(td => { const n = { ...td }; if (n[tm]) { n[nv] = n[tm]; delete n[tm] } return n })
                    }}
                    onInvalid={() => say(webText('time_invalid'))} />
                : <button type="button" aria-pressed={false} aria-label={tr('days_for_time_0', tm)} data-testid={'tijdchip-' + tm}
                    onClick={() => setSelTime(tm)}
                    style={{ height: '100%', padding: '0 4px 0 12px', color: 'var(--chip-text)', fontSize: 15, fontWeight: 600 }}>{tm}</button>}
              <button type="button" class="iconbtn" aria-label={tr('remove_time_0', tm)} onClick={() => { setTimes(times.filter(x => x !== tm)); if (selTime === tm) setSelTime(null); setTimeDays(td => { const n = { ...td }; delete n[tm]; return n }) }}
                style={{ width: 36, height: 36, color: 'var(--chip-text)', fontSize: 13 }}>✕</button>
            </span>
          ))}
          <SmallChip text={'+ ' + tr('time')} description={tr('add_time')} enabled={!noDays} onClick={() => { const nv = suggestNextTime(times) ?? '09:00'; if (times.includes(nv)) { say(webText('time_exists', nv)); return } set([...times, nv]); setSelTime(nv); setTypeTime(nv) }} />
        </div>
        <div role="status" aria-live="polite" data-testid="tijd-melding" style={{ color: 'var(--muted)', fontSize: 13, paddingTop: timeMsg ? 4 : 0 }}>{timeMsg}</div>
        {/* U8 (11 dec): "Alles uit" iets hoger, met ruimte boven de zondag */}
        <div class="row" style={{ justifyContent: 'space-between', alignItems: 'flex-end', paddingBottom: 8 }}>
          {selTime != null ? <Legend text={tr('days_for_time_0', selTime)} /> : <span />}
          {scheduleSwitch
            ? <button type="button" role="switch" aria-checked={scheduled} class="schedswitch" data-testid="gepland-schakelaar" onClick={flip}>
                <span>{tr('scheduled')}</span><span class={'switch' + (scheduled ? ' on' : '')} aria-hidden="true" />
              </button>
            /* 14 dec (3.2): na "Alles uit" wordt de knop "Alles aan" (alle dagen weer aan) */
            : <button type="button" class="btn small" data-testid="dagen-alles-uit" style={{ minHeight: 48 }}
                onClick={() => { if (noDays) setDays(new Set(ALL_DAYS)); else { setDays(new Set()); setTimes([]) } }}>{tr(noDays ? 'habit_days_all_on' : 'habit_days_all_off')}</button>}
        </div>
        {/* een dag aantikken terwijl het schema uit staat, zet het weer aan met die keuze (dat is dan het nieuwe schema) */}
        {selTime != null
          ? <WeekdayPicker days={new Set(timeDays[selTime]?.length ? timeDays[selTime] : [...days])} off={scheduleSwitch && !scheduled}
              onChange={d => { if (d.size === 0) return; const all = new Set([...days, ...d]); setDays(all); if (scheduleSwitch && !scheduled) setScheduled(true); setTimeDays(td => ({ ...td, [selTime]: [...d] })) }} />
          : <WeekdayPicker days={days} off={scheduleSwitch && !scheduled}
              onChange={d => { if (scheduleSwitch) { if (!scheduled) setScheduled(true); setDays(d); if (d.size === 0) setScheduled(false) } else { setDays(d); if (d.size === 0) setTimes([]) } }} />}
        <div role="status" aria-live="polite" data-testid="plan-samenvatting" style={{ color: 'var(--muted)', fontSize: 14, paddingTop: 6 }}>{summary}</div>
        {!fixed && pickers}
      </div>
      {fixed && pickers}
      {/* U9 (11 dec): Annuleren links van Opslaan, beide rechts uitgelijnd */}
      <div class="flow" style={{ paddingTop: 10, justifyContent: 'flex-end' }}>
        {onCancel && <Btn text={tr('cancel')} onClick={onCancel} />}
        <Btn text={'✓  ' + tr('save')} primary enabled={ok} onClick={() => onSave(name.trim(), times, days, cat, goal.trim() === '' ? null : goal.trim(), icon, scheduleSwitch ? scheduled && days.size > 0 : days.size > 0, cleanTD(timeDays, times, days))} />
      </div>
    </div>
  )
}

/* ---------------- icoonkiezer ---------------- */

/** Smiley met een klein groen plusje rechtsonder: "icoon toevoegen". */

/** Rond icoon (tikvlak minstens 48) dat de icoonkiezer opent. [clearable]: zonder icoon de smiley met plusje, en "Geen icoon" in de kiezer. */
export function EmojiButton({ emoji, fallback, description, size = 44, onPick, clearable = false, plusWhenEmpty = clearable }: { emoji: string | null; fallback: string; description: string; size?: number; onPick: (e: string | null) => void; clearable?: boolean; plusWhenEmpty?: boolean }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button type="button" class="iconbtn" style={{ width: Math.max(size, 48), height: Math.max(size, 48) }} aria-label={description} onClick={() => setOpen(true)}>
        <span style={{ width: size, height: size, borderRadius: '50%', background: 'var(--bg)', border: 'var(--bw) solid var(--line)', display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: size * 0.55, lineHeight: 1, letterSpacing: 0 }}>
          {(emoji == null || emoji === '') && plusWhenEmpty ? <SmileyPlus size={size * 0.7} /> : Emoji.show(emoji, fallback)}
        </span>
      </button>
      {open && <EmojiSheet clearable={clearable && emoji != null && emoji !== ''} onDismiss={() => setOpen(false)} onPick={e => { onPick(e); setOpen(false) }} />}
    </>
  )
}

/** Vaste keuze, in groepen (gezichten, mensen en activiteit, natuur, eten, dingen, plekken, symbolen). */
export const EMOJI_GROUPS: string[][] = [
  ['😊', '😌', '🙂', '😀', '😄', '🥰', '😍', '🤩', '😎', '🤓', '🤔', '🤫', '😴', '🥱', '😇', '🥳', '😤', '😅', '🙃', '🤗', '❤️', '🧡', '💛', '💚', '💙', '💜', '🤍', '💌'],
  ['🚶', '🏃', '🧘', '🤸', '🏋️', '🚴', '🏊', '🧗', '⛹️', '🙆', '🙏', '👀', '🧠', '💪', '👫', '👨‍👩‍👧', '🤝', '👋', '✍️', '🛌', '🛀', '💆', '🧑‍🍳', '🧑‍💻', '⚽', '🎾', '🏸', '🥾'],
  ['🌱', '🌿', '🪴', '🌻', '🌸', '🌷', '🍀', '🍁', '🌳', '🌊', '🌍', '🌞', '☀️', '🌅', '🌄', '🌇', '🌆', '🌃', '🌛', '⭐', '🌈', '⚡', '❄️', '🔥', '💧', '🐦', '🐢', '🐶', '🐱', '🦋'],
  ['☕', '🍵', '💧', '🥤', '🥗', '🍲', '🍱', '🍎', '🍌', '🥕', '🥦', '🥑', '🍞', '🥚', '🍳', '🥣', '🍫', '🍪', '🥂', '🍷', '🚰', '💊'],
  ['📚', '📖', '📓', '📔', '📒', '📝', '✏️', '🖋️', '🖌️', '🖍️', '🎨', '🎵', '🎧', '🎸', '🎻', '🎼', '🎙️', '📻', '🎬', '📸', '🎮', '🧩', '🎲', '♟️', '🧶', '💻', '📱', '📵',
    '📞', '✉️', '📥', '📋', '🗂️', '🗒️', '📜', '🔑', '💡', '🕯️', '🛏️', '🛁', '🧹', '🧺', '🧼', '🪥', '💰', '🎁', '🎓', '⚙️', '🔎', '🧮', '⏰', '⏱️', '⌛', '🕰️'],
  ['🏠', '🛖', '🏡', '🏢', '🏫', '🏥', '⛪', '🏞️', '🏖️', '⛰️', '🗺️', '🚗', '🚲', '🚌', '🚆', '✈️', '⛵', '🚀'],
  ['✅', '☑️', '✔️', '⭕', '❗', '❓', '💤', '💭', '🔄', '🔁', '🔕', '🚫', '⏸️', '♨️', '⚛️', '🎯', '🔢', '🆕', '💯', '♻️', '☮️', '🕊️'],
]

/** Schermvullende icoonkiezer: vaste lijst plus een veld voor elke andere emoji (emoji-toetsenbord). */
export function EmojiSheet({ clearable = false, onDismiss, onPick, title, top, grid = true }: { clearable?: boolean; onDismiss: () => void; onPick: (e: string | null) => void
  /** 19 dec: eigen titel en een regel onder de kop (bij een persoon: de tabs Avatar en Emoji). 22 dec: [grid] false = zonder emoji's (tab Avatar). */
  title?: string; top?: ComponentChildren; grid?: boolean }) {
  const [typed, setTyped] = useState('')
  return (
    <Layer onClose={onDismiss}>
      <LayerHeader title={title ?? tr('choose_an_icon')} onClose={onDismiss} trailing={clearable ? <Btn text={tr('no_icon')} onClick={() => onPick(null)} style={{ marginRight: 8 }} /> : undefined} />
      {top}
      {grid && <><div style={{ padding: '8px 12px 0' }}>
        <TextField value={typed} max={16} placeholder="😀 …" ariaLabel={tr('choose_an_icon')} capitalize="none" focusMode="none" bg="var(--surface)"
          onValue={v => { const e = Emoji.single(v); if (e) onPick(e); else setTyped(v) }} />
      </div>
      <div style={{ flex: '1 1 auto', overflowY: 'auto', padding: '0 12px 12px', overscrollBehavior: 'contain' }}>
        {EMOJI_GROUPS.map((g, i) => (
          <div key={i}>
            <div style={{ height: 1, background: 'var(--line)', margin: '10px 0' }} />
            <div class="emoji-grid">{g.map(e => <button key={e} type="button" aria-label={e} onClick={() => onPick(e)}>{e}</button>)}</div>
          </div>
        ))}
      </div></>}
    </Layer>
  )
}




/**
 * 19 dec (versie 25, Rik): een tijd intypen in plaats van kiezen. Cijfertoetsenbord; "930" wordt 09:30. Enter of weg tikken bewaart,
 * Esc zet de oude tijd terug. Een ongeldige tijd blijft de oude tijd (met een melding).
 */
function TimeInput({ value, focus, onFocused, onCommit, onInvalid }: {
  value: string; focus: boolean; onFocused: () => void; onCommit: (hm: string) => void; onInvalid: () => void }) {
  const ref = useRef<HTMLInputElement>(null); const cancel = useRef(false)
  useEffect(() => { const el = ref.current; if (!focus || !el) return; el.focus(); el.select(); onFocused() }, [focus])
  const done = () => {
    const el = ref.current; if (!el) return
    if (cancel.current) { cancel.current = false; el.value = value; return }
    const raw = el.value.trim(); if (raw === '' || raw === value) { el.value = value; return }
    const nv = parseTypedTime(raw)
    if (nv == null) { el.value = value; onInvalid(); return }
    el.value = nv; onCommit(nv)
  }
  return (
    <input ref={ref} class="timeinput" type="text" inputMode="numeric" enterKeyHint="done" maxLength={5} autoComplete="off" defaultValue={value} key={value}
      aria-label={tr('change_time_0', value)} data-testid={'tijdveld-' + value}
      onFocus={e => (e.currentTarget as HTMLInputElement).select()}
      onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); (e.currentTarget as HTMLInputElement).blur() } else if (e.key === 'Escape') { e.stopPropagation(); cancel.current = true; (e.currentTarget as HTMLInputElement).blur() } }}
      onBlur={done} />
  )
}

/** 22 dec (wens van Techpainter, ook op Android): kalendertje met een 1 erop in plaats van het woord Once. */
export function OnceIcon({ size = 22 }: { size?: number }) {
  return (
    <svg class="once-ic" width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
      <rect x="4" y="5.5" width="16" height="15" rx="3.5" /><path d="M4 10.2h16M8.5 3.5v3.6M15.5 3.5v3.6M12.4 12.8v4.8M10.9 13.9l1.5-1.1" />
    </svg>
  )
}

