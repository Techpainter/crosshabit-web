import { describe, expect, test } from 'vitest'
import { isMultiLine, parseHabitImport, parseHabitLine, parsePersonImport, planImport, scanHabitImport } from './habitimport'
import type { ParsedHabit } from './habitimport'

const H = (text: string, time?: string, days?: number[]): ParsedHabit => ({ text, ...(time ? { time } : {}), ...(days ? { days } : {}) })
const WD = [1, 2, 3, 4, 5]

describe('fixes v3 (45): gewoonten (26 gevallen uit de briefing)', () => {
  const cases: [string, ParsedHabit[]][] = [
    ['2. Meditate 07:15-07:30 daily', [H('Meditate', '07:15')]],
    ['- [ ] Drink water', [H('Drink water')]],
    ['**Run** 6:30pm Mon-Fri', [H('Run', '18:30', WD)]],
    ['🧘 Stretch 7am weekends', [H('Stretch', '07:00', [6, 7])]],
    ['Morning routine:', []],
    ['Call mom at 18:00 to chat', [H('Call mom at 18:00 to chat')]],
    ['Read in the evening', [H('Read in the evening')]],
    ['Journal; Walk 08:00. Stretch Sat, Sun', [H('Journal'), H('Walk', '08:00'), H('Stretch', undefined, [6, 7])]],
    ['Sun salutations', [H('Sun salutations')]],
    ['Mon, Wed, Fri: Gym 17:30', [H('Gym', '17:30', [1, 3, 5])]],
    ['Take vitamins at 8am', [H('Take vitamins', '08:00')]],
    ['Bedtime 12am', [H('Bedtime', '00:00')]],
    ['Gym Fri-Mon', [H('Gym', undefined, [1, 5, 6, 7])]],
    ['Walk in the sun', [H('Walk in the sun')]],
    ['Walk 7-8am', [H('Walk', '07:00')]],
    ['Call mom Sunday', [H('Call mom', undefined, [7])]],
    ['Meditate (07:15)', [H('Meditate', '07:15')]],
    ['07:00 - Wake up', [H('Wake up', '07:00')]],
    ['Hardlopen op maandag en donderdag', [H('Hardlopen', undefined, [1, 4])]],
    ['Lezen dagelijks 21:00', [H('Lezen', '21:00')]],
    ['Yoga werkdagen om 7:00', [H('Yoga', '07:00', WD)]],
    ['Wandelen elke zondag', [H('Wandelen', undefined, [7])]],
    ['Sporten maandag t/m vrijdag', [H('Sporten', undefined, WD)]],
    ['Weekend: lang ontbijt', [H('lang ontbijt', undefined, [6, 7])]],
    ['Do yoga', [H('Do yoga')]],
    ['Zo nodig rusten', [H('Zo nodig rusten')]],
  ]
  for (const [input, want] of cases) test(input, () => { expect(parseHabitImport(input)).toEqual(want) })
  test('extra: 12pm, 7.30 heel, losse sun na on, ma t/m vr met tot', () => {
    expect(parseHabitImport('Lunch 12pm')).toEqual([H('Lunch', '12:00')])
    expect(parseHabitImport('Run 7.30 km')).toEqual([H('Run 7.30 km')])
    expect(parseHabitImport('Walk on sun')).toEqual([H('Walk', undefined, [7])])
    expect(parseHabitImport('Werken maandag tot vrijdag')).toEqual([H('Werken', undefined, WD)])
    expect(parseHabitImport('Read 30 min 9pm Mon-Thu')).toEqual([H('Read 30 min', '21:00', [1, 2, 3, 4])])
  })
})

describe('fixes v3 (45): Habits-tab', () => {
  test('één regel wordt gesplitst, nooit overgeslagen', () => {
    expect(parseHabitLine('Call mom 18:00')).toEqual([H('Call mom', '18:00')])
    expect(parseHabitLine('Run 7am Mon-Fri')).toEqual([H('Run', '07:00', WD)])
    expect(parseHabitLine('Call mom at 18:00 to chat')).toEqual([H('Call mom at 18:00 to chat')])
    expect(parseHabitLine('Morning routine:')).toEqual([H('Morning routine:')])
  })
  test('kopjes (namen) worden overgeslagen en geteld', () => {
    for (const head of ['Benjamin Franklin:', '# Benjamin Franklin', 'Benjamin Franklin']) {
      const r = scanHabitImport(`${head}\n- Wake up 05:00\n- Read\n- Walk 16:00`)
      expect(r.habits.map(h => h.text), head).toEqual(['Wake up', 'Read', 'Walk']); expect(r.skipped, head).toBe(1)
    }
    const two = scanHabitImport('Benjamin Franklin:\n- A\n- B\n\nCharles Darwin:\n- C\n- D\n- E')
    expect(two.habits.length).toBe(5); expect(two.skipped).toBe(2)
    expect(scanHabitImport('Morning routine:\n').habits).toEqual([])
  })
  test('12 regels in volgorde', () => {
    const lines = Array.from({ length: 12 }, (_, i) => `Habit ${i + 1}`)
    expect(parseHabitImport(lines.join('\n')).map(h => h.text)).toEqual(lines)
  })
  test('meerdere regels herkennen', () => {
    expect(isMultiLine('call')).toBe(false); expect(isMultiLine('a\nb')).toBe(true); expect(isMultiLine('a\r\nb')).toBe(true)
  })
})

describe('fixes v3 (45): personen', () => {
  const P = (text: string) => { const r = parsePersonImport(text); if ('error' in r) return r; return r.persons }
  test('gevallen uit de briefing', () => {
    expect(P('Benjamin Franklin:\n- Wake up 05:00 daily\n- Evening review')).toEqual([{ name: 'Benjamin Franklin', habits: [H('Wake up', '05:00'), H('Evening review')] }])
    expect(P('# Franklin\n- Read\n## Darwin\n- Walk 16:00')).toEqual([{ name: 'Franklin', habits: [H('Read')] }, { name: 'Darwin', habits: [H('Walk', '16:00')] }])
    expect(P('**Charles Darwin**\n- **Meditate** 07:00\n- Walk')).toEqual([{ name: 'Charles Darwin', habits: [H('Meditate', '07:00'), H('Walk')] }])
    expect(P('1. Benjamin Franklin:\n1. Wake up 05:00\n2. Sleep 22:00\n2. Charles Darwin:\n1. Walk 16:00')).toEqual([
      { name: 'Benjamin Franklin', habits: [H('Wake up', '05:00'), H('Sleep', '22:00')] }, { name: 'Charles Darwin', habits: [H('Walk', '16:00')] }])
    expect(P('Benjamin Franklin\n- Wake up 05:00\n\nCharles Darwin\n- Walk 16:00')).toEqual([
      { name: 'Benjamin Franklin', habits: [H('Wake up', '05:00')] }, { name: 'Charles Darwin', habits: [H('Walk', '16:00')] }])
    expect(P('Benjamin Franklin\nWake up 05:00\nSleep 22:00')).toEqual([{ name: 'Benjamin Franklin', habits: [H('Wake up', '05:00'), H('Sleep', '22:00')] }])
    expect(P('- Wake up 05:00\n- Sleep 22:00')).toEqual({ error: 'name_required' })
    expect(P('Wake up 05:00\nSleep 22:00')).toEqual({ error: 'name_required' })
    expect(P('Benjamin Franklin:\n- Wake up 05:00\n- Read 21:00 Mon-Thu\n\nCharles Darwin:\n- Walk 16:00')).toEqual([
      { name: 'Benjamin Franklin', habits: [H('Wake up', '05:00'), H('Read', '21:00', [1, 2, 3, 4])] }, { name: 'Charles Darwin', habits: [H('Walk', '16:00')] }])
    expect(P('Intro\n# Kant:\n- Rise 05:00')).toEqual([{ name: 'Intro', habits: [] }, { name: 'Kant', habits: [H('Rise', '05:00')] }])
    expect(P('Leeg Persoon:\nAnder Persoon:\n- Lezen')).toEqual([{ name: 'Leeg Persoon', habits: [] }, { name: 'Ander Persoon', habits: [H('Lezen')] }])
  })
  test('samenvoegen met bestaande personen (P7)', () => {
    const r = P('Benjamin Franklin\n- Wake up 05:00\ncharles darwin \n- Walk 16:00') as { name: string; habits: ParsedHabit[] }[]
    expect(planImport(['Charles Darwin'], r)).toEqual([
      { action: 'create', name: 'Benjamin Franklin', habits: [H('Wake up', '05:00')] }, { action: 'append', name: 'Charles Darwin', habits: [H('Walk', '16:00')] }])
    expect(P('Kant:\n- Rise 05:00\nkant:\n- Walk 15:30')).toEqual([{ name: 'Kant', habits: [H('Rise', '05:00'), H('Walk', '15:30')] }])
  })
  test('meerregelig voorbeeld: volgorde blijft', () => {
    const t = 'Benjamin Franklin:\n1. **Wake up** 05:00\n2. Plan the day 05:30 daily\n- [x] Cold wash\n\n**Charles Darwin**\n• Walk 16:00 daily\n• Read 30 min 9pm Mon-Thu\n• Plan tomorrow; Tidy desk. Sun salutations'
    expect(P(t)).toEqual([
      { name: 'Benjamin Franklin', habits: [H('Wake up', '05:00'), H('Plan the day', '05:30'), H('Cold wash')] },
      { name: 'Charles Darwin', habits: [H('Walk', '16:00'), H('Read 30 min', '21:00', [1, 2, 3, 4]), H('Plan tomorrow'), H('Tidy desk'), H('Sun salutations')] },
    ])
  })
  test('lege tekst geeft niets', () => { expect(P('  \n ')).toEqual([]) })
})

/* ---------------- fixes v3 (45): toevoegen en ongedaan maken in het model ---------------- */
import { Db } from './model'

describe('import in het model', () => {
  test('habits: bovenaan Ongesorteerd in tekstvolgorde, met tijd en dagen, dubbele namen overgeslagen, ongedaan in één keer', () => {
    const d = Db.seeded(); const before = d.habits.length
    const rec = d.importHabits(parseHabitImport('- Lezen 21:00\n- Wandelen maandag t/m vrijdag\n- lezen'))
    expect(rec.habits.length).toBe(2)
    const lib = d.library(); const a = d.habit(rec.habits[0])!, b = d.habit(rec.habits[1])!
    expect(a.name(d.lang)).toBe('Lezen'); expect(a.times).toEqual(['21:00']); expect(a.inLibrary).toBe(true)
    expect(b.days.size).toBe(5)
    expect(lib.indexOf(a)).toBeLessThan(lib.indexOf(b))
    expect(a.created).toBeGreaterThan(b.created)
    d.undoImport(rec); expect(d.habits.length).toBe(before)
  })
  test('personen: nieuwe bovenaan in tekstvolgorde, bestaande krijgen gewoonten achteraan, alleen bij de persoon', () => {
    const d = Db.seeded(); const ex = d.persons[d.persons.length - 1]; const exName = ex.name(d.lang); const exCount = ex.habitIds.length
    const lib = d.library().length; const n = d.persons.length
    const text = `Anna\n- Rennen 07:00\n\nBert\n- Schaken\n\n${exName}\n- Iets nieuws`
    const parsed = parsePersonImport(text); if ('error' in parsed) throw new Error()
    const rec = d.importPersons(planImport(d.persons.map(p => p.name(d.lang)), parsed.persons))
    expect(d.persons[0].name(d.lang)).toBe('Anna'); expect(d.persons[1].name(d.lang)).toBe('Bert')
    expect(rec.persons.length).toBe(2); expect(rec.touched).toBe(1); expect(rec.habits.length).toBe(3)
    expect(ex.habitIds.length).toBe(exCount + 1)
    expect(d.library().length).toBe(lib)
    expect(d.habit(d.persons[0].habitIds[0])!.times).toEqual(['07:00'])
    d.undoImport(rec); expect(d.persons.length).toBe(n); expect(ex.habitIds.length).toBe(exCount)
  })
})
