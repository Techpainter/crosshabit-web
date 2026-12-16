import { describe, expect, it, beforeEach } from 'vitest'
import { AppStore, IMPORT_UNDO_KEY } from '../state'
import { MemoryStore, Json } from './store'
import { Db } from './model'

/** 5.16 (audit W-01): een import is ongedaan te maken. */
describe('import ongedaan maken', () => {
  let store: MemoryStore
  beforeEach(() => { store = new MemoryStore(); AppStore.resetForTests(store, 'nl') })

  it('zet na undo de eigen habits en afvinkingen terug', () => {
    const d = AppStore.dbRaw; const h = d.createHabit('Eigen habit', null, new Set([1, 2, 3, 4, 5, 6, 7]), null); d.toggleCheck(h.id, '2026-12-10'); AppStore.save()
    const other = Db.seeded('en'); const file = JSON.stringify(Json.writeV2(other))
    expect(AppStore.importText(file)).toBe(true)
    expect(AppStore.dbRaw.habits.some(x => x.id === h.id)).toBe(false)
    expect(store.get(IMPORT_UNDO_KEY)).not.toBeNull()
    expect(AppStore.undoImport()).toBe(true)
    expect(AppStore.dbRaw.habits.some(x => x.id === h.id)).toBe(true)
    expect(AppStore.dbRaw.isChecked(h.id, '2026-12-10')).toBe(true)
    expect(store.get(IMPORT_UNDO_KEY)).toBeNull()
    expect(AppStore.undoImport()).toBe(false)
  })

  it('een mislukte import laat alles staan en maakt geen reserve', () => {
    expect(AppStore.importText('geen json')).toBe(false)
    expect(store.get(IMPORT_UNDO_KEY)).toBeNull()
  })

  it('de reserve verdwijnt bij de volgende start', () => {
    AppStore.importText(JSON.stringify(Json.writeV2(Db.seeded('en'))))
    expect(store.get(IMPORT_UNDO_KEY)).not.toBeNull()
    AppStore.resetForTests(store, 'nl')
    expect(store.get(IMPORT_UNDO_KEY)).toBeNull()
  })
})
