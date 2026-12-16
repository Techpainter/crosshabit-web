import { describe, expect, it } from 'vitest'
import nl from '../i18n/nl.json'
import en from '../i18n/en.json'
import de from '../i18n/de.json'
import fr from '../i18n/fr.json'
import es from '../i18n/es.json'

/** 5.16 (audit W-02): onder Exporteren staat dat eigen foto's niet in de back-up zitten, in alle talen en zonder gedachtestreepje. */
describe('melding over foto\'s bij exporteren', () => {
  it('staat in alle vijf talen', () => {
    for (const t of [nl, en, de, fr, es] as Record<string, string>[]) {
      expect(t.export_photos_note?.length ?? 0).toBeGreaterThan(20)
      expect(t.export_photos_note).not.toMatch(/[–—]/)
    }
  })
})

/** 5.16: de melding na het plakken gebruikt een dubbele punt, gelijk aan Android. */
describe('melding na plakken', () => {
  it('heeft geen gedachtestreepje en behoudt beide getallen', () => {
    for (const t of [nl, en, de, fr, es] as Record<string, string>[]) {
      expect(t.import_done).not.toMatch(/[–—]/)
      expect(t.import_done).toContain('{p}'); expect(t.import_done).toContain('{h}')
    }
  })
})
