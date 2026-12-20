/*
 * 19 dec (wens van Techpainter): opslag van geïmporteerde agenda-afspraken in deze browser (localStorage, los van de app-gegevens en niet in de export).
 */
import { signal } from '@preact/signals'
import { itemsOn, keepRelevant, parseIcs, type AgEvent, type AgItem } from '../core/agenda'

const KEY = 'crosshabit-agenda'
export const agendaVersion = signal(0)
interface Saved { at: number; events: AgEvent[] }
let cache: Saved | null | undefined

export const AgendaStore = {
  get(): Saved | null {
    void agendaVersion.value
    if (cache === undefined) { try { const r = localStorage.getItem(KEY); const v = r ? JSON.parse(r) as Saved : null; cache = v != null && Array.isArray(v.events) ? v : null } catch { cache = null } }
    return cache
  },
  /** Leest een agendabestand en bewaart wat nog kan voorkomen. Geeft het aantal afspraken, 0 = niets gevonden, -1 = opslaan lukt niet. */
  importText(text: string, today: string): number {
    const events = keepRelevant(parseIcs(text), today); if (events.length === 0) return 0
    const v: Saved = { at: Date.now(), events }
    try { localStorage.setItem(KEY, JSON.stringify(v)) } catch { return -1 }
    cache = v; agendaVersion.value++; return events.length
  },
  clear(): Saved | null {
    const old = AgendaStore.get(); try { localStorage.removeItem(KEY) } catch { /* geen opslag */ }
    cache = null; agendaVersion.value++; return old
  },
  restore(v: Saved): void { try { localStorage.setItem(KEY, JSON.stringify(v)) } catch { return } cache = v; agendaVersion.value++ },
  itemsOn(date: string): AgItem[] { const v = AgendaStore.get(); return v == null ? [] : itemsOn(v.events, date) },
}
