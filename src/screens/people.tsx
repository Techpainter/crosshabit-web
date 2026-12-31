/*
 * Tabblad Inspiratie (ScreenPeople.kt): bekende en eigen personen met hun habits. Maakt nooit meldingen.
 * 5.1: één compacte kopregel: zoekbalk, sorteericoon en de plusknop. 5.6: meerdere personen tegelijk open; blijft open bij
 * wisselen van tabblad (Ui.openPersons). 4.9: het dagschema blijft bewaard maar wordt niet getoond; alleen de habits.
 */
import type { ComponentChildren, JSX } from 'preact'
import { useEffect, useRef, useState } from 'preact/hooks'
import { AppStore, Ui } from '../state'
import { isMultiLine } from '../core/habitimport'
import type { Habit, Person } from '../core/model'
import { tr } from '../core/i18n'
import { personMatches } from '../core/search'
import { HabitLinks } from '../core/links'
import {
  Body, Btn, HabitRow, Muted, ReorderColumn, SortIcon, SvgPaths, SwipeCard,
  TextField, PIN, SEARCH_ICON, TheaterIcon, useEscape, jumpTo, reducedMotion,
} from '../ui'
import { Photos } from '../core/photos'
import { famousImages, famousRow, isWide, minuteOfDay } from '../core/backgrounds'
import { today } from '../core/dates'
import { playArrive } from './today'
import type { DragHandle } from '../ui'
import { LibraryToggle } from './people-library'
import { openEditHabit } from './habits-edit'
import { Expand, FoldAllButton } from './month-card'
import { PersonAddBar, justAddedToPerson } from './person-add'
import { AvatarRow, PersonAvatarSheet, type PendingPhoto } from './avatar'
import { avatarKey, OvClock, PersonAvatar } from '../ui/persona'
import { avatarUrl } from '../core/avatars'
import { tapBg, pinnedFor, personRow, rowIndexNow, setBgHidden, isBgHidden, famousCount, useMinute, useScreen } from '../ui/bglayer'
import { loadRoleModels, roleLine, roleModelHits, roleModelsLoaded, type RoleModel } from '../core/rolemodels'
import { capitalizeFirst } from '../core/personsearch'
import { SearchAddBar } from './search-add'
import { BgEditor, dropDraft, emptyDraft, saveDraft, type BgDraft, type FamousSlots } from './bg-editor'
import { MOMENTS, PHONE_RATIO, bgSetOf, removeBgSet, renderedCrop } from '../core/personbg'
import { searchInFlow } from '../ui/dom'

export function PeopleScreen() {
  const db = AppStore.db; void Ui.version.value
  const [editing, setEditing] = useState<string | null>(null)              // inline: alleen naam en rol
  const [query, setQuery] = useState('')
  const searching = query.trim() !== ''
  useEffect(() => { if (searching) searchInFlow() }, [searching])      // 22 dec: treffers nooit over de lijst
  // fixes v3 (8): zoeken toont treffers, maar laat dichte personen dicht en open personen open
  const onQuery = (v: string) => { setQuery(v) }
  const [searchFocused, setSearchFocused] = useState(false)
  const q = isMultiLine(query) ? '' : query.trim()                     // fixes v3 (45): plakken van meer regels filtert niet
  const shown = db.sortedPersons(q === '' ? [...db.persons] : db.persons.filter(p => personMatches(p, q, db.lang)))
  // de volgorde komt uit het sorteermenu; 5.2: bij "Handmatig" (en niet tijdens zoeken) versleep je personen zelf
  const reorder = (from: number, to: number) => { if (AppStore.dbRaw.settings.personSort === 'manual' && q === '') { AppStore.dbRaw.movePerson(from, to); Ui.commit() } }
  return (
    <div data-testid="personen">
      {/* 14 dec (D4): geen formulier "Nieuw rolmodel" meer; toevoegen gaat via het zoekveld met een dropdown */}
      <div class="search-sticky" style={{ width: '100%', paddingBottom: 8 }}>
        <RoleModelSearch query={query} onQuery={onQuery} onFocus={setSearchFocused} icons={<>
          {/* 5.8 (punt 15): alle personen in- of uitklappen, links van het sorteericoon (zelfde knop als in Maand) */}
          <FoldAllButton anyOpen={shown.length > 0 && shown.every(p => Ui.isPersonOpen(p.id))} enabled testId="personen-alles" onClick={() => {
            // 19 dec: losse personen gaan één tegelijk open; deze knop opent of sluit ze allemaal
            const open = shown.length > 0 && shown.every(p => Ui.isPersonOpen(p.id)); Ui.setPersonsOpen(open ? [] : shown.map(p => p.id))
          }} />
          <SortIcon current={db.settings.personSort} onPick={k => db.setPersonSort(k)} />
        </>} />
      </div>
      {q !== '' && shown.length === 0 && !searchFocused && <Muted text={tr('no_people_found_for_0', q)} size={14} style={{ padding: '8px 4px' }} />}
      <ReorderColumn items={shown} keyOf={p => p.id} onMove={reorder} render={(person, _dragging, handle) => (
        <div ref={el => { if (el && JustAddedPerson.id === person.id) { JustAddedPerson.id = null; playArrive(el) } }}>
        <PersonCard person={person} isOpen={Ui.isPersonOpen(person.id)} isEditing={editing === person.id} handle={q === '' ? handle : undefined}
          onToggle={() => { const wasOpen = Ui.isPersonOpen(person.id); Ui.togglePerson(person.id); if (!wasOpen) keepInView(person.id) }} onEdit={() => setEditing(person.id)} onEditDone={() => setEditing(null)}
          onDelete={() => {
            const d = AppStore.dbRaw; const name = person.name(d.lang); const removed = d.deletePerson(person.id); if (removed == null) return; Ui.commit()
            // H: de eigen achtergrondfoto gaat mee, maar pas als Ongedaan maken voorbij is
            void Ui.toast(tr('0_deleted_2', name), tr('undo')).then(undo => {
              if (undo) { AppStore.dbRaw.undoDeletePerson(removed); Ui.commit() } else if (AppStore.dbRaw.person(person.id) == null) { void removeBgSet(person.id, person.id); void Photos.remove(avatarKey(person.id)) }
            })
          }} />
        </div>
      )} />
      {/* 4.9: zolang je zoekt, blijft de zoekbalk bovenaan staan: genoeg ruimte eronder, ook als er weinig treffers zijn */}
      {(q !== '' || searchFocused) && <div data-testid="zoekruimte" style={{ height: Ui.viewport?.height ?? window.innerHeight }} />}
    </div>
  )
}

/* ---------------- briefing 14: nieuw rolmodel ---------------- */

/** Briefing 17 (9): de persoon die net is opgeslagen; zijn kaart verschijnt met dezelfde animatie als een habit in Dag. */
const JustAddedPerson = { id: null as string | null }

/** Naam al in gebruik (zonder hoofdletters en spaties aan de randen)? */
export function personNameTaken(name: string, lang: string): boolean {
  const n = name.trim().toLocaleLowerCase(); if (n === '') return false
  return AppStore.db.persons.some(p => p.name(lang).trim().toLocaleLowerCase() === n)
}

/* ---------------- zoeken en toevoegen ---------------- */

/**
 * 14 dec (D4): zoekveld "Zoek of typ een rolmodel". Typen filtert de kaarten eronder en opent een dropdown met treffers uit je eigen
 * personen en de ingebouwde lijst (naam, alias). "+" voegt toe met rol en jaartallen; de stippellijn voegt de getypte naam toe (rol leeg,
 * initialen als icoon). Een naam die al in je lijst staat wordt nooit een tweede rolmodel.
 */
/**
 * 22 dec (wens van Techpainter, ook op Android): een persoon openen sluit de vorige; schuift daardoor alles omhoog, dan blijft deze kaart
 * staan waar hij was (en altijd onder de vaste zoekrij), zodat "Leef als …" in beeld blijft in plaats van meteen door te schuiven naar de habits.
 */
function keepInView(id: string) {
  const el = document.querySelector(`[data-person="${id}"]`); if (el == null) return
  const row = document.querySelector('.search-sticky .searchadd-row') ?? document.querySelector('.search-sticky')
  const target = Math.max(el.getBoundingClientRect().top, row != null ? row.getBoundingClientRect().bottom + 12 : 0)
  const end = performance.now() + 600
  const step = () => {
    if (!el.isConnected) return
    const d = el.getBoundingClientRect().top - target; if (d < -0.5) window.scrollBy(0, d)
    if (performance.now() < end) requestAnimationFrame(step)
  }
  requestAnimationFrame(step)
}

function RoleModelSearch({ query, onQuery, onFocus, icons }: { query: string; onQuery: (v: string) => void; onFocus: (f: boolean) => void; icons: ComponentChildren }) {
  const db = AppStore.db
  const [list, setList] = useState<readonly RoleModel[]>(() => roleModelsLoaded() ?? [])
  const load = () => { if (list.length === 0) void loadRoleModels().then(setList) }
  useEffect(() => { if (query.trim() !== '') load() }, [query.trim() !== ''])
  const own = db.persons.map(p => ({ id: p.id, name: p.name(db.lang), about: p.about(db.lang) }))
  const res = roleModelHits(list, own, query, db.lang)
  const added = (p: Person | null) => {
    if (p == null) return null
    JustAddedPerson.id = p.id; Ui.commit()
    // 20 dec (versie 26): na toevoegen meteen naar die persoon (net als een tik op een persoon die je al hebt)
    Ui.setPersonOpen(p.id, true); jumpTo(`[data-person="${p.id}"]`)
    const name = p.name(AppStore.dbRaw.lang); void Ui.toast(tr('0_added', name)); return name
  }
  return (
    <SearchAddBar query={query} setQuery={onQuery} placeholder={tr('search_or_add_people')} hint={tr('paste_hint_people')} variant="rolesearch" testId="rolmodel-zoekveld" listId="rolmodel-treffers"
      onJump={h => { Ui.setPersonOpen(h.id, true); jumpTo(`[data-person="${h.id}"]`) }}
      hits={res.hits.map(h => ({ ...h, avatar: avatarUrl(h.name) }))} showAdd={!res.exact} addRowLabel={t => tr('add_role_model_0', t)} capitalize="words" importMode="persons"
      leading={<SvgPaths paths={SEARCH_ICON} size={20} color="var(--muted)" />} icons={icons}
      onFocusChange={f => { onFocus(f); if (f) load() }}
      onAdd={h => { const m = res.hits.find(x => x.id === h.id)?.model; return m ? added(AppStore.dbRaw.addRoleModel(m.n, roleLine(m, AppStore.dbRaw.lang))) : null }}
      onCreate={t => added(AppStore.dbRaw.addRoleModel(capitalizeFirst(t), ''))} />
  )
}

/* ---------------- naam en rol ---------------- */

/**
 * Compacte bewerking van alleen naam en rol, met ✓ Bevestigen en Annuleren. Ook voor een nieuwe persoon ([keepOpen]: na opslaan
 * zijn de velden leeg en staat de cursor weer in naam). Enter in naam → naar rol; Enter in rol = Bevestigen. Zonder naam gebeurt
 * er niets. Bevestigen is #7895AC zolang naam of rol geselecteerd is, anders donker beige (punt 10).
 */
function NameRoleEditor({ initName, initRole, onCancel, onSave, keepOpen = false, extra, icon }: {
  initName: string; initRole: string; onCancel: () => void; onSave: (name: string, role: string) => void; keepOpen?: boolean; extra?: ComponentChildren
  /** 19 dec (versie 25): icoonkiezer naast het naamveld. */
  icon?: ComponentChildren }) {
  const [name, setName] = useState(initName); const [role, setRole] = useState(initRole); const [focused, setFocused] = useState(false)
  const nameRef = useRef<HTMLInputElement>(null); const roleRef = useRef<HTMLInputElement>(null)
  useEscape(onCancel)
  const save = () => {
    const n = name.trim(); if (n === '') { nameRef.current?.focus(); return }
    onSave(n, role.trim())
    if (keepOpen) { setName(''); setRole(''); nameRef.current?.focus() }
  }
  const onFocus = (f: boolean) => { if (f) setFocused(true); else setTimeout(() => setFocused(document.activeElement === nameRef.current || document.activeElement === roleRef.current), 0) }
  return (
    <div style={{ width: '100%' }} data-testid={keepOpen ? 'persoon-invoer' : undefined}>
      <div class="row" style={{ gap: 8, alignItems: 'center' }}>
        {icon}
        <TextField class="grow" value={name} onValue={setName} max={60} label={tr('name')} mic={tr('name')} capitalize="words" radius={10} bg="var(--surface)" inputRef={nameRef} autoFocus={keepOpen}
          enterKey="next" onEnter={() => { if (name.trim() !== '') roleRef.current?.focus() }} onFocusChange={onFocus} testId="persoon-naam" />
      </div>
      <TextField value={role} onValue={setRole} max={60} label={tr('person_description_label')} placeholder={tr('for_example_composer')} mic={tr('person_description_label')} capitalize="sentences" radius={10} bg="var(--surface)" style={{ marginTop: 6 }}
        inputRef={roleRef} enterKey="done" onEnter={save} onFocusChange={onFocus} testId="persoon-rol" />
      {extra}
      <div class="row" style={{ paddingTop: 6, gap: 8 }}>
        {/* U9 (11 dec): Annuleren links, Bevestigen rechts */}
        <Btn text={tr('cancel')} class="grow" onClick={onCancel} />
        <button type="button" class={'btn grow confirm-person' + (focused ? ' focused' : '')} data-testid="persoon-bevestigen" aria-disabled={name.trim() === ''}
          onPointerDown={e => e.preventDefault()} onClick={save}>{'✓  ' + tr('confirm')}</button>
      </div>
    </div>
  )
}

/* ---------------- persoonskaart ---------------- */

function PersonCard({ person, isOpen, isEditing, handle, onToggle, onEdit, onEditDone, onDelete }: {
  person: Person; isOpen: boolean; isEditing: boolean; handle?: DragHandle; onToggle: () => void; onEdit: () => void; onEditDone: () => void; onDelete: () => void }) {
  const db = AppStore.db; const name = person.name(db.lang); const about = person.about(db.lang)
  const [picking, setPicking] = useState(false)
  const habits = person.habitIds.map(id => db.habit(id)).filter((h): h is Habit => h != null)
  // 19 dec (wens van Techpainter): de schakelaar Leef als staat aan tot je hem zelf uitzet, ook als je via Mezelf even je eigen dag bekijkt
  const trying = db.livePerson()?.id === person.id
  // H (11 dec): eigen achtergrondfoto (alleen eigen personen); pas bij Bevestigen opgeslagen. null = ongewijzigd, blob null = verwijderen
  // 14 dec (D5): vier achtergronden met eigen uitsnede, als concept tot Bevestigen
  const [bg, setBg] = useState<BgDraft | null>(null)
  const dropBg = () => { dropDraft(bg); setBg(null) }
  // 13 dec (2.4): avatar, net zo: pas bij Bevestigen bewaard
  const [av, setAv] = useState<PendingPhoto | null>(null)
  const dropAv = () => { if (av?.url) URL.revokeObjectURL(av.url); setAv(null) }
  useEffect(() => { if (!isEditing) { dropBg(); dropAv() } }, [isEditing])
  return (
    <div data-testid="persoon-kaart" data-person={person.id} class="pcard" style={{ width: '100%', marginBottom: 10, borderRadius: 14, background: 'var(--surface)', overflow: 'hidden' }}>
      {isEditing
        ? (
          <div style={{ padding: 12 }}>
            <NameRoleEditor initName={name} initRole={about} onCancel={() => { dropBg(); dropAv(); onEditDone() }}
              // 22 dec (wens van Techpainter): de avatar naast het naamveld; een tik opent hetzelfde venster als op de kaart (Avatar of emoji)
              icon={<button type="button" class="pavatar-btn" data-testid="bewerk-avatar" aria-label={tr('person_icon_pick_description')} onClick={() => setPicking(true)}>
                <PersonAvatar person={person} lang={db.lang} size={52} /></button>}
              extra={(
                // 22 dec (wens van Techpainter): bij elke persoon (ook een bekende) één inklapbaar vak "Avatar en achtergrond"; daarin staat de achtergrond meteen open
                <BgFold title={tr('person_avatar_bg_fold')} testId="avatar-achtergrond-uitklap">
                  <AvatarRow person={person} pending={av} setPending={v => { if (av?.url) URL.revokeObjectURL(av.url); setAv(v) }} />
                  <BgEditor owner={person.id} draft={bg ?? emptyDraft(person.id, person.id)} onChange={setBg} testId="achtergrond-rij"
                    labels={[1, 2, 3, 4].map(n => tr('photo_0', n))} title={tr('person_background_row')} hint={tr('bg_hint_person')}
                    famous={famousSlots(person)} nowSlot={bg == null ? nowSlotOf(person) : null} />
                </BgFold>
              )}
              onSave={(n, r) => {
                db.setPersonNameAndRole(person.id, n, r); Ui.commit()
                if (bg != null) {
                  // 31 dec: bij een bekend persoon onthoudt dit apparaat welke meegeleverde foto's weg zijn (vóór het bewaren, want de sleutel hoort bij de persoon)
                  if (person.key != null && bg.hidden != null) setBgHidden(person.key, bg.hidden)
                  void saveDraft(person.id, bg, person.id); setBg(null)
                }
                if (av != null) { if (av.blob) { void Photos.put(avatarKey(person.id), av.blob); AppStore.dbRaw.setPersonIconFirst(person.id, false); Ui.commit() } else void Photos.remove(avatarKey(person.id)) }
                onEditDone()
              }} />
            {picking && <PersonAvatarSheet person={person} onDismiss={() => setPicking(false)} />}
          </div>
        )
        // veeg op de kop (naam + rol): → alleen naam en rol bewerken, ← knop "Verwijderen"
        : (
          <SwipeCard onEdit={onEdit} onDelete={onDelete} deleteLabel={tr('delete_0', name)}>
            {/* de hele kop is aan te tikken; de schermlezer krijgt de knop (met uitgeklapt/ingeklapt) op naam en rol, los van de icoonknop */}
            <div {...(handle as JSX.HTMLAttributes<HTMLDivElement>)} data-testid="persoon-kop" onClick={onToggle}
              class="row pcard-head" style={{ width: '100%', background: 'linear-gradient(180deg, var(--sheen-hi), var(--plain-lo))', padding: '10px 10px', cursor: 'pointer', WebkitTapHighlightColor: 'transparent', ...handle?.style }}>
              {/* 14 dec (2.7): een tik op de avatar klapt de kaart uit of in, net als de rest van de kop */}
              {/* fixes v3 (17): een tik op het icoon opent de bestaande icoonkiezer; de keuze wordt meteen bewaard */}
              <button type="button" class={'pavatar-btn' + (trying ? ' ov-ring' : '')} data-testid="persoon-avatar" aria-label={tr('person_icon_pick_description')}
                onPointerDown={e => e.stopPropagation()} onClick={e => { e.stopPropagation(); setPicking(true) }}>
                <PersonAvatar person={person} lang={db.lang} size={56} />
              </button>
              {picking && <PersonAvatarSheet person={person} onDismiss={() => setPicking(false)} />}
              <div class="grow" style={{ paddingLeft: 10, minWidth: 0 }}>
                <Body text={name} size={17} weight={700} />
                {about !== '' && <Muted text={about} size={13} />}
              </div>
              {/* 31 dec (wens van Techpainter, gelijk aan Android): een tik op het theatericoon zet Leef als aan of uit (met Ongedaan maken);
                  het icoon wordt kort iets groter. De kaart gaat daarbij niet open. */}
              <button type="button" class={'ov-status' + (trying ? ' on' : '')} role="switch" aria-checked={trying} aria-label={tr('ov_on_0', name)} data-testid="leef-als-status"
                onPointerDown={e => e.stopPropagation()} onClick={e => {
                  e.stopPropagation(); const el = e.currentTarget as HTMLElement
                  if (!reducedMotion()) { el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop') }
                  flipLiveAs(person, trying, habits.length > 0)
                }}>
                <TheaterIcon size={22} />
              </button>
              <button type="button" class="pchev" aria-expanded={isOpen} aria-label={name} data-testid="persoon-pijl"
                onClick={e => { e.stopPropagation(); onToggle() }} onPointerDown={e => e.stopPropagation()}>
                <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" /></svg>
              </button>
            </div>
          </SwipeCard>
        )}
      <Expand open={isOpen}>{(
        <>
          {/* rolmodellen 8.2: schakelaar, dan (alleen aan) de vier achtergronden, dan de habits */}
          <OvSwitchRow person={person} on={trying} canTry={habits.length > 0} />
          <Expand open={trying}><DayBgRow person={person} /></Expand>
          {/* 30 dec (wens van Techpainter): hetzelfde lijntje als tussen de geplande habits in Dag; geen kopje Habits meer, die ruimte is voor de habits zelf */}
          <div class="tdiv" />
          <div style={{ padding: '10px 12px 12px' }}>
            <ReorderColumn items={habits} keyOf={h => h.id} onMove={(from, to) => { AppStore.dbRaw.movePersonHabit(person.id, from, to); Ui.commit() }}
              render={(h, _d, dragHandle) => (
                // veeg → bewerken, ← verwijderen (met Ongedaan maken); een kopie in Habits blijft gewoon staan. Lang indrukken = slepen
                <PersonHabitRow h={h} handle={dragHandle} onEdit={() => editHabit(h.id)} onDelete={() => {
                  const d = AppStore.dbRaw; const hn = h.name(d.lang); const pn = person.name(d.lang)
                  const removed = d.deleteHabit(h.id); if (removed == null) return; Ui.commit()
                  void Ui.toast(tr('0_deleted_from_1', hn, pn), tr('undo')).then(undo => {
                    if (undo && AppStore.dbRaw.canUndoDelete(removed)) { AppStore.dbRaw.undoDelete(removed); Ui.commit() }
                  })
                }} />
              )} />
            {/* 5.8 (Deel A): zoekbalk met resultaten in de layout in plaats van de knop met het zoekscherm */}
            <PersonAddBar person={person} />
          </div>
        </>
      )}</Expand>
    </div>
  )
}

/**
 * H (11 dec): rij "Achtergrond" bij het bewerken van een eigen persoon: miniatuur 40 x 88 (9:20), status, aanbeveling en knoppen.
 * Tik op de miniatuur = kiezen. Verwijderen vraagt om bevestiging. Niets wordt bewaard tot Bevestigen.
 */

/**
 * Rolmodellen 8.2: schakelaar "Leef vandaag als [naam]" in de uitgeklapte kaart, met een korte uitleg. Aan: vandaag het schema van deze persoon
 * in Dag (een andere actieve persoon gaat uit). Zonder habits staat de schakelaar uit (aria-disabled) met de reden eronder.
 */
/**
 * Leef als aan of uit bij deze persoon (schakelaar en theatermaskers op de kaart). 31 dec (Techpainter, gelijk aan Android): ook uitzetten
 * kun je ongedaan maken.
 */
function flipLiveAs(person: Person, on: boolean, canTry: boolean): void {
  const d = AppStore.dbRaw; const lastBefore = d.lastPersonId
  if (on) {
    OvClock.at = Date.now(); const prev = d.endOverride(true); Ui.commit()
    void Ui.toast(tr('ov_toast_off'), tr('undo')).then(undo => { if (undo) { const x = AppStore.dbRaw; if (prev !== undefined) x.restoreOverride(prev); x.lastPersonId = lastBefore; Ui.commit() } })
    return
  }
  if (!canTry) { Ui.fb = tr('ov_switch_no_habits_0', person.name(d.lang)); return }
  OvClock.at = Date.now(); const prev = d.startOverride(person.id, today()); Ui.commit()
  void Ui.toast(tr('ov_toast_on_0', person.shortName(d.lang)), tr('undo')).then(undo => { if (undo) { const x = AppStore.dbRaw; x.restoreOverride(prev); x.lastPersonId = lastBefore; Ui.commit() } })
}

function OvSwitchRow({ person, on, canTry }: { person: Person; on: boolean; canTry: boolean }) {
  const name = person.name(AppStore.db.lang)
  const flip = () => { if (canTry || on) flipLiveAs(person, on, canTry) }
  const sub = !canTry ? tr('ov_switch_no_habits_0', name) : on ? tr('ov_switch_on_0', name) : tr('ov_switch_off_0', name)
  return (
    <button type="button" role="switch" class="ovswitch" aria-checked={on} aria-disabled={!canTry ? 'true' : undefined} data-testid="leef-als" onClick={flip}>
      <span class="grow" style={{ minWidth: 0 }}>
        <span class="ovswitch-t" style={{ display: 'block' }}>{tr('ov_on_0', name)}</span>
        <span class="ovswitch-s" style={{ display: 'block' }}>{sub}</span>
      </span>
      <span class={'switch' + (on ? ' on' : '')} aria-hidden="true" />
    </button>
  )
}

/** De vier achtergronden van een eigen persoon (ochtend, middag, avond, nacht) of null als er geen zijn. */
export function personDayBgs(person: Person): (string | null)[] | null {
  const set = bgSetOf(person.id, person.id); if (set == null) return null
  return Array.from({ length: MOMENTS }, (_, i) => { const sl = set.slots[i]; return sl == null ? null : renderedCrop(sl.bron, sl.telefoon, PHONE_RATIO, 240) })
}

/**
 * Rolmodellen 8.2: de vakjes onder de schakelaar (alleen als hij aan staat en er achtergronden zijn). Het huidige beeld heeft "· nu" en een
 * groene ring. 18 dec: bekende personen tonen hun rij voor dit scherm (liggend of staand) in vaste volgorde; een tik kiest een beeld
 * (10 minuten, daarna weer op de klok). Eigen personen houden hun vier dagdelen.
 */
/** 31 dec (gelijk aan Android): de meegeleverde foto's van een bekend persoon voor de vier vakjes in Persoon bewerken (staand), of undefined. */
function famousSlots(person: Person): FamousSlots | undefined {
  const fam = famousImages(person.key); const key = person.key; if (fam == null || key == null) return undefined
  const row = famousRow(fam, false)
  return { key, count: famousCount(fam), thumb: k => row[k]?.src ?? null, isHidden: k => isBgHidden(key, k) }
}
/** Het vakje dat nu als achtergrond staat, als je vandaag als deze persoon leeft (anders null). */
function nowSlotOf(person: Person): number | null {
  if (AppStore.db.overridePerson(today())?.id !== person.id) return null
  const w = window.innerWidth, h = window.innerHeight; const row = personRow(person, w, h)
  const i = rowIndexNow(person, row, minuteOfDay(), w, h); if (i < 0) return null
  const it = row[i]; return 'fam' in it ? it.fam : it.own
}

/**
 * 18 dec: een tik op een beeld toont dat beeld nu; na 10 minuten wisselt het weer vanzelf op de klok. Een tweede tik op het huidige beeld
 * zet het vast tot middernacht (speldje); nog een tik maakt het los.
 * 31 dec (gelijk aan Android): bij een bekend persoon dezelfde vier vakjes als in Persoon bewerken: meegeleverde en eigen foto's samen.
 */
function DayBgRow({ person }: { person: Person }) {
  const minute = useMinute(); const [w, h] = useScreen(); const wide = isWide(w, h)
  const row = personRow(person, w, h); if (row.length === 0) return null
  const fam = famousImages(person.key); const famRow = fam != null ? famousRow(fam, wide) : []
  const imgs = personDayBgs(person)
  const key = person.key ?? person.id
  const now = rowIndexNow(person, row, minute, w, h); const pinned = pinnedFor(key, w, h, row.length)
  return (
    <div class="daybg" data-testid="dagdeel-achtergronden">
      <div class={'daybg-grid' + (wide && fam != null ? ' wide' : '')}>
        {row.map((it, i) => {
          const pk = 'fam' in it ? famRow[it.fam] : { src: imgs?.[it.own] ?? '', pos: undefined as string | undefined }
          if (pk == null || pk.src === '') return null
          return (
            <button type="button" key={('fam' in it ? 'f' : 'o') + i} class={'daybg-tile daybg-pick' + (i === now ? ' now' : '')} aria-pressed={i === now}
              aria-label={tr(i !== now ? 'choose_background_0' : pinned ? 'unpin_background_0' : 'pin_background_0', i + 1)}
              data-testid={i === now ? 'achtergrond-nu' : 'achtergrond-' + (i + 1)} onClick={() => tapBg(key, i, now, row.length)}>
              <div class="daybg-img"><img src={pk.src} alt="" loading="lazy" style={pk.pos ? { objectPosition: pk.pos } : undefined} /></div>
              <span class="daybg-lbl">{i !== now ? '' : pinned
                ? <span class="daybg-pin"><SvgPaths paths={PIN} size={12} color="var(--ink)" />{tr('background_pinned')}</span>
                : tr('daypart_now')}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

/**
 * Habit bij een persoon (4.9). 5.4: de boekjesknop met een klein groen + zet hem in Habits (alleen als hij daar nog niet staat);
 * staat hij al in Habits, dan staat er op dezelfde plek een klein vinkje: alleen een teken, niet aan te tikken.
 * Uit Habits halen gaat in Habits zelf (veeg ←); dan komt het + vanzelf terug. De habit bij de persoon blijft altijd staan.
 */
/** 22 dec (wens van Techpainter, ook op Android): de tekst van habits bij personen is kleiner (was 16). */
export const PERSON_HABIT_PX = 14.5

function PersonHabitRow({ h, handle, onDelete }: { h: Habit; handle: DragHandle; onEdit?: () => void; onDelete: () => void }) {
  const db = AppStore.db; const name = h.name(db.lang)
  const copy = HabitLinks.libraryHabitOf(db, h.id)
  // 19 dec (versie 25): geen dagknoppen in Inspiratie; de dagen blijven bewaard voor Leef als. 22 dec: bewerken kan weer
  return (
    <div data-person-habit={h.id}>
    {/* 22 dec (wens van Techpainter): habits bij personen zijn weer te bewerken (naar rechts vegen) */}
    <HabitRow h={h} handle={handle} bg="var(--insp-card)" showPlan={false} onEdit={() => editHabit(h.id)} onDelete={onDelete} deleteLabel={tr('delete_0', name)} style={{ marginBottom: 6 }}
      class={justAddedToPerson.value === h.id ? 'row-new' : undefined}
      subline={null} titleTime={h.times.join(', ')} nameSize={PERSON_HABIT_PX}
      trailing={
        <LibraryToggle inLibrary={copy != null} addLabel={tr('add_0_to_habits', name)} presentLabel={tr('0_is_in_your_habits_library', name)} onAdd={() => {
          const d = AppStore.dbRaw; const n = d.habits.length; HabitLinks.addToLibrary(d, h.id); Ui.commit()
          // 5.4: geen melding bovenaan (die liet het scherm verspringen); een korte melding onderin. Bestond hij al, dan alleen het vinkje.
          if (d.habits.length > n) { Ui.circle(1); void Ui.toast(tr('habit_added_to_your_habits_library')) }   // 5.5: handgetekende groene cirkel om Habits
        }} />
      } />
    </div>
  )
}

/* ---------------- habit bewerken ---------------- */

/** Habit bewerken: dezelfde laag als in Habits (map vooraf gekozen via de gekoppelde habit). */
function editHabit(id: string): void { openEditHabit(id) }

/** 19 dec (versie 25): "Achtergrond" met een v-tje; de vakjes staan standaard dicht. */
function BgFold({ title, children, testId = 'achtergrond-uitklap' }: { title: string; children?: ComponentChildren; testId?: string }) {
  const [open, setOpen] = useState(false)
  return (
    <div class="bgfold">
      <button type="button" class="bgfold-head" aria-expanded={open} data-testid={testId} onClick={() => setOpen(o => !o)}>
        {/* 30 dec (wens van Techpainter): een klein fotolijstje links, zodat je ziet dat hier foto's zitten */}
        <svg class="bgfold-frame" viewBox="0 0 24 24" aria-hidden="true" data-testid="fotolijst-icoon"><path d="M4 5h16v14H4z" /><path d="M4 16l5-5 4 4 3-3 4 4" /><path d="M15.5 9.5h.01" /></svg>
        <span>{title}</span><svg viewBox="0 0 24 24" aria-hidden="true" style={{ transform: open ? 'rotate(180deg)' : undefined }}><path d="M6 9l6 6 6-6" /></svg>
      </button>
      <Expand open={open}>{children}</Expand>
    </div>
  )
}
