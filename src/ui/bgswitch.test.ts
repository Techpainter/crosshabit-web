import { describe, expect, it } from 'vitest'
import layer from './bglayer.tsx?raw'

/** 5.16: de achtergrondlaag kreeg tijdens het wisselen de klasse "switch" en daarmee de stijl van een schakelaar (wit rondje linksboven, ronde hoeken). */
describe('achtergrond tijdens het wisselen', () => {
  it('gebruikt een eigen klasse, niet die van de schakelaar', () => {
    expect(layer).toContain("' bgswitch'"); expect(layer).not.toContain("' switch'")
  })
})
