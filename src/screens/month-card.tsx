/*
 * Maand: één habit als uitklapbare balk met kalender (MonthCard uit ScreenMonth.kt), het tijdenmenu (MonthTimesMenu),
 * de knop "Alles in-/uitklappen" (FoldAllButton), de kop van het Archief en het naamveld na vegen naar rechts (MonthRename).
 */
import type { ComponentChildren, JSX } from 'preact'
import { useEffect, useRef, useState } from 'preact/hooks'
import { signal } from '@preact/signals'
import { AppStore, Ui } from '../state'
import type { MonthRow, Habit } from '../core/model'
import { contrastRatio, pastel } from '../core/colors'
import { tr, trn, I18n } from '../core/i18n'
import { keyOf, parseKey } from '../core/dates'
import {
  Body, Btn, IconSlot, MenuDivider, MenuPopup, MenuRow, MENU_ROW, TextField, Feedback, usePal, useBackHandler, reducedMotion,
} from '../ui'
import type { DragHandle } from '../ui'

/** 5.5: habits die in deze sessie vanuit Maand zijn af- of uitgevinkt: die blijven zichtbaar, ook zonder afvinking. */
export const MonthKeep = signal<string[]>([])
/** 5.6.1: habits die net definitief zijn verwijderd; de melding "Ongedaan maken" loopt nog (pas daarna is de geschiedenis echt weg). */
export const MonthPurging = signal<string[]>([])

function keep(id: string): void { if (!MonthKeep.peek().includes(id)) MonthKeep.value = [...MonthKeep.peek(), id] }

/* ---------------- datums ---------------- */

function partsOf(key: string, lang: string, opts: Intl.DateTimeFormatOptions): Record<string, string> {
  const [y, m, d] = parseKey(key); const out: Record<string, string> = {}
  for (const x of new Intl.DateTimeFormat(I18n.locale(lang), { ...opts, timeZone: 'UTC' }).formatToParts(new Date(Date.UTC(y, m - 1, d, 12)))) if (x.type !== 'literal') out[x.type] = x.value
  return out
}
/** "December 2026" (MMMM yyyy, eerste letter hoofdletter). */
export function monthTitle(first: string, lang: string): string {
  const p = partsOf(first, lang, { month: 'long', year: 'numeric' }); const s = `${p.month} ${p.year}`
  return s.charAt(0).toLocaleUpperCase(I18n.locale(lang)) + s.slice(1)
}
/** "dinsdag 8 december" (EEEE d MMMM). */
function longDay(key: string, lang: string): string {
  const p = partsOf(key, lang, { weekday: 'long', day: 'numeric', month: 'long' }); return `${p.weekday} ${p.day} ${p.month}`
}

/* ---------------- uitklappen ---------------- */

/** Het kleine pijltje ▴/▾ (14sp, gedempt), getekend zodat het in elk lettertype even klein is als op Android. */
function Arrow({ open, style }: { open: boolean; style?: JSX.CSSProperties }) {
  return (
    <span aria-hidden="true" style={{ display: 'flex', alignItems: 'center', flex: '0 0 auto', height: 20, ...style }}>
      <svg width={5} height={4} viewBox="0 0 5 4" style={{ display: 'block' }}>
        <path d={open ? 'M0 3.6L2.5 0.4L5 3.6Z' : 'M0 0.4L2.5 3.6L5 0.4Z'} fill="var(--muted)" />
      </svg>
    </span>
  )
}

/**
 * Rustig uitklappen zonder na te veren (expandVertically 220 ms + fadeIn); inklappen iets sneller. Dicht = niet in de DOM.
 * 5.9 (1.3): ook gebruikt door Personen en de mappen in Habits, zodat in- en uitklappen overal hetzelfde aanvoelt.
 */
export function Expand({ open, children, ms }: { open: boolean; children?: ComponentChildren; /** 14 dec: vaste duur (open en dicht gelijk) */ ms?: number }) {
  const [mounted, setMounted] = useState(open); const [on, setOn] = useState(open)
  // na het uitklappen niets meer afknippen (slepen, vegen en schaduwen mogen buiten de rand)
  const [settled, setSettled] = useState(open)
  useEffect(() => {
    if (open) {
      setMounted(true)
      let r2 = 0; const r1 = requestAnimationFrame(() => { r2 = requestAnimationFrame(() => setOn(true)) })
      const t = setTimeout(() => setSettled(true), reducedMotion() ? 0 : (ms ?? 340) + 20)
      return () => { cancelAnimationFrame(r1); cancelAnimationFrame(r2); clearTimeout(t) }
    }
    setSettled(false); setOn(false)
    const t = setTimeout(() => setMounted(false), reducedMotion() ? 0 : (ms ?? 320) + 20)
    return () => clearTimeout(t)
  }, [open])
  if (!mounted) return null
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gridTemplateRows: on ? '1fr' : '0fr', opacity: on ? 1 : 0,
      // U14 (11 dec): rustiger in- en uitklappen (zachte versnelling en vertraging, inhoud vervaagt mee)
      transition: reducedMotion() ? 'none' : ms ? `grid-template-rows ${ms}ms cubic-bezier(.45, 0, .2, 1), opacity ${ms}ms ease-out` : on ? 'grid-template-rows 320ms cubic-bezier(.22, 1.18, .36, 1), opacity 300ms ease-out' : 'grid-template-rows 300ms cubic-bezier(.45, 0, .2, 1), opacity 220ms ease-in' }}>
      <div style={{ overflow: on && settled ? 'visible' : 'hidden', minHeight: 0 }}>{children}</div>
    </div>
  )
}

/* ---------------- MonthCard ---------------- */

/** Briefing 16: tekst op een gevulde cel: wit of donkere inkt (#2B2620), wat het meeste contrast geeft. */
export function cellInk(fill: string): string {
  return contrastRatio(fill, '#FFFFFF') >= contrastRatio(fill, '#2B2620') ? '#FFFFFF' : '#2B2620'
}

/** Twee kleuren mengen ("#RRGGBB"), [t] = aandeel van [b]. */
function mixHex(a: string, b: string, t: number): string {
  const pa = parseInt(a.replace('#', ''), 16), pb = parseInt(b.replace('#', ''), 16)
  const ch = (sh: number) => Math.round(((pa >> sh) & 255) * (1 - t) + ((pb >> sh) & 255) * t)
  return '#' + [16, 8, 0].map(sh => ch(sh).toString(16).padStart(2, '0')).join('')
}
/**
 * 13 dec: de mapkleur als rand en cijfer op de kaart. Lichte pastels zijn op de lichte kaart onleesbaar; dan wordt de kleur stap voor stap
 * donkerder (in donker: lichter) tot hij 4,5:1 haalt. Zo blijft het de kleur van de map, maar wel leesbaar.
 */
export function folderStrong(fill: string, surface: string, dark: boolean): string {
  const toward = dark ? '#FFFFFF' : '#2B2620'
  for (let t = 0; t <= 1.0001; t += 0.05) { const c = mixHex(fill, toward, t); if (contrastRatio(c, surface) >= 4.5) return c }
  return toward
}

/** "11 december" voor de schermlezer. */
function dayMonth(key: string, lang: string): string { const p = partsOf(key, lang, { day: 'numeric', month: 'long' }); return `${p.day} ${p.month}` }

/** Briefing 10: de weekdagkoppen in de volgorde van de locale (begin bij [firstDay], 1 = maandag), met volledige naam voor de schermlezer. */
export function weekHeads(lang: string, letters: string[], firstDay: number): { short: string; long: string }[] {
  const fmt = new Intl.DateTimeFormat(I18n.locale(lang), { weekday: 'long', timeZone: 'UTC' })
  return Array.from({ length: 7 }, (_, i) => {
    const wd = ((firstDay - 1 + i) % 7) + 1                       // 1 = maandag
    return { short: letters[wd - 1] ?? '', long: fmt.format(new Date(Date.UTC(2024, 0, wd, 12))) }   // 1 jan 2024 = maandag
  })
}

/**
 * 5.3: één habit in Maand: een uitklapbare balk in de kleur van de map (zonder mapkleur: rustig beige) met naam en telling.
 * Briefing 10: onder de naam "1× afgevinkt · 9 %" (geplande dagen); de kalender is een tabel met vierkante cellen van minstens
 * 40 px, 14 px cijfers, een rand van 3:1, vandaag een rand van 2 px in de accentkleur en per cel een label met datum en status.
 * Een afgevinkte dag is een gevulde vorm in de kleur van de map met de datum erin (geen vinkje).
 */
export function MonthCard({ r, fill: folderFill, folderName, planned, icon, iconSlot, open, upto, n, lead, heads, today, first, percent, handle, onToggle }: {
  r: MonthRow; fill: string | null; folderName: string | null; planned: ReadonlySet<number>; icon: string | null | undefined; iconSlot: boolean
  open: boolean; upto: number; n: number; lead: number
  heads: { short: string; long: string }[]; today: number; first: string; percent: string; handle?: DragHandle; onToggle: () => void }) {
  const p = usePal(); const db = AppStore.db
  const habit = db.habit(r.habitId)
  const [timesFor, setTimesFor] = useState<{ date: string; anchor: Element } | null>(null)
  const [y, m] = parseKey(first)
  /** 5.5: afvinken vanuit Maand werkt precies zoals in Dag: per dag, en bij meer tijden per tijdstip. Direct zichtbaar, geen klikanimatie. */
  const tap = (date: string, anchor: Element) => {
    const h = AppStore.dbRaw.habit(r.habitId); if (!h) return
    if (h.times.length > 1) { setTimesFor({ date, anchor }); return }
    keep(r.habitId)
    const nowDone = AppStore.dbRaw.toggleCheck(h.id, date, h.times[0] ?? null); Ui.commit()
    Feedback.tick(nowDone)
  }
  // briefing 16: dagen buiten de maand zijn lege cellen
  const cells: { d: number; out: boolean }[] = [
    ...Array.from({ length: lead }, () => ({ d: 0, out: true })),
    ...Array.from({ length: n }, (_, i) => ({ d: i + 1, out: false })),
  ]
  while (cells.length % 7 !== 0) cells.push({ d: 0, out: true })
  const weeks: { d: number; out: boolean }[][] = []; for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7))
  const count = trn('month_done_count', r.checks, percent)          // 22 dec: elk afgevinkt tijdstip telt
  const h = handle as unknown as JSX.HTMLAttributes<HTMLDivElement> | undefined
  // 13 dec: kleuren van de statussen (zonder mapkleur: de kleur van de bevestigknop)
  const ff = folderFill ?? p.accBtn
  // 19 dec (wens van Techpainter): de kopbalk heeft de mapkleur; een map zonder kleur krijgt een rustige beige balk
  const vars = { '--ff': ff, '--fi': folderFill ? cellInk(folderFill) : p.onBtn, '--fc': folderStrong(ff, p.surface, p.dark), '--fhead': folderFill ? (pastel(folderFill, p) ?? folderFill) : 'var(--date-bg)' }   // 20 dec (versie 26): in donker de donkere variant van de mapkleur as unknown as JSX.CSSProperties
  return (
    <div {...h} class="mcard" style={{ ...(handle?.style as object), ...vars }}>
      {/* 13 dec: kop in de neutrale kleur; onder de titel de map als pil en "N× afgevinkt · P%" */}
      <button type="button" class="mcard-head" aria-expanded={open} aria-label={`${r.name}, ${folderName ? folderName + ', ' : ''}${count}`} onClick={onToggle}>
        <IconSlot icon={icon} slot={iconSlot} sizeSp={15} emptyTag="maand-icoonvak" style={{ marginRight: 8, fontSize: 15, lineHeight: '20px', alignSelf: 'flex-start', paddingTop: 1 }} class="nosel">
          <span data-testid="maand-icoon" aria-hidden="true">{icon}</span>
        </IconSlot>
        <div class="grow" style={{ minWidth: 0, paddingRight: 12 }}>
          <Body text={r.name} size={15} weight={500} style={{ overflowWrap: 'anywhere' }} />
          <div class="mcard-sub">
            {folderName != null && <span class="fchip" style={{ '--fdot': folderFill ?? 'var(--acc-btn)' } as unknown as JSX.CSSProperties}><span class="fdot" aria-hidden="true" />{folderName}</span>}
            <span data-testid="maand-telling">{count}</span>
          </div>
        </div>
        {/* 20 dec (versie 26): hetzelfde v-tje als op de habitkaart */}
        <span class="chevflip" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M6 9l6 6 6-6" /></svg></span>
      </button>
      <Expand open={open}>
        <div data-testid="maand-kalender" class="mcal-wrap">
          <table class="mcal" aria-label={tr('calendar_0', r.name)}>
            <thead><tr>{heads.map((x, i) => <th key={i} scope="col" abbr={x.long}>{x.short}</th>)}</tr></thead>
            <tbody>
              {weeks.map((week, wi) => (
                <tr key={wi}>
                  {week.map((c, i) => {
                    if (c.out) return <td key={i} aria-hidden="true" />
                    const d = c.d
                    const on = r.days.has(d); const part = r.partial.has(d)          // deels: niet alle tijdstippen afgevinkt
                    const isToday = d === today; const future = d > upto; const plan = planned.has(d)
                    const canTap = habit != null && !future
                    const kind = on ? 'on' : part ? 'part' : plan ? (future ? 'upcoming' : 'missed') : future ? 'free-future' : 'free'
                    const cls = 'mcell ' + kind + (isToday ? ' today' : '')
                    const date = keyOf(y, m, d)
                    const state = on ? tr('month_cell_done') : part ? tr('month_cell_partial') : plan ? tr(future ? 'month_cell_upcoming' : 'month_cell_not_done') : tr('month_cell_not_planned')
                    const label = `${dayMonth(date, db.lang)}, ${state}` + (isToday ? `, ${tr('today')}` : '')
                    if (!canTap) return <td key={i}><span class={cls} role="img" aria-label={label}>{d}</span></td>
                    return (
                      <td key={i}>
                        <button type="button" class={cls} aria-label={label} aria-pressed={on ? 'true' : part ? 'mixed' : 'false'}
                          data-testid={isToday ? 'maand-vandaag' : `maand-dag-${d}`}
                          onClick={e => tap(date, e.currentTarget as Element)}>{d}</button>
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Expand>
      {timesFor && habit && <MonthTimesMenu h={habit} date={timesFor.date} anchor={timesFor.anchor} onKeep={() => keep(r.habitId)} onDismiss={() => setTimesFor(null)} />}
    </div>
  )
}

/** 5.5: bij een habit met meer tijden: een klein menu met de tijden van die dag; tik = af- of uitvinken (zoals de losse regels in Dag). */
function MonthTimesMenu({ h, date, anchor, onKeep, onDismiss }: { h: Habit; date: string; anchor: Element; onKeep: () => void; onDismiss: () => void }) {
  const db = AppStore.db
  return (
    <MenuPopup anchor={anchor} up={false} alignEnd={false} onDismiss={onDismiss} testId="maand-tijden" style={{ minWidth: 160, maxWidth: 240 }}>
      <div style={{ minHeight: MENU_ROW, padding: '0 14px', display: 'flex', alignItems: 'center', color: 'var(--soft-text)', fontSize: 14, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
        {longDay(date, db.lang)}
      </div>
      <MenuDivider />
      <div class="menu-scroll">
        {h.times.map(t => (
          <MenuRow key={t} label={t} selected={db.isChecked(h.id, date, t)} onClick={() => {
            onKeep(); const nowDone = AppStore.dbRaw.toggleCheck(h.id, date, t); Ui.commit()
            Feedback.tick(nowDone)
          }} />
        ))}
      </div>
    </MenuPopup>
  )
}

/* ---------------- knoppen ---------------- */

/**
 * 5.6: één klein icoon naast de zoekbalk, zonder menu. Staat er een kalender open: twee chevrons naar elkaar toe (alles inklappen);
 * alles dicht: twee chevrons van elkaar af (alles uitklappen). Tijdens zoeken gedempt en zonder functie.
 */
export function FoldAllButton({ anyOpen, enabled, onClick, testId = 'maand-alles', width = 44 }: { anyOpen: boolean; enabled: boolean; onClick: () => void; testId?: string; width?: number }) {
  const label = anyOpen ? tr('collapse_all') : tr('expand_all')
  // d = 1: bovenste chevron punt naar beneden, onderste naar boven (naar elkaar toe); d = -1 andersom. Veert zacht mee.
  const d = anyOpen ? 1 : -1; const w = 22, hh = 22, a = hh * 0.11
  const chev = (yBase: number, dir: number) => (
    <path d={`M${w * 0.2} ${yBase - a}L${w * 0.5} ${yBase + a}L${w * 0.8} ${yBase - a}`}
      style={{ transform: `scaleY(${dir})`, transformOrigin: `0px ${yBase}px`, transition: 'transform 380ms cubic-bezier(.34, 1.45, .64, 1)' }} />
  )
  return (
    <button type="button" aria-label={label} title={label} aria-disabled={enabled ? undefined : 'true'} data-testid={testId}
      onClick={() => { if (enabled) onClick() }}
      style={{ width, height: 44, borderRadius: width === 44 ? '50%' : 10, flex: '0 0 auto', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: enabled ? 1 : 0.35, cursor: enabled ? 'pointer' : 'default' }}>
      <svg width={w} height={hh} viewBox={`0 0 ${w} ${hh}`} fill="none" stroke="var(--ink)" stroke-width={2.2} stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style={{ overflow: 'visible' }}>
        {chev(hh * 0.22, d)}{chev(hh * 0.78, -d)}
      </svg>
    </button>
  )
}

/** Knop vorige/volgende maand (13 dec: 36 vierkant, hoek 9, rand); de pijl naar de toekomst is gedempt in de huidige maand. */
export function NavBtn({ txt, label, enabled, onClick }: { txt: string; label: string; enabled: boolean; onClick: () => void }) {
  return (
    <button type="button" aria-label={label} disabled={!enabled} onClick={onClick}
      style={{ width: 36, height: 36, margin: 4, flex: '0 0 auto', borderRadius: 9, background: 'var(--surface)', border: 'var(--bw) solid var(--line)', opacity: enabled ? 1 : 0.35,
        display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--ink)', fontSize: 18, lineHeight: '18px', cursor: enabled ? 'pointer' : 'default' }}>
      <span aria-hidden="true" style={{ transform: 'translateY(-1px)' }}>{txt}</span>
    </button>
  )
}

/** 5.6.1: kop van de groep "Archief (n)" onderaan Maand: tik = open of dicht (tijdens zoeken open). */
export function ArchiveHeader({ count, open, enabled, onToggle }: { count: number; open: boolean; enabled: boolean; onToggle: () => void }) {
  const title = tr('tasks_archive') + ` (${count})`
  return (
    <div role="heading" aria-level={2} style={{ padding: '10px 0 6px' }}>
      <button type="button" data-testid="maand-archief" aria-expanded={open} aria-disabled={enabled ? undefined : 'true'} onClick={() => { if (enabled) onToggle() }}
        style={{ width: '100%', minHeight: 48, borderRadius: 10, padding: '0 4px', display: 'flex', alignItems: 'center', textAlign: 'left', cursor: enabled ? 'pointer' : 'default' }}>
        <Body text={title} size={15} weight={600} class="grow" />
        <Arrow open={open} style={{ paddingRight: 10 }} />
      </button>
    </div>
  )
}

/** 5.6.1: vegen naar rechts op een actieve habit in Maand: alleen de naam wijzigen. Annuleren (of terug) verandert niets. */
export function MonthRename({ text, onText, onSave, onCancel }: { text: string; onText: (s: string) => void; onSave: () => void; onCancel: () => void }) {
  useBackHandler(true, onCancel)
  const box = useRef<HTMLDivElement>(null)
  return (
    <div ref={box} style={{ width: '100%', paddingBottom: 8 }}>
      <TextField value={text} onValue={v => onText(v.slice(0, 60))} max={60} label={tr('name')} testId="maand-naam" bg="var(--surface)" radius={10}
        enterKey="done" onEnter={() => { if (text.trim() !== '') onSave() }} />
      <div style={{ display: 'flex', gap: 8, paddingTop: 6 }}>
        <Btn text={tr('cancel')} onClick={onCancel} style={{ flex: '1 1 0' }} />
        <Btn text={tr('save')} primary enabled={text.trim() !== ''} onClick={onSave} style={{ flex: '1 1 0' }} />
      </div>
    </div>
  )
}
