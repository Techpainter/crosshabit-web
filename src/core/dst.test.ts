/* Fase 4 (A-15, ook voor het web): zomertijd en wintertijd. In 2026 springt de klok in Europa op 29 maart van 02:00 naar 03:00
 * en op 25 oktober van 03:00 terug naar 02:00. In de Verenigde Staten gebeurt dat op 8 maart en 1 november. */
import { describe, expect, test } from 'vitest'
import { addDaysKey, dayKey, hmOf, weekday, zonedEpoch, HOUR } from './dates'
import { Db, slotEpoch } from './model'
import { itemsOn, parseIcs } from './agenda'

const AMS = 'Europe/Amsterdam', NY = 'America/New_York'
const iso = (ts: number) => new Date(ts).toISOString()
const ics = (lines: string[]) => ['BEGIN:VCALENDAR', 'VERSION:2.0', 'BEGIN:VEVENT', ...lines, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n')

describe('zomertijd (29 maart 2026, Amsterdam)', () => {
  test('een tijd in het gat schuift een uur op, zoals ZonedDateTime', () => {
    expect(iso(zonedEpoch('2026-03-29', '02:30', AMS))).toBe('2026-03-29T01:30:00.000Z')   // wordt 03:30 zomertijd
    expect(hmOf(zonedEpoch('2026-03-29', '02:30', AMS), AMS)).toBe('03:30')
    expect(iso(zonedEpoch('2026-03-29', '02:00', AMS))).toBe('2026-03-29T01:00:00.000Z')
  })
  test('tijden net voor en na het gat kloppen', () => {
    expect(iso(zonedEpoch('2026-03-29', '01:59', AMS))).toBe('2026-03-29T00:59:00.000Z')   // nog wintertijd (+1)
    expect(iso(zonedEpoch('2026-03-29', '03:00', AMS))).toBe('2026-03-29T01:00:00.000Z')   // zomertijd (+2)
    expect(iso(zonedEpoch('2026-03-29', '08:00', AMS))).toBe('2026-03-29T06:00:00.000Z')
  })
  test('de dag duurt 23 uur', () => {
    expect(zonedEpoch('2026-03-30', '00:00', AMS) - zonedEpoch('2026-03-29', '00:00', AMS)).toBe(23 * HOUR)
  })
  test('elke gewone tijd komt heel terug (heen en weer)', () => {
    for (const hm of ['00:00', '00:30', '01:59', '03:00', '07:15', '12:00', '23:59']) {
      const t = zonedEpoch('2026-03-29', hm, AMS)
      expect(hmOf(t, AMS)).toBe(hm); expect(dayKey(t, AMS)).toBe('2026-03-29')
    }
  })
})

describe('wintertijd (25 oktober 2026, Amsterdam)', () => {
  test('een dubbele tijd neemt het eerste moment', () => {
    expect(iso(zonedEpoch('2026-10-25', '02:30', AMS))).toBe('2026-10-25T00:30:00.000Z')   // 02:30 zomertijd, niet het uur erna
  })
  test('tijden voor en na de overlap kloppen', () => {
    expect(iso(zonedEpoch('2026-10-25', '01:30', AMS))).toBe('2026-10-24T23:30:00.000Z')
    expect(iso(zonedEpoch('2026-10-25', '03:00', AMS))).toBe('2026-10-25T02:00:00.000Z')   // wintertijd (+1)
  })
  test('de dag duurt 25 uur', () => {
    expect(zonedEpoch('2026-10-26', '00:00', AMS) - zonedEpoch('2026-10-25', '00:00', AMS)).toBe(25 * HOUR)
  })
  test('het tweede 02:30 hoort nog bij dezelfde dag', () => {
    const second = Date.UTC(2026, 9, 25, 1, 30)                                              // 02:30 wintertijd
    expect(dayKey(second, AMS)).toBe('2026-10-25'); expect(hmOf(second, AMS)).toBe('02:30')
  })
})

describe('datums zelf verschuiven niet', () => {
  test('dagen optellen en weekdagen over de wissels heen', () => {
    expect(addDaysKey('2026-03-28', 1)).toBe('2026-03-29'); expect(addDaysKey('2026-03-29', 1)).toBe('2026-03-30')
    expect(addDaysKey('2026-10-24', 2)).toBe('2026-10-26'); expect(addDaysKey('2026-03-30', -2)).toBe('2026-03-28')
    expect(weekday('2026-03-29')).toBe(7); expect(weekday('2026-10-25')).toBe(7)                // beide zondag
    expect(weekday('2026-03-30')).toBe(1); expect(weekday('2026-10-26')).toBe(1)
  })
  test('middernacht valt op de goede dag, voor en na de wissel', () => {
    expect(dayKey(zonedEpoch('2026-03-29', '00:00', AMS), AMS)).toBe('2026-03-29')
    expect(dayKey(zonedEpoch('2026-03-30', '00:00', AMS) - 1, AMS)).toBe('2026-03-29')
    expect(dayKey(zonedEpoch('2026-10-26', '00:00', AMS) - 1, AMS)).toBe('2026-10-25')
  })
})

describe('habits op de dag van de wissel', () => {
  test('een habit op zondag staat op beide wisseldagen in Dag', () => {
    const d = Db.seeded(); const h = d.createHabit('Lezen', '02:30', new Set([7]), null); d.setActive(h.id, true)
    expect(d.todayHabits('2026-03-29').some(x => x.id === h.id)).toBe(true)
    expect(d.todayHabits('2026-10-25').some(x => x.id === h.id)).toBe(true)
    expect(d.todayHabits('2026-03-30').some(x => x.id === h.id)).toBe(false)
  })
  test('een naar na middernacht geschoven tijd landt op de dag erna, ook als die nacht de klok verzet', () => {
    expect(iso(slotEpoch('2026-03-28', '23:30', '00:30', AMS))).toBe('2026-03-28T23:30:00.000Z')   // 29 maart 00:30 wintertijd
    expect(iso(slotEpoch('2026-10-24', '23:30', '00:30', AMS))).toBe('2026-10-24T22:30:00.000Z')   // 25 oktober 00:30 zomertijd
    expect(dayKey(slotEpoch('2026-03-28', '23:30', '01:30', AMS), AMS)).toBe('2026-03-29')
  })
})

describe('agenda (.ics) rond de wissels', () => {
  test('een afspraak met TZID houdt zijn wandkloktijd', () => {
    const e = parseIcs(ics(['UID:a', 'SUMMARY:Ontbijt', 'DTSTART;TZID=Europe/Amsterdam:20260329T090000', 'DTEND;TZID=Europe/Amsterdam:20260329T100000']))
    expect(itemsOn(e, '2026-03-29', AMS).map(x => [x.start, x.end])).toEqual([['09:00', '10:00']])
  })
  test('een UTC-afspraak verschuift mee met de klok', () => {
    const at = (d: string) => parseIcs(ics(['UID:u' + d, 'SUMMARY:Bellen', `DTSTART:${d}T080000Z`, `DTEND:${d}T083000Z`]))
    expect(itemsOn(at('20260328'), '2026-03-28', AMS)[0].start).toBe('09:00')
    expect(itemsOn(at('20260329'), '2026-03-29', AMS)[0].start).toBe('10:00')
    expect(itemsOn(at('20261025'), '2026-10-25', AMS)[0].start).toBe('09:00')
  })
  test('een wekelijkse afspraak blijft op dezelfde tijd over de wissel heen', () => {
    const e = parseIcs(ics(['UID:w', 'SUMMARY:Sporten', 'DTSTART;TZID=Europe/Amsterdam:20260322T190000', 'DTEND;TZID=Europe/Amsterdam:20260322T200000', 'RRULE:FREQ=WEEKLY']))
    for (const d of ['2026-03-22', '2026-03-29', '2026-04-05', '2026-10-18', '2026-10-25', '2026-11-01']) expect(itemsOn(e, d, AMS)[0]?.start).toBe('19:00')
  })
  test('een afspraak uit New York, gezien vanuit Amsterdam, in de weken dat de wissels niet samenvallen', () => {
    const e = parseIcs(ics(['UID:n', 'SUMMARY:Overleg', 'DTSTART;TZID=America/New_York:20260302T100000', 'DTEND;TZID=America/New_York:20260302T110000', 'RRULE:FREQ=WEEKLY']))
    expect(itemsOn(e, '2026-03-02', AMS)[0].start).toBe('16:00')   // beide wintertijd: 6 uur verschil
    expect(itemsOn(e, '2026-03-09', AMS)[0].start).toBe('15:00')   // New York al zomertijd: 5 uur
    expect(itemsOn(e, '2026-03-30', AMS)[0].start).toBe('16:00')   // beide zomertijd: weer 6 uur
    expect(itemsOn(e, '2026-03-09', NY)[0].start).toBe('10:00')
  })
})
