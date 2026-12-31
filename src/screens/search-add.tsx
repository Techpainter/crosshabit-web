/*
 * 14 dec (D3/D4): gedeelde zoekrij met dropdown om iets toe te voegen (habits in Habits, rolmodellen in Inspiratie).
 * Typen opent een listbox onder het veld (over de hele rijbreedte). Per treffer "al in je lijst" (niet klikbaar) of een plus;
 * onderaan de stippellijn om de getypte tekst toe te voegen. Enter: gemarkeerde rij, anders de eerste toevoegbare treffer, anders
 * de getypte tekst. Na toevoegen: veld leeg, focus blijft. Escape wist en sluit; tikken buiten de dropdown sluit hem (tekst blijft).
 */
import type { ComponentChildren } from 'preact'
import { useEffect, useRef, useState } from 'preact/hooks'
import { tr } from '../core/i18n'
import { matchRange } from '../core/personsearch'
import { DeviceHints, Feedback, TextField } from '../ui'

const MAX_HITS = 3
import { isMultiLine, runImport, type ImportMode } from '../ui/importfield'

export interface AddHit { id: string; name: string; sub?: string | null; inList: boolean; avatar?: string | null }

function Name({ name, query }: { name: string; query: string }) {
  const r = matchRange(name, query)
  if (!r) return <>{name}</>
  return <>{name.slice(0, r[0])}<b>{name.slice(r[0], r[1])}</b>{name.slice(r[1])}</>
}

/** [onAdd]/[onCreate] geven de naam terug die is toegevoegd, of null (niets toegevoegd, bijv. een dubbele naam). */
export function SearchAddBar({ query, setQuery, placeholder, hits: allHits, showAdd, addRowLabel, onAdd, onCreate, leading, icons, variant, testId, listId, onFocusChange, capitalize = 'sentences', importMode, hint, onJump }: {
  query: string; setQuery: (v: string) => void; placeholder: string; hits: AddHit[]; showAdd: boolean; addRowLabel: (q: string) => string
  onAdd: (h: AddHit) => string | null; onCreate: (text: string) => string | null; leading?: ComponentChildren; icons?: ComponentChildren
  variant: string; testId: string; listId: string; onFocusChange?: (f: boolean) => void; capitalize?: 'sentences' | 'words'
  /** 19 dec (wens van Techpainter): kleine uitleg bovenaan de zoeklijst, alleen terwijl je typt. */
  hint?: string
  /** 19 dec (versie 25): "al in je lijst" aantikken springt naar die habit of persoon. */
  onJump?: (h: AddHit) => void
  /** fixes v3 (45): meerregelig plakken (gewoonten of personen). */
  importMode?: ImportMode }) {
  // 19 dec (Rik): hoogstens 3 resultaten, in Habits en in Inspiratie
  const hits = allHits.slice(0, MAX_HITS)
  const input = useRef<HTMLInputElement>(null)
  const [focused, setFocused] = useState(false)
  const [mark, setMark] = useState(-1)
  const [live, setLive] = useState('')
  const multi = importMode != null && isMultiLine(query)
  const q = multi ? '' : query.trim()
  const open = focused && q !== ''
  // 19 dec (Rik): de uitleg alleen de eerste keer; zodra de lijst met uitleg een keer dicht gaat, komt hij niet meer terug (per veld, per apparaat)
  const hintKey = 'search-hint-' + testId
  const [hintOn] = useState(() => !DeviceHints.seen(hintKey))
  const hintShown = useRef(false)
  // 21 dec (versie 27, Techpainter): de eerste keer staat de uitleg er al bij een tik in het lege veld, klein, zonder lijst eronder
  const hintOnly = focused && q === '' && !multi && hint != null && hintOn && !DeviceHints.seen(hintKey)
  const shown = open || hintOnly
  useEffect(() => { if (shown && hintOn && hint != null) hintShown.current = true; else if (!shown && hintShown.current) DeviceHints.done(hintKey) }, [shown])
  const anyAvatar = hits.some(h => h.avatar != null)      // 5.16: een kolom met avatars zodra een treffer er een heeft (zoals Android)
  // de melding hoort bij de tekst waarvoor hij gold; verandert de tekst, dan verdwijnt hij
  const [errFor, setErrFor] = useState<{ text: string; msg: string } | null>(null)
  const err = errFor != null && errFor.text === query ? errFor.msg : null
  const options = hits.length + (showAdd ? 1 : 0)
  useEffect(() => { setMark(-1) }, [q])
  useEffect(() => { if (live === '') return; const t = setTimeout(() => setLive(''), 2500); return () => clearTimeout(t) }, [live])

  const after = (name: string | null) => {
    if (name == null) { setLive(tr('already_in_list')); input.current?.focus(); return }
    Feedback.haptic(); setQuery(''); setLive(tr('0_added', name)); input.current?.focus()
  }
  const add = (h: AddHit) => {
    if (h.inList) { if (onJump) { input.current?.blur(); onJump(h) } else setLive(tr('already_in_list')); return }
    after(onAdd(h))
  }
  const create = () => after(onCreate(q))
  const onEnter = () => {
    if (multi && importMode != null) {
      const e = runImport(importMode, query)
      if (e == null) { Feedback.haptic(); setQuery(''); input.current?.focus() } else { setErrFor({ text: query, msg: e }); setLive(e) }
      return
    }
    if (q === '') return
    if (mark >= 0 && mark < hits.length) { add(hits[mark]); return }
    if (mark === hits.length && showAdd) { create(); return }
    const first = hits.find(h => !h.inList)
    if (first) add(first); else if (showAdd) create(); else { setLive(tr('already_in_list')); input.current?.focus() }
  }
  const optId = (i: number) => `${listId}-o${i}`

  return (
    <div class={'searchadd ' + variant} data-open={open}
      onKeyDown={e => {
        if (e.key === 'Escape' && q !== '') { e.preventDefault(); e.stopPropagation(); setQuery('') }
        else if (open && (e.key === 'ArrowDown' || e.key === 'ArrowUp') && options > 0) {
          e.preventDefault(); setMark(m => e.key === 'ArrowDown' ? (m + 1) % options : m <= 0 ? options - 1 : m - 1)
        }
      }}>
      {/* een te lange plaatshouder eindigt op "…" */}
      <style>{`[data-testid=${testId}] input { text-overflow: ellipsis; }`}</style>
      {/* 19 dec (Rik, versie 25): het veld weer naast de knoppen, met een korte plaatshouder */}
      <div class="row searchadd-row" style={{ alignItems: 'flex-start' }}>
        <TextField class="grow cfield" value={query} onValue={setQuery} max={importMode != null ? 20000 : 60} multiline={importMode != null} placeholder={placeholder} ariaLabel={placeholder}
          leading={leading} inputRef={input} clearable mic={placeholder} enterKey="done" onEnter={onEnter}
          onFocusChange={f => { setFocused(f); onFocusChange?.(f) }} focusMode="type" bg="var(--surface)" capitalize={capitalize} testId={testId}
          inputAttrs={{
            role: 'combobox', 'aria-expanded': open, 'aria-autocomplete': 'list', 'aria-controls': listId,
            'aria-activedescendant': open && mark >= 0 ? optId(mark) : undefined,
          } as Record<string, unknown>} />
        {icons}
      </div>
      {err != null && <div class="import-err" role="alert" data-testid="import-fout">{err}</div>}
      <div class="suggest" data-open={shown}>
        <div class="inner">
          <div class="suggest-box" data-testid={listId}>
            {shown && hint != null && hintOn && !DeviceHints.seen(hintKey) && <div class="suggest-hint" data-testid="zoek-uitleg">{hint}</div>}
            <div role="listbox" id={listId} aria-label={placeholder}>
              {open && hits.map((h, i) => (
                <div key={h.id} id={optId(i)} role="option" aria-selected={i === mark} aria-disabled={(h.inList && onJump == null) || undefined}
                  class={'suggest-row' + (i === mark ? ' marked' : '')} style={{ animationDelay: `${i * 40}ms` }} data-testid="treffer"
                  onPointerDown={e => e.preventDefault()} onClick={() => add(h)}>
                  {anyAvatar && <span class="suggest-av" aria-hidden="true">{h.avatar != null && <img src={h.avatar} alt="" width={36} height={36} loading="lazy" />}</span>}
                  <span class="grow" style={{ minWidth: 0 }}>
                    <span class="suggest-name"><Name name={h.name} query={q} /></span>
                    {h.sub != null && h.sub !== '' && <span class="suggest-sub">{h.sub}</span>}
                  </span>
                  {h.inList
                    ? <span class="suggest-at inlist"><span class="suggest-at-name" style={{ fontSize: 11.5 }}>{tr('in_list')}</span><span aria-hidden="true" class="suggest-check">✓</span></span>
                    : <button type="button" class="suggest-plus ring" tabIndex={-1} aria-label={tr('add_0', h.name)} data-testid="treffer-plus"
                        onClick={e => { e.stopPropagation(); add(h) }}>
                        <span aria-hidden="true"><svg width="14" height="14" viewBox="0 0 14 14"><path d="M1 7H13M7 1V13" /></svg></span>
                      </button>}
                </div>
              ))}
            </div>
            {open && showAdd && (
              <button type="button" id={optId(hits.length)} class={'suggest-add' + (mark === hits.length ? ' marked' : '')} tabIndex={-1}
                data-testid="toevoegen-rij" onPointerDown={e => e.preventDefault()} onClick={create}>
                <span aria-hidden="true" class="suggest-add-plus">+</span><span class="grow">{addRowLabel(q)}</span>
              </button>
            )}
          </div>
        </div>
      </div>
      <div role="status" aria-live="polite" class="sr">{live}</div>
    </div>
  )
}
