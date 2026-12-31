/* 12-2026: inspiratiebibliotheek (brief punt 11) en doelen als motivatie: inhoud, planning, volgorde, migratie en opslag. */
import { describe, expect, test } from 'vitest'
import { ALL_DAYS, Db, Habit } from './model'
import { Json } from './store'
import { planLabel } from './labels'
import { HabitLinks } from './links'
import { LANG_KEYS } from './i18n'
import { PERSON_REC, PERSON_REC_1226, FAMOUS_DAYS, STD_HABITS, STD_HABIT_BY_KEY, STD_PEOPLE, STD_SORT_KEYS, stdHabit } from './content'
import { OLD_GOALS, OLD_PEOPLE_1226 } from './oldgoals'

/* eslint-disable @typescript-eslint/no-explicit-any */
const words = (s: string) => s.trim().split(/\s+/).length
const set = (...n: number[]) => new Set(n)
const A = [1, 2, 3, 4, 5, 6, 7]
const nlNames = (person: string) => STD_PEOPLE.find(p => p.key === person)!.habitKeys.map(k => STD_HABIT_BY_KEY[k].name.nl)

/** De habitlijsten uit de brief, in volgorde (Nederlands, zonder slotpunt). */
const BRIEF: Record<string, string[]> = {
  franklin: ['Kies één voornemen als leidraad voor je dag', 'Lees iets dat je kennis vergroot', 'Houd je inkomsten en uitgaven bij', 'Leg je spullen op hun plek',
    "Kijk 's avonds eerlijk terug op je dag", 'Houd een vaste bedtijd aan'],
  darwin: ['Werk in ongestoorde blokken met volledige aandacht', 'Maak een wandeling over een vertrouwde route', "Neem 's middags rust", "Speel 's avonds een spelletje met iemand"],
  kant: ['Sta op een vast tijdstip op', 'Begin de ochtend rustig met een kop thee', 'Maak een wandeling op een vast tijdstip'],
  murakami: ['Begin de ochtend met schrijven', 'Ga hardlopen of zwemmen', 'Luister aandachtig naar muziek', "Lees een paar pagina's literatuur", 'Ga op een vast tijdstip naar bed'],
  beethoven: ['Bereid je ochtendkoffie met aandacht', 'Begin vroeg met componeren', 'Noteer muzikale ideeën zodra ze opkomen', 'Speel piano en oefen je muziek',
    'Bestudeer een muziekpartituur', 'Maak een lange wandeling met een notitieboekje', 'Luister aandachtig naar een muziekstuk'],
  vangogh: ['Kijk bewust naar het licht en de kleuren buiten', 'Maak buiten een schets of schilderstudie', 'Draag een schetsboekje bij je', 'Schilder naar directe waarneming',
    'Maak voorbereidende studies voor een schilderij', 'Observeer bewust de kleuren om je heen', 'Bestudeer kunst van andere kunstenaars', 'Maak een tekening van mensen of landschappen',
    'Bekijk je werk en noteer verbeterpunten', 'Schrijf een oprechte brief aan iemand die je dierbaar is', 'Schrijf of teken wat je die dag heeft geraakt',
    'Bewaar een bijzonder idee voor je volgende schilderij'],
  monet: ['Verzorg je tuin en planten', 'Loop door je tuin en observeer wat veranderd is', 'Kijk bewust naar het veranderende ochtendlicht', 'Schilder of schets buiten',
    'Schilder hetzelfde onderwerp onder verschillende lichtomstandigheden', 'Maak studieschetsen van bloemen en landschappen', 'Observeer weerspiegelingen in water',
    'Vergelijk meerdere schilderijen van hetzelfde onderwerp', 'Werk verder aan onafgemaakte schilderijen', 'Observeer hoe je tuin door de seizoenen verandert',
    'Bekijk je schilderijen naast elkaar', 'Bedenk welk onderwerp je opnieuw wilt schilderen'],
  davinci: ['Draag een notitieboekje bij je', 'Schrijf vragen op die je wilt onderzoeken', 'Bestudeer iets bijzonders uit de natuur', 'Maak een schets van een voorwerp of mechanisme',
    'Onderzoek hoe een alledaags voorwerp in elkaar zit', 'Maak een anatomische schets', 'Bestudeer de beweging van water, lucht of vogels',
    'Experimenteer met een nieuwe techniek of materiaal', 'Onderzoek een technisch probleem', 'Leer iets buiten je eigen vakgebied',
    'Maak een verzameling van interessante tekeningen en observaties', 'Orden je losse aantekeningen per onderwerp', 'Lees een wetenschappelijke of filosofische tekst'],
  einstein: ['Denk na over een onbeantwoorde vraag', 'Stel een vanzelfsprekend idee ter discussie', 'Lees iets over wetenschap of filosofie', 'Werk aan een ingewikkeld vraagstuk',
    'Maak een gedachte-experiment', 'Maak een wandeling om na te denken', 'Maak tijd voor een gesprek over grote vragen', 'Ga zeilen wanneer de gelegenheid zich voordoet',
    'Besteed tijd aan een hobby zonder prestatiedoel', 'Denk na over een natuurkundig verschijnsel', 'Speel viool of improviseer op de piano',
    "Wissel gedachten uit met vrienden of collega's", 'Geef jezelf voldoende tijd om te slapen'],
  gandhi: ['Begin met een moment van stilte', 'Doe iets praktisch met je handen', 'Maak een rustige wandeling', 'Help mee met praktische werkzaamheden in de keuken',
    'Neem bewust een periode van stilte', 'Spin katoen met aandacht', 'Maak een korte avondwandeling'],
  tesla: ['Visualiseer een ontwerp voordat je eraan begint', 'Noteer technische ideeën en ingevingen', 'Bedenk hoe een machine eenvoudiger kan functioneren',
    'Richt je aandacht op één technisch vraagstuk', 'Maak een technische schets van een nieuw idee', 'Onderzoek hoe een elektrisch of mechanisch systeem werkt',
    'Experimenteer met een klein technisch idee', 'Controleer je berekeningen en technische tekeningen', 'Bestudeer een nieuw technisch of wetenschappelijk onderwerp',
    'Voer de vogels in het park', 'Maak een lange wandeling', 'Denk rustig na over een onopgelost probleem', 'Schrijf op waar je bij je volgende experiment verdergaat'],
  armstrong: ['Maak een checklist voor belangrijke taken', 'Controleer je materiaal voordat je begint', 'Bestudeer het vluchtplan en de procedures',
    'Doe fysieke oefeningen om fit te blijven', 'Oefen het moeilijkste onderdeel opnieuw', 'Oefen een vluchtscenario in de simulator', 'Bestudeer de techniek achter je instrumenten',
    'Herhaal procedures totdat ze vertrouwd aanvoelen', 'Bespreek het vluchtplan met je team', 'Bespreek achteraf wat goed ging en beter kon',
    'Schrijf belangrijke lessen op uit je training', 'Bestudeer een technisch onderwerp dat je nog niet beheerst', 'Neem voldoende tijd om te herstellen'],
  dahl: ['Slijp je potloden voordat je begint met schrijven', 'Werk op je eigen vaste, rustige plek', 'Bescherm een ongestoord schrijfblok in de ochtend',
    'Schrijf een begin voor een nieuw verhaal', "Neem 's middags een korte rustpauze", 'Werk opnieuw aan je verhaal na de middagpauze'],
  dali: ['Noteer beelden die je je uit je dromen herinnert', 'Maak een snelle schets van een vreemd beeld', 'Schrijf een vreemd of onlogisch idee op',
    'Bestudeer klassieke schildertechnieken', 'Bekijk een alledaags voorwerp vanuit een vreemde invalshoek', 'Verzamel vreemde beelden en inspiratie',
    'Maak een collage van onverenigbare beelden', 'Schilder een landschap alsof het uit een droom komt', 'Doe een kort dutje met een sleutel in je hand',
    'Maak een schets waarin droom en werkelijkheid samenkomen', 'Maak een tekening zonder voorafgaand plan', 'Bekijk je schilderijen en zoek naar verborgen details',
    'Bewaar een bijzondere gedachte voor een volgend kunstwerk'],
  kafka: ['Doe lichte oefeningen bij een open raam', 'Maak een avondwandeling met een vriend', "Schrijf wanneer het 's avonds stil is"],
  babbage: ['Noteer een opvallende observatie uit je omgeving', 'Formuleer een wiskundig of technisch vraagstuk', 'Bekijk je eerdere berekeningen en aantekeningen',
    'Verdeel een ingewikkeld probleem in kleine stappen', 'Werk aan een eigen uitvinding', 'Teken een mechanisch ontwerp op papier', 'Controleer berekeningen en zoek naar fouten',
    'Onderzoek hoe een apparaat of systeem werkt', 'Test een technisch idee met een klein model', 'Leg je ontwerp of berekeningen uit aan iemand anders',
    'Lees over een nieuwe wetenschappelijke ontwikkeling', 'Werk je technische aantekeningen zorgvuldig bij', 'Nodig mensen uit voor een avond met goede gesprekken',
    'Wissel ideeën uit met andere wetenschappers en uitvinders'],
  // 30 en 31 dec (Techpainter): dertien vrouwen, in de volgorde van hun lijst
  ada_lovelace: ["Werk een wiskundig vraagstuk uit", "Onderzoek hoe een machine of systeem werkt", "Maak heldere aantekeningen van ingewikkelde ideeën", "Vertaal of vat een moeilijke tekst samen", "Bedenk een methode in duidelijke stappen", "Bedenk nieuwe toepassingen voor bestaande middelen", "Verbind wiskunde met muziek of kunst", "Wissel ideeën uit met een nieuwsgierig iemand"],
  marie_curie: ["Bestudeer natuurkunde of scheikunde", "Onderzoek één vraag stap voor stap", "Noteer metingen en waarnemingen", "Herhaal een proef en vergelijk de uitkomsten", "Werk geduldig aan een moeilijke taak", "Leer hoe een wetenschappelijk instrument werkt", "Leg iemand een bevinding uit", "Gebruik je kennis om anderen te helpen"],
  hedy_lamarr: ["Demonteer een eenvoudig voorwerp en zet het weer in elkaar", "Bestudeer hoe alledaagse apparaten werken", "Schets een verbetering van een bestaand ontwerp", "Bestudeer vormen en structuren in de natuur", "Bouw een klein prototype van veilige materialen", "Combineer ideeën uit verschillende vakgebieden", "Bespreek een idee met iemand met wie je samenwerkt", "Werk aan een creatief optreden of project"],
  grace_hopper: ["Splits een lastig probleem op in kleinere stappen", "Schrijf duidelijke instructies voor een werkwijze", "Test een programma of werkwijze zorgvuldig", "Zoek één fout en verbeter die", "Zoek een eenvoudigere manier om een taak op te lossen", "Leer een nieuw programmeerconcept", "Leg een technisch idee uit in gewone taal", "Leer iemand een vaardigheid die je beheerst"],
  jane_goodall: ["Observeer dieren zonder ze te storen", "Noteer één waarneming in een veldboekje", "Volg het gedrag van één dier door de tijd", "Breng rustig tijd door in de natuur", "Leer over een ecosysteem", "Deel een ontdekking over wilde dieren", "Doe één praktische stap voor natuurbehoud", "Moedig iemand aan om voor de natuur te zorgen"],
  frida_kahlo: ["Schilder iets uit je eigen ervaring", "Teken een zelfportret", "Houd een geïllustreerd dagboek bij", "Schets iets wat je om je heen opvalt", "Experimenteer met kleur en symboliek", "Bestudeer een kunstwerk dat je raakt", "Maak van een moeilijk gevoel iets creatiefs", "Deel een creatieve vaardigheid met iemand"],
  clara_schumann: ["Oefen piano met volle aandacht", "Oefen een moeilijke passage langzaam", "Lees een partituur voordat je speelt", "Train je gehoor door aandachtig te luisteren", "Componeer of werk een muzikaal idee uit", "Repeteer een stuk van begin tot eind", "Speel muziek voor anderen", "Leer iemand een muzikale vaardigheid"],
  mary_shelley: ["Schrijf elke dag een beetje", "Houd een dagboek bij met gedachten en waarnemingen", "Volg een eigen leesplan", "Maak een wandeling en kijk om je heen", "Lees over wetenschap en nieuwe ideeën", "Bespreek een boek of idee met iemand", "Herschrijf een pagina tekst", "Maak van een waarneming een verhaalidee"],
  virginia_woolf: ["Schrijf 's ochtends aan een verhaal", "Schrijf vrijuit in een persoonlijk dagboek", "Lees literatuur uit verschillende tijden", "Maak aantekeningen tijdens het lezen", "Wandel en kijk goed om je heen", "Herschrijf een passage tot die goed voelt", "Beschrijf een persoon of plek tot in detail", "Wissel doordachte brieven uit met iemand"],
  astrid_lindgren: ["Schrijf een verhaalidee uit of tik het over", "Vertel iemand een fantasierijk verhaal", "Bedenk een speels verzonnen personage", "Lees een kinderboek", "Redigeer een verhaal met zorg", "Leg een idee vast voordat het verdwijnt", "Speel buiten en ga op ontdekking", "Kom op voor de rechten van kinderen"],
  hannah_arendt: ["Lees een uitdagende filosofische tekst", "Denk na over een actuele politieke kwestie", "Schrijf een moeilijke vraag op", "Bespreek een idee met iemand die het oneens is", "Bestudeer een belangrijke historische gebeurtenis", "Toets je aannames voordat je een oordeel vormt", "Leg iemand een filosofisch idee uit", "Verbind abstracte ideeën met het dagelijks leven"],
  rosa_parks: ["Leer over burgerrechten en sociale rechtvaardigheid", "Leg een voorbeeld van oneerlijke behandeling vast", "Steun een lokale buurtorganisatie", "Help mee een buurtbijeenkomst te organiseren", "Moedig een jongere aan om initiatief te nemen", "Schrijf een volksvertegenwoordiger over een kwestie", "Help iemand die oneerlijk behandeld wordt", "Help iemand praktische steun te vinden"],
  cleopatra_vii: ["Leer een andere taal dan je eigen", "Verdiep je in de gebruiken van een andere cultuur", "Bereid een belangrijk gesprek zorgvuldig voor", "Overweeg de gevolgen van een besluit op lange termijn", "Kijk hoe je met je middelen omgaat", "Leer van mensen met een andere deskundigheid", "Steun een artistiek of intellectueel project", "Denk strategisch na voordat je in actie komt"],
}

/** Deel 1: de gedocumenteerde planning per habit (in volgorde): [tijden, dagen]. */
const DEEL1: Record<string, [string[], number[]][]> = {
  franklin: [[['06:00'], A], [['12:00'], A], [['12:00'], A], [['18:00'], A], [['21:00'], A], [['22:00'], A]],
  darwin: [[['08:00'], A], [['12:00'], A], [['15:00'], A], [[], A]],
  kant: [[['05:00'], A], [['05:00'], A], [[], A]],
  murakami: [[['04:00'], A], [[], A], [[], A], [[], A], [['21:00'], A]],
  beethoven: [[[], []], [['05:00'], []], [[], []], [[], []], [[], []], [[], []], [[], []]],
  gandhi: [[['04:20'], A], [['07:00'], A], [['07:00'], A], [['07:00'], A], [[], [1]], [['16:30'], A], [['18:30'], A]],
  dahl: [[[], A], [['10:00'], A], [['10:00'], A], [['10:00'], A], [[], A], [['16:00'], A]],
  kafka: [[['19:30'], []], [['19:40'], []], [['22:30'], []]],
}
const WOMEN = ['ada_lovelace', 'marie_curie', 'hedy_lamarr', 'grace_hopper', 'jane_goodall', 'frida_kahlo', 'clara_schumann', 'mary_shelley', 'virginia_woolf', 'astrid_lindgren', 'hannah_arendt', 'rosa_parks', 'cleopatra_vii']
const recOf = (k: string) => { const r = PERSON_REC_1226[k]; return [[...r[0]], [...r[1]].sort((a, b) => a - b)] }

describe('inspiratiebibliotheek 12-2026', () => {
  test('volgordeVanElkePersoon_isDeVolgordeUitDeBrief', () => {
    expect(new Set(Object.keys(BRIEF))).toEqual(new Set(STD_PEOPLE.map(p => p.key)))
    for (const [p, l] of Object.entries(BRIEF)) expect(nlNames(p), p).toEqual(l)
  })
  /** 30 dec (Techpainter): de lijst met bekende personen staat op achternaam (tussenvoegsels tellen niet mee); de dertien vrouwen staan erin. */
  test('bekendePersonen_opAchternaam_metDeDertienVrouwen', () => {
    const coll = new Intl.Collator('nl', { sensitivity: 'base' })
    const keys = STD_PEOPLE.map(p => STD_SORT_KEYS[p.key])
    expect([...keys].sort(coll.compare)).toEqual(keys)
    expect(STD_PEOPLE.length).toBe(29)
    for (const w of WOMEN) { const p = STD_PEOPLE.find(x => x.key === w)!; expect(p.habitKeys.length).toBe(8); for (const l of LANG_KEYS) expect(p.about.of(l).startsWith('c_'), l + ' ' + w).toBe(false) }
    expect(STD_PEOPLE.find(p => p.key === 'hedy_lamarr')!.about.nl).toBe('Actrice en uitvindster, 1914–2000')
  })
  test('deel1_precieszoGepland_alsInDeBrief', () => {
    for (const [p, l] of Object.entries(DEEL1)) expect(STD_PEOPLE.find(x => x.key === p)!.habitKeys.map(recOf), p).toEqual(l)
  })
  test('deel2en4_geenVerzondenDagenOfTijden', () => {
    for (const p of ['vangogh', 'davinci', 'einstein', 'tesla', 'armstrong', 'dali', 'babbage', 'monet', ...WOMEN]) for (const k of STD_PEOPLE.find(x => x.key === p)!.habitKeys) {
      const [t, d] = recOf(k)
      expect(t, k).toEqual([])
      const allowed = k === 'p.babbage.3' ? [6] : k === 'p.monet.1' || k === 'p.monet.2' ? A : []
      expect(d, k).toEqual(allowed)
    }
    // geen tijden in een dagschema voor wie geen betrouwbaar vast schema heeft
    for (const p of ['vangogh', 'monet', 'davinci', 'einstein', 'tesla', 'armstrong', 'dali', 'babbage', ...WOMEN]) expect(STD_PEOPLE.find(x => x.key === p)!.lines, p).toEqual([])
  })
  test('elkePersoonshabit_heeftEenPlanningEnHoortBijPrecies1Persoon', () => {
    const personKeys = STD_PEOPLE.flatMap(p => p.habitKeys)
    expect(new Set(personKeys).size).toBe(personKeys.length)
    expect(new Set(personKeys)).toEqual(new Set(STD_HABITS.filter(h => h.key.startsWith('p.')).map(h => h.key)))
    expect(new Set(Object.keys(PERSON_REC))).toEqual(new Set(personKeys))
    // alle habits die er al waren, bestaan nog (Darwins middagrust is nu een eigen habit in plaats van s06)
    for (const [p, l] of Object.entries(OLD_PEOPLE_1226.keys)) for (const k of l) expect(personKeys.includes(k === 's06' ? 'p.darwin.3' : k), `${p} ${k}`).toBe(true)
  })
  test('namenEnDoelen_kortInElkeTaal_doelInIkVorm', () => {
    for (const k of STD_PEOPLE.flatMap(p => p.habitKeys)) {
      const h = STD_HABIT_BY_KEY[k]
      expect(words(h.name.nl), `${k} naam`).toBeLessThanOrEqual(10)
      expect(words(h.hint.nl), `${k} doel: ${h.hint.nl}`).toBeLessThanOrEqual(12)
      expect(h.hint.nl.endsWith('.'), k).toBe(true)
      for (const lang of LANG_KEYS) {
        expect(h.name.of(lang).startsWith('c_') || h.hint.of(lang).startsWith('c_'), `${lang} ${k}`).toBe(false)
        expect(/\d{1,2}[:.]\d{2}/.test(h.name.of(lang) + h.hint.of(lang)), `${lang} ${k}`).toBe(false)
      }
      // Frans: vaste spatie vóór ? ! : ;
      expect(/[^\u00a0][?!:;]/.test(h.name.of('fr') + ' ' + h.hint.of('fr')), `fr ${k}`).toBe(false)
    }
  })
  test('standaarddoelen_motivatieZonderFrequentieOfTijd', () => {
    for (const sh of STD_HABITS.filter(h => !h.key.startsWith('p.'))) {
      expect(words(sh.hint.nl), sh.key).toBeLessThanOrEqual(12)
      expect(/[.]$/.test(sh.hint.nl), sh.key).toBe(true)
      expect(/\b(elke|iedere|dagelijks|per (dag|week))\b|minimaal|\d/i.test(sh.hint.nl), `${sh.key}: ${sh.hint.nl}`).toBe(false)
      for (const lang of LANG_KEYS) expect(/\d{1,2}:\d{2}/.test(sh.hint.of(lang)), `${lang} ${sh.key}`).toBe(false)
    }
  })
})

describe('opslag en weergave zonder dagen', () => {
  test('legeDagen_blijvenLeegNaExportEnImport', () => {
    const d = Db.seeded(); const h = d.createHabit('Zomaar', null, ALL_DAYS, null); h.days = new Set(); h.times = ['07:00']
    const json: any = JSON.parse(JSON.stringify(Json.writeV2(d)))
    expect(json.habits.find((x: any) => x.id === h.id).days).toEqual([])
    const back = Json.readV2(json)!; expect(back.habit(h.id)!.days).toEqual(set()); expect(back.habit(h.id)!.times).toEqual(['07:00'])
    const again = Json.parseImport(Json.exportText(back))!; expect(again.habit(h.id)!.days).toEqual(set())
    // persoonshabits zonder planning blijven zonder planning (fixes v3 (37): alleen Dalí's p.dali.1)
    const dali = again.persons.find(p => p.key === 'dali')!; expect(dali.habitIds.map(id => again.habit(id)!).find(h => h.key === 'p.dali.1')!.days.size).toBe(0)
    // oude data: geen "days" of alleen ongeldige waarden = elke dag
    const old: any = JSON.parse(JSON.stringify(json)); const oh = old.habits.find((x: any) => x.id === h.id)
    delete oh.days; expect(Json.readV2(old)!.habit(h.id)!.days).toEqual(ALL_DAYS)
    oh.days = [0, 9]; expect(Json.readV2(old)!.habit(h.id)!.days).toEqual(ALL_DAYS)
  })
  test('planLabel_zonderDagen_nietGepland', () => {
    const h = new Habit('x', { days: new Set(), times: ['05:00'] })
    expect(planLabel(h, 'nl')).toBe('Niet gepland'); h.times = []; expect(planLabel(h, 'nl')).toBe('Niet gepland')
    h.days = new Set([1]); expect(planLabel(h, 'nl')).toBe('Ma')
  })
  test('overnemenNaarHabits_alleenIngevuldeDagenEnTijd_doelVolledig', () => {
    const d = Db.seeded(); const p = d.persons.find(x => x.key === 'dali')!
    const src = d.habit(p.habitIds.find(id => d.habit(id)!.key === 'p.dali.1')!)!; const c = HabitLinks.addToLibrary(d, src.id)!
    expect(c.days).toEqual(set()); expect(c.times).toEqual([]); expect(c.goal).toBe(STD_HABIT_BY_KEY['p.dali.1'].hint.nl)
  })
})

/** Zet de bekende personen terug naar de inhoud van vóór 12-2026 (zoals een bestaande gebruiker ze heeft). */
function toOld(d: Db): void {
  const O = OLD_PEOPLE_1226
  for (const p of d.persons) {
    if (p.key == null || !(p.key in O.keys)) continue          // 30 dec: de dertien vrouwen bestonden toen nog niet
    const keep: string[] = []
    for (const k of O.keys[p.key]) {
      const id = p.habitIds.find(x => d.habit(x)!.key === (k === 's06' ? 'p.darwin.3' : k))!
      const h = d.habit(id)!
      if (k === 's06') { h.key = 's06'; h.icon = stdHabit('s06')!.emoji }
      const r = O.rec[k === 's06' ? 's06@darwin' : k]
      h.times = r ? [...r[0]] : []; h.days = new Set(r ? r[1] : ALL_DAYS)
      h.goal = OLD_GOALS[h.key!][0]
      if (O.icons[k]) h.icon = O.icons[k]
      keep.push(id)
    }
    const drop = p.habitIds.filter(x => !keep.includes(x))
    d.habits = d.habits.filter(h => !drop.includes(h.id))
    p.habitIds.splice(0, p.habitIds.length, ...keep)
  }
  d.settings.people1226 = false
}
const view = (d: Db) => d.persons.filter(p => p.key != null).map(p => [p.key, p.habitIds.map(id => {
  const h = d.habit(id)!; return [h.key, h.customName, h.times, [...h.days].sort(), h.goal, h.icon]
})])

describe('migratie 12-2026', () => {
  test('bestaandeGebruiker_krijgtNieuweInhoud_zoalsEenNieuweInstallatie', () => {
    const fresh = Db.seeded(); const d = Db.seeded(); toOld(d)
    expect(d.persons.find(p => p.key === 'darwin')!.habitIds.map(id => d.habit(id)!.key)).toEqual(['p.darwin.1', 'p.darwin.2', 's06', 'p.darwin.4'])
    const back = Json.readV2(JSON.parse(JSON.stringify(Json.writeV2(d))))!; expect(back.settings.people1226).toBe(false)
    back.addMissingDefaults()
    expect(back.settings.people1226).toBe(true)
    expect(view(back)).toEqual(view(fresh))
    // eenmalig en herhaalbaar: nog eens draaien verandert niets
    const once = JSON.stringify(Json.writeV2(back)); back.settings.people1226 = false; back.addMissingDefaults()
    expect(JSON.stringify(Json.writeV2(back))).toBe(once)
    const again = Json.parseImport(once)!; expect(JSON.stringify(Json.writeV2(again))).toBe(once)
  })
  test('eigenAanpassingenEnHabitsInDeBibliotheek_blijvenOnaangeroerd', () => {
    const d = Db.seeded(); toOld(d)
    const of = (person: string, key: string) => d.persons.find(p => p.key === person)!.habitIds.map(id => d.habit(id)!).find(h => h.key === key)!
    const kant = d.persons.find(p => p.key === 'kant')!
    const walk = of('kant', 'p.kant.3'); walk.times = ['16:00']                       // zelf gepland
    const tea = of('kant', 'p.kant.2'); kant.habitIds.splice(kant.habitIds.indexOf(tea.id), 1)   // zelf weggehaald
    const bed = of('franklin', 'p.franklin.4'); const oldBedName = OLD_PEOPLE_1226.names['p.franklin.4'][0]
    const lib = HabitLinks.addToLibrary(d, bed.id)!; lib.goal = OLD_GOALS['p.franklin.4'][0]      // kopie in Habits met de oude standaardtekst
    const ownGoal = of('franklin', 'p.franklin.1'); ownGoal.goal = 'Mijn eigen voornemen.'
    const renamed = of('gandhi', 'p.gandhi.4'); renamed.customName = 'Ochtendrondje'
    const franklin = d.persons.find(p => p.key === 'franklin')!; const own = d.addHabitForPerson(franklin.id, 'Brieven schrijven', null)!
    d.settings.people1226 = false; d.addMissingDefaults()

    expect(walk.times).toEqual(['16:00']); expect(walk.goal).toBe(STD_HABIT_BY_KEY['p.kant.3'].hint.nl)
    expect(kant.habitIds.some(id => d.habit(id)!.key === 'p.kant.2')).toBe(false)
    expect(lib.name('nl')).toBe(oldBedName); expect(lib.goal).toBe(OLD_GOALS['p.franklin.4'][0]); expect(lib.times).toEqual(['22:00'])
    expect(bed.name('nl')).toBe('Houd een vaste bedtijd aan'); expect(HabitLinks.libraryHabitOf(d, bed.id)!.id).toBe(lib.id)
    expect(ownGoal.goal).toBe('Mijn eigen voornemen.')
    expect(renamed.customName).toBe('Ochtendrondje'); expect(renamed.times).toEqual(['07:00'])   // oude standaardplanning bleef, want eigen naam
    // nieuwe habits erbij, in de volgorde van de brief; eigen habit onderaan
    expect(franklin.habitIds.map(id => d.habit(id)!.key ?? d.habit(id)!.customName)).toEqual(
      ['p.franklin.1', 'p.franklin.5', 'p.franklin.6', 'p.franklin.3', 'p.franklin.2', 'p.franklin.4', own.customName])
    expect(d.persons.find(p => p.key === 'franklin')!.habitIds.map(id => d.habit(id)!.times[0] ?? null)).toEqual(['06:00', '12:00', '12:00', '18:00', '21:00', '22:00', null])
  })
  test('darwin_aangepastePowernap_blijftEnKomtNietDubbel', () => {
    const d = Db.seeded(); toOld(d)
    const darwin = d.persons.find(p => p.key === 'darwin')!; const nap = darwin.habitIds.map(id => d.habit(id)!).find(h => h.key === 's06')!
    nap.times = ['14:00']
    d.addMissingDefaults()
    expect(nap.key).toBe('s06'); expect(nap.times).toEqual(['14:00'])
    expect(darwin.habitIds.map(id => d.habit(id)!.key)).toEqual(['p.darwin.1', 'p.darwin.2', 's06', 'p.darwin.4'])
  })
  test('oudeStandaarddoelen_beideVersies_wordenNieuw_eigenDoelBlijft', () => {
    for (const k of ['w01', 's19', 'p.kafka.2']) {
      const versions = OLD_GOALS[k]
      expect(versions.length, k).toBeGreaterThanOrEqual(10)   // origineel én tussenversie, vijf talen
      for (const old of versions) {
        const d = Db.seeded(); const h = d.habits.find(x => x.key === k && !x.inLibrary === k.startsWith('p.'))!
        h.goal = old; d.addMissingDefaults(); expect(h.goal, old).toBe(STD_HABIT_BY_KEY[k].hint.nl)
      }
    }
    const d = Db.seeded(); const h = d.habits.find(x => x.key === 's19')!; h.goal = 'Meer groente eten, voor mezelf.'
    d.addMissingDefaults(); expect(h.goal).toBe('Meer groente eten, voor mezelf.')
  })
})

describe('fixes v3 (37): dagen van beroemde personen', () => {
  const personKeys = STD_PEOPLE.flatMap(p => p.habitKeys)
  test('bestand_143Gewoonten_28_21_94_documentedHeeftSourceUrl', () => {
    const v = Object.values(FAMOUS_DAYS)
    expect(v.length).toBe(143)
    expect(v.filter(x => x.certainty === 'documented').length).toBe(28)
    expect(v.filter(x => x.certainty === 'likely').length).toBe(21)
    expect(v.filter(x => x.certainty === 'estimate').length).toBe(94)
    for (const [k, x] of Object.entries(FAMOUS_DAYS)) {
      if (x.certainty === 'documented') expect(x.sourceUrl, k).toMatch(/^https:\/\//)
      expect(x.days.length, k).toBeGreaterThan(0); expect(x.days.every(n => n >= 1 && n <= 7), k).toBe(true)
      expect(personKeys.includes(k), k).toBe(true)
    }
    expect('p.dali.1' in FAMOUS_DAYS).toBe(false)
  })
  test('nieuweGebruiker_alleDagenGezaaid_daliZonderDagen_tijdenBlijven', () => {
    const d = Db.seeded()
    for (const p of d.persons) for (const id of p.habitIds) {
      const h = d.habit(id)!; if (h.key == null) continue
      const f = FAMOUS_DAYS[h.key]
      if (f) expect([...h.days].sort(), h.key).toEqual([...f.days].sort())
      expect(h.times, h.key).toEqual([...PERSON_REC_1226[h.key][0]])
    }
    const dali1 = d.habits.find(h => h.key === 'p.dali.1' && !h.inLibrary)!; expect(dali1.days.size).toBe(0)
  })
  test('label_alleenBijLikelyEnEstimate_verdwijntNaAanpassen', () => {
    const d = Db.seeded(); const of = (k: string) => d.habits.find(h => h.key === k && !h.inLibrary)!
    expect(d.isEstimatedDays(of('p.franklin.1'))).toBe(false)     // documented
    expect(d.isEstimatedDays(of('p.murakami.3'))).toBe(true)      // likely
    expect(d.isEstimatedDays(of('p.vangogh.2'))).toBe(true)       // estimate
    expect(d.isEstimatedDays(of('p.dali.1'))).toBe(false)         // geen dagen
    const h = of('p.vangogh.2'); h.days = new Set([1, 7]); expect(d.isEstimatedDays(h)).toBe(false)
    const c = HabitLinks.addToLibrary(d, of('p.tesla.1').id)!; expect(d.isEstimatedDays(c)).toBe(false)   // in Habits geen label
  })
  test('bestaandeGebruiker_oudePlanningKrijgtNieuweDagen_eigenAanpassingBlijft', () => {
    const d = Db.seeded(); const of = (k: string) => d.habits.find(h => h.key === k && !h.inLibrary)!
    // terug naar de stand van 12-2026, één habit zelf aangepast
    for (const p of d.persons) for (const id of p.habitIds) { const h = d.habit(id)!; if (h.key && PERSON_REC_1226[h.key]) h.days = new Set(PERSON_REC_1226[h.key][1]) }
    of('p.tesla.2').days = new Set([3]); d.settings.famousDays1412 = false
    const back = Json.readV2(JSON.parse(JSON.stringify(Json.writeV2(d))))!; back.addMissingDefaults()
    const ob = (k: string) => back.habits.find(h => h.key === k && !h.inLibrary)!
    expect(ob('p.vangogh.2').days).toEqual(set(7)); expect(ob('p.beethoven.6').days).toEqual(set(1, 2, 3, 4, 5))
    expect(ob('p.tesla.2').days).toEqual(set(3)); expect(ob('p.dali.1').days).toEqual(set())
    expect(back.settings.famousDays1412).toBe(true)
    // tweede keer laden verandert niets meer
    ob('p.vangogh.2').days = new Set(); const again = Json.readV2(JSON.parse(JSON.stringify(Json.writeV2(back))))!; again.addMissingDefaults()
    expect(again.habits.find(h => h.key === 'p.vangogh.2' && !h.inLibrary)!.days).toEqual(set())
  })
})
