/*
 * Tabblad Habits (ScreenInspo.kt; in Kotlin heet het scherm InspoScreen). Bovenaan de invoerbalk voor een nieuwe habit, daaronder één vaste rij:
 * zoekbalk (met filter), sorteericoon en "Nieuwe map".
 *  - sorteren: via het sorteericoon; bij "Handmatig" ook lang indrukken en slepen binnen een map;
 *  - indelen: slepen naar een andere map, of terug naar "Ongesorteerd"; ook via het bewerkscherm;
 *  - zoeken: mappen met een treffer staan bovenaan en open, de rest is ingeklapt (alleen zolang je zoekt).
 * Mappen zijn alleen voor overzicht: los van categorieën, geen invloed op Dag, Maand of meldingen.
 */
import type { JSX } from 'preact'
import { useEffect, useRef, useState } from 'preact/hooks'
import { AppStore, Ui } from '../state'
import { isMultiLine } from '../core/habitimport'
import { NEW_FOLDER, folderPass, type HabitFilter } from '../core/model'
import type { Folder, Habit } from '../core/model'
import { tr } from '../core/i18n'
import { SpotSearch } from '../core/search'
import {
  Btn, CAL_DAYS, DaysOpen, FilterChip, FOLDER, FOLDER_PLUS, PAUSE, PLAY, HabitCard, Muted, PastelPicker, ReorderColumn, SortIcon, SvgPaths, SwipeCard,
  TextField, DeviceHints, alpha, bringIntoView, pastel, usePal, viewportRect, webText,
} from '../ui'
import type { DragHandle } from '../ui'
import { PlanToggle, deleteWithUndo, openEditHabit } from './habits-edit'
import { Expand, FoldAllButton } from './month-card'
import { HabitSearchBar } from './habit-search'
import { searchInFlow } from '../ui/dom'

export { PlanToggle, LibraryCard, deleteWithUndo, openEditHabit, EditHabitLayer } from './habits-edit'

/** Sleepstand (InspoDrag): welke map is nu het doel, en waar staan de mappen (sleepdoelen) op het scherm. */
const targets = new Map<string, HTMLElement>()

interface DragCtx {
  hover: string | null
  dragAt: (id: string, y: number) => void
  dropAt: (id: string, y: number) => boolean
  onEdit: (id: string) => void
  justAdded: string | null
  clearJustAdded: () => void
}

export function InspoScreen() {
  const db = AppStore.db
  // E (11 dec): gecombineerd filter (categorieën en mappen), gedeeld met Maand. Met een mappenfilter staan alleen die mappen er.
  const filter = Ui.habitFilter(); const status = Ui.habitStatus()
  /** Habits van een map met het filter, ook Actief of Gepauzeerd. */
  const inFolder = (id: string) => db.sortHabits(db.folderHabits(id, filter).filter(h => db.statusPass(h, status)))
  // 19 dec (versie 25): met een filter alleen mappen waar iets in staat
  const filtering = status !== '' || filter.folders.length > 0
  const showFolder = (id: string) => folderPass(filter, id) && (!filtering || inFolder(id).length > 0)
  const [query, setQuery] = useState('')
  const searching = query.trim() !== ''
  useEffect(() => { if (searching) searchInFlow() }, [searching])      // 22 dec: treffers nooit over de lijst
  const [renaming, setRenaming] = useState<string | null>(null)
  const [addingFolder, setAddingFolder] = useState(false)
  const [dragging, setDragging] = useState<string | null>(null)
  const [hover, setHover] = useState<string | null>(null)
  const [justAdded, setJustAdded] = useState<string | null>(null)
  /** Tijdens zoeken zelf open- of dichtgeklapt (geldt alleen zolang je zoekt). */
  const [searchOpen, setSearchOpen] = useState<Record<string, boolean>>({})
  const frozen = useRef<string[] | null>(null)
  const q = isMultiLine(query) ? '' : query.trim()                     // fixes v3 (45): plakken van meer regels filtert niet
  useEffect(() => { if (q === '') setSearchOpen({}) }, [q === ''])
  // mappen zichtbaar tijdens slepen: toetsenbord weg
  useEffect(() => { if (dragging != null) (document.activeElement as HTMLElement | null)?.blur?.() }, [dragging != null])

  // indelen: waar laat je de habit los?
  const sectionOf = (id: string) => AppStore.dbRaw.habit(id)?.folderId ?? NEW_FOLDER
  const hoverRef = useRef<string | null>(null)
  const ctx: DragCtx = {
    hover,
    dragAt: (id, y) => {
      const d = Number.isNaN(y) ? null : id
      let t: string | null = null
      if (d != null) for (const [k, el] of targets) { const r = el.getBoundingClientRect(); if (y >= r.top && y <= r.bottom && k !== sectionOf(id)) { t = k; break } }
      hoverRef.current = t
      setDragging(d); setHover(t)
    },
    dropAt: id => {
      const target = hoverRef.current; hoverRef.current = null; setHover(null); setDragging(null)
      if (target == null) return false
      const d = AppStore.dbRaw
      d.setHabitFolder(id, target); Ui.commit()
      Ui.fb = target === NEW_FOLDER ? tr('back_to_unsorted') : tr('put_in_folder_0', d.folder(target)?.name(d.lang))
      return true
    },
    onEdit: id => openEditHabit(id),
    justAdded, clearJustAdded: () => setJustAdded(null),
  }

  const sections: JSX.Element[] = []
  if (q === '') {
    frozen.current = null
    // "Ongesorteerd" staat altijd bovenaan; de eigen mappen daaronder herorden je door lang indrukken op de naam
    const unsorted = db.folders.find(f => f.system)!
    const mine = db.userFolders().filter(f => showFolder(f.id))
    if (showFolder(unsorted.id)) sections.push(<FolderSection key={unsorted.id} f={unsorted} habits={inFolder(NEW_FOLDER)} expanded={unsorted.expanded}
      onToggle={() => { unsorted.expanded = !unsorted.expanded; Ui.commit() }} searchLabel={null} filter={filter} ctx={ctx}
      renaming={false} setRenaming={() => {}} />)
    const moveFolder = (from: number, to: number) => {
      if (to < 0 || to >= mine.length) return
      const all = db.userFolders(); db.moveFolder(all.indexOf(mine[from]), all.indexOf(mine[to])); Ui.commit() }
    sections.push(<ReorderColumn key="mappen" items={mine} keyOf={f => f.id} onMove={moveFolder}
      render={(f, _d, handle) => (
        <FolderSection f={f} habits={inFolder(f.id)} expanded={f.expanded} onToggle={() => { f.expanded = !f.expanded; Ui.commit() }}
          searchLabel={null} filter={filter} ctx={ctx} handle={handle} onKeyMove={dir => { const i = mine.indexOf(f); moveFolder(i, i + dir) }}
          renaming={renaming === f.id} setRenaming={on => setRenaming(on ? f.id : null)} />
      )} />)
  } else {
    // zoeken: mappen met een treffer bovenaan en open, de rest ingeklapt; volgorde bevroren tijdens slepen
    const hits = (folderId: string) => inFolder(folderId).filter(h => SpotSearch.match(h.id, h.name(db.lang), q) != null)
    const keys = db.folders.map(f => f.id).filter(showFolder)
    const withHits = keys.filter(k => hits(k).length > 0)
    const live = [...withHits, ...keys.filter(k => !withHits.includes(k))]
    if (dragging != null && frozen.current == null) frozen.current = live
    if (dragging == null) frozen.current = null
    const order = frozen.current ?? live
    for (const k of order) {
      const f = db.folder(k); if (!f) continue
      const open = searchOpen[k] ?? withHits.includes(k)
      sections.push(<FolderSection key={k} f={f} habits={hits(k)} expanded={open} onToggle={() => setSearchOpen(s => ({ ...s, [k]: !open }))}
        searchLabel={f.name(db.lang)} filter={filter} ctx={ctx} renaming={renaming === f.id} setRenaming={on => setRenaming(on ? f.id : null)} />)
    }
  }

  return (
    <div data-testid="habits-scherm">
      {/* 14 dec (D3): geen losse invoer "Nieuwe habit" meer; zoeken en toevoegen gaan via één veld met een dropdown */}
      <InspoToolbar query={query} setQuery={setQuery} onNewFolder={() => setAddingFolder(true)} />
      {/* 19 dec (wens van Techpainter): bij sortering Handmatig een korte uitleg over slepen, tot je een keer gesleept hebt */}
      {q === '' && db.settings.sort === 'manual' && !DeviceHints.seen('drag-habits') && <Muted text={tr('manual_sort_drag_hint')} size={11} style={{ paddingLeft: 4, paddingBottom: 8 }} />}
      {addingFolder && <NewFolderRow onDone={id => { setAddingFolder(false); if (id) setJustAdded(id) }} />}
      {sections}
      {/* B13 (11 dec): tijdens zoeken genoeg ruimte eronder, zodat de zoekbalk bovenaan blijft en niet terugzakt */}
      {q !== '' && <div aria-hidden="true" style={{ height: Ui.viewport?.height ?? viewportRect().height }} />}
    </div>
  )
}

/** Vaste rij: zoek- en invoerveld (filter links), uitklap-, sorteer- en mapicoon (tikvlak 36 × 44). Eronder een chip zolang er een filter actief is. */
function InspoToolbar({ query, setQuery, onNewFolder }: { query: string; setQuery: (v: string) => void; onNewFolder: () => void }) {
  const db = AppStore.db
  return (
    <>
      <div class="search-sticky" style={{ paddingBottom: 8 }}>
        {/* filter links, tekst in het midden, microfoon rechts (met ✕ ervoor zolang er een zoekterm staat); typen opent de dropdown over de hele breedte */}
        <HabitSearchBar query={query} setQuery={setQuery} icons={<>
        {/* 5.1: sorteericoon tussen zoekbalk en "Nieuwe map" (zelfde lijnstijl, grootte en kleur) */}
        {/* alleen het icoon; op de computer een tooltip */}
        {/* 5.8 (punt 15): alle mappen in- of uitklappen, links van het sorteericoon (zelfde knop als in Maand) */}
        <FoldAllButton anyOpen={db.folders.every(f => f.expanded)} enabled={query.trim() === '' || isMultiLine(query)} testId="habits-alles" onClick={() => {
          // B5 (11 dec): staat er één map dicht, dan klapt één klik alles uit; pas als alles open is klapt hij alles in
          const open = AppStore.dbRaw.folders.every(f => f.expanded); AppStore.dbRaw.folders.forEach(f => { f.expanded = !open }); Ui.commit()
        }} />
        {/* 19 dec (versie 25): kalender met v-tje: dagknoppen bij alle habits tonen of verbergen */}
        <button type="button" class={'iconcol narrow daysall' + (DaysOpen.all.value ? ' on' : '')} aria-pressed={DaysOpen.all.value}
          aria-label={tr(DaysOpen.all.value ? 'days_hide_all' : 'days_show_all')} title={tr(DaysOpen.all.value ? 'days_hide_all' : 'days_show_all')}
          onClick={() => DaysOpen.toggle()} data-testid="dagen-alle">
          <SvgPaths paths={CAL_DAYS} size={24} color={DaysOpen.all.value ? 'var(--sage)' : 'var(--ink)'} />
        </button>
        <SortIcon current={db.settings.sort} iconSize={24} onPick={k => db.setHabitSort(k)} caption={webText('sort_caption')} />
        <button type="button" class="iconcol narrow" aria-label={tr('new_folder')} title={webText('new_folder_short')} onClick={onNewFolder} data-testid="nieuwe-map">
          <SvgPaths paths={FOLDER_PLUS} size={24} color="var(--ink)" />
        </button>
      </>} />
      </div>
      <FilterChip tabKey="insp" />
    </>
  )
}

function NewFolderRow({ onDone }: { onDone: (id: string | null) => void }) {
  const [name, setName] = useState(''); const [color, setColor] = useState<string | null>(null)
  const save = () => {
    if (name.trim() === '') return
    const db = AppStore.dbRaw; const nf = db.addFolder(name)
    if (nf != null) { db.setFolderColor(nf.id, color); Ui.commit(); onDone(nf.id) }               // naar de nieuwe map scrollen
    else Ui.fb = tr('that_folder_already_exists_or_is')
  }
  return (
    <div class="row" style={{ paddingBottom: 8 }}>
      <PastelPicker value={color} onChange={setColor} />{/* 5.4: kleur links van de mapnaam, ook bij een nieuwe map */}
      {/* 31 dec (Techpainter, gelijk aan Android): dezelfde uitstraling als de zoekbalk, even hoog als de knoppen ernaast, met gelijke ruimte ertussen */}
      <TextField class="grow cfield folderfield" value={name} onValue={setName} max={40} placeholder={tr('folder_name')} mic={tr('folder_name')} autoFocus radius={18}
        enterKey="done" onEnter={save} focusMargin={8} />
      <Btn text="✓" primary enabled={name.trim() !== ''} onClick={save} class="fieldbtn" style={{ marginLeft: 6 }} />
      <Btn text={tr('cancel')} onClick={() => onDone(null)} class="fieldbtn" style={{ marginLeft: 6 }} />
    </div>
  )
}

/**
 * Kop van een map: tint en rand zolang er een habit boven hangt. 14 dec (D3): links het handvat (alleen eigen mappen; bij Ongesorteerd
 * blijft die ruimte leeg), dan het pijltje (16 px, tikvlak 44, draait 90 graden bij openen), mapicoon, naam en aantal. Tik op de kop klapt ook.
 */
function SectionHeader({ title, count, expanded, highlighted, handle, onKeyMove, description, color, fixed, onToggle, paused = false, onPause }: {
  title: string; count: number; expanded: boolean; highlighted: boolean; handle?: DragHandle; onKeyMove?: (dir: -1 | 1) => void; description: string; color: string | null; fixed: boolean; onToggle: () => void
  /** 19 dec (wens van Techpainter): map pauzeren met een pauze- of afspeelknop rechts; gepauzeerd = alles grijs. */
  paused?: boolean; onPause?: () => void }) {
  const p = usePal()
  // 20 dec (versie 26): een map zonder kleur is ook doorzichtig (zelfde schuif als de gekleurde)
  const plain = `linear-gradient(180deg, var(--sheen-hi), var(--sheen-lo)), color-mix(in srgb, var(--surface) calc(var(--card-a, 1) * .85 * 100%), transparent)`
  // 5.5: een map waar je iets op sleept, krijgt alleen een blauwe rand en tint (geen schaalanimatie)
  // 20 dec (versie 26, Techpainter): een gekleurde mapbalk volgt de schuif "Gekleurde habits", met hetzelfde verloop als de habits
  const col = pastel(color, p)
  // 31 dec (Techpainter): "Ongesorteerd" is niet meer half doorzichtig maar even dekkend als een habit, en heeft net als de andere mappen
  // een eigen kleur (veeg naar rechts), zodat te zien is dat mappen te bewerken zijn
  const unsorted = `linear-gradient(180deg, var(--sheen-hi), var(--sheen-lo)), color-mix(in srgb, var(--surface) calc(var(--card-a, 1) * 100%), transparent)`
  const bg = highlighted ? alpha(p.acc, .22) : col == null && fixed ? unsorted : col != null ? `linear-gradient(180deg, var(--sheen-hi), var(--sheen-lo)), color-mix(in srgb, ${col} calc(var(--card-a, 1) * .85 * 100%), transparent)` : plain
  // 4.9: "Ongesorteerd" (vast, niet te verslepen of te vegen) zonder randje; alleen als sleepdoel wel een rand
  // 20 dec (versie 26, Techpainter): mapbalken met het glasrandje in plaats van een lijn; alleen als sleepdoel een blauwe rand
  const border = highlighted ? '2px solid var(--acc)' : 'none'
  // 31 dec: Ongesorteerd niet meer gedimd; pijltje en mapicoon volgen dezelfde regels als bij de andere mappen
  const dim = 1
  const tint = highlighted ? 'var(--acc)' : 'var(--muted)'
  return (
    <div {...(handle as JSX.HTMLAttributes<HTMLDivElement>)} class={'folderhead' + (paused ? ' paused' : '')} data-testid="map-kop" onClick={onToggle}
      style={{ ...(handle?.style as object), background: bg, border, padding: highlighted ? '2px 11px 2px 8px' : '4px 13px 4px 10px' }}>
      {/* 19 dec (wens van Techpainter): geen grijpstipjes; de hele kop is de sleepgreep (ingedrukt houden), het toetsenbord gebruikt verborgen knoppen */}
      {handle != null && onKeyMove != null && <>
        <button type="button" class="sr" onClick={e => { e.stopPropagation(); onKeyMove(-1) }}>{tr('move_up') + ': ' + title}</button>
        <button type="button" class="sr" onClick={e => { e.stopPropagation(); onKeyMove(1) }}>{tr('move_down') + ': ' + title}</button>
      </>}
      <button type="button" class="fold-arrow" aria-expanded={expanded} aria-label={description} data-testid="map-pijl"
        onClick={e => { e.stopPropagation(); onToggle() }} style={{ opacity: dim }}>
        <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" style={{ transform: expanded ? 'rotate(90deg)' : undefined }}>
          <path d="M6 3l5 5-5 5" fill="none" stroke={tint} stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      </button>
      <span style={{ opacity: dim, display: 'flex' }}><SvgPaths paths={FOLDER} size={20} color={tint} /></span>
      <span class="grow ellipsis" style={{ color: highlighted ? 'var(--acc)' : count === 0 ? 'var(--muted)' : 'var(--ink)', fontSize: 16, lineHeight: '24px', fontWeight: 700, paddingLeft: 8 }}>{title}</span>{/* audit W-09: leeg = gedempte kleur in plaats van doorzichtig (genoeg contrast) */}
      {/* gedimd met 0, maar je kunt erin slepen */}
      {paused && <span class="folder-paused" data-testid="map-gepauzeerd">{tr('filter_paused')}</span>}
      <Muted text={String(count)} size={13} style={{ opacity: paused ? .45 : count === 0 ? .6 : 1, flex: '0 0 auto', paddingLeft: 8, lineHeight: '24px' }} />
      {onPause != null && (
        <button type="button" class="folder-pause" aria-label={tr(paused ? 'resume_folder_0' : 'pause_folder_0', title)} aria-pressed={paused} data-testid="map-pauze"
          onClick={e => { e.stopPropagation(); onPause() }} onPointerDown={e => e.stopPropagation()}>
          <SvgPaths paths={paused ? PLAY : PAUSE} size={20} color="var(--ink)" />
        </button>
      )}
    </div>
  )
}

/** Uitklapbare map. Veeg rechts op de naam = hernoemen (en kleur), links = knop "Verwijderen". De hele map (ook ingeklapt) is een sleepdoel. */
function FolderSection({ f, habits, expanded, onToggle, searchLabel, ctx, handle, onKeyMove, renaming, setRenaming }: {
  f: Folder; habits: Habit[]; expanded: boolean; onToggle: () => void; searchLabel: string | null; filter: HabitFilter; ctx: DragCtx
  handle?: DragHandle; onKeyMove?: (dir: -1 | 1) => void; renaming: boolean; setRenaming: (on: boolean) => void }) {
  const db = AppStore.db
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = box.current; if (el) targets.set(f.id, el)
    return () => { if (targets.get(f.id) === el) targets.delete(f.id) }       // geen sleepdoel meer als de map weg is
  }, [f.id])
  useEffect(() => { if (ctx.justAdded === f.id && box.current) { bringIntoView(box.current); ctx.clearJustAdded() } }, [ctx.justAdded])
  const name = f.name(db.lang)
  const header = <SectionHeader title={name} count={habits.length} expanded={expanded} highlighted={ctx.hover === f.id} handle={handle} onKeyMove={onKeyMove}
    description={tr('folder_toggle_0', name)} color={f.color} fixed={f.system} onToggle={onToggle}
    // 21 dec (versie 27, Techpainter): ook Ongesorteerd is te pauzeren (alle habits zonder map)
    paused={f.paused} onPause={() => { AppStore.dbRaw.setFolderPaused(f.id, !f.paused); Ui.commit() }} />
  return (
    // 20 dec (versie 26): in Unsorted is geen tekst te selecteren (lang indrukken sleept, het selecteert niet)
    <div ref={box} data-folder={f.id} class={[f.paused && 'folder-is-paused', f.system && 'nosel'].filter(Boolean).join(' ') || undefined} style={{ paddingBottom: 8 }}>
      {renaming ? <RenameRow f={f} onDone={() => setRenaming(false)} />
        // 31 dec (Techpainter): Ongesorteerd veeg je naar rechts om de kleur te kiezen; verwijderen kan niet
        : f.system ? <SwipeCard onEdit={() => setRenaming(true)} onDelete={null}>{header}</SwipeCard>
        : <SwipeCard onEdit={() => setRenaming(true)} deleteLabel={tr('delete_folder_0', name)} onDelete={() => {
            const d = AppStore.dbRaw; d.deleteFolder(f.id); Ui.dropFolderFilter(f.id); Ui.commit()
            Ui.fb = tr('folder_0_deleted_its_habits_are', name)
          }}>{header}</SwipeCard>}
      {/* 5.9 (1.3): zelfde in- en uitklapanimatie als in Maand */}
      <Expand open={expanded && !renaming}>
        <div style={{ paddingTop: 6, paddingLeft: 10 }}>
          {habits.length === 0 && <Muted text={Ui.habitStatus() !== '' ? tr('no_habits_with_this_filter') : tr('empty_drag_a_habit_here')} size={13} class="onbg" style={{ padding: 6 }} />}
          <HabitList habits={habits} searchLabel={searchLabel} ctx={ctx} />
        </div>
      </Expand>
    </div>
  )
}

/** 5.4: mapnaam en pastelkleur (en die van haar habits) in één rij; bewaard met ✓. */
function RenameRow({ f, onDone }: { f: Folder; onDone: () => void }) {
  const db = AppStore.db
  const [name, setName] = useState(f.name(db.lang)); const [color, setColor] = useState<string | null>(f.color)
  const save = () => {
    if (name.trim() === '') return
    const d = AppStore.dbRaw
    if (f.system) { d.setFolderColor(f.id, color); onDone(); Ui.commit(); return }          // 31 dec: bij Ongesorteerd alleen de kleur
    if (d.renameFolder(f.id, name)) { d.setFolderColor(f.id, color); onDone(); Ui.commit() } else Ui.fb = tr('that_name_already_exists')
  }
  return (
    <div class="row">
      <PastelPicker value={color} onChange={setColor} />
      {/* 31 dec (Techpainter): bij Ongesorteerd kies je alleen de kleur; de naam ligt vast */}
      {f.system ? <span class="grow ellipsis onbg" style={{ paddingLeft: 8, fontSize: 16, fontWeight: 700 }}>{f.name(db.lang)}</span>
        : <TextField class="grow cfield folderfield" value={name} onValue={setName} max={40} placeholder={tr('folder_name')} ariaLabel={tr('folder_name')} mic={tr('folder_name')} radius={18} autoFocus
        enterKey="done" onEnter={save} focusMargin={8} />}
      {/* 31 dec (Techpainter, gelijk aan Android): veld, vinkje en Annuleren even hoog, met gelijke ruimte ertussen */}
      <Btn text="✓" primary enabled={name.trim() !== ''} onClick={save} class="fieldbtn" style={{ marginLeft: 6 }} />
      <Btn text={tr('cancel')} onClick={onDone} class="fieldbtn" style={{ marginLeft: 6 }} />
    </div>
  )
}

/** Habits van een map; slepen naar een andere map deelt in. 5.2: bij "Handmatig" (niet tijdens zoeken) ook de volgorde binnen de map. */
function HabitList({ habits, searchLabel, ctx }: { habits: Habit[]; searchLabel: string | null; ctx: DragCtx }) {
  const db = AppStore.db
  const manual = db.settings.sort === 'manual' && searchLabel == null
  const ids = habits.map(h => h.id)
  /** 14 dec (D3): toetsenbord op het handvat. Bij "Handmatig" binnen de map; aan de rand (of bij een andere sortering) naar de map ervoor of erna. */
  const keyMove = (h: Habit, dir: -1 | 1) => {
    const d = AppStore.dbRaw; const i = ids.indexOf(h.id)
    if (manual && i + dir >= 0 && i + dir < ids.length) { d.moveWithin(ids, i, i + dir); Ui.commit(); return }
    const order = d.folders.map(f => f.id); const at = order.indexOf(h.folderId ?? NEW_FOLDER); const to = order[at + dir]
    if (to == null) return
    d.setHabitFolder(h.id, to); Ui.commit(); Ui.fb = tr('moved_to_0', d.folder(to)?.name(d.lang) ?? '')
  }
  return (
    <ReorderColumn items={habits} keyOf={h => h.id} onMove={(from, to) => { if (manual) { AppStore.dbRaw.moveWithin(ids, from, to); DeviceHints.done('drag-habits'); Ui.commit() } }}
      onDragAt={ctx.dragAt} onDropAt={ctx.dropAt}
      render={(h, _d, handle) => (
        <HabitCard h={h} grip={{ handle, onKey: dir => keyMove(h, dir) }} style={{ marginBottom: 6 }} onEdit={() => ctx.onEdit(h.id)} onDelete={() => deleteWithUndo(h.id)}
          subline={searchLabel != null ? `📁 ${searchLabel}` : null} trailing={<PlanToggle h={h} />} />
      )} />
  )
}
