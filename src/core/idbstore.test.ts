/* W-03: opslag in IndexedDB met localStorage als reserve. */
import 'fake-indexeddb/auto'
import { IDBFactory } from 'fake-indexeddb'
import { afterEach, beforeEach, describe, expect, test } from 'vitest'
import { IdbStore, SeqBrowserStore, IDB_NAME, ownedKey } from './idbstore'
import { STORE_KEY, loadStored, writeStored } from './store'
import { Db } from './model'

/** Eenvoudige localStorage voor node, met een optionele limiet om "opslag vol" na te bootsen. */
class FakeLs {
  m = new Map<string, string>(); limit = Infinity
  get length() { return this.m.size }
  key(i: number) { return [...this.m.keys()][i] ?? null }
  getItem(k: string) { return this.m.get(k) ?? null }
  setItem(k: string, v: string) { if (v.length > this.limit) throw new Error('QuotaExceededError'); this.m.set(k, v) }
  removeItem(k: string) { this.m.delete(k) }
  clear() { this.m.clear() }
}
const g = globalThis as unknown as { localStorage?: FakeLs; indexedDB?: IDBFactory }
let ls: FakeLs
beforeEach(() => { ls = new FakeLs(); g.localStorage = ls; g.indexedDB = new IDBFactory() })
afterEach(() => { delete g.localStorage })

const open = () => IdbStore.open(STORE_KEY)
async function reopen(s: unknown): Promise<IdbStore> { await (s as IdbStore).flush(); return await open() as IdbStore }

describe('IndexedDB-opslag (W-03)', () => {
  test('werkt met IndexedDB en bewaart over een herstart heen', async () => {
    const s = await open(); expect(s).toBeInstanceOf(IdbStore)
    s.set(STORE_KEY, '{"a":1}'); s.set('crosshabit-reserve-x', 'r')
    const t = await reopen(s)
    expect(t.get(STORE_KEY)).toBe('{"a":1}'); expect(t.get('crosshabit-reserve-x')).toBe('r')
  })
  test('neemt de eerste keer de gegevens uit localStorage over en wist daar niets', async () => {
    ls.setItem(STORE_KEY, '{"oud":true}'); ls.setItem('crosshabit-voor-import', 'u'); ls.setItem('crosshabit-theme', 'dark')
    const s = await open()
    expect(s.get(STORE_KEY)).toBe('{"oud":true}'); expect(s.get('crosshabit-voor-import')).toBe('u')
    expect(s.get('crosshabit-theme')).toBeNull()                                   // losse instellingen blijven in localStorage
    expect(ls.getItem(STORE_KEY)).toBe('{"oud":true}')
    delete g.localStorage                                                          // ook zonder localStorage staat het nu in IndexedDB
    const t = await open(); expect(t.get(STORE_KEY)).toBe('{"oud":true}')
  })
  test('elke opslag staat ook als reserve in localStorage', async () => {
    const s = await open(); s.set(STORE_KEY, 'x1')
    expect(ls.getItem(STORE_KEY)).toBe('x1'); expect(Number(ls.getItem(STORE_KEY + '-volgnummer'))).toBeGreaterThan(0)
  })
  test('sloot het venster voor IndexedDB klaar was, dan wint de nieuwere reserve', async () => {
    const s = await open(); s.set(STORE_KEY, 'oud'); await (s as IdbStore).flush()
    // nieuwere opslag die alleen localStorage haalde
    ls.setItem(STORE_KEY, 'nieuw'); ls.setItem(STORE_KEY + '-volgnummer', String(Date.now() + 60_000))
    const t = await open(); expect(t.get(STORE_KEY)).toBe('nieuw')
  })
  test('een oudere reserve overschrijft IndexedDB niet', async () => {
    const s = await open(); s.set(STORE_KEY, 'goed'); await (s as IdbStore).flush()
    ls.setItem(STORE_KEY, 'oud'); ls.setItem(STORE_KEY + '-volgnummer', '5')
    const t = await open(); expect(t.get(STORE_KEY)).toBe('goed')
  })
  test('past de reserve niet meer in localStorage, dan gaat de oude reserve weg en blijft IndexedDB werken', async () => {
    const s = await open(); s.set(STORE_KEY, 'klein'); ls.limit = 10
    const big = 'x'.repeat(50)
    expect(s.set(STORE_KEY, big)).toBe(true)
    expect(ls.getItem(STORE_KEY)).toBeNull(); expect(ls.getItem(STORE_KEY + '-volgnummer')).toBeNull()
    const t = await reopen(s); expect(t.get(STORE_KEY)).toBe(big)
  })
  test('verwijderen haalt de sleutel uit beide', async () => {
    const s = await open(); s.set('crosshabit-voor-import', 'u'); await (s as IdbStore).flush()
    s.remove('crosshabit-voor-import'); expect(ls.getItem('crosshabit-voor-import')).toBeNull()
    const t = await reopen(s); expect(t.get('crosshabit-voor-import')).toBeNull()
  })
  test('alleen de laatste waarde per sleutel wordt weggeschreven', async () => {
    const s = await open() as IdbStore
    for (let i = 0; i < 50; i++) s.set(STORE_KEY, 'v' + i)
    const t = await reopen(s); expect(t.get(STORE_KEY)).toBe('v49')
  })
  test('zonder IndexedDB gewoon localStorage, met volgnummer', async () => {
    delete g.indexedDB
    const s = await open(); expect(s).toBeInstanceOf(SeqBrowserStore)
    s.set(STORE_KEY, 'ls'); expect(ls.getItem(STORE_KEY)).toBe('ls'); expect(ls.getItem(STORE_KEY + '-volgnummer')).not.toBeNull()
  })
  test('een volledige Db gaat heen en terug', async () => {
    const d = Db.seeded(); const h = d.createHabit('Lezen', '07:00', new Set([1, 2, 3]), null); d.setActive(h.id, true)
    const s = await open(); expect(writeStored(s, d)).toBe(true)
    const t = await reopen(s); const back = loadStored(t)
    expect(back.problem).toBeNull(); expect(back.db?.habit(h.id)?.name('nl')).toBe('Lezen')
  })
  test('alleen de sleutels van de gegevens horen erbij', () => {
    expect(ownedKey('crosshabit', STORE_KEY)).toBe(true); expect(ownedKey('crosshabit-reserve-2026', STORE_KEY)).toBe(true)
    expect(ownedKey('crosshabit-voor-import', STORE_KEY)).toBe(true); expect(ownedKey('crosshabit-theme', STORE_KEY)).toBe(false)
    expect(ownedKey('crosshabit-agenda', STORE_KEY)).toBe(false); expect(IDB_NAME).toBe('crosshabit-data')
  })
})

test('een met de hand aangepaste reserve (zelfde volgnummer, andere inhoud) wint', async () => {
  const s = await open(); s.set(STORE_KEY, 'app'); await (s as IdbStore).flush()
  ls.setItem(STORE_KEY, 'hand')
  const t = await open(); expect(t.get(STORE_KEY)).toBe('hand')
})
