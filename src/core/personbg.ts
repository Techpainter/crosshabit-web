/*
 * 14 dec (D5): achtergronden met een eigen uitsnede, per eigenaar (persoon-id of "app") en per moment (Ochtend, Middag, Avond, Nacht).
 * De originele foto blijft bewaard (sleutel "bgsrc:<eigenaar>:<n>"); per moment alleen relatieve uitsneden (0 tot 1), voor telefoon
 * (staand 9:20) en computer (breed 16:9). Er wordt geen bijgesneden kopie opgeslagen: de weergave rekent de uitsnede uit.
 * Een oude eigen foto (sleutel = persoon-id, al staand 9:20) geldt voor alle vier momenten, met de hele foto als telefoonkader en
 * nog geen computerkader. Er wordt niets overschreven zolang de gebruiker niets bewaart.
 */
import { Photos, photoVersion } from './photos'

export interface Crop { x: number; y: number; zoom: number }
export interface BgSlot { moment: number; bron: string; telefoon: Crop; computer: Crop | null }
export interface BgSet { v: 1; slots: (BgSlot | null)[] }

export const PHONE_RATIO = 9 / 20
export const WIDE_RATIO = 16 / 9
export const ZOOM_MIN = 1
export const ZOOM_MAX = 3
/** Onder deze breedte (px) een waarschuwing: de foto wordt wel bewaard. */
export const MIN_SHARP_W = 1080
/** Vanaf deze schermbreedte kies je ook het computerkader. */
export const WIDE_FROM = 768
export const CENTER: Crop = { x: 0.5, y: 0.5, zoom: 1 }
export const MOMENTS = 4

/** Grootte van het kader als deel van de foto (0 tot 1). Zoom 1 = het grootste kader met deze verhouding dat binnen de foto past. */
export function frameSize(w: number, h: number, ratio: number, zoom: number): { fw: number; fh: number } {
  const z = Math.max(ZOOM_MIN, Math.min(ZOOM_MAX, zoom || 1))
  return w / h > ratio ? { fw: (ratio * h / w) / z, fh: 1 / z } : { fw: 1 / z, fh: (w / ratio / h) / z }
}
/** Midden en zoom zo bijstellen dat het kader binnen de foto blijft. */
export function clampCrop(c: Crop, w: number, h: number, ratio: number): Crop {
  const zoom = Math.max(ZOOM_MIN, Math.min(ZOOM_MAX, c.zoom || 1))
  const { fw, fh } = frameSize(w, h, ratio, zoom)
  const cl = (v: number, half: number) => Math.max(half, Math.min(1 - half, Number.isFinite(v) ? v : 0.5))
  return { x: cl(c.x, fw / 2), y: cl(c.y, fh / 2), zoom }
}
/** Het kader in pixels van de foto. */
export function cropPx(c: Crop, w: number, h: number, ratio: number): { sx: number; sy: number; sw: number; sh: number } {
  const k = clampCrop(c, w, h, ratio); const { fw, fh } = frameSize(w, h, ratio, k.zoom)
  return { sx: (k.x - fw / 2) * w, sy: (k.y - fh / 2) * h, sw: fw * w, sh: fh * h }
}
/** Computer of telefoon voor dit scherm: breed (vanaf 768 px) en liggend = computer. */
export function isWide(w: number, h: number): boolean { return w >= WIDE_FROM && w > h }
/** De uitsnede voor dit scherm; zonder gekozen computerkader het midden. */
export function slotCrop(s: BgSlot, wide: boolean): Crop { return wide ? s.computer ?? CENTER : s.telefoon }

export const metaKey = (owner: string) => 'bgmeta:' + owner
export const srcPrefix = (owner: string) => `bgsrc:${owner}:`
export function newSrcKey(owner: string): string { return srcPrefix(owner) + Date.now().toString(36) + Math.random().toString(36).slice(2, 6) }

/** De achtergronden van [owner]; met [legacyKey] ook een oude losse foto. null = geen. */
export function bgSetOf(owner: string, legacyKey: string | null = null): BgSet | null {
  const m = Photos.meta<BgSet>(metaKey(owner))
  if (m != null && Array.isArray(m.slots) && m.slots.some(x => x != null)) return m
  if (legacyKey != null && Photos.has(legacyKey)) return { v: 1, slots: Array.from({ length: MOMENTS }, (_, i) => ({ moment: i, bron: legacyKey, telefoon: CENTER, computer: null })) }
  return null
}

/** Bewaren: nieuwe bronnen erin, de uitsneden bewaren, bronnen die niemand meer gebruikt weg. [set] null of leeg = alles weg. */
export async function saveBgSet(owner: string, set: BgSet | null, blobs: Map<string, Blob>, legacyKey: string | null = null): Promise<void> {
  const used = new Set((set?.slots ?? []).filter((x): x is BgSlot => x != null).map(x => x.bron))
  for (const [k, b] of blobs) if (used.has(k)) await Photos.put(k, b)
  if (used.size === 0) await Photos.removeMeta(metaKey(owner)); else await Photos.putMeta(metaKey(owner), set)
  for (const k of Photos.keys(srcPrefix(owner))) if (!used.has(k)) await Photos.remove(k)
  if (legacyKey != null && !used.has(legacyKey) && Photos.has(legacyKey)) await Photos.remove(legacyKey)
}
/** Alles van [owner] weg (bij het definitief verwijderen van een persoon). */
export async function removeBgSet(owner: string, legacyKey: string | null = null): Promise<void> { await saveBgSet(owner, null, new Map(), legacyKey) }

/* ---------------- weergave ---------------- */

const sizes = new Map<string, { w: number; h: number } | 'busy'>()
/** Afmetingen van een foto-URL (na laden); null zolang onbekend. */
export function imageSize(url: string | null): { w: number; h: number } | null {
  if (url == null) return null
  void photoVersion.value
  const s = sizes.get(url)
  if (s != null && s !== 'busy') return s
  if (s == null && typeof Image !== 'undefined') {
    sizes.set(url, 'busy'); const img = new Image()
    img.onload = () => { sizes.set(url, { w: img.naturalWidth, h: img.naturalHeight }); photoVersion.value++ }
    img.onerror = () => sizes.delete(url)
    img.src = url
  }
  return null
}

const rendered = new Map<string, string | 'busy'>()
/**
 * De uitsnede als afbeelding om te tonen (alleen in het geheugen, niet opgeslagen); null zolang hij wordt gemaakt.
 * [maxW]: breedste uitvoer in pixels.
 */
export function renderedCrop(bron: string, crop: Crop, ratio: number, maxW: number): string | null {
  const url = Photos.url(bron); const size = imageSize(url)
  if (url == null || size == null) return null
  const k = clampCrop(crop, size.w, size.h, ratio)
  const key = [bron, url, k.x.toFixed(4), k.y.toFixed(4), k.zoom.toFixed(3), ratio.toFixed(4), maxW].join('|')
  const have = rendered.get(key)
  if (have != null) return have === 'busy' ? null : have
  rendered.set(key, 'busy')
  const img = new Image()
  img.onload = () => {
    const { sx, sy, sw, sh } = cropPx(k, img.naturalWidth, img.naturalHeight, ratio)
    const ow = Math.max(1, Math.round(Math.min(maxW, sw))); const oh = Math.max(1, Math.round(ow * sh / sw))
    const c = document.createElement('canvas'); c.width = ow; c.height = oh
    const g = c.getContext('2d'); if (!g) { rendered.delete(key); return }
    g.drawImage(img, sx, sy, sw, sh, 0, 0, ow, oh)
    c.toBlob(b => { if (b) { rendered.set(key, URL.createObjectURL(b)); photoVersion.value++ } else rendered.delete(key) }, 'image/jpeg', 0.86)
  }
  img.onerror = () => rendered.delete(key)
  img.src = url
  return null
}

/** De achtergrond van [owner] voor dit moment en dit scherm, of null. */
export function ownBg(owner: string, moment: number, w: number, h: number, legacyKey: string | null = null): string | null {
  const set = bgSetOf(owner, legacyKey); const s = set?.slots[moment]; if (s == null) return null
  const wide = isWide(w, h)
  return renderedCrop(s.bron, slotCrop(s, wide), wide ? WIDE_RATIO : PHONE_RATIO, wide ? 2560 : 1080)
}

/** CSS-achtergrond die een uitsnede toont in een vak van [boxW] breed (voor voorbeelden en miniaturen; geen canvas nodig). */
export function cropStyle(url: string, size: { w: number; h: number }, crop: Crop, ratio: number, boxW: number): Record<string, string> {
  const k = clampCrop(crop, size.w, size.h, ratio); const { fw, fh } = frameSize(size.w, size.h, ratio, k.zoom)
  const boxH = boxW / ratio; const sc = boxW / (fw * size.w)
  const left = -(k.x - fw / 2) * size.w * sc; const top = -(k.y - fh / 2) * size.h * sc
  void boxH
  return { backgroundImage: `url("${url}")`, backgroundSize: `${size.w * sc}px ${size.h * sc}px`, backgroundPosition: `${left}px ${top}px`, backgroundRepeat: 'no-repeat' }
}
