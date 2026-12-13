/**
 * 13 dec (2.4): blok "Avatar" bij het bewerken van een eigen persoon, direct boven "Achtergrond": cirkel van 64, status, uitleg en knoppen.
 * Na het kiezen van een foto: een venster met de foto in een cirkel (gecentreerd), te verschuiven (slepen of pijltjestoetsen) en te zoomen.
 * Niets wordt bewaard tot Bevestigen; Annuleren bewaart niets.
 */
import { useEffect, useRef, useState } from 'preact/hooks'
import { AppStore, Ui } from '../state'
import type { Person } from '../core/model'
import { tr } from '../core/i18n'
import { PHOTO_MAX_MB } from '../core/backgrounds'
import { Btn, Dialog, TextBtn } from '../ui'
import { personAvatar, initials } from '../ui/persona'

export interface PendingPhoto { blob: Blob | null; url: string | null }
export const AVATAR_PX = 512
const VIEW = 240

export function AvatarRow({ person, pending, setPending }: { person: Person; pending: PendingPhoto | null; setPending: (v: PendingPhoto) => void }) {
  const name = person.name(AppStore.db.lang)
  const url = pending != null ? pending.url : personAvatar(person)
  const file = useRef<HTMLInputElement>(null); const [ask, setAsk] = useState(false); const [crop, setCrop] = useState<string | null>(null)
  const pick = () => file.current?.click()
  const chosen = (f: File | undefined) => {
    if (!f) return
    if (f.size > PHOTO_MAX_MB * 1024 * 1024) { void Ui.toast(tr('person_background_too_big_0', String(PHOTO_MAX_MB))); return }
    setCrop(URL.createObjectURL(f))
  }
  return (
    <div class="bgrow" data-testid="avatar-rij">
      <div class="bgrow-label">{tr('person_avatar_row')}</div>
      <div class="row" style={{ alignItems: 'flex-start', gap: 12 }}>
        <button type="button" class="avthumb" aria-label={tr('person_avatar_thumb_description_0', name)} onClick={pick} data-testid="avatar-miniatuur">
          {url != null ? <img src={url} alt="" /> : <span class="bgthumb-none">{tr('person_avatar_status_none')}</span>}
        </button>
        <div class="grow" style={{ minWidth: 0 }}>
          <div class="bgrow-status" data-testid="avatar-status">{url != null ? tr('person_background_status_own') : tr('person_avatar_status_none')}</div>
          <div class="bgrow-hint">{tr('person_avatar_hint')}</div>
          <div class="row" style={{ gap: 8, marginTop: 6, flexWrap: 'wrap' }}>
            <Btn text={url != null ? tr('person_background_change') : tr('person_background_pick')} onClick={pick} testId="avatar-kies" />
            {url != null && <Btn text={tr('person_background_delete')} onClick={() => setAsk(true)} testId="avatar-verwijder" />}
          </div>
        </div>
      </div>
      <input ref={file} type="file" accept="image/*" hidden data-testid="avatar-bestand"
        onChange={e => { const el = e.currentTarget as HTMLInputElement; chosen(el.files?.[0]); el.value = '' }} />
      {ask && (
        <Dialog onDismiss={() => setAsk(false)} testId="avatar-vraag"
          buttons={<><TextBtn text={tr('cancel')} onClick={() => setAsk(false)} /><TextBtn text={tr('person_background_delete')} onClick={() => { setAsk(false); setPending({ blob: null, url: null }) }} /></>}>
          {tr('person_avatar_removed_confirm')}
        </Dialog>
      )}
      {crop != null && (
        <AvatarCropper src={crop} name={name}
          onCancel={() => { URL.revokeObjectURL(crop); setCrop(null) }}
          onDone={blob => { URL.revokeObjectURL(crop); setCrop(null); if (blob) setPending({ blob, url: URL.createObjectURL(blob) }); else void Ui.toast(tr('person_background_unreadable')) }} />
      )}
    </div>
  )
}

/** Kleine ronde avatar (of de initialen) voor de kop van de persoon-kaart. */
export function AvatarCircle({ url, name, size }: { url: string | null; name: string; size: number }) {
  return url != null
    ? <img src={url} alt="" width={size} height={size} style={{ width: size, height: size, borderRadius: '50%', objectFit: 'cover', display: 'block' }} />
    : <span class="persona-initials" style={{ width: size, height: size, borderRadius: '50%', fontSize: size * 0.36 }}>{initials(name)}</span>
}

/** Bijsnijden: de foto vult de cirkel; slepen of pijltjes verschuift, de schuif (of het muiswiel) zoomt. */
function AvatarCropper({ src, name, onCancel, onDone }: { src: string; name: string; onCancel: () => void; onDone: (b: Blob | null) => void }) {
  const [img, setImg] = useState<HTMLImageElement | null>(null); const [bad, setBad] = useState(false)
  const [zoom, setZoom] = useState(1); const [off, setOff] = useState({ x: 0, y: 0 })
  useEffect(() => { const i = new Image(); i.onload = () => setImg(i); i.onerror = () => setBad(true); i.src = src }, [src])
  useEffect(() => { if (bad) onDone(null) }, [bad])
  const base = img ? VIEW / Math.min(img.naturalWidth, img.naturalHeight) : 1
  const s = base * zoom
  const clamp = (o: { x: number; y: number }, sc: number = s) => {
    if (!img) return o
    const mx = Math.max(0, (img.naturalWidth * sc - VIEW) / 2), my = Math.max(0, (img.naturalHeight * sc - VIEW) / 2)
    return { x: Math.max(-mx, Math.min(mx, o.x)), y: Math.max(-my, Math.min(my, o.y)) }
  }
  const setZ = (z: number) => { const nz = Math.max(1, Math.min(4, z)); setZoom(nz); setOff(o => clamp(o, base * nz)) }
  const drag = useRef<{ x: number; y: number; ox: number; oy: number } | null>(null)
  const save = () => {
    if (!img) return
    const c = document.createElement('canvas'); c.width = AVATAR_PX; c.height = AVATAR_PX
    const g = c.getContext('2d'); if (!g) { onDone(null); return }
    const size = VIEW / s; const cx = img.naturalWidth / 2 - off.x / s; const cy = img.naturalHeight / 2 - off.y / s
    g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, AVATAR_PX, AVATAR_PX)
    g.drawImage(img, cx - size / 2, cy - size / 2, size, size, 0, 0, AVATAR_PX, AVATAR_PX)
    c.toBlob(b => onDone(b), 'image/jpeg', 0.85)
  }
  return (
    <Dialog onDismiss={onCancel} testId="avatar-bijsnijden" title={tr('person_avatar_crop_title')}
      buttons={<><TextBtn text={tr('cancel')} onClick={onCancel} /><TextBtn text={tr('person_avatar_use')} onClick={save} testId="avatar-gebruiken" /></>}>
      <div class="avcrop" tabIndex={0} role="img" aria-label={tr('person_avatar_crop_description_0', name)}
        onPointerDown={e => { (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); drag.current = { x: e.clientX, y: e.clientY, ox: off.x, oy: off.y } }}
        onPointerMove={e => { const d = drag.current; if (d) setOff(clamp({ x: d.ox + e.clientX - d.x, y: d.oy + e.clientY - d.y })) }}
        onPointerUp={() => { drag.current = null }} onPointerCancel={() => { drag.current = null }}
        onWheel={e => { e.preventDefault(); setZ(zoom * (e.deltaY < 0 ? 1.08 : 1 / 1.08)) }}
        onKeyDown={e => {
          const k = { ArrowLeft: [8, 0], ArrowRight: [-8, 0], ArrowUp: [0, 8], ArrowDown: [0, -8] }[e.key]
          if (k) { e.preventDefault(); setOff(o => clamp({ x: o.x + k[0], y: o.y + k[1] })) }
          if (e.key === '+' || e.key === '=') setZ(zoom + 0.1); if (e.key === '-') setZ(zoom - 0.1)
        }}>
        {img && <img src={src} alt="" draggable={false} style={{ width: img.naturalWidth * s, height: img.naturalHeight * s,
          transform: `translate(-50%, -50%) translate(${off.x}px, ${off.y}px)` }} />}
      </div>
      <label class="avzoom">
        <span>{tr('person_avatar_zoom')}</span>
        <input type="range" min={1} max={4} step={0.05} value={zoom} onInput={e => setZ(+(e.currentTarget as HTMLInputElement).value)} data-testid="avatar-zoom" />
      </label>
      <div class="bgrow-hint" style={{ textAlign: 'center' }}>{tr('person_avatar_crop_hint')}</div>
    </Dialog>
  )
}
