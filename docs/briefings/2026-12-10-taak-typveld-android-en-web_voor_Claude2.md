# Taak: nieuwe versie van de Android-app en de webversie

Graag dit samen met AUDIT.md toepassen.

Dit bestand bestaat uit twee delen:

- **Deel A (sectie 1 t/m 10):** de "Add a habit"-knop vervangen door een zoekbalk onder de habits van een persoon, die er uitziet als het tekstinvoerveld in de tab Habits. Via die balk voeg je bestaande habits of eigen tekst toe. Uitgewerkt voor Android (Jetpack Compose). Het equivalent voor de webversie staat in sectie 13.
- **Deel B (sectie 11 en 12):** aanvullende wijzigingen voor **Android én web**: beige balk bovenin weg, Franse-tekstbug in persoon habit, lichtgroene knop "Persoon toevoegen" en to-do's met een tijd . De invulvelden bij tab 'Inspiratie' licht beige zoals bij 'Habits' en uitklap/inklap knop naast sorteringsknop in tab 'Habits' en 'Inspiratie' met dezelfde functie en design als bij tab 'Maand'.

## Volgorde en afhankelijkheid

Voer dit bestand pas uit nadat `crosshabit-audit-instructie 10 dec 2026.md` is gecontroleerd en de aanbevelingen zijn goedgekeurd. Geef daarna dit bestand samen met AUDIT.md aan Claude Code, zodat zowel de Android-app als de webversie worden bijgewerkt.

**Voorrang bij conflicten:** goedgekeurde auditbesluiten gaan voor dit bestand. Botst een goedgekeurd auditbesluit met dit bestand, dan volgt Claude Code het auditbesluit en meldt het conflict kort in het plan. Een bug of dataverlies die de audit aanwijst, gaat altijd voor.

## Beslissingen bij de review

Deze keuzes zijn vastgelegd, zodat Claude Code ze niet opnieuw hoeft af te wegen.

- **Vorm:** de zoekbalk is identiek aan het tekstinvoerveld in de tab Habits en gebruikt hetzelfde component. Onder de habitlijst van de persoon hangt het resultatenpaneel direct eronder, met dezelfde breedte en afronding als de balk.
- **Maximaal 3 resultaten.** Geen "Alle treffers"-knop. Wie meer wil, typt verder.
- **De toevoegrij heet "Habit toevoegen".**
- Klaar (de toetsenbordtoets, `ImeAction.Done`) zonder exacte match voegt de **getypte tekst** toe als nieuwe habit. Een suggestie wordt alleen toegevoegd via het + van die rij.
- Alle beweging die bij het toevoegen hoort, gebruikt **één duur (280 ms) en één easing**.
- Dubbelencheck geldt tegen de **bibliotheek én de habits die de persoon al heeft**.
- **Bij gebrek aan ruimte** gaat het blok in vaste volgorde kleiner: eerst het aantal resultaten, dan de toevoegrij, dan scrollen (zie sectie 3).
- Focusmodus heeft **één hoogtedrempel per aantal resultaten** (zie sectie 3). Er is geen oriëntatiecheck.
- Android gebruikt **`imePadding()`** en `BackHandler`. Predictive back is later optioneel.
- To-do's met een tijd zijn **eenmalig**. Ze worden niet herhaald.
- De knop "Persoon toevoegen" is in de **lichte modus lichtgroen, #CFD4C2**. 

---

## Werkwijze voor Claude Code

1. **Eerst verkennen, dan bouwen.** Zoek in de codebase de composable van de uitgeklapte persoonskaart (met de habitlijst en de zoekbalk), de scrollcontainer eromheen, de habit-bibliotheek (bron van de suggesties) en de plek waar een habit aan een persoon wordt toegevoegd. Hergebruik bestaande repository-, ViewModel- en thema-code. Hergebruik ook het bestaande tekstinvoerveld van de tab Habits voor de zoekbalk.
2. **Geef een kort plan** met de bestanden die je wijzigt of toevoegt, voordat je code schrijft. Meld hier ook eventuele conflicten met goedgekeurde auditbesluiten.
3. **Bouw in kleine stappen:** balk en paneel, daarna matching, daarna toevoegen, daarna toetsenbord en scrollgedrag, daarna animaties, daarna terugknop en toegankelijkheid, daarna persistentie.
4. **Controleer op een emulator** met minstens één klein scherm (360×640dp) en één normaal scherm. Test daarnaast op een **echt toestel**, omdat de emulator het toetsenbord anders afhandelt. Loop de acceptatiecriteria onderaan door.
5. **Controleer de Compose-versie** in het project. `autoCorrectEnabled`, `HapticFeedbackType.Confirm` en `animateItem` bestaan pas in nieuwere versies. Gebruik het oudere equivalent als de versie te oud is, en meld dat.
6. **Houd de bestaande stijl aan** (kleuren, afrondingen, typografie). Alle zichtbare teksten komen in `strings.xml` (Nederlands en Engels), ook de `contentDescription`-waarden. De app is nu deels Engels, dus neem de bestaande Engelse teksten mee in de vertaling.

---

## 1. Wat verandert

- Verwijder de knop **Add a habit (+)** onderaan de habitlijst van een uitgeklapte persoonskaart.
- Op dezelfde plek komt een **zoekbalk** die er **exact hetzelfde uitziet als het tekstinvoerveld in de tab Habits**. Hergebruik daarvoor het bestaande component en pas de stijl niet aan: zelfde rand, hoogte, afronding, lettertype, kleuren en placeholder-stijl.
  - Placeholder: "Zoek of typ een habit…".
  - Rust en focus volgen het bestaande veld. Bij focus opent het toetsenbord.
  - Heeft het bestaande veld een wis-knop (×), gebruik die dan ook hier, zodra er tekst staat. Heeft het veld er geen, dan komt er geen × bij. De tekst wist de gebruiker dan zelf.
- De balk is altijd zichtbaar, zonder tik vooraf.
- Per persoonskaart één balk. Er is maar één balk tegelijk actief. Krijgt een andere balk focus, dan klapt het paneel van de vorige in.
- Tikt de gebruiker op een balk die ver onderaan staat (bijv. onder de vier grote habitkaarten van Charles Darwin), dan scrolt de balk automatisch in beeld.

### naammelding

De melding 'al bij {naam}'

Implementatieregels:

Houdt de tekst klein.

Vertalingen:

Nederlands: al bij %1$s
Engels: already in %1$s

Lange achternamen moeten op één regel passen en indien nodig worden afgekapt met '…'.


## 2. Resultatenpaneel

Het paneel hangt direct onder de zoekbalk, **in de layoutflow** (geen popup of overlay). Het vormt visueel één geheel met de balk: dezelfde breedte, dezelfde afronding en een zachte schaduw uit het thema. Daardoor schuiven de kaarten eronder (zoals Immanuel Kant) vanzelf mee.

- Het paneel verschijnt vanaf 1 teken (na trim).
- Er zijn **maximaal 3 resultaten**. Geen "Alle treffers"-knop en geen koppen of secties. Wil je meer, dan typ je verder.
- Direct onder de resultaten staat altijd de rij `Habit toevoegen: "tekst"`, tenzij de exacte-matchregel (hieronder) die verbergt. Die rij heeft een gestippelde rand, zodat hij als aparte actie herkenbaar is.
- Opbouw van een resultaatrij: **naam van de habit** (het getypte deel vet), map-chip (bijv. *Beweging*) en rechts een **+**.
- Staat de habit al bij deze persoon, dan toont de rij rechts **"al bij {naam}" + vinkje** in plaats van het plusje.
- Matching is hoofdletter- en accent-ongevoelig: `Normalizer.NFD`, diakrieten verwijderen (`\p{Mn}`), lowercase, getrimd. Eerst treffers die met de tekst beginnen, daarna treffers die de tekst bevatten.
- **Exacte match:** is de genormaliseerde tekst gelijk aan een habit uit de bibliotheek **of** aan een habit die de persoon al heeft, dan verbergen we de rij "Habit toevoegen". Zo ontstaan geen dubbelen.
- Zonder treffers blijft alleen de rij "Habit toevoegen" over (tenzij de exacte-matchregel die verbergt).
- Het paneel is maximaal 3 rijen plus de toevoegrij hoog en scrolt nooit zelf.
- Alle tikdoelen (rijen, plusjes, ×, toevoegrij) zijn minimaal **48dp**.

## 3. Toetsenbord en scrollgedrag (kern)

**Regel:** zolang het toetsenbord open is, zijn de zoekbalk, de resultaten en de toevoegrij volledig zichtbaar boven het toetsenbord, met minimaal 12dp ruimte eronder. Is er geen paneel, dan is de zoekbalk het laatste element.

**Past dat niet, dan in deze volgorde:**

1. **Minder resultaten:** het aantal gaat omlaag, 3 dan 2 dan 1 (zie de focusmodus hieronder).
2. **Toevoegrij verbergen:** past het dan nog niet, dan verdwijnt de toevoegrij uit beeld. Klaar voegt dan nog steeds toe (zie sectie 4).
3. **Scrollen:** past het dan nog niet, dan schuift de lijst zo ver dat de zoekbalk net onder de header blijft. De header wordt nooit verborgen.

**Beweging:** het blok schuift alleen omhoog, nooit omlaag tijdens het typen. Wordt het aantal resultaten kleiner, dan blijft het beeld staan. Daardoor stuitert het beeld niet als er van 3 naar 1 resultaat wordt gegaan.

Een resultaatrij die niet volledig past, wordt niet half getoond. Hij valt weg volgens de volgorde hierboven.

### Focusmodus voor kleine schermen

De drempel is de **beschikbare hoogte** = schermhoogte − IME-hoogte − statusbalk, in dp. Er is geen check op oriëntatie.

| Beschikbare hoogte | Max. resultaten | Toevoegrij | Extra gedrag |
|---|---|---|---|
| ≥ 400dp | 3 | zichtbaar | geen |
| 320dp t/m 399dp | 2 | zichtbaar | kop van de actieve persoonskaart scrolt naar boven |
| < 320dp | 1 | zichtbaar, tenzij stap 2 hierboven hem verbergt | kop scrolt naar boven |

- Bestaande habit-rijen blijven staan, maar mogen buiten beeld scrollen.
- Er is nooit 0 resultaat zichtbaar als er wel treffers zijn.

## 4. Toevoegen

Er zijn drie manieren: tik op het **+** van een resultaat, tik op de rij **"Habit toevoegen"**, of tik op de toetsenbordtoets **Klaar** (`ImeAction.Done`; op web de Enter-toets). Klaar is dus geen knop op het scherm, maar de toets op het toetsenbord.

**Klaar/Enter** doet het volgende, in deze volgorde:

1. **Exacte match bij de persoon:** de habit staat er al. Er wordt niets toegevoegd. De rij "al bij {naam}" geeft een korte puls.
2. **Exacte match in de bibliotheek, nog niet bij de persoon:** die bibliotheek-habit wordt toegevoegd.
3. **Geen exacte match:** er wordt een nieuwe habit gemaakt met de **getypte tekst** (getrimd, eerste letter hoofdletter). Een gesuggereerde rij wordt niet automatisch gekozen.
4. **Leeg veld:** er gebeurt niets.

Het toetsenbord blijft na Klaar open, zodat je meteen de volgende habit kunt typen.

**Volgorde na toevoegen** (totaal ±430 ms, als één beweging):

1. Het + wordt kort een ✓ en de rij toont "al bij {naam}" (±150 ms). Geef een lichte haptic.
2. De tekst wordt gewist. Het paneel klapt naar boven in en de nieuwe habit-rij schuift tegelijk onderaan de habitlijst in. Beide gebruiken **dezelfde duur (280 ms) en easing**, zodat de rest van het scherm één keer netjes met het verschil verschuift.
3. De nieuwe rij krijgt een zachte hindeloopen blauwe highlight die in ±1,2 s wegtrekt.
4. Veld, focus en toetsenbord blijven actief, zodat je meteen een volgende habit kunt typen.

Een nieuwe habit krijgt standaardwaarden: frequentie **"Elke dag"** (uit `strings.xml`), geen tijd en geen omschrijving. Tikken op de rij opent bewerken.

## 5. Kruisje (×) in de zoekbalk

- Alleen als het bestaande tekstinvoerveld van de tab Habits een × heeft, krijgt de zoekbalk er ook een. Het × verschijnt zodra er tekst staat (tikdoel 48dp, `contentDescription` uit `strings.xml`).
- Tik op × om de tekst te wissen en het paneel **naar boven in te klappen**.
- **Het toetsenbord blijft open en de balk houdt focus.** Dat is een bewuste keuze, omdat je dan meteen een nieuwe habit kunt typen.
- De kaarten eronder sluiten vloeiend aan op de persoonskaart. Dat gaat door de layout-animatie, niet door handmatig verplaatsen.

## 6. Terugknop, tikken buiten de balk en veldinstellingen

Volgorde van de terugactie: **toetsenbord, dan paneel, dan scherm.**

1. Staat het toetsenbord open, dan sluit de eerste terug-actie het toetsenbord. Dit doet het systeem zelf.
2. Staat het paneel nog open, dan klapt de volgende terug-actie het paneel in en wist de focus. De tekst blijft in de balk staan.
3. Daarna pas verlaat de terugactie het scherm.

Gebruik `BackHandler(enabled = panelOpen)`. Predictive back (`PredictiveBackHandler`) is optioneel en wordt later toegevoegd als de app die animatie al gebruikt.

Tikken buiten de balk (op lege ruimte of op een andere kaart) doet hetzelfde als stap 2: toetsenbord dicht, paneel in, tekst blijft staan.

Veldinstellingen:

```kotlin
keyboardOptions = KeyboardOptions(
    imeAction = ImeAction.Done,
    capitalization = KeyboardCapitalization.Sentences,
    autoCorrectEnabled = false, // oudere Compose: autoCorrect = false
    keyboardType = KeyboardType.Text,
),
singleLine = true
```

Autocorrect staat uit, anders krijg je twee suggestierijen boven elkaar (Gboard en het eigen paneel) en past Gboard de tekst ongevraagd aan.

## 7. Implementatie (Jetpack Compose)

### Edge-to-edge en toetsenbord

- `enableEdgeToEdge()` in de Activity. Bij `targetSdk` 35 en hoger is edge-to-edge standaard; de aanroep zorgt voor gelijk gedrag op oudere versies.
- **Eén aanpak voor het toetsenbord:** `Modifier.imePadding()` op de scrollcontainer, samen met `Modifier.imeNestedScroll()`. Zet in het manifest `android:windowSoftInputMode="adjustNothing"`, zodat `adjustResize` niet dubbel telt. Verifieer dit op een toestel.
- Voeg onderaan de lijst `contentPadding(bottom = 24.dp)` toe, zodat de laatste persoon ver genoeg omhoog kan.

### Blok boven het toetsenbord houden

Schets, pas aan op de bestaande code:

```kotlin
val anchor = remember { BringIntoViewRequester() }
val scope = rememberCoroutineScope()

Column {
    HabitSearchField(/* hergebruik het veld uit de tab Habits */)
    AnimatedVisibility(
        visible = panelOpen,
        enter = expandVertically(tween(280, easing = PanelEasing)) + fadeIn(tween(180)),
        exit = shrinkVertically(tween(280, easing = PanelEasing)) + fadeOut(tween(120)),
    ) {
        Column(
            Modifier.onSizeChanged { // loopt mee per frame tijdens de animatie
                scope.launch { anchor.bringIntoView() }
            }
        ) {
            results.take(maxResults).forEach { ResultRow(it) }
            if (addRowVisible) AddHabitRow(query)
        }
    }
    // 12dp ruimte onder het laatste element.
    // Let op: bringIntoView op het anker alleen is onvoldoende. Het hele blok
    // (zoekbalk, alle resultaten, toevoegrij) moet zichtbaar zijn; controleer ook de bovenkant
    // van het paneel en de zoekbalk.
    Spacer(Modifier.height(12.dp).bringIntoViewRequester(anchor))
}
```

`PanelEasing` is één gedeelde waarde: `CubicBezierEasing(.22f, 1f, .36f, 1f)`. Gebruik die overal waar beweging bij het toevoegen hoort.

`bringIntoView` scrolt alleen als het element niet volledig zichtbaar is. Daardoor gaat het beeld nooit zelf omlaag.

`addRowVisible` volgt de volgorde uit sectie 3: het is `false` zodra de toevoegrij anders buiten beeld zou vallen.

### Zoekbalk in beeld scrollen bij focus

- Op de balk: `Modifier.bringIntoViewRequester(fieldRequester).onFocusChanged { if (it.isFocused) scope.launch { delay(50); fieldRequester.bringIntoView() } }`.
- Voor de persoonskaarten een `LazyColumn` met `Modifier.animateItem()` of een `Column` met `animateContentSize(tween(280, easing = PanelEasing))`.

### Focusmodus

```kotlin
val imeHeight = WindowInsets.ime.getBottom(LocalDensity.current)
val availableDp = with(LocalDensity.current) { (screenHeightPx - imeHeight - statusBarPx).toDp() }
val maxResults = when {
    availableDp >= 400.dp -> 3
    availableDp >= 320.dp -> 2
    else -> 1
}
```

Is `availableDp < 400.dp`, dan `lazyListState.animateScrollToItem(index van actieve persoon)`, zodat de kop bovenaan staat.

### Persistentie

- De getypte tekst en de actieve persoon blijven bewaard bij rotatie of procesdood. Gebruik `rememberSaveable` voor de tekst en de id van de actieve persoon.
- Het paneel is na herstel dicht. De tekst blijft in de balk staan.

### Haptics

`LocalHapticFeedback.current.performHapticFeedback(HapticFeedbackType.Confirm)`. Val terug op `TextHandleMove` bij oudere Compose-versies.

### Toegankelijkheid

- Zoekbalk: `semantics { role = Role.DropdownList; stateDescription = ... }` (resultaten open of dicht).
- `contentDescription` op het ×, + en ✓, allemaal uit `strings.xml`.
- Resultatenlijst: `liveRegion = LiveRegionMode.Polite` met melding "3 resultaten" (of het aantal dat zichtbaar is).
- Rij "al bij {naam}": `disabled()` met uitleg in de semantics.

### Reduced motion

Lees `Settings.Global.ANIMATOR_DURATION_SCALE`. Is dit 0, gebruik dan `snap()` voor beweging en alleen korte fades (≤100 ms).

### Tests

- **Unit-tests** voor de matcher: accenten ("é" en "e"), hoofdletters, spaties rond de tekst, lege invoer, exacte match in de bibliotheek, exacte match bij de persoon, en treffers die beginnen met versus treffers die bevatten.
- **Instrumented tests** voor Klaar (alle vier gevallen uit sectie 4), het ×, de terugvolgorde uit sectie 6, toevoegen en de fallback-volgorde uit sectie 3.

## 8. Animatiespecificaties

| Onderdeel | Duur | Easing |
|---|---|---|
| Paneel open en dicht (×, toevoegen) | 280 ms | `PanelEasing` (`CubicBezierEasing(.22, 1, .36, 1)`) |
| Nieuwe habit-rij invoegen | 280 ms | `PanelEasing` |
| Resultaatrijen in | 180 ms, 40 ms stagger, fade + 6dp omhoog | `PanelEasing` |
| Fades (open, dicht) | 120 tot 180 ms | lineair |
| Meescrollen tijdens paneelanimatie | per frame | via `onSizeChanged` + `bringIntoView` |
| Scroll bij toetsenbord open | volgt IME-animatie | via `imeNestedScroll` |
| Highlight nieuwe rij | 1200 ms | lineair fade-out |
| Reduced motion | geen beweging | alleen fades ≤100 ms |

Op web gelden dezelfde duren en dezelfde curve (zie sectie 13).

## 9. Onderdelen van de specificatie (goedgekeurd)

De volgende punten zijn onderdeel van de opdracht en worden gebouwd:

- De exacte-matchregel en de Klaar-logica tegen dubbele habits, inclusief de controle tegen habits die de persoon al heeft.
- Een lichte haptische tik bij toevoegen.
- Tikken buiten de balk sluit eerst toetsenbord en paneel. De tekst blijft staan.
- Persistentie van de getypte tekst bij rotatie (sectie 7).

## 10. Acceptatiecriteria

1. De knop "Add a habit" bestaat niet meer. De zoekbalk is zichtbaar onder de habits zonder tik, en een balk ver onderaan scrolt bij focus automatisch in beeld.
2. Een zoekterm met meer dan 3 treffers toont maximaal 3 rijen plus "Habit toevoegen" en geen "Alle treffers".
3. Geen enkele resultaatrij staat ooit achter het toetsenbord. Past het blok niet, dan wordt de volgorde uit sectie 3 gevolgd. Op een klein scherm (<320dp) is het maximum 1 resultaat, en is er nooit 0 resultaat zichtbaar als er treffers zijn.
4. Verschijnen en verdwijnen van resultaten geeft geen sprong, alleen een zachte beweging omhoog. Het blok schuift nooit omlaag tijdens het typen.
5. Toevoegen via +, de rij "Habit toevoegen" of Klaar werkt, het toetsenbord blijft open en de kaarten eronder sluiten direct aan.
6. Klaar zonder exacte match maakt een nieuwe habit met de getypte tekst. Een gesuggereerde rij wordt niet automatisch gekozen.
7. Een habit die er al is (in de bibliotheek of bij de persoon) toont "al bij {naam} ✓" en kan niet dubbel worden toegevoegd. De rij "Habit toevoegen" is dan verborgen.
8. Het × (alleen als het veld in de tab Habits er ook een heeft) wist de tekst, klapt het paneel in, laat geen gat achter en houdt het toetsenbord open.
9. Terugknop: eerst toetsenbord, dan paneel, dan scherm.
10. Alle tikdoelen zijn ≥ 48dp.
11. Na rotatie blijft de getypte tekst staan.
12. Alle zichtbare teksten, inclusief `contentDescription`, komen uit `strings.xml` in Nederlands en Engels.
13. De zoekbalk is visueel identiek aan het tekstinvoerveld in de tab Habits en gebruikt hetzelfde component. Het resultatenpaneel heeft dezelfde breedte en afronding als de balk.

---

# Deel B: aanvullende wijzigingen (Android én web)

Voer deze wijzigingen door in zowel de Android-app als de webversie. Houd gedrag en uiterlijk op beide platforms gelijk. Zoek eerst in de code welke componenten het betreffen en pas bestaande thema-tokens toe in plaats van losse kleurcodes.

## 11. Wijzigingen

### 11.1 Beige balk bovenaan verwijderen

- Verwijder de beige balk bovenaan het scherm. Zoek eerst welk element dat is (top app bar, header-container of een achtergrondstrook achter de statusbalk).
- De inhoud begint direct onder de statusbalk en de schermachtergrond loopt door onder de statusbalk (edge-to-edge).
- Houd rekening met de statusbalk-insets (`WindowInsets.statusBars` in Compose, `env(safe-area-inset-top)` op web), zodat niets onder de klok of de icoontjes valt.
- Zorg dat de statusbalkiconen leesbaar blijven op de schermachtergrond.
- Staat er functionaliteit in de balk (titel, knoppen, terugpijl)? Laat die dan niet verdwijnen. Verplaats ze naar een passende plek en meld dat in de samenvatting.

### 11.2 Bug: instructietekst bij beroemde personen als de taal Frans is

**Symptoom:** staat de app op Frans, dan tonen de habits van beroemde personen (bijv. Charles Darwin, Immanuel Kant) in plaats van een gewone omschrijving een instructietekst in de trant van "this must not be longer than 20 words/sentences". Dat is een promptinstructie die in de content is beland. Dit mag nooit aan de gebruiker getoond worden.

Aanpak:

1. **Zoek de oorzaak.** Kijk waar de omschrijvingen per taal vandaan komen: taalbestanden, seeddata, een vertaalstap, AI-gegenereerde content of een API-antwoord. Bepaal waarom Frans een instructie oplevert. Mogelijke oorzaken: een prompt die als waarde is opgeslagen, een mislukte vertaling waarvan de prompt is bewaard, of een verkeerd gevulde fallback.
2. **Herstel de bron, niet alleen de weergave.** Komen de omschrijvingen van een server of database, dan wordt de correctie daar gedaan. Ververs daarna de cache op de toestellen en in de browser. Vervang de foute waarden door echte Franse omschrijvingen. Ontbreekt een vertaling, val dan terug op de bronomschrijving (Engels) en nooit op een instructie, lege tekst of placeholder.
3. **Zoek breder.** Doorzoek alle talen en alle beroemde personen op dezelfde fout. Gebruik zoektermen in meerdere talen:
   - Nederlands: "mag niet", "woorden", "zinnen", "moet", "maximaal"
   - Engels: "must not", "words", "sentences", "should", "max"
   - Frans: "ne doit pas", "mots", "phrases", "maximum"

   Meld hoeveel records geraakt waren, per taal.
4. **Voorkom herhaling.** Voeg een test toe die in de CI draait en faalt als een omschrijving op een instructie of lengtelimiet lijkt. Faal ook als een persoon in een ondersteunde taal geen omschrijving heeft en geen fallback.

### 11.3 Knop "Persoon toevoegen": lichtgroen in de lichte modus

- De knop "Persoon toevoegen" krijgt in de **lichte modus** een **lichtgroene** achtergrond in plaats van beige.
- Gebruik de kleur **#CFD4C2**. Bestaat die al als themakleur, gebruik dan dat token. Bestaat die niet, maak dan een token aan met deze waarde en gebruik die op beide platforms.
- Contrast in de lichte modus: icoon of tekst minimaal 3:1 (icoon) of 4.5:1 (tekst) tegen #CFD4C2. Gebruik een donkergroen of donker icoon en controleer dit met een contrastcheck.
- Controleer de pressed-, focus- en disabled-staten in de lichte modus. Tikdoel minimaal 48dp (Android) of 44px (web).

**Donkere modus: wijzigen** In de donkere modus behoudt de knop **lichtgroene #CFD4C2 kleur die hij nu heeft in lichte modus**. Gebruik niet de donkergrijze kleur die het had en pas de lichtgroene kleur niet aan. 

### 11.4 To-do's mogen een tijd krijgen

- Een to-do kan **optioneel** een tijd krijgen. De tijd kan ook weer worden gewist (× naast het tijdveld).
- **To-do's zijn eenmalig.** Er is geen herhaling. Er komt dus geen herhaalregel bij.
- **Een to-do met een tijd komt nooit in het bestaande groepje habits met een tijd.** De to-do blijft in de eigen to-do-weergave. Binnen die weergave staan to-do's met een tijd gesorteerd op tijd (oplopend), en to-do's zonder tijd daaronder.
- To-do's tellen niet mee als habit: dus niet in streaks, statistieken, habit-groepering of habit-volgorde.
- Toon de tijd rechts in de rij met de **bestaande to-do-opmaak** (typografie, kleur en afstand van de to-do-rij). Zo blijft het verschil met habits zichtbaar.
- Aanmaken en bewerken: een optioneel tijdveld in het bestaande to-do-formulier. Gebruik de bestaande tijdpicker van de app. Is die er niet, gebruik dan de standaard tijdpicker van het platform (Android: Material TimePicker; web: `input type="time"`).
- **Data:** voeg een optioneel veld `dueTime` toe aan het to-do-model. Het formaat is `HH:mm` in lokale tijd, `null` betekent geen tijd. Het veld staat naast de bestaande datum van de to-do. Heeft een to-do nog geen datum, controleer dat dan eerst in het plan en meld het.
- **Migratie:** het veld is nullable. Bestaande to-do's blijven ongewijzigd, zonder migratie van waarden.
- **Synchronisatie:** dezelfde datastructuur op Android en web, zodat ze synchroon blijven (als de app synchroniseert).
- **Meldingen:** houd het bestaande to-do-gedrag aan. Voeg geen habit-gedrag toe. Een melding op de tijd van de to-do is een logisch voorstel, maar bouw het niet. Noem het als voorstel in de samenvatting.

## 12. Acceptatiecriteria Deel B

1. Bovenaan staat geen beige balk meer, de inhoud valt niet onder de statusbalk en geen functionaliteit is verloren gegaan.
2. Met de taal op Frans toont geen enkele beroemde persoon een instructietekst of lengtelimiet. De test uit 11.2 bestaat, draait in de CI en slaagt.
3. De knop "Persoon toevoegen" is in de lichte modus #CFD4C2 met voldoende contrast, op Android en web.
4. In de donkere modus is de knop "Persoon toevoegen" pixel-identiek aan de huidige grijze versie.
5. Een to-do kan een tijd krijgen en die weer kwijtraken. De to-do verschijnt nooit in de groep habits met een tijd en telt niet mee in habit-statistieken.
6. To-do's met een tijd staan bovenaan op tijd gesorteerd; to-do's zonder tijd staan eronder.
7. Bestaande to-do's en habits blijven na de migratie ongewijzigd.

---

## 13. Webversie van de zoekbalk (Deel A)

Deze onderdelen uit Deel A gelden ook op web:

- Sectie 1, 2, 3 (inclusief de focusmodus, met `visualViewport.height` in plaats van dp), 4, 5, 6, 8 (duren en curve via CSS), 9 en 10.
- Sectie 7 is Compose-specifiek en geldt niet op web. Het web-equivalent staat hieronder.

**Verschillen en equivalenten:**

- Het × (alleen als het veld in de tab Habits er ook een heeft) wist de tekst, klapt het paneel in en **laat het toetsenbord open** (gelijk aan Android).
- `Escape` klapt het paneel in en wist de focus. Dat is het equivalent van de terugknop-stap 2.
- `Enter` voegt toe (zelfde logica als Klaar in sectie 4).
- Zoekbalk: `enterkeyhint="done"`, `autocomplete="off"`, `autocorrect="off"`, `font-size ≥ 16px` (voorkomt inzoomen op iOS). Het component is hetzelfde als het veld in de tab Habits.
- **Focus scrollt in beeld:** bij focus `scrollIntoView({ block: 'center' })` na een korte vertraging van ±300 ms, zodat het toetsenbord eerst open is. Gebruik daarna de overshoot-logica hieronder.
- **Combobox-patroon (volledig):**
  - Zoekbalk: `role="combobox"`, `aria-expanded`, `aria-autocomplete="list"`, `aria-controls` naar de listbox, en `aria-activedescendant` naar de gemarkeerde rij.
  - Resultaten: `role="listbox"`, elke rij `role="option"` met een eigen `id`.
  - Melding: `aria-live="polite"` met "3 resultaten" (of het aantal dat zichtbaar is).
- Tikdoelen minimaal 44×44px.
- **Reduced motion:** een `@media (prefers-reduced-motion: reduce)`-blok zet de transities op `none` en laat alleen korte fades (≤100 ms) over.

```css
.suggest { display:grid; grid-template-rows:0fr;
  transition: grid-template-rows 280ms cubic-bezier(.22,1,.36,1); }
.suggest[data-open="true"] { grid-template-rows:1fr; }
.suggest > .inner { overflow:hidden; min-height:0; }
.scroller { padding-bottom: calc(var(--kb, 0px) + 24px); }

@media (prefers-reduced-motion: reduce) {
  .suggest { transition: opacity 100ms linear; }
}
```

```ts
const vv = window.visualViewport!;
const GAP = 12;
// Hoeveel het blok omhoog moet om zichtbaar te zijn. Het hele blok telt mee:
// zoekbalk, alle resultaten en de toevoegrij. Volg de volgorde uit sectie 3:
// eerst resultaten verminderen, dan de toevoegrij verbergen, dan scrollen.
const overshoot = (el: HTMLElement) =>
  el.getBoundingClientRect().bottom - (vv.offsetTop + vv.height - GAP);

// Paneel groeit of krimpt: per frame omhoog meebewegen, nooit omlaag
new ResizeObserver(() => {
  const o = overshoot(anchorEl);          // anchorEl = laatste element van het blok
  if (o > 0) scroller.scrollTop += o;
}).observe(panelEl);

// Toetsenbord opent of sluit
vv.addEventListener('resize', () => {
  document.documentElement.style
    .setProperty('--kb', `${innerHeight - vv.height - vv.offsetTop}px`);
  const o = overshoot(anchorEl);
  if (o > 0) scroller.scrollBy({ top: o, behavior: 'smooth' });
});
```

**Focusmodus op web:** is `vv.height` kleiner dan 400px, dan maximaal 2 resultaten. Is `vv.height` kleiner dan 320px, dan 1 resultaat. Scroll de kop van de actieve persoonskaart naar boven. Dezelfde drempels en volgorde als op Android (sectie 3).

**Persistentie op web:** bewaar de getypte tekst in React-state of in het componentgeheugen. Gebruik geen `localStorage` voor dit veld, tenzij de app dat al doet voor andere data.

---

## 14. Het tekstveld in het 'Naam' en 'Rol' veld binnen 'Inspiratie' moet even licht beige zijn als de tekstvelden in de tab habits.

## 15. Links naast de sorteringsknopjes in tabs 'Habits' en 'Inspiratie' moet hetzelfde inklap/uitklap icoontje komen als in de tab maand, die alle mappen of personen in en uitklapt met hetzelfde button design.

## 16. Overgang tussen quotes (fade-animatie)

    Quotes mogen tijdens de fade-overgang nooit door elkaar heen zichtbaar zijn.
    De huidige quote moet volledig verdwijnen voordat de volgende quote zichtbaar wordt.
    Gebruik een opeenvolgende fade-out en fade-in (geen crossfade).
    Eerst fade-out van de huidige quote naar 0% opacity. Pas daarna fade-in van de volgende quote van 0% naar 100% opacity.
    Er mogen nooit twee quotes tegelijkertijd zichtbaar zijn, ook niet gedeeltelijk.
    Houd de overgang vloeiend en rustig, zonder verspringen van tekst of layout.
    Pas dit gedrag toe op alle quote-overgangen.

## 17. Toekomstige to-do's en archivering

To-do's mogen zowel voor vandaag als voor een toekomstige datum worden ingepland. De gebruiker kan bij het aanmaken en bewerken een datum kiezen.

Gedrag:

To-do's voor vandaag verschijnen bij Vandaag.
To-do's voor toekomstige datums blijven bewaard en verschijnen bij de betreffende datum.
De gebruiker kan tussen datums navigeren om toekomstige taken te bekijken.
Zodra een geplande datum aanbreekt, verschijnen de betreffende taken automatisch bij Vandaag.
Toekomstige taken worden nooit voortijdig gearchiveerd of naar vandaag verplaatst.

Automatisch archiveren:

Rond middernacht worden niet-afgeronde to-do's van de afgelopen dag naar het archief verplaatst.
Afgeronde taken behouden hun bestaande afhandelingsgedrag.
Toekomstige taken blijven onaangetast.

Terugzetten vanuit het archief:

De gebruiker kan een taak terugzetten naar vandaag.
De oorspronkelijke datum wordt vervangen door vandaag.
Een eventueel ingestelde tijd blijft behouden.
Wordt de taak die dag niet afgerond, dan wordt deze de volgende middernacht opnieuw gearchiveerd.

Belangrijk:

To-do's blijven volledig gescheiden van habits.
Ze tellen niet mee in habit-statistieken of habit-groeperingen.
To-do's zijn eenmalig en hebben geen herhaalfunctie.
Android en web gebruiken dezelfde gegevensstructuur en dezelfde regels.

## 18. Calendar met data gaat gelijk open als je in de webversie op 'vandaag' klikt op de plek waar je klikt op vandaag.

## 19. Tab 'Gedaan' voor afgevinkte habits (android en web versie)

Doel
Maak een aparte tab 'Gedaan' binnen het dagoverzicht. Afgevinkte habits verdwijnen uit 'Gepland' of 'Ongepland' en verschijnen in 'Gedaan'. Zo blijven de actieve habits overzichtelijk en kun je per dag terugzien wat je hebt gedaan.

1. Gedrag
Wanneer een gebruiker een geplande of ongeplande habit afvinkt, verdwijnt deze uit de oorspronkelijke groep en verschijnt hij in de tab 'Gedaan'.
De tab 'Gedaan' verschijnt pas zodra er minimaal één habit is afgevinkt.
De tab staat standaard onderaan de groepen, maar de gebruiker kan hem verslepen.
Wanneer alle habits uit 'Gedaan' worden teruggezet, verdwijnt de tab automatisch weer.
Afgevinkte habits kunnen ook gewoon worden verwijderd.
2. Ongedaan maken

Wanneer de gebruiker een habit in 'Gedaan' weer afvinkt:

De habit verdwijnt uit 'Gedaan'.
De habit keert terug naar de oorspronkelijke groep: 'Gepland' of 'Ongepland'.
De habit verschijnt op zijn oorspronkelijke positie.
De overige groepen schuiven soepel omlaag wanneer de habit terugkeert en ruimte moet worden gemaakt.
Als 'Gedaan' hierdoor leeg wordt, verdwijnt de tab.
3. Animaties

Gebruik subtiele, vloeiende animaties die bij de bestaande stijl van de app passen.

Bij het afvinken:
De habit fade langzaam uit de oorspronkelijke groep.
De tab 'Gedaan' verschijnt met dezelfde fade-duur.
De habit fade langzaam in de groep 'Gedaan'.
De overige groepen en onderdelen schuiven soepel omhoog om de vrijgekomen ruimte op te vullen.

Bij het ongedaan maken:
De habit fade langzaam uit 'Gedaan'.
De habit fade langzaam terug in de oorspronkelijke groep.
De overige groepen en onderdelen schuiven soepel omlaag om ruimte te maken voor de terugkerende habit.
De habit verschijnt op zijn oorspronkelijke positie.

Belangrijk:
Gebruik voor het verdwijnen en verschijnen dezelfde fade-duur.
Voorkom dat de interface springt of dat habits kort dubbel zichtbaar zijn.
Gebruik vloeiende layout-animaties voor het omhoog en omlaag schuiven.
De richting moet altijd overeenkomen met de ruimte die vrijkomt of wordt opgevuld.
Gebruik bestaande animatiecomponenten en thema-instellingen waar mogelijk.
Houd de beweging subtiel en rustig.
4. Bewaren per dag

Afgevinkte habits moeten gekoppeld blijven aan de dag waarop ze zijn afgevinkt.

Bewaar per habit de afvinkstatus en de datum waarop deze is afgevinkt.
Wanneer de gebruiker naar een andere dag gaat, begint daar het eigen dagoverzicht.
Wanneer de gebruiker teruggaat naar een eerdere dag, zijn de eerder afgevinkte habits daar nog steeds zichtbaar in 'Gedaan'.
Afgevinkte habits worden niet automatisch verwijderd of naar een algemeen archief verplaatst.
Een habit die niet is verwijderd, blijft dus terugvindbaar op de dag waarop hij is afgevinkt.

5. Technische implementatie
Onderzoek eerst hoe habits, dagselectie, groepen en versleepbare tabs momenteel zijn opgebouwd.
Hergebruik de bestaande dataopslag, repository-, ViewModel- en UI-componenten.
Bewaar de afvinkstatus per habit en per datum, zodat verschillende dagen onafhankelijk van elkaar blijven.
Zorg dat synchronisatie tussen apparaten correct blijft werken, indien van toepassing.
Voorkom dubbele habits wanneer een habit tussen groepen wordt verplaatst.
Het terugzetten van een habit mag de oorspronkelijke planning, tijd en overige instellingen niet veranderen.
Controleer hoe bestaande gegevens compatibel blijven met de nieuwe structuur.

6. Acceptatiecriteria
Een afgevinkte habit verdwijnt uit Gepland of Ongepland.
De habit verschijnt in Gedaan.
Gedaan verschijnt alleen wanneer er minimaal één afgevinkte habit is.
De tab staat standaard onderaan en is versleepbaar.
Een habit kan vanuit Gedaan ongedaan worden gemaakt.
De habit keert terug naar de oorspronkelijke groep en positie.
Bij afvinken schuiven de overige groepen tegelijkertijd soepel omhoog.
Bij ongedaan maken schuiven de overige groepen soepel omlaag.
Alle overgangen verlopen vloeiend met consistente fade-animaties.
Een lege tab Gedaan verdwijnt automatisch.
Afgevinkte habits blijven bewaard op de juiste datum.
Teruggaan naar een eerdere dag toont de juiste afgevinkte habits.
Verwijderen van een afgevinkte habit blijft mogelijk.
Bestaande habitgegevens, planning en synchronisatie blijven intact.

7. Werkwijze
Onderzoek eerst de bestaande architectuur en geef een kort implementatieplan met de bestanden die gewijzigd moeten worden. Meld eventuele risico's voor bestaande gegevens of synchronisatie voordat je begint.

Voer de wijziging daarna stapsgewijs uit en test zowel het afvinken, ongedaan maken, verwijderen, verslepen als het wisselen tussen dagen.

## 20. In de webversie staat de refresh button op de verkeerde plek, nu staat het naast de quote button, maar het hoort direct rechts naar het pijltje voor 'volgende dag' te gaan.

## 21. Gegevensbeheer – geschiedenis van habits en to-do's opschonen

**Platformen:** Android en web

## Doel

Voeg in Preferences (Instellingen) bij 'Herstel en reset' 4 nieuwe buttons toe:

Hier kan de gebruiker de geschiedenis van afgevinkte habits en afgeronde to-do's beheren en opschonen.

Er komen vier afzonderlijke verwijderfuncties:

- Twee voor gedane habits.
- Twee voor afgeronde to-do's.

Alle functies moeten beschikbaar zijn op Android en web en dezelfde gegevensregels hanteren.

## 1\. Plaatsing en vormgeving

Voeg onder Preferences een sectie 'Gegevensbeheer' toe met twee subsecties.

### Gedane habits

1. Verwijder alle gedane habits.
2. Verwijder gedane habits ouder dan een maand.

### Afgeronde to-do's

3. Verwijder alle afgeronde to-do's.
4. Verwijder afgeronde to-do's ouder dan een maand.

**Vormgeving:**

- Gebruik voor beide verwijdercategorieën een subtiele rode verwijderstijl. 
- Houd de vormgeving consistent met het bestaande design van de app.
- Gebruik duidelijke omschrijvingen bij iedere actie.
- Zorg voor voldoende ruimte tussen de knoppen om onbedoelde tikken te voorkomen.
- Houd Android en web visueel consistent.
- Hergebruik bestaande thema-instellingen en componenten waar mogelijk.

## 2\. Gedane habits verwijderen

### 2.1 Verwijder alle gedane habits

Wanneer de gebruiker deze knop kiest:

- Verwijder alle afgevinkte habitregistraties van alle datums.
- Verwijder de volledige geschiedenis van afgevinkte habits.
- De oorspronkelijke habits blijven volledig intact in de habitbibliotheek.
- Geplande en ongeplande habits blijven onaangetast.
- De planning, tijden, omschrijvingen en overige eigenschappen van habits blijven behouden.
- To-do's en overige gebruikersgegevens mogen niet worden verwijderd.

### 2.2 Verwijder gedane habits ouder dan een maand

Wanneer de gebruiker deze knop kiest:

- Behoud alle afgevinkte habitregistraties van de huidige kalendermaand en de vorige kalendermaand.
- Verwijder alle afgevinkte habitregistraties van oudere maanden.
- Gebruik volledige kalendermaanden, geen periode van 30 dagen.
- Bepaal de huidige maand automatisch aan de hand van de lokale datum en tijdzone.
- De oorspronkelijke habits blijven volledig intact.
- Geplande en ongeplande habits blijven onaangetast.
- To-do's en overige gegevens blijven behouden.

**Voorbeeld:**

Als het vandaag 10 december is:

- December: behouden.
- November: behouden.
- Oktober en alle eerdere maanden: verwijderen.

Op 1 januari verschuift dit automatisch naar:

- Januari: behouden.
- December: behouden.
- November en alle eerdere maanden: verwijderen.

## 3\. Afgeronde to-do's verwijderen

### 3.1 Verwijder alle afgeronde to-do's

Wanneer de gebruiker deze knop kiest:

- Verwijder alle afgeronde to-do's uit de geschiedenis, ongeacht de datum.
- Niet-afgeronde to-do's blijven volledig behouden.
- Toekomstige to-do's blijven behouden zolang ze niet afgerond zijn.
- Gegevens van habits en habitregistraties blijven onaangetast.
- Andere gebruikersgegevens mogen niet worden verwijderd.

### 3.2 Verwijder afgeronde to-do's ouder dan een maand

Wanneer de gebruiker deze knop kiest:

- Behoud afgeronde to-do's van de huidige kalendermaand en de vorige kalendermaand.
- Verwijder afgeronde to-do's van oudere maanden.
- Gebruik volledige kalendermaanden, geen periode van 30 dagen.
- Bepaal de huidige maand automatisch aan de hand van de lokale datum en tijdzone.
- Niet-afgeronde to-do's blijven altijd behouden, ongeacht hun datum of archiefstatus.
- Toekomstige to-do's blijven behouden.
- Habits en habitregistraties blijven volledig onaangetast.

**Belangrijk: datum van afronding gebruiken**

Gebruik bij het bepalen welke afgeronde to-do's verwijderd mogen worden de datum waarop de gebruiker de taak daadwerkelijk heeft afgerond, niet de oorspronkelijke geplande datum.

Voorbeeld:

- Een to-do is oorspronkelijk gepland in oktober.
- De gebruiker rondt deze af in december.
- De to-do wordt bij de opschoonactie van december behouden.

Zo worden recent afgeronde taken niet onbedoeld verwijderd.

Als het huidige datamodel geen afzonderlijke afrondingsdatum bevat, onderzoek dan eerst hoe dit veilig kan worden toegevoegd. Rapporteer eventuele gevolgen voor bestaande gegevens en synchronisatie voordat je wijzigingen uitvoert.

## 4\. Bevestigingsvensters

Iedere verwijderknop krijgt een eigen bevestigingsvenster. Voer nooit een verwijderactie uit zonder expliciete bevestiging.

### Knop 1: Alle gedane habits verwijderen

**Titel:** Alle gedane habits verwijderen?

**Tekst:**

"Weet je zeker dat je alle gedane habitregistraties wilt verwijderen? Deze actie kan niet ongedaan worden gemaakt."

**Knoppen:**

- Annuleren
- Alles verwijderen

### Knop 2: Gedane habits ouder dan een maand verwijderen

**Titel:** Oude gedane habits verwijderen?

**Tekst:**

"Weet je zeker dat je alle gedane habitregistraties ouder dan de afgelopen maand wilt verwijderen? De huidige en vorige maand blijven behouden. Deze actie kan niet ongedaan worden gemaakt."

**Knoppen:**

- Annuleren
- Verwijderen

### Knop 3: Alle afgeronde to-do's verwijderen

**Titel:** Alle afgeronde to-do's verwijderen?

**Tekst:**

"Weet je zeker dat je alle afgeronde to-do's wilt verwijderen? Niet-afgeronde taken blijven behouden. Deze actie kan niet ongedaan worden gemaakt."

**Knoppen:**

- Annuleren
- Alles verwijderen

### Knop 4: Afgeronde to-do's ouder dan een maand verwijderen

**Titel:** Oude afgeronde to-do's verwijderen?

**Tekst:**

"Weet je zeker dat je alle afgeronde to-do's ouder dan de afgelopen maand wilt verwijderen? De huidige en vorige maand blijven behouden. Niet-afgeronde taken blijven behouden. Deze actie kan niet ongedaan worden gemaakt."

**Knoppen:**

- Annuleren
- Verwijderen

## 5\. Technische aandachtspunten

- Onderzoek eerst hoe habitregistraties, afgeronde to-do's en hun datums momenteel worden opgeslagen.
- Hergebruik de bestaande repository-, ViewModel-, database- en synchronisatiestructuur.
- Verwijder uitsluitend de gegevens die bij de betreffende actie horen.
- Zorg dat habits en to-do's volledig van elkaar gescheiden blijven.
- Gebruik kalendermaanden, geen rollende periode van 30 dagen.
- Houd rekening met de lokale tijdzone.
- Zorg dat verwijderde registraties niet opnieuw verschijnen na synchronisatie.
- Werk afgeleide statistieken en overzichten correct bij.
- Voorkom dat oorspronkelijke habitgegevens, planningen of instellingen worden verwijderd.
- Voorkom dat niet-afgeronde of toekomstige to-do's worden verwijderd.
- Zorg dat verwijderingen correct worden verwerkt op Android en web.
- Controleer of bestaande gegevens een migratie nodig hebben.

## 6\. Acceptatiecriteria

### Gedane habits

1. Alle gedane habits kunnen in één keer worden verwijderd.
2. Bij de tweede knop blijven de huidige en vorige kalendermaand behouden.
3. Oudere registraties worden verwijderd.
4. Oorspronkelijke habits blijven intact.
5. Geplande en ongeplande habits blijven ongewijzigd.

### Afgeronde to-do's

6. Alle afgeronde to-do's kunnen in één keer worden verwijderd.
7. Bij de tweede knop blijven afgeronde to-do's van de huidige en vorige kalendermaand behouden.
8. Oudere afgeronde to-do's worden verwijderd.
9. De datum van afronding bepaalt welke taken behouden blijven.
10. Niet-afgeronde to-do's blijven altijd behouden.
11. Toekomstige en gearchiveerde niet-afgeronde to-do's blijven behouden.
12. Habits en habitregistraties blijven volledig onaangetast.

### Algemeen

13. Alle vier de functies staan onder Preferences \> Gegevensbeheer.
14. Alle vier de functies werken op Android en web.
15. Iedere actie heeft een eigen bevestigingsvenster.
16. Annuleren voert nooit een verwijderactie uit.
17. De interface wordt na verwijdering automatisch bijgewerkt.
18. De tab Gedaan verdwijnt wanneer er geen afgevinkte habits meer zijn.
19. Verwijderingen blijven behouden na herstart en synchronisatie.

## 7\. Werkwijze voor Claude Code

1. Onderzoek eerst de bestaande architectuur en gegevensstructuur.
2. Controleer hoe afgevinkte habits, afgeronde to-do's, archivering en afrondingsdatums worden opgeslagen.
3. Geef een kort implementatieplan met de bestanden, modellen en eventuele databasemigraties die gewijzigd moeten worden.
4. Meld eventuele risico's voor bestaande gegevens en synchronisatie voordat je begint.
5. Implementeer de vier functies afzonderlijk en hergebruik bestaande componenten.
6. Test alle vier de verwijderacties afzonderlijk.
7. Controleer expliciet dat de ene verwijderfunctie nooit gegevens van de andere categorie raakt.
8. Test de werking op Android en web, inclusief herstart en synchronisatie.

Voer geen verwijderingen uit op bestaande gebruikersgegevens tijdens de ontwikkeling of tests zonder een veilige testomgeving en testdata.

## Wijziging naam in instellingen: "Herstel en reset" heet voortaan Gegevensbeheer en krijgt de 4 opschoonknoppen met elk een eigen bevestigingsvenster (21).

## Opmerkingen

- Dit document is geschreven voor Claude Code. Alle punten die bij de review zijn goedgekeurd, staan als onderdeel van de opdracht.
- Het gedrag van het × is een ontwerpkeuze, geen standaard die hier bewezen moet worden.
