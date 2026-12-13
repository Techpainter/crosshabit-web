/*
 * Tabblad Maand (ScreenMonth.kt): voltooiing per dag op basis van de afvinkingen (historie blijft, ook na wijzigen of verwijderen).
 * Maandkeuze, zoekveld met het filter erin, alles in-/uitklappen, sorteren, totaal, per habit een balk met kalender,
 * handmatig slepen, vegen (actief: naam wijzigen; Archief: herstellen of definitief verwijderen met "Ongedaan maken").
 */
import type { JSX } from 'preact'
import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks'
import { AppStore, Ui } from '../state'
import { ALL, MONTH_SORTS, NEW_FOLDER } from '../core/model'
import type { MonthRow } from '../core/model'
import { tr, trn } from '../core/i18n'
import { addMonthsKey, dayLetters, daysInMonth, firstOfMonth, keyOf, parseKey, today as todayKey, weekday } from '../core/dates'
import { I18n } from '../core/i18n'
import { firstDayOfWeek, formatPercent } from '../core/monthstats'
import { monthMatches } from '../core/search'
import { FilterButton, FilterChip, Muted, ReorderColumn, SortIcon, SwipeCard, TextField, SvgPaths, CHECK, scrollByPx, viewportRect, safeTop, reducedMotion } from '../ui'
import type { DragHandle } from '../ui'
import { ArchiveHeader, Expand, FoldAllButton, MonthCard, MonthKeep, MonthPurging, MonthRename, NavBtn, monthTitle, weekHeads } from './month-card'

/** 5.6.1: herstellen uit het Archief: de habit staat weer in Habits, met zijn geschiedenis en laatste instellingen. */
function restoreFromArchive(id: string): void {
  const h = AppStore.dbRaw.restoreArchived(id); if (!h) return
  Ui.commit(); Ui.fb = tr('habit_0_restored', h.name(AppStore.dbRaw.lang))
}
/** 5.6.1: definitief verwijderen: meteen uit het Archief; pas als de melding "Ongedaan maken" verloopt, worden de afvinkingen gewist. */
function purgeWithUndo(id: string, name: string): void {
  MonthPurging.value = [...MonthPurging.peek(), id]
  void Ui.toast(tr('0_deleted', name), tr('undo')).then(undo => {
    MonthPurging.value = MonthPurging.peek().filter(x => x !== id)
    if (!undo) { AppStore.dbRaw.purgeArchived(id); Ui.commit() } else AppStore.bump()
  })
}

export function MonthScreen() {
  const db = AppStore.db; void Ui.clock
  const [off, setOff] = useState(0)
  const filter = Ui.habitFilter(); const filterKey = JSON.stringify(filter)
  const now = todayKey(); const first = addMonthsKey(firstOfMonth(now), off)
  const n = daysInMonth(first); const nowDay = parseKey(now)[2]; const upto = off === 0 ? nowDay : n

  // 5.6: tik op het zoekveld of kies een categorie: de pagina schuift vloeiend omhoog. 5.9 (2.2): de zoekbalk komt op dezelfde
  // hoogte als in Habits en Inspiratie (onder de veilige zone plus 8 px), nooit onder de statusbalk of het cameragat.
  const header = useRef<HTMLDivElement>(null); const searchRow = useRef<HTMLDivElement>(null)
  const toTop = () => setTimeout(() => {
    const el = searchRow.current; if (!el || !el.isConnected) return
    const delta = el.getBoundingClientRect().top - viewportRect().top - Math.max(0, safeTop() - viewportRect().top) - 8
    if (Math.abs(delta) > 1) scrollByPx(delta, !reducedMotion())
  }, 60)

  // 5.3: zoekbalk met het filter erin (5.4) en rechts ernaast alles in-/uitklappen en het sorteericoon
  const [query, setQuery] = useState('');
  const q = query.trim()
  // 5.6: alle habits in je planning staan in Maand (ook zonder afvinking); 5.6.1: verwijderde apart onderaan in "Archief"
  const purging = MonthPurging.value
  const all = db.sortMonth(db.month(first, filter, MonthKeep.value)).filter(r => !purging.includes(r.habitId))
  const live = all.filter(r => !r.archived); const gone = all.filter(r => r.archived)
  // 5.6: tijdens zoeken klappen de gevonden habits tijdelijk uit; hier dichtgetikt = alleen voor deze zoekopdracht
  const [searchClosed, setSearchClosed] = useState<string[]>([])
  useEffect(() => { if (q === '') setSearchClosed([]) }, [q === ''])
  const seenFilter = useRef(filterKey)
  // 14 dec (4.2): een mapknop bij "Mappen" laat de pagina staan (geen sprong omhoog)
  const skipTop = useRef(false)
  // de getikte mapknop blijft onder je vinger staan, ook als de filterregel onder het zoekveld verschijnt of verdwijnt
  const anchor = useRef<{ el: Element; top: number } | null>(null)
  useLayoutEffect(() => {
    const a = anchor.current; if (!a) return; anchor.current = null
    if (!a.el.isConnected) return
    const dy = a.el.getBoundingClientRect().top - a.top; if (Math.abs(dy) > .5) scrollByPx(dy, false)
  }, [filterKey])
  useEffect(() => { if (filterKey !== seenFilter.current) { seenFilter.current = filterKey; if (skipTop.current) skipTop.current = false; else toTop() } }, [filterKey])

  const [renaming, setRenaming] = useState<string | null>(null); const [renameText, setRenameText] = useState('')
  // briefing 10: habits zonder afvinkingen zijn verborgen; "Tonen" geldt tot je de tab verlaat (alleen componentstaat)
  const [showEmpty, setShowEmpty] = useState(false)

  // briefing 16: geplande dagen van de hele maand (ook komende) per habit, voor holle en gestippelde cellen
  const plannedOf = (r: MonthRow): Set<number> => {
    const h = r.archived ? db.archived(r.habitId)?.habit : db.habit(r.habitId); const out = new Set<number>(); if (!h) return out
    const [y, m] = parseKey(first)
    for (let d = 1; d <= n; d++) if (r.archived ? h.days.has(weekday(keyOf(y, m, d))) : db.scheduledOn(h, keyOf(y, m, d))) out.add(d)
    return out
  }
  const total = all.reduce((s, r) => s + r.days.size, 0)
  // briefing 10: zonder afvinking (ook geen deel) verborgen, behalve tijdens zoeken, na "Tonen" of als je hem hier net uitvinkte
  const kept = MonthKeep.value
  // B4 (11 dec): een habit met geplande dagen deze maand (ook komende) blijft zichtbaar, zodat Komend de planning toont
  const empty = live.filter(r => r.days.size === 0 && r.partial.size === 0 && !kept.includes(r.habitId) && plannedOf(r).size === 0)
  const visible = showEmpty ? live : live.filter(r => !empty.includes(r))
  // B5 (11 dec): alleen zichtbare habits tellen; staat er één dicht, dan klapt één klik alles uit
  const foldIds = visible.map(r => r.habitId)
  const anyOpen = foldIds.length > 0 && foldIds.every(id => db.settings.monthOpen.has(id))
  const label = tr('search_your_habits')
  const top = (
    <>
      <div ref={header} style={{ display: 'flex', alignItems: 'center', width: '100%', paddingBottom: 8 }}>
        <NavBtn txt="‹" label={tr('previous_month')} enabled onClick={() => setOff(o => o - 1)} />
        <div role="heading" aria-level={2} style={{ flex: '1 1 0', minWidth: 0, textAlign: 'center', color: 'var(--ink)', fontSize: 16, lineHeight: '24px', fontWeight: 700 }}>{monthTitle(first, db.lang)}</div>
        <NavBtn txt="›" label={tr('next_month')} enabled={off < 0} onClick={() => { if (off < 0) setOff(o => o + 1) }} />
      </div>
      <div ref={searchRow} class="search-sticky" style={{ display: 'flex', alignItems: 'center', width: '100%', paddingBottom: 8 }}>
        {/* 13 dec (7.2): openen laat de pagina staan; pas bij het typen komt het veld zo nodig in beeld */}
        <div style={{ flex: '1 1 0', minWidth: 0 }}>
          {/* de tekst in het veld (ook de placeholder) eindigt met een beletselteken als hij niet past, zoals op Android */}
          <style>{'[data-testid=maand-zoek] input{text-overflow:ellipsis}'}</style>
          <TextField value={query} onValue={v => setQuery(v.slice(0, 60))} max={60} placeholder={label} ariaLabel={label} leading={<FilterButton tabKey="month" />}
            clearable mic={label} focusMode="type" enterKey="search" capitalize="sentences" bg="var(--surface)" testId="maand-zoek" class="tf44" radius={12}
 />
        </div>
        <FoldAllButton anyOpen={anyOpen} enabled={q === ''} onClick={() => {
          const o = AppStore.dbRaw.settings.monthOpen
          if (anyOpen) foldIds.forEach(id => o.delete(id)); else foldIds.forEach(id => o.add(id))
          Ui.commit()
        }} />
        <SortIcon current={db.settings.monthSort} iconSize={26} options={MONTH_SORTS} def="color" onPick={k => AppStore.dbRaw.setMonthSort(k)} />
      </div>
      <FilterChip tabKey="month" />
    </>
  )
  // zolang je zoekt, blijft de zoekbalk bovenaan staan: genoeg ruimte eronder, ook bij weinig of geen treffers
  // 5.6.2: ook als de gekozen categorie leeg is ("Nog niets om te tellen")
  const searchRoom = q !== '' ? <div aria-hidden="true" style={{ height: Ui.viewport?.height ?? viewportRect().height }} /> : null
  if (all.length === 0) return <>{top}<Muted text={tr('nothing_to_count_yet')} size={15} style={{ padding: 16 }} />{searchRoom}</>

  const rows = q === '' ? visible : live.filter(r => monthMatches(r.name, q))
  const goneRows = q === '' ? gone : gone.filter(r => monthMatches(r.name, q))
  const locale = I18n.locale(db.lang); const firstDay = firstDayOfWeek(locale)
  const lead = (weekday(first) - firstDay + 7) % 7
  const heads = weekHeads(db.lang, dayLetters(db.lang), firstDay)
  const folderOf = (r: MonthRow) => { const h = r.archived ? null : db.habit(r.habitId); const f = h ? db.folder(h.folderId) : undefined
    return { fill: f?.color ? '#' + f.color.replace('#', '') : null, name: f ? f.name(db.lang) : null } }
  // briefing 10: afgevinkte geplande dagen ÷ geplande dagen tot en met vandaag (ook eenmalige, zonder overgeslagen dagen)
  const percentOf = (r: MonthRow) => {
    const plan = [...plannedOf(r)].filter(d => d <= upto)
    return formatPercent(plan.length === 0 ? null : plan.filter(d => r.days.has(d)).length / plan.length, locale, tr('month_percent_none'))
  }
  // 5.6.2: icoonvak per lijst (actieve habits en Archief apart)
  const liveSlot = rows.some(r => !!db.habit(r.habitId)?.icon)
  const goneSlot = goneRows.some(r => !!db.archived(r.habitId)?.habit.icon)
  const todayCell = off === 0 ? nowDay : 0

  const toggle = (id: string) => {
    if (q !== '') setSearchClosed(c => c.includes(id) ? c.filter(x => x !== id) : [...c, id])
    else { const o = AppStore.dbRaw.settings.monthOpen; if (o.has(id)) o.delete(id); else o.add(id); Ui.commit() }
  }
  const card = (r: MonthRow, handle?: DragHandle) => {
    // 5.6: eigen stand (bewaard), behalve tijdens zoeken: dan zijn de gevonden habits uitgeklapt
    const id = r.habitId
    const open = q !== '' ? !searchClosed.includes(id) : db.settings.monthOpen.has(id)
    // 5.6.1: vegen. Actief: rechts = alleen de naam wijzigen, links niets. Archief: rechts = knop "Herstellen", links = rode knop "Verwijderen".
    if (!r.archived && renaming === id) return (
      <MonthRename text={renameText} onText={setRenameText} onCancel={() => setRenaming(null)}
        onSave={() => { if (AppStore.dbRaw.renameHabit(id, renameText)) { setRenaming(null); Ui.commit() } }} />
    )
    if (r.archived) return (
      <div data-testid={`archief-${id}`} style={{ paddingBottom: 8 }}>
        <SwipeCard onEdit={() => restoreFromArchive(id)} onDelete={() => purgeWithUndo(id, r.name)}
          editButton={tr('restore')} editLabel={tr('restore_0', r.name)} deleteLabel={tr('delete_0', r.name)}>
          <MonthCard r={r} fill={null} folderName={null} planned={plannedOf(r)} icon={db.archived(id)?.habit.icon} iconSlot={goneSlot} open={open} upto={upto} n={n} lead={lead} heads={heads}
            today={todayCell} first={first} percent={percentOf(r)} handle={handle} onToggle={() => toggle(id)} />
        </SwipeCard>
      </div>
    )
    const h = db.habit(id)
    return (
      <div data-testid={`maand-${id}`} style={{ paddingBottom: 8 }}>
        <SwipeCard onEdit={() => { setRenaming(id); setRenameText(r.name) }} onDelete={null}>
          <MonthCard r={r} fill={folderOf(r).fill} folderName={folderOf(r).name} planned={plannedOf(r)} icon={h?.icon} iconSlot={liveSlot} open={open} upto={upto} n={n} lead={lead}
            heads={heads} today={todayCell} first={first} percent={percentOf(r)} handle={handle} onToggle={() => toggle(id)} />
        </SwipeCard>
      </div>
    )
  }

  const aOpen = q !== '' || db.settings.monthArchiveOpen
  return (
    <>
      {top}
      {/* 13 dec: één samenvattingsregel onder de zoekbalk, zonder uitleg over het percentage */}
      <p class="month-summary onbg" data-testid="maand-uitleg">
        {off === 0 ? tr('month_total_so_far', trn('n_times', total), trn('n_days', upto)) : tr('month_total', trn('n_times', total), trn('n_days', upto))}
      </p>
      <MonthLegend first={first} onFolder={el => { skipTop.current = true; anchor.current = { el, top: el.getBoundingClientRect().top } }} />
      {q === '' && live.length > 0 && visible.length === 0 && <div data-testid="maand-leeg"><Muted text={tr('month_empty_state')} size={15} style={{ padding: '8px 4px' }} /></div>}
      {q !== '' && rows.length === 0 && goneRows.length === 0 && <Muted text={tr('no_habit_found_for_0', q)} size={14} style={{ padding: '8px 4px' }} />}
      {/* 5.5: bij "Handmatig" (en niet zoekend) lang indrukken en slepen om de volgorde te veranderen; die volgorde blijft bewaard */}
      {db.settings.monthSort === 'manual' && q === ''
        ? <ReorderColumn items={rows} keyOf={r => r.habitId} onMove={(from, to) => { AppStore.dbRaw.moveInMonth(rows.map(r => r.habitId), from, to); Ui.commit() }}
            render={(r, _d, handle) => card(r, handle)} />
        : rows.map(r => <div key={r.habitId}>{card(r)}</div>)}
      {q === '' && empty.length > 0 && (
        <p class="month-hidden" data-testid="maand-verborgen">
          {trn('month_hidden_habits', empty.length)}<span aria-hidden="true"> · </span>
          <button type="button" aria-expanded={showEmpty} data-testid="maand-tonen" onClick={() => setShowEmpty(v => !v)}>{tr(showEmpty ? 'month_hidden_hide' : 'month_hidden_show')}</button>
        </p>
      )}
      {/* 5.6.1: Archief: verwijderde habits met geschiedenis, onderaan, standaard dicht. Geen lege groep. */}
      {goneRows.length > 0 && (
        <>
          <ArchiveHeader count={goneRows.length} open={aOpen} enabled={q === ''} onToggle={() => { const s = AppStore.dbRaw.settings; s.monthArchiveOpen = !s.monthArchiveOpen; Ui.commit() }} />
          {aOpen && goneRows.map(r => <div key={'archief:' + r.habitId}>{card(r)}</div>)}
        </>
      )}
      {searchRoom}
    </>
  )
}

/**
 * 14 dec (4.3): geen kaart meer achter "Mappen". Kopje en mapknoppen staan direct op de achtergrond (knoppen halfdoorzichtig in de mapkleur,
 * horizontaal scrollen bij veel mappen). De legenda zit achter een ⓘ en klapt open als kaart onder de knoppen.
 */
function MonthLegend({ first, onFolder }: { first: string; onFolder: (el: Element) => void }) {
  const db = AppStore.db; const f = Ui.habitFilter()
  const [info, setInfo] = useState(false)
  const ids: string[] = []
  for (const r of db.month(first, ALL, MonthKeep.value)) { if (r.archived) continue; const h = db.habit(r.habitId); const id = h?.folderId ?? NEW_FOLDER; if (!ids.includes(id)) ids.push(id) }
  const folders = db.folders.filter(x => ids.includes(x.id))
  return (
    <div class="mlegend" data-testid="maand-legenda">
      <div class="mlegend-head">
        {folders.length > 0 && <div class="mlegend-label onbg" id="maand-mappen">{tr('filter_folders')}</div>}
        <button type="button" class="mlegend-info onbg" aria-expanded={info} aria-controls="maand-uitleg-paneel" aria-label={tr('month_legend_info')}
          data-testid="maand-info" onClick={() => setInfo(v => !v)}>
          <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><circle cx="9" cy="9" r="7.6" fill="none" stroke="currentColor" stroke-width="1.5" />
            <path d="M9 8v4.6" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" /><circle cx="9" cy="5.4" r="1.05" fill="currentColor" /></svg>
        </button>
      </div>
      {folders.length > 0 && (
        <div class="mlegend-chips" role="group" aria-labelledby="maand-mappen">
          {folders.map(x => {
            const on = f.folders.includes(x.id); const name = x.name(db.lang)
            return (
              <button key={x.id} type="button" class="fchip glass" aria-pressed={on} data-testid={'maand-map-' + x.id} aria-label={tr('month_filter_folder_0', name)}
                style={{ '--fdot': x.color ? '#' + x.color.replace('#', '') : 'var(--acc-btn)' } as unknown as JSX.CSSProperties}
                onClick={e => { onFolder(e.currentTarget as Element); Ui.toggleHabitFilter('folder', x.id) }}><span class="fdot" aria-hidden="true" />{name}</button>
            )
          })}
        </div>
      )}
      <div id="maand-uitleg-paneel">
        <Expand open={info} ms={230}>
          <div class="mlegend-panel" data-testid="maand-legenda-paneel">
            <ul class="mlegend-status">
              <li><span class="lg on" aria-hidden="true" />{tr('month_legend_done')}</li>
              <li><span class="lg missed" aria-hidden="true" />{tr('month_legend_missed')}</li>
              <li><span class="lg upcoming" aria-hidden="true" />{tr('month_legend_upcoming')}</li>
            </ul>
            <div class="mlegend-note"><SvgPaths paths={CHECK} size={14} color="var(--muted)" stroke={2.2} />{tr('month_legend_note')}</div>
          </div>
        </Expand>
      </div>
    </div>
  )
}
