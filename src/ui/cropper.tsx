/*
 * 14 dec (D5): de gebruiker kiest zelf het kader van een achtergrond. Telefoon: staand 9:20, altijd. Vanaf 768 px schermbreedte ook
 * de schakelaar "Telefoon | Computer" (breed 16:9, over dezelfde foto). Slepen verplaatst het kader, zoom 1 tot 3 (schuifje, muiswiel),
 * "Midden" zet het terug, "Andere foto" kiest een nieuw bestand. Toetsenbord: pijltjes 1 px, Shift 10 px, + en - zoomen.
 * Een klein voorbeeld per tabblad. Zolang het computerkader nooit is gekozen: de melding "Kies het deel voor breedbeeld".
 */
import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks'
import { tr } from '../core/i18n'
import {
  CENTER, MIN_SHARP_W, PHONE_RATIO, WIDE_FROM, WIDE_RATIO, ZOOM_MAX, ZOOM_MIN, clampCrop, cropStyle, frameSize, type Crop,
} from '../core/personbg'
import { Btn, Layer } from './basics'

export interface CropPair { telefoon: Crop; computer: Crop | null }

function useWidth(): number {
  const [w, setW] = useState(() => window.innerWidth)
  useEffect(() => { const on = () => setW(window.innerWidth); window.addEventListener('resize', on); return () => window.removeEventListener('resize', on) }, [])
  return w
}

export function CropLayer({ url, size, init, title, onUse, onCancel, onOther }: {
  url: string; size: { w: number; h: number }; init: CropPair; title: string
  onUse: (c: CropPair) => void; onCancel: () => void; onOther?: (f: File) => void }) {
  const width = useWidth(); const wideOk = width >= WIDE_FROM
  const [tab, setTab] = useState<'telefoon' | 'computer'>('telefoon')
  const [phone, setPhone] = useState<Crop>(() => clampCrop(init.telefoon, size.w, size.h, PHONE_RATIO))
  const [wide, setWide] = useState<Crop>(() => clampCrop(init.computer ?? CENTER, size.w, size.h, WIDE_RATIO))
  const [wideChosen, setWideChosen] = useState(init.computer != null)
  const onWide = tab === 'computer' && wideOk
  const ratio = onWide ? WIDE_RATIO : PHONE_RATIO
  const crop = onWide ? wide : phone
  const set = (c: Crop) => { const k = clampCrop(c, size.w, size.h, ratio); if (onWide) { setWide(k); setWideChosen(true) } else setPhone(k) }

  // weergave: de hele foto past in het vak; het kader ligt erover
  const stage = useRef<HTMLDivElement>(null); const [box, setBox] = useState({ w: 320, h: 360 })
  useLayoutEffect(() => {
    const el = stage.current; if (!el || typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(() => setBox({ w: el.clientWidth, h: el.clientHeight })); ro.observe(el); return () => ro.disconnect()
  }, [])
  const d = Math.min(box.w / size.w, box.h / size.h); const dw = size.w * d, dh = size.h * d
  const ox = (box.w - dw) / 2, oy = (box.h - dh) / 2
  const { fw, fh } = frameSize(size.w, size.h, ratio, crop.zoom)
  const fr = { left: ox + (crop.x - fw / 2) * dw, top: oy + (crop.y - fh / 2) * dh, width: fw * dw, height: fh * dh }

  const drag = useRef<{ id: number; x: number; y: number; c: Crop } | null>(null)
  const file = useRef<HTMLInputElement>(null)
  const nudge = (px: number, py: number) => set({ ...crop, x: crop.x + px / dw, y: crop.y + py / dh })
  const zoomBy = (f: number) => set({ ...crop, zoom: Math.max(ZOOM_MIN, Math.min(ZOOM_MAX, crop.zoom * f)) })
  const small = size.w < MIN_SHARP_W
  const pvW = onWide ? 160 : 72

  return (
    <Layer onClose={onCancel} class="croplayer">
      <div class="row crop-head">
        <button type="button" class="btn" onClick={onCancel} data-testid="uitsnede-annuleer">{tr('cancel')}</button>
        <div class="grow ellipsis crop-title">{title}</div>
        <button type="button" class="btn primary" data-testid="uitsnede-gebruik"
          onClick={() => onUse({ telefoon: phone, computer: wideChosen || onWide ? wide : init.computer })}>{tr('crop_use')}</button>
      </div>
      <div class="crop-body">
        {wideOk && (
          <div class="seg crop-tabs" role="tablist" aria-label={tr('crop_device')}>
            {(['telefoon', 'computer'] as const).map(t => (
              <button key={t} type="button" role="tab" aria-selected={tab === t} class={'seg-btn' + (tab === t ? ' on' : '')} data-testid={'uitsnede-' + t}
                onClick={() => setTab(t)}>{tr(t === 'telefoon' ? 'crop_phone' : 'crop_computer')}</button>
            ))}
          </div>
        )}
        {onWide && !wideChosen && <div class="crop-note" role="status" data-testid="uitsnede-breedbeeld-melding">{tr('crop_pick_wide')}</div>}
        <div ref={stage} class="crop-stage" tabIndex={0} role="group" aria-label={tr('crop_frame_desc')} data-testid="uitsnede-vak"
          onPointerDown={e => { (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY, c: crop } }}
          onPointerMove={e => { const g = drag.current; if (!g || g.id !== e.pointerId) return; set({ ...g.c, x: g.c.x + (e.clientX - g.x) / dw, y: g.c.y + (e.clientY - g.y) / dh }) }}
          onPointerUp={() => { drag.current = null }} onPointerCancel={() => { drag.current = null }}
          onWheel={e => { e.preventDefault(); zoomBy(Math.exp(-e.deltaY * 0.0015)) }}
          onKeyDown={e => {
            const st = e.shiftKey ? 10 : 1
            if (e.key === 'ArrowLeft') nudge(-st, 0); else if (e.key === 'ArrowRight') nudge(st, 0)
            else if (e.key === 'ArrowUp') nudge(0, -st); else if (e.key === 'ArrowDown') nudge(0, st)
            else if (e.key === '+' || e.key === '=') zoomBy(1.1); else if (e.key === '-' || e.key === '_') zoomBy(1 / 1.1)
            else return
            e.preventDefault()
          }}>
          <img src={url} alt="" draggable={false} style={{ left: ox, top: oy, width: dw, height: dh }} />
          <div class="crop-frame" style={fr} data-testid="uitsnede-kader" />
        </div>
        <div class="row crop-tools">
          <label class="crop-zoom grow">
            <span class="sr">{tr('crop_zoom')}</span>
            <input type="range" min={ZOOM_MIN} max={ZOOM_MAX} step={0.01} value={crop.zoom} aria-label={tr('crop_zoom')} data-testid="uitsnede-zoom"
              onInput={e => set({ ...crop, zoom: Number((e.currentTarget as HTMLInputElement).value) })} />
          </label>
          <Btn text={tr('crop_center')} onClick={() => set(CENTER)} testId="uitsnede-midden" />
          {onOther && <Btn text={tr('crop_other')} onClick={() => file.current?.click()} testId="uitsnede-andere" style={{ marginLeft: 6 }} />}
        </div>
        {small && <div class="crop-warn" role="status" data-testid="uitsnede-te-klein">{tr('crop_too_small')}</div>}
        <div class="row crop-preview-row">
          <span class="crop-preview" aria-hidden="true" data-testid="uitsnede-voorbeeld"
            style={{ width: pvW, height: pvW / ratio, ...cropStyle(url, size, crop, ratio, pvW) }} />
          <span class="crop-hint">{tr(onWide ? 'crop_hint_wide' : 'crop_hint_phone')}</span>
        </div>
      </div>
      {onOther && <input ref={file} type="file" accept="image/*" hidden onChange={e => { const el = e.currentTarget as HTMLInputElement; const f = el.files?.[0]; el.value = ''; if (f) onOther(f) }} />}
    </Layer>
  )
}
