/*
 * 5.8 (Deel A): zoekbalk onder de habits van een uitgeklapte persoon. Vervangt de knop "Habit toevoegen (+)" met het zoekscherm.
 * - Zelfde veld als de invoerbalk in Habits (TextField, zelfde achtergrond, microfoon; geen ✕, want dat veld heeft er ook geen).
 * - Resultatenpaneel in de layout (geen laag): hoogstens 3 treffers uit de bibliotheek en de habits van de persoon, daaronder
 *   de rij 'Habit toevoegen: "tekst"' met een stippelrand (weg bij een exacte match).
 * - Enter/Klaar: exact bij de persoon → puls; exact in de bibliotheek → toevoegen; anders een nieuwe habit met de getypte tekst.
 * - Eén actieve balk tegelijk; Escape, terug of tikken ernaast klapt het paneel in (tekst blijft staan).
 * - Past het blok niet boven het toetsenbord: eerst minder treffers, dan de toevoegrij weg, dan scrollen (nooit omlaag tijdens typen).
 */
import { signal } from '@preact/signals'
import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks'
import { AppStore, Ui } from '../state'
import { tr, trn } from '../core/i18n'
import { HabitLinks, timeKey } from '../core/links'
import type { Person } from '../core/model'
import { capitalizeFirst, doneAction, matchRange, maxResultsFor, norm, search } from '../core/personsearch'
import type { Candidate } from '../core/personsearch'
import { FolderChip, TextField, useBackHandler } from '../ui'
import { Feedback, jumpTo, revealIfHidden, scrollByPx, viewportRect } from '../ui/dom'
import { reducedMotion } from '../ui/theme'

/** De persoon wiens balk actief is (er is er hoogstens één). */
const active = signal<string | null>(null)
/** Net toegevoegde habit bij een persoon: die rij licht 1,2 s zacht blauw op. */
export const justAddedToPerson = signal<string | null>(null)

const GAP = 12
const MS = 280

function candidates(person: Person): Candidate[] {
  const db = AppStore.db; const lang = db.lang
  const own = person.habitIds.map(id => db.habit(id)).filter(h => h != null)
  // 21 dec (versie 27, Techpainter): naam plus tijd; dezelfde habit met een andere tijd mag er nog een keer bij
  const ownKeys = new Set(own.map(h => norm(h!.name(lang)) + '|' + timeKey(h!.times)))
  return [
    // de habits van de persoon eerst: bij gelijke naam en tijd wint "al bij"
    ...own.map(h => ({ id: h!.id, name: h!.name(lang), atPerson: true, std: h!.key != null, time: timeKey(h!.times) })),
    ...db.library().map(h => ({ id: h.id, name: h.name(lang), std: h.key != null, time: timeKey(h.times),
      atPerson: HabitLinks.isAtPersonSameTime(db, person.id, h.id) || ownKeys.has(norm(h.name(lang)) + '|' + timeKey(h.times)) })),
  ]
}

function Name({ name, query }: { name: string; query: string }) {
  const r = matchRange(name, query)
  if (!r) return <>{name}</>
  return <>{name.slice(0, r[0])}<b>{name.slice(r[0], r[1])}</b>{name.slice(r[1])}</>
}

export function PersonAddBar({ person }: { person: Person }) {
  const db = AppStore.db; const pname = person.name(db.lang)
  const [v, setV] = useState('')
  const [focused, setFocused] = useState(false)
  const [okId, setOkId] = useState<string | null>(null)        // + kort een ✓
  const [pulse, setPulse] = useState<{ id: string; n: number } | null>(null)
  // 21 dec (versie 27, Techpainter): een tik op "al bij …" sluit de lijst en laat die habit bij de persoon kort groter worden
  const showAtPerson = (id: string) => {
    const c = db.habit(id); if (c == null) return
    const own = person.habitIds.includes(id) ? id
      : person.habitIds.find(x => { const h = db.habit(x); return h != null && (h.libraryHabitId === id || norm(h.name(db.lang)) === norm(c.name(db.lang))) })
    if (own == null) return
    ;(document.activeElement as HTMLElement | null)?.blur()
    jumpTo(`[data-person-habit="${own}"]`)
  }
  const [room, setRoom] = useState({ max: 3, add: true })
  const input = useRef<HTMLInputElement>(null); const block = useRef<HTMLDivElement>(null); const panel = useRef<HTMLDivElement>(null)
  const listId = `ps-${person.id}`
  const isActive = active.value === person.id
  const q = v.trim()
  const open = isActive && focused && q !== ''

  const cands = candidates(person)
  const res = search(cands, q, room.max)
  const exactAtPerson = res.exact?.atPerson ? res.exact : null
  const showAdd = res.showAdd && room.add
  const n = res.hits.length

  const collapse = () => { setFocused(false); if (active.value === person.id) active.value = null; input.current?.blur() }
  useBackHandler(open, collapse)

  // Focusmodus: beschikbare hoogte = het zichtbare deel boven het toetsenbord
  const fit = () => {
    const vv = viewportRect(); const max = maxResultsFor(vv.height)
    // past het blok (balk + max rijen + toevoegrij) niet tussen bovenrand en toetsenbord, dan eerst de toevoegrij weg
    const bar = input.current?.closest('.tf')?.getBoundingClientRect().height ?? 56
    const need = bar + max * 56 + 56 + GAP + 16
    setRoom(r => { const add = need <= vv.height; return r.max === max && r.add === add ? r : { max, add } })
  }
  useEffect(() => {
    if (!isActive) return
    fit(); const vv = window.visualViewport
    vv?.addEventListener('resize', fit); window.addEventListener('resize', fit)
    return () => { vv?.removeEventListener('resize', fit); window.removeEventListener('resize', fit) }
  }, [isActive])

  /** Hoeveel het blok onder het toetsenbord uitsteekt; nooit verder schuiven dan dat de balk bovenaan staat. */
  const lift = (smooth: boolean) => {
    const el = block.current; if (!el) return
    const vp = viewportRect(); const r = el.getBoundingClientRect()
    const over = r.bottom - (vp.bottom - GAP); if (over <= 0) return
    const maxUp = r.top - vp.top - 8
    const dy = Math.min(over, Math.max(0, maxUp)); if (dy > 0.5) scrollByPx(dy, smooth)
  }
  // paneel groeit of krimpt: per frame meebewegen, alleen omhoog
  useLayoutEffect(() => {
    const p = panel.current; if (!p || typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(() => { if (active.value === person.id) lift(false) }); ro.observe(p)
    return () => ro.disconnect()
  }, [])

  const onFocus = (f: boolean) => {
    if (!f) { setFocused(false); return }
    setFocused(true); active.value = person.id
    // 13 dec (7.2): de zoekbalk blijft op zijn plek na het tikken; alleen als het toetsenbord hem bedekt, schuift hij rustig in beeld
    setTimeout(() => { if (document.activeElement === input.current && block.current) revealIfHidden(block.current) }, 300)
  }

  const added = (habitId: string | undefined, rowId: string | null, say: string) => {
    // 14 dec (2.1): de nieuwe habit komt boven het veld; de pagina schuift even ver mee, zodat het veld precies op zijn plek blijft
    const top0 = input.current?.getBoundingClientRect().top ?? null
    const keep = () => { const t = input.current?.getBoundingClientRect().top; if (top0 != null && t != null && Math.abs(t - top0) > 0.5) scrollByPx(t - top0, false) }
    Ui.commit(); Feedback.haptic()
    let n = 0; const frame = () => { keep(); if (++n < 40) requestAnimationFrame(frame) }; frame()
    if (habitId) { justAddedToPerson.value = habitId; setTimeout(() => { if (justAddedToPerson.value === habitId) justAddedToPerson.value = null }, 1300) }
    setLive(say)
    const clear = () => { setOkId(null); setV(''); input.current?.focus() }
    if (rowId != null && !reducedMotion()) { setOkId(rowId); setTimeout(clear, 150) } else clear()
  }
  const addLibrary = (id: string) => {
    const d = AppStore.dbRaw; const h = d.habit(id); if (!h) return
    const copy = HabitLinks.addToPerson(d, person.id, id)
    added(copy?.id, id, tr('0_added', h.name(d.lang)))
  }
  const create = (name: string) => {
    const d = AppStore.dbRaw; const h = d.addHabitForPerson(person.id, name, null); if (!h) return
    added(h.id, null, tr('new_habit_0_added', name))
  }
  const onEnter = () => {
    const a = doneAction(cands, v)
    if (a.kind === 'pulse') { setPulse(p => ({ id: a.id, n: (p?.n ?? 0) + 1 })); setLive(tr('already_at_0', pname)) }
    else if (a.kind === 'add') addLibrary(a.id)
    else if (a.kind === 'create') create(a.name)
    input.current?.focus()                                  // het toetsenbord blijft open
  }

  const [live, setLive] = useState('')
  useEffect(() => { if (live === '') return; const t = setTimeout(() => setLive(''), 2500); return () => clearTimeout(t) }, [live])
  useEffect(() => { if (pulse == null) return; const t = setTimeout(() => setPulse(null), 700); return () => clearTimeout(t) }, [pulse])
  // een andere balk werd actief: dit paneel klapt in (de tekst blijft)
  useEffect(() => { if (!isActive && focused) setFocused(false) }, [isActive])

  const optId = (i: number) => `${listId}-o${i}`
  const marked = exactAtPerson ? res.hits.findIndex(h => h.id === exactAtPerson.id) : -1

  return (
    <div ref={block} class="personadd" data-testid="persoon-zoekbalk" data-open={open}
      onKeyDown={e => { if (e.key === 'Escape' && open) { e.preventDefault(); e.stopPropagation(); collapse() } }}>
      <TextField value={v} onValue={x => setV(x)} max={60} placeholder={tr('search_or_type_habit')} ariaLabel={tr('search_or_type_habit')}
        inputRef={input} mic={tr('search_or_type_habit')} enterKey="done" onEnter={onEnter} onFocusChange={onFocus} bg="var(--surface)" focusMode="none"
        inputAttrs={{
          role: 'combobox', 'aria-expanded': open, 'aria-autocomplete': 'list', 'aria-controls': listId,
          'aria-activedescendant': open && marked >= 0 ? optId(marked) : undefined, autocorrect: 'off', spellcheck: false,
        } as Record<string, unknown>} />
      <div class="suggest" data-open={open}>
        <div class="inner" ref={panel}>
          <div class="suggest-box">
            <div role="listbox" id={listId} aria-label={tr('suggestions_for_0', pname)}>
              {open && res.hits.map((h, i) => {
                const lib = db.habit(h.id); const ok = okId === h.id; const at = h.atPerson || ok
                return (
                  <div key={h.id} id={optId(i)} role="option" aria-selected={i === marked}
                    class={'suggest-row' + (pulse?.id === h.id ? ' pulse' : '')}
                    aria-description={at ? tr('already_at_0_desc', pname) : undefined}
                    // 20 dec (versie 26, Techpainter): ook een tik op de naam voegt de habit toe (net als de plus)
                    onPointerDown={e => e.preventDefault()} onClick={() => { if (!at) addLibrary(h.id); else showAtPerson(h.id) }} style={{ animationDelay: `${i * 40}ms`, cursor: 'pointer' }}>
                    <span class="grow" style={{ minWidth: 0 }}>
                      <span class="suggest-name"><Name name={h.name} query={q} />{h.time ? <span class="suggest-time">{' ' + h.time}</span> : null}</span>
                      {/* 5.9 (3.1): de map waarin de habit in de bibliotheek staat */}
                      {lib?.inLibrary && <span style={{ display: 'block', paddingTop: 2 }}><FolderChip folderId={lib.folderId} /></span>}
                    </span>
                    {at
                      ? <span class="suggest-at" key={pulse?.id === h.id ? pulse.n : 0}><span class="suggest-at-name" style={{ fontSize: 11.5 }}>{tr('already_present')}</span><span aria-hidden="true" class="suggest-check">✓</span></span>
                      : <button type="button" class="suggest-plus" aria-label={tr('add_0_to_1', h.name, pname)} onPointerDown={e => e.preventDefault()} onClick={e => { e.stopPropagation(); addLibrary(h.id) }}>+</button>}
                  </div>
                )
              })}
            </div>
            {open && showAdd && (
              <button type="button" class="suggest-add" data-testid="habit-toevoegen-rij" onPointerDown={e => e.preventDefault()} onClick={() => create(capitalizeFirst(q))}>
                <span aria-hidden="true" class="suggest-add-plus">+</span><span class="grow">{tr('add_habit_0', q)}</span>
              </button>
            )}
          </div>
        </div>
      </div>
      <div role="status" aria-live="polite" class="sr">{open ? trn('n_results', n) : ''}{live !== '' ? ' ' + live : ''}</div>
    </div>
  )
}

export const PersonAddTiming = { MS }
