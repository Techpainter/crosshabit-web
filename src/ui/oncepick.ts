/*
 * 19 dec (specificatie van Techpainter): Once gekozen maar nog niet toegevoegd (blauw). Geldt alleen voor de dag waarop je hem koos en staat los van
 * het vaste schema; daarom niet in de app-gegevens of de export, maar apart in deze browser.
 */
import { signal } from '@preact/signals'

const KEY = 'crosshabit-once'
const picks = signal<Record<string, string>>(read())
function read(): Record<string, string> {
  try { const r = localStorage.getItem(KEY); const v = r ? JSON.parse(r) as unknown : null; return v != null && typeof v === 'object' ? v as Record<string, string> : {} } catch { return {} }
}

export const OncePick = {
  has(id: string, date: string): boolean { return picks.value[id] === date },
  set(id: string, date: string, on: boolean): void {
    const next: Record<string, string> = {}
    for (const [k, d] of Object.entries(picks.value)) if (d === date && k !== id) next[k] = d   // oude dagen vallen weg
    if (on) next[id] = date
    picks.value = next
    try { localStorage.setItem(KEY, JSON.stringify(next)) } catch { /* privémodus: alleen voor deze sessie */ }
  },
}
