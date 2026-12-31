/*
 * 14 dec (D5): vier optionele achtergronden (Ochtend, Middag, Avond, Nacht) bij het bewerken van een eigen persoon, en één
 * achtergrond voor de app in Instellingen. Een vakje kiezen opent na de foto de bijsnijdstap; "Eén foto voor alle momenten" vult
 * alle vier met dezelfde bron (elk vakje houdt daarna zijn eigen kader). Op een computer kun je een bestand op een vakje slepen.
 * Wijzigingen staan in een concept ([BgDraft]) tot de gebruiker bewaart.
 */
import { useState } from 'preact/hooks'
import { Ui } from '../state'
import { tr } from '../core/i18n'
import { PHOTO_MAX_MB } from '../core/backgrounds'
import { Photos } from '../core/photos'
import {
  CENTER, MOMENTS, PHONE_RATIO, bgSetOf, cropStyle, imageSize, newSrcKey, saveBgSet, type BgSet, type BgSlot,
} from '../core/personbg'
import { CropLayer, type CropPair } from '../ui/cropper'

export interface BgDraft { set: BgSet | null; blobs: Map<string, Blob>; urls: Map<string, string>
  /** 31 dec: bij een bekend persoon: meegeleverde foto in dit vakje weggehaald (true) of teruggezet (false) */
  hidden?: Record<number, boolean> }
/** 31 dec (gelijk aan Android): de meegeleverde foto's van een bekend persoon in de vakjes. */
export interface FamousSlots { key: string; count: number; thumb: (k: number) => string | null; isHidden: (k: number) => boolean }

export function emptyDraft(owner: string, legacyKey: string | null): BgDraft {
  const cur = bgSetOf(owner, legacyKey)
  return { set: cur == null ? null : { v: 1, slots: cur.slots.map(s => (s == null ? null : { ...s })) }, blobs: new Map(), urls: new Map() }
}
export function draftUrl(d: BgDraft, bron: string): string | null { return d.urls.get(bron) ?? Photos.url(bron) }
export async function saveDraft(owner: string, d: BgDraft, legacyKey: string | null): Promise<void> {
  await saveBgSet(owner, d.set, d.blobs, legacyKey)
  for (const u of d.urls.values()) URL.revokeObjectURL(u)
}
export function dropDraft(d: BgDraft | null): void { if (d) for (const u of d.urls.values()) URL.revokeObjectURL(u) }

/** Een gekozen bestand lezen: afmetingen, of null (te groot of onleesbaar; dan een melding). */
async function readFile(f: File): Promise<{ url: string; w: number; h: number } | null> {
  if (f.size > PHOTO_MAX_MB * 1024 * 1024) { void Ui.toast(tr('person_background_too_big_0', String(PHOTO_MAX_MB))); return null }
  const url = URL.createObjectURL(f)
  const size = await new Promise<{ w: number; h: number } | null>(res => { const im = new Image(); im.onload = () => res({ w: im.naturalWidth, h: im.naturalHeight }); im.onerror = () => res(null); im.src = url })
  if (size == null || size.w === 0) { URL.revokeObjectURL(url); void Ui.toast(tr('person_background_unreadable')); return null }
  return { url, ...size }
}

interface Editing { moments: number[]; bron: string; url: string; size: { w: number; h: number }; init: CropPair; fresh: File | null }

/**
 * Vakjes voor [moments] momenten (4 voor een persoon, 1 voor de app). [labels] per vakje. [onChange] krijgt het nieuwe concept.
 */
export function BgEditor({ owner, draft, onChange, labels, title, hint, testId, allLink = true, famous, nowSlot = null }: {
  owner: string; draft: BgDraft; onChange: (d: BgDraft) => void; labels: string[]; title: string; hint: string; testId: string; allLink?: boolean
  /** 31 dec: bij een bekend persoon de meegeleverde foto's in de vakjes */
  famous?: FamousSlots
  /** 31 dec: het vakje dat nu als achtergrond staat (je leeft vandaag als deze persoon): groene rand en "nu" */
  nowSlot?: number | null }) {
  const n = labels.length
  const [edit, setEdit] = useState<Editing | null>(null)
  const [dropAt, setDropAt] = useState<number | null>(null)
  const slots = draft.set?.slots ?? []
  const slotOf = (i: number): BgSlot | null => slots[i] ?? null

  const startFile = async (f: File, moments: number[]) => {
    const r = await readFile(f); if (!r) return
    const prev = moments.length === 1 ? slotOf(moments[0]) : null
    setEdit({ moments, bron: newSrcKey(owner), url: r.url, size: { w: r.w, h: r.h }, init: { telefoon: prev?.telefoon ?? CENTER, computer: null }, fresh: f })
  }
  const pick = (moments: number[]) => {
    const el = document.createElement('input'); el.type = 'file'; el.accept = 'image/*'
    el.onchange = () => { const f = el.files?.[0]; if (f) void startFile(f, moments) }
    el.click()
  }
  const openSlot = (i: number) => {
    const s = slotOf(i); if (s == null) { pick([i]); return }
    const url = draftUrl(draft, s.bron); const size = imageSize(url)
    if (url == null || size == null) return
    setEdit({ moments: [i], bron: s.bron, url, size, init: { telefoon: s.telefoon, computer: s.computer }, fresh: null })
  }
  const apply = (e: Editing, c: CropPair) => {
    const blobs = new Map(draft.blobs); const urls = new Map(draft.urls)
    if (e.fresh) { blobs.set(e.bron, e.fresh); urls.set(e.bron, e.url) }
    const next: (BgSlot | null)[] = Array.from({ length: Math.max(MOMENTS, n) }, (_, i) => slotOf(i))
    for (const m of e.moments) next[m] = { moment: m, bron: e.bron, telefoon: c.telefoon, computer: c.computer }
    onChange({ set: { v: 1, slots: next }, blobs, urls }); setEdit(null)
  }
  // 31 dec (gelijk aan Android): meegeleverde foto in vakje [k] (ook als hij weggehaald is), of null; en of hij nu getoond wordt
  const famAt = (k: number): string | null => (famous != null && k < famous.count ? famous.thumb(k) : null)
  const famHidden = (k: number): boolean => draft.hidden?.[k] ?? famous?.isHidden(k) ?? false
  const famShown = (k: number): boolean => slotOf(k) == null && famAt(k) != null && !famHidden(k)
  const withSlots = (next: (BgSlot | null)[], hidden?: Record<number, boolean>): BgDraft =>
    ({ ...draft, set: next.some(x => x != null) ? { v: 1, slots: next } : null, ...(hidden ? { hidden: { ...draft.hidden, ...hidden } } : {}) })
  const clear = (i: number) => {
    const next = Array.from({ length: Math.max(MOMENTS, n) }, (_, k) => (k === i ? null : slotOf(k)))
    // weg is weg: ook de meegeleverde foto komt niet terug in dit vakje
    onChange(withSlots(next, famAt(i) != null ? { [i]: true } : undefined))
  }
  const clearAll = () => {
    const hid: Record<number, boolean> = {}; for (let k = 0; k < n; k++) if (famAt(k) != null) hid[k] = true
    onChange(withSlots(Array.from({ length: Math.max(MOMENTS, n) }, () => null), hid))
  }
  // 31 dec: de meegeleverde foto's terugzetten (eigen foto's in die vakjes gaan dan weg)
  const canRestore = famous != null && labels.some((_, k) => famAt(k) != null && (famHidden(k) || slotOf(k) != null))
  const restore = () => {
    const hid: Record<number, boolean> = {}
    const next = Array.from({ length: Math.max(MOMENTS, n) }, (_, k) => { if (famAt(k) != null) { hid[k] = false; return null } return slotOf(k) })
    onChange(withSlots(next, hid))
  }
  const any = slots.some(x => x != null) || labels.some((_, k) => famShown(k))

  return (
    <div class="bged" data-testid={testId}>
      {n > 1 && <div class="bged-label">{title}</div>}
      {/* 21 dec (versie 27): bij één vak staan de titel en de uitleg ernaast in een klein tekstblok */}
      <div class={n === 1 ? 'bged-side' : undefined}>
      <div class="bged-grid" style={n === 1 ? { gridTemplateColumns: 'minmax(0, 96px)' } : undefined}>
        {labels.map((lbl, i) => {
          const s = slotOf(i); const url = s ? draftUrl(draft, s.bron) : null; const size = imageSize(url)
          const style = url != null && size != null && s != null ? cropStyle(url, size, s.telefoon, PHONE_RATIO, 80) : undefined
          const fam = s == null && famShown(i) ? famAt(i) : null
          const isNow = nowSlot === i && (s != null || fam != null)
          return (
            <div key={i} class={'bged-tile' + (dropAt === i ? ' drop' : '') + (isNow ? ' now' : '')}
              onDragOver={e => { if (e.dataTransfer?.types.includes('Files')) { e.preventDefault(); setDropAt(i) } }}
              onDragLeave={() => setDropAt(null)}
              onDrop={e => { e.preventDefault(); setDropAt(null); const f = e.dataTransfer?.files?.[0]; if (f) void startFile(f, [i]) }}>
              <button type="button" class="bged-tile" data-testid="achtergrond-vak" aria-label={s ? tr('bg_slot_edit_0', lbl) : tr('bg_slot_pick_0', lbl)} onClick={() => openSlot(i)}>
                <span class={'bged-img' + (s || fam ? ' full' : '')} style={style ? { ...style, backgroundSize: undefined, ...fitStyle(style) } : fam ? { backgroundImage: `url(${fam})`, backgroundSize: 'cover', backgroundPosition: 'center' } : undefined}>{s || fam ? '' : '+'}</span>
                <span class="bged-lbl">{isNow ? tr('daypart_now') : lbl}</span>
              </button>
              {(s || fam) && <button type="button" class="btn small" data-testid="achtergrond-vak-weg" aria-label={tr('bg_slot_remove_0', lbl)} onClick={() => clear(i)} style={{ minHeight: 36, padding: '4px 6px', fontSize: 12 }}>{tr('bg_slot_remove')}</button>}
            </div>
          )
        })}
      </div>
      <div class="bged-links">
        {/* 30 dec (wens van Techpainter): de knoppen onder elkaar, allemaal even breed, de tekst in het midden */}
        {allLink && n > 1 && <button type="button" class="bged-link" data-testid="een-foto-alle" onClick={() => pick(labels.map((_, i) => i))}>{tr('bg_one_for_all')}</button>}
        {any && n > 1 && <button type="button" class="bged-link" data-testid="achtergronden-weg" onClick={clearAll}>{tr('bg_remove_all')}</button>}
        {canRestore && <button type="button" class="bged-link" data-testid="achtergrond-terug" onClick={restore}>{tr('bg_restore_famous')}</button>}
      </div>
      {n === 1 && <div class="bged-side-text"><div class="bged-label">{title}</div><div class="bged-hint bged-hint-side">{hint}</div></div>}
      </div>
      {n > 1 && <div class="bged-hint">{hint}</div>}
      {edit && (
        <CropLayer url={edit.url} size={edit.size} init={edit.init} title={edit.moments.length > 1 ? tr('bg_one_for_all') : labels[edit.moments[0]]}
          onCancel={() => { if (edit.fresh) URL.revokeObjectURL(edit.url); setEdit(null) }}
          onUse={c => apply(edit, c)}
          onOther={f => { if (edit.fresh) URL.revokeObjectURL(edit.url); setEdit(null); void startFile(f, edit.moments) }} />
      )}
    </div>
  )
}

/** De miniatuur staat in een vak van onbekende breedte: de uitsnede in procenten zodat hij meeschaalt. */
function fitStyle(st: Record<string, string>): Record<string, string> {
  const [bw, bh] = st.backgroundSize.split(' ').map(parseFloat); const [px, py] = st.backgroundPosition.split(' ').map(parseFloat)
  const boxW = 80, boxH = 80 / PHONE_RATIO
  return {
    backgroundSize: `${(bw / boxW) * 100}% ${(bh / boxH) * 100}%`,
    backgroundPosition: `${bw === boxW ? 0 : (-px / (bw - boxW)) * 100}% ${bh === boxH ? 0 : (-py / (bh - boxH)) * 100}%`,
  }
}
