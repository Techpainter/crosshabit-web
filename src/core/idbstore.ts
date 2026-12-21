/*
 * Fase 4 (W-03): de gegevens van de app in IndexedDB in plaats van alleen localStorage. IndexedDB heeft veel meer ruimte
 * (localStorage stopt rond 5 MB) en de browser ruimt het minder snel op.
 *
 * De app leest en schrijft synchroon (KeyValueStore). Daarom laadt IdbStore bij het starten alles in het geheugen en schrijft
 * hij daarna op de achtergrond weg; per sleutel telt alleen de laatste waarde. localStorage blijft een reservekopie:
 * - elke opslag gaat ook naar localStorage, met een volgnummer; past hij daar niet meer, dan gaat de oude kopie weg
 *   (een verouderde reserve mag nooit terugkomen);
 * - bij het starten wint de nieuwste van de twee (bijvoorbeeld als het venster sloot voordat IndexedDB klaar was); bij
 *   hetzelfde volgnummer maar een andere inhoud wint localStorage (iemand heeft de reserve met de hand aangepast);
 * - de eerste keer komen de gegevens uit localStorage over naar IndexedDB; daar wordt niets gewist;
 * - werkt IndexedDB niet (sommige privévensters), dan blijft alles zoals vroeger in localStorage.
 */
import { BrowserStore } from './store'
import type { KeyValueStore } from './store'

export const IDB_NAME = 'crosshabit-data'
const OS = 'kv'
/** Volgnummer van de laatste opslag, naast de waarde in localStorage. */
const SEQ_SUFFIX = '-volgnummer'
interface Rec { v: string; seq: number }

function ls(): Storage | null { try { return typeof localStorage !== 'undefined' ? localStorage : null } catch { return null } }
function lsGet(k: string): string | null { try { return ls()?.getItem(k) ?? null } catch { return null } }
function lsSet(k: string, v: string): boolean { try { const l = ls(); if (!l) return false; l.setItem(k, v); return true } catch { return false } }
function lsDel(k: string): void { try { ls()?.removeItem(k) } catch { /* niets */ } }

function openDb(): Promise<IDBDatabase | null> {
  return new Promise(resolve => {
    try {
      if (typeof indexedDB === 'undefined') { resolve(null); return }
      const r = indexedDB.open(IDB_NAME, 1)
      r.onupgradeneeded = () => { if (!r.result.objectStoreNames.contains(OS)) r.result.createObjectStore(OS) }
      r.onsuccess = () => resolve(r.result)
      r.onerror = () => resolve(null)
      r.onblocked = () => resolve(null)
    } catch { resolve(null) }
  })
}
function readAll(db: IDBDatabase): Promise<Map<string, Rec> | null> {
  return new Promise(resolve => {
    try {
      const out = new Map<string, Rec>()
      const t = db.transaction(OS, 'readonly'); const c = t.objectStore(OS).openCursor()
      c.onsuccess = () => {
        const cur = c.result; if (!cur) return
        const v = cur.value as Partial<Rec> | null
        if (v != null && typeof v.v === 'string') out.set(String(cur.key), { v: v.v, seq: typeof v.seq === 'number' ? v.seq : 0 })
        cur.continue()
      }
      t.oncomplete = () => resolve(out); t.onerror = () => resolve(null); t.onabort = () => resolve(null)
    } catch { resolve(null) }
  })
}

/** Welke sleutels in localStorage bij de gegevens horen (het hoofddocument, de reserve van een import en reservekopieën). */
export function ownedKey(k: string, main: string): boolean {
  return k === main || k.startsWith(main + '-reserve-') || k === main + '-voor-import'
}

/** Zonder IndexedDB: gewoon localStorage, maar met volgnummer, zodat later de nieuwste kopie herkend wordt. */
export class SeqBrowserStore extends BrowserStore {
  override set(key: string, value: string): boolean {
    const ok = super.set(key, value)
    if (ok) lsSet(key + SEQ_SUFFIX, String(Date.now())); else lsDel(key + SEQ_SUFFIX)
    return ok
  }
  override remove(key: string): void { super.remove(key); lsDel(key + SEQ_SUFFIX) }
}

export class IdbStore implements KeyValueStore {
  private readonly mem = new Map<string, string>()
  private readonly seqs = new Map<string, number>()
  private readonly queue = new Map<string, Rec | null>()
  private running: Promise<void> | null = null
  private failed = false

  private readonly db: IDBDatabase
  private readonly onError: () => void
  private constructor(db: IDBDatabase, onError: () => void) { this.db = db; this.onError = onError }

  /**
   * Opent de opslag en laadt alles. [main] is de sleutel van het hoofddocument. Lukt IndexedDB niet, dan komt er een
   * gewone BrowserStore terug (localStorage, zoals vroeger).
   */
  static async open(main: string, onError: () => void = () => { /* niets */ }): Promise<KeyValueStore> {
    const db = await openDb(); if (!db) return new SeqBrowserStore()
    const all = await readAll(db); if (!all) { db.close(); return new SeqBrowserStore() }
    const s = new IdbStore(db, onError)
    for (const [k, r] of all) { s.mem.set(k, r.v); s.seqs.set(k, r.seq) }
    // localStorage: overnemen wat ontbreekt of nieuwer is (eerste keer, of een opslag die IndexedDB niet meer haalde)
    const l = ls(); const keys: string[] = []
    try { if (l) for (let i = 0; i < l.length; i++) { const k = l.key(i); if (k != null && ownedKey(k, main)) keys.push(k) } } catch { /* niets */ }
    for (const k of keys) {
      const v = lsGet(k); if (v == null) continue
      const seq = Number(lsGet(k + SEQ_SUFFIX) ?? '0') || 0
      if (!all.has(k) || (seq >= (s.seqs.get(k) ?? 0) && v !== s.mem.get(k))) { s.mem.set(k, v); s.seqs.set(k, seq); s.queue.set(k, { v, seq }) }
    }
    await s.flush()
    return s
  }

  get(key: string): string | null { return this.mem.get(key) ?? null }

  set(key: string, value: string): boolean {
    const seq = Math.max(Date.now(), (this.seqs.get(key) ?? 0) + 1)
    this.mem.set(key, value); this.seqs.set(key, seq); this.queue.set(key, { v: value, seq })
    // reserve in localStorage; past hij niet, dan de oude reserve weg (nooit een verouderde kopie laten staan)
    if (!(lsSet(key + SEQ_SUFFIX, String(seq)) && lsSet(key, value))) { lsDel(key); lsDel(key + SEQ_SUFFIX) }
    void this.flush()
    return !this.failed
  }

  remove(key: string): void {
    this.mem.delete(key); this.seqs.delete(key); this.queue.set(key, null)
    lsDel(key); lsDel(key + SEQ_SUFFIX)
    void this.flush()
  }

  /** Schrijft wat klaarstaat weg; een volgende aanroep wacht tot de vorige klaar is. Voor tests en bij het sluiten van de pagina. */
  flush(): Promise<void> {
    if (this.running) return this.running.then(() => (this.queue.size ? this.flush() : undefined))
    if (this.queue.size === 0) return Promise.resolve()
    const batch = new Map(this.queue); this.queue.clear()
    this.running = new Promise<void>(resolve => {
      try {
        const t = this.db.transaction(OS, 'readwrite'); const st = t.objectStore(OS)
        for (const [k, r] of batch) { if (r == null) st.delete(k); else st.put(r, k) }
        t.oncomplete = () => { this.failed = false; resolve() }
        t.onerror = t.onabort = () => { this.fail(batch); resolve() }
      } catch { this.fail(batch); resolve() }
    }).finally(() => { this.running = null })
    return this.running
  }

  private fail(batch: Map<string, Rec | null>): void {
    // niet kwijtraken: wat niet lukte, gaat bij de volgende opslag opnieuw mee (tenzij er al een nieuwere waarde klaarstaat)
    for (const [k, r] of batch) if (!this.queue.has(k)) this.queue.set(k, r)
    if (!this.failed) { this.failed = true; this.onError() }
  }
}
