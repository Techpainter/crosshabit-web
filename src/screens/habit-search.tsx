/*
 * 14 dec (D3): zoekrij van Habits. Eén veld "Zoek of typ habit": typen filtert je habits eronder en opent een dropdown met treffers uit
 * je eigen habits en de ingebouwde bibliotheek. Per treffer "al in je lijst" (niet klikbaar) of een groene plus; onderaan de stippellijn
 * "Habit toevoegen". Enter voegt de eerste toevoegbare treffer toe, anders de getypte tekst. Nieuwe habits komen onderaan in Ongesorteerd.
 * Na toevoegen: veld leeg, focus blijft. Escape wist en sluit; tikken buiten de dropdown sluit hem (de tekst blijft).
 */
import type { ComponentChildren } from 'preact'
import { useEffect, useRef, useState } from 'preact/hooks'
import { AppStore, Ui } from '../state'
import type { Db } from '../core/model'
import { STD_HABITS } from '../core/content'
import { tr } from '../core/i18n'
import { capitalizeFirst, matchRange, norm, search, type Candidate } from '../core/personsearch'
import { Feedback, FilterButton, TextField } from '../ui'

/** Zoveel treffers in de dropdown (de stippellijn komt eronder). */
export const HABIT_HITS = 4

/** Kandidaten: je eigen habits (al in je lijst) en de standaardhabits die je nog niet hebt (id "std:<sleutel>"). */
export function habitCandidates(db: Db): Candidate[] {
  const lang = db.lang; const lib = db.library()
  const names = new Set(lib.map(h => norm(h.name(lang)))); const keys = new Set(lib.map(h => h.key).filter(k => k != null))
  return [
    ...lib.map(h => ({ id: h.id, name: h.name(lang), atPerson: true })),
    ...STD_HABITS.filter(sh => !keys.has(sh.key)).map(sh => { const n = sh.name.of(lang); return { id: 'std:' + sh.key, name: n, atPerson: names.has(norm(n)), std: true } }),
  ]
}

function Name({ name, query }: { name: string; query: string }) {
  const r = matchRange(name, query)
  if (!r) return <>{name}</>
  return <>{name.slice(0, r[0])}<b>{name.slice(r[0], r[1])}</b>{name.slice(r[1])}</>
}

export function HabitSearchBar({ query, setQuery, icons }: { query: string; setQuery: (v: string) => void; icons?: ComponentChildren }) {
  const db = AppStore.db
  const input = useRef<HTMLInputElement>(null)
  const [focused, setFocused] = useState(false)
  const [mark, setMark] = useState(-1)
  const [live, setLive] = useState('')
  const q = query.trim()
  const open = focused && q !== ''
  const res = search(habitCandidates(db), q, HABIT_HITS)
  const showAdd = res.showAdd
  const options = res.hits.length + (showAdd ? 1 : 0)
  useEffect(() => { setMark(-1) }, [q])
  useEffect(() => { if (live === '') return; const t = setTimeout(() => setLive(''), 2500); return () => clearTimeout(t) }, [live])

  const done = (name: string) => {
    Ui.commit(); Feedback.haptic(); setQuery(''); setLive(tr('0_added', name)); input.current?.focus()
    void Ui.toast(tr('0_added', name))
  }
  const add = (c: Candidate) => {
    if (c.atPerson) return
    const d = AppStore.dbRaw
    const h = c.id.startsWith('std:') ? d.addToLibrary(c.name, c.id.slice(4)) : null
    if (h) done(h.name(d.lang))
  }
  const create = (text: string) => {
    const d = AppStore.dbRaw; const name = capitalizeFirst(text)
    const h = d.addToLibrary(name)
    if (h) done(name); else { setLive(tr('already_in_list')); input.current?.focus() }
  }
  const onEnter = () => {
    if (q === '') return
    if (mark >= 0 && mark < res.hits.length) { const c = res.hits[mark]; if (c.atPerson) setLive(tr('already_in_list')); else add(c); return }
    if (mark === res.hits.length && showAdd) { create(q); return }
    const first = res.hits.find(c => !c.atPerson)
    if (first) add(first)
    else if (showAdd) create(q)
    else { setLive(tr('already_in_list')); input.current?.focus() }
  }
  const listId = 'habit-treffers'
  const optId = (i: number) => `${listId}-o${i}`

  return (
    <div class="habitsearch" data-open={open}
      onKeyDown={e => {
        if (e.key === 'Escape' && q !== '') { e.preventDefault(); e.stopPropagation(); setQuery('') }
        else if (open && (e.key === 'ArrowDown' || e.key === 'ArrowUp') && options > 0) {
          e.preventDefault(); setMark(m => e.key === 'ArrowDown' ? (m + 1) % options : m <= 0 ? options - 1 : m - 1)
        }
      }}>
      {/* een te lange plaatshouder eindigt op "…" (zoals in de app) */}
      <style>{'[data-testid=habits-zoekveld] input { text-overflow: ellipsis; }'}</style>
      <div class="row habits-toolbar" style={{ alignItems: 'flex-start' }}>
      <TextField class="grow" value={query} onValue={setQuery} max={60} placeholder={tr('search_or_type_habit_short')} ariaLabel={tr('search_or_type_habit_short')}
        leading={<FilterButton tabKey="insp" />} inputRef={input} clearable mic={tr('search_or_type_habit_short')} enterKey="done" onEnter={onEnter}
        onFocusChange={setFocused} focusMode="type" bg="var(--surface)" capitalize="sentences" testId="habits-zoekveld"
        inputAttrs={{
          role: 'combobox', 'aria-expanded': open, 'aria-autocomplete': 'list', 'aria-controls': listId,
          'aria-activedescendant': open && mark >= 0 ? optId(mark) : undefined,
        } as Record<string, unknown>} />
      {icons}
      </div>
      <div class="suggest" data-open={open}>
        <div class="inner">
          <div class="suggest-box" role="listbox" id={listId} aria-label={tr('search_or_type_habit_short')} data-testid="habit-dropdown">
            {open && res.hits.map((c, i) => (
              <div key={c.id} id={optId(i)} role="option" aria-selected={i === mark} aria-disabled={c.atPerson || undefined}
                class={'suggest-row' + (i === mark ? ' marked' : '')} style={{ animationDelay: `${i * 40}ms` }} data-testid="habit-treffer"
                onPointerDown={e => e.preventDefault()} onClick={() => add(c)}>
                <span class="grow suggest-name" style={{ minWidth: 0 }}><Name name={c.name} query={q} /></span>
                {c.atPerson
                  ? <span class="suggest-at inlist"><span class="suggest-at-name">{tr('already_in_list')}</span><span aria-hidden="true" class="suggest-check">✓</span></span>
                  : <button type="button" class="suggest-plus ring" tabIndex={-1} aria-label={tr('add_0', c.name)} data-testid="treffer-plus"
                      onClick={e => { e.stopPropagation(); add(c) }}>
                      <span aria-hidden="true"><svg width="14" height="14" viewBox="0 0 14 14"><path d="M1 7H13M7 1V13" /></svg></span>
                    </button>}
              </div>
            ))}
            {open && showAdd && (
              <div role="option" id={optId(res.hits.length)} aria-selected={mark === res.hits.length} class={'suggest-add' + (mark === res.hits.length ? ' marked' : '')}
                data-testid="habit-toevoegen-rij" onPointerDown={e => e.preventDefault()} onClick={() => create(q)}>
                <span aria-hidden="true" class="suggest-add-plus">+</span><span class="grow">{tr('add_habit_0', q)}</span>
              </div>
            )}
          </div>
        </div>
      </div>
      <div role="status" aria-live="polite" class="sr">{live}</div>
    </div>
  )
}
