/*
 * 19 dec (versie 25): de kalenderknop naast sorteren klapt de dagknoppen bij alle habits open of dicht. Wordt per apparaat onthouden,
 * niet in de export. Een kaart die je zelf met het v-tje openklapt, gaat weer dicht als de lijst opnieuw opent.
 */
import { signal } from '@preact/signals'

const KEY = 'crosshabit-dagen-open'
function read(): boolean { try { return localStorage.getItem(KEY) === '1' } catch { return false } }
export const DaysOpen = {
  all: signal<boolean>(read()),
  /** Telt op bij elke tik op de kalenderknop, zodat ook kaarten die je zelf openklapte meegaan. */
  stamp: signal<number>(0),
  toggle(): void {
    const v = !this.all.value; this.all.value = v; this.stamp.value++
    try { localStorage.setItem(KEY, v ? '1' : '0') } catch { /* geen opslag */ }
  },
}
