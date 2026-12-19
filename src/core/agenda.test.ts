import { describe, expect, it } from 'vitest'
import { itemsOn, keepRelevant, parseIcs } from './agenda'

const ics = (body: string) => ['BEGIN:VCALENDAR', 'VERSION:2.0', body.trim(), 'END:VCALENDAR'].join('\r\n')
const ev = (lines: string[]) => ['BEGIN:VEVENT', ...lines, 'END:VEVENT'].join('\r\n')

describe('agenda (.ics) alleen lezen', () => {
  it('losse afspraak met TZID, omgezet naar de tijdzone van het toestel, met plaats', () => {
    const e = parseIcs(ics(ev(['UID:a', 'SUMMARY:Tandarts', 'LOCATION:Praktijk\\, Dorpsstraat 1', 'DTSTART;TZID=Europe/Amsterdam:20261219T140000', 'DTEND;TZID=Europe/Amsterdam:20261219T143000'])))
    expect(itemsOn(e, '2026-12-19', 'Europe/Amsterdam')).toEqual([{ key: 'a|2026-12-19|14:00', title: 'Tandarts', loc: 'Praktijk, Dorpsstraat 1', allDay: false, start: '14:00', end: '14:30' }])
    expect(itemsOn(e, '2026-12-19', 'Europe/London')[0].start).toBe('13:00')
    expect(itemsOn(e, '2026-12-20', 'Europe/Amsterdam')).toEqual([])
  })
  it('UTC-tijd en een regel die over twee regels doorloopt', () => {
    const e = parseIcs(ics(ev(['UID:b', 'SUMMARY:Lange', ' naam', 'DTSTART:20261219T230000Z', 'DURATION:PT1H'])))
    const it2 = itemsOn(e, '2026-12-20', 'Europe/Amsterdam')
    expect(it2[0].title).toBe('Langenaam'); expect(it2[0].start).toBe('00:00'); expect(itemsOn(e, '2026-12-19', 'Europe/Amsterdam')).toEqual([])
  })
  it('wekelijks op ma en wo, met een uitgezonderde dag en een verzette keer', () => {
    const e = parseIcs(ics([
      ev(['UID:c', 'SUMMARY:Sport', 'DTSTART:20261207T190000', 'DTEND:20261207T200000', 'RRULE:FREQ=WEEKLY;BYDAY=MO,WE', 'EXDATE:20261209T190000']),
      ev(['UID:c', 'SUMMARY:Sport (later)', 'RECURRENCE-ID:20261214T190000', 'DTSTART:20261214T203000', 'DTEND:20261214T213000']),
    ].join('\r\n')))
    expect(itemsOn(e, '2026-12-07', 'UTC').map(x => x.start)).toEqual(['19:00'])
    expect(itemsOn(e, '2026-12-09', 'UTC')).toEqual([])                    // uitgezonderd
    expect(itemsOn(e, '2026-12-16', 'UTC').map(x => x.start)).toEqual(['19:00'])
    expect(itemsOn(e, '2026-12-14', 'UTC').map(x => x.title + ' ' + x.start)).toEqual(['Sport (later) 20:30'])
    expect(itemsOn(e, '2026-12-08', 'UTC')).toEqual([])
  })
  it('COUNT, UNTIL, maandelijks op de tweede dinsdag en jaarlijks', () => {
    const e = parseIcs(ics([
      ev(['UID:d', 'SUMMARY:Drie keer', 'DTSTART:20261201T080000', 'RRULE:FREQ=DAILY;COUNT=3']),
      ev(['UID:e', 'SUMMARY:Tot en met', 'DTSTART:20261201T090000', 'RRULE:FREQ=DAILY;UNTIL=20261202T090000']),
      ev(['UID:f', 'SUMMARY:Overleg', 'DTSTART:20261208T100000', 'RRULE:FREQ=MONTHLY;BYDAY=2TU']),
      ev(['UID:g', 'SUMMARY:Verjaardag', 'DTSTART;VALUE=DATE:20001219', 'RRULE:FREQ=YEARLY']),
    ].join('\r\n')))
    expect(itemsOn(e, '2026-12-03', 'UTC').map(x => x.title)).toEqual(['Drie keer'])
    expect(itemsOn(e, '2026-12-04', 'UTC')).toEqual([])
    expect(itemsOn(e, '2026-12-02', 'UTC').map(x => x.title)).toEqual(['Drie keer', 'Tot en met'])
    expect(itemsOn(e, '2027-01-12', 'UTC').map(x => x.title)).toEqual(['Overleg'])   // tweede dinsdag van januari
    const bday = itemsOn(e, '2026-12-19', 'UTC'); expect(bday[0]).toMatchObject({ title: 'Verjaardag', allDay: true })
  })
  it('afgezegd valt weg; oude afspraken worden niet bewaard', () => {
    const e = parseIcs(ics([ev(['UID:h', 'SUMMARY:Weg', 'STATUS:CANCELLED', 'DTSTART:20261219T100000']), ev(['UID:i', 'SUMMARY:Oud', 'DTSTART:20250101T100000'])].join('\r\n')))
    expect(e.map(x => x.title)).toEqual(['Oud'])
    expect(keepRelevant(e, '2026-12-19')).toEqual([])
  })
})

describe('notities (versie 25)', () => {
  it('haalt vergaderlinks weg en houdt hoogstens twee regels', async () => {
    const { cleanNotes } = await import('./agenda')
    expect(cleanNotes('Neem de offerte mee.\nParkeren achter het station.\nDerde regel')).toBe('Neem de offerte mee.\nParkeren achter het station.')
    expect(cleanNotes('Join the meeting: https://teams.microsoft.com/l/abc\nMeeting ID: 123\nAgenda: begroting')).toBe('Agenda: begroting')
    expect(cleanNotes('')).toBe('')
  })
})
