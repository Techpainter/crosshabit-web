# CrossHabit v5.9: briefing voor Claude Code

Deze briefing beschrijft alle wijzigingen voor versie 5.9 van de Android-app en de webversie. Lees hem volledig voordat je begint. Punten onder **Besluit** zijn vastgesteld en worden zo uitgevoerd. Punten onder **Open** bespreek je eerst met de eigenaar.

## 0. Werkwijze

- **Volgorde:** web eerst, daarna Android. Het gedrag ligt zo één keer vast, en de web-tests draaien snel.
- **Versie:** verhoog `versionName` naar `5.9` en `versionCode` met één (Android, `app/build.gradle.kts`). Zet de web-versie in `package.json` en de README ook op 5.9. Voeg een CHANGELOG-regel toe voor elk punt hieronder.
- **Kleuren:** verander alleen wat hieronder staat. Geen andere kleurwijzigingen.
  - Knoppen en gekozen opties in Instellingen: achtergrond `#55738A` (`--acc-btn`), tekst `#FFFFFF` (`--on-btn`). Dat is de standaardknop van de app.
  - Gebruik de bestaande palette-tokens als die dezelfde waarden hebben.
- **Vertalingen:** elke nieuwe of gewijzigde tekst in alle vijf talen (nl, en, de, fr, es). Android-test `I18nTest` moet slagen. Op web: één plek per tekst.
- **Toegankelijkheid:** respecteer `prefers-reduced-motion` (web) en de systeeminstelling voor animaties (Android). Bij reduced motion geen veer- of schaaleffect, alleen de eindtoestand.
- **Browsers (web):** test op Chrome, Firefox voor Android en Vanadium. Het toetsenbord en de zoekbalk gedragen zich daar verschillend.
- **Apparaten (Android):** test op een Pixel 9 (cameragat bovenin) en op een toestel met een gewoon statusbalkje. Gebruik de systeeminsets, geen vaste hoogtes.

## 1. Animaties: alles sneller en veerkrachtiger

Doel: het moet snappier aanvoelen, zonder glitches.

### 1.1 Afvinken van een habit (Vandaag en Habits)

Huidige problemen: de rijen die omhoog schuiven verspringen, en de fade is te snel waardoor het als een glitch overkomt. Dat geldt ook voor het afvinken van een ongeplande habit midden in een lijst, dat nu te veel verspringt.

Gewenste volgorde bij **afvinken** (van gepland naar gedaan):

1. De rij krijgt een korte schaalpuls: schaal 1,00 → 1,04 → 0,98 → 1,00.
2. Tegelijk fade je de rij uit op de oude plek, over ongeveer 260 ms. Niet sneller.
3. De rijen eronder schuiven omhoog met een **veer**: lichte overshoot, geen stijve lineaire beweging. Veer-instelling als startpunt: stijfheid 400, demping 0,8.
4. De rij verschijnt in het blok "gedaan" met de omgekeerde animatie: fade-in en schaal van 0,96 naar 1,00.

Gewenste volgorde bij **terugzetten** (van gedaan naar gepland): dezelfde animatie in omgekeerde richting.

Eis: geen verspringing van andere rijen op het moment van de fade. Meet dat met een test: de y-positie van rijen die niet bewegen, verandert niet.

### 1.2 Webversie: teruggezette habit

Huidig probleem: een gedane habit die je terugzet via het vinkje verschijnt eerst bovenin, bij de voortgangsbalk, en zakt dan naar beneden. Dat is een glitch.

Gewenst: de habit wordt direct op zijn nieuwe plek in de lijst getoond, met dezelfde veer- en fade-animatie als hierboven. Geen tussenstap bovenin.

### 1.3 Personen en Habits in- en uitklappen

Personen en Habits klappen **net zo vloeiend in en uit als in de Maand-tab**. Gebruik dezelfde animatiestijl en -duur, zodat het overal hetzelfde aanvoelt.

### 1.4 Plusknop in Habits

Na de animatie animeert de plusknop terug naar een plus, op dezelfde manier als de heenweg. **De streepjes animeren op hun normale manier naar buiten toe**, vanuit het midden van de knop.

## 2. Layout: topbalk, zoekvelden en camera

### 2.1 Vaste beige balk weg

De vaste beige balk bovenin moet weg, in alle schermen. Het scherm begint direct onder de statusbalk, waar normaal de camera te zien is op een Google Pixel 9.

### 2.2 Zoekvelden: hoogte en positie

Het probleem: op een Pixel 9 zit het invulveld van "zoek in je habits" te hoog, zodat de cameragat er bovenop komt en er een beige balk voor staat. Bij "zoek personen" zit het ook helemaal bovenaan, onder dezelfde balk.

Eisen:
- Het zoekveld komt niet onder de statusbalk, de cameragat of de beige balk te zitten.
- Bij omhoog scrollen blijft het zoekveld vastzitten op **dezelfde hoogte in elk scherm**, en niet hoger dan nodig. Dus op elk scherm even hoog, niet te hoog.
- Gebruik de systeeminsets: `WindowInsets.statusBars` en `displayCutout` op Android, `env(safe-area-inset-top)` op web. Plus een vaste marge.
- Het zoekveld blijft zichtbaar als het toetsenbord opent. Test dat met het toetsenbord open op elk scherm met een zoekveld.

### 2.3 Zoekveld in Habits

De placeholder in het zoekveld van de Habits-tab wordt **"Habits zoeken"**.

## 3. Habit toevoegen: zoekresultaten

### 3.1 Map-chip i.p.v. categorie-chip

In de zoekresultaten van "habit toevoegen" toont elke treffer nu de categorie van de habit. Dat wordt een **map-chip**: de map waarin de habit in de bibliotheek staat.

**Besluit:** de chip toont de map uit de bibliotheek.

### 3.2 Categoriebalk: niet meer inkrimpen vanaf links

De categoriebalk krimpt nu steeds vanaf links in. Dat moet stoppen.

- De categoriebalk is net zo lang als de mapkiezer.
- Als de tekst te lang is, eindigt die op `..` (bijvoorbeeld "Lange categorienaam..").
- Geen animatie die vanaf links inkrimpt.

## 4. Icoonmaten en centrering

### 4.1 Vinkje in de groene knop

Het vinkje in de groene knop waarmee habits worden toegevoegd is dikker en groter dan het kleine vinkje in het icoon van de habit-bibliotheek. Ze moeten **dezelfde grootte en dikte** hebben, en het vinkje moet **gecentreerd** staan in het groene icoon.

Standaard: beide vinkjes krijgen dezelfde strokebreedte en afmeting, en de groene knop gebruikt een gedeeld icoon-component. Zo kan het niet opnieuw uiteenlopen.

### 4.2 Plus- en vink icoon

Plus en vink icoon hebben dezelfde grootte en dezelfde strokebreedte, en staan gecentreerd in hun cirkel.

## 5. Kleuren: persoon toevoegen

De knop om een persoon toe te voegen (lichtgroene cirkel met persoon-plus in Personen) wordt **groen**, in de lichte **en** in de donkere modus. Hij krijgt dezelfde groene kleur als de plusknop in Habits, zodat de twee visueel bij elkaar horen.

## 6. Taken met een tijd

Taken (to-do's) met een tijd zijn **eenmalig**, niet herhalend. Dit geldt op Android en web. Controleer het bestaande gedrag en pas het aan waar het afwijkt.

## 7. Instellingen: Gegevensbeheer wordt Standaardinhoud

### 7.1 Opbouw van het scherm

Het scherm bestaat uit drie kaarten, visueel van elkaar gescheiden:

**Kaart 1: Standaardinhoud**
- Titel: "Standaardinhoud"
- Tekst: "Zet de personen en habits in Inspiratie terug zoals ze bij de app zaten. Je eigen aanpassingen daaraan gaan verloren."
- Knop over de volle breedte: "Herstel standaardinhoud"

**Kaart 2: Opruimen**
- Titel: "Opruimen"
- Tekst: "Verwijder oude registraties. Je habits, planning en open to-do's blijven staan."
- Rij 1: "Gedane habits", daaronder "142 registraties · oudste van maart", rechts een knop "Opruimen"
- Scheidingslijn
- Rij 2: "Afgeronde to-do's", daaronder "38 items · oudste van mei", rechts een knop "Opruimen"

**Kaart 3: Opnieuw beginnen**
- Titel in rood: "Opnieuw beginnen"
- Tekst: "Wist alles wat je hebt gemaakt en afgevinkt en zet de app terug zoals bij de eerste keer. Dit kan niet ongedaan worden gemaakt."
- Knop over de volle breedte in rood: "Reset naar standaard…"

De herstelknop en de resetknop zijn gelijk van vorm aan de bestaande knop "Test geluid". De resetknop is volledig rood.

**Besluit:** de kaart die nu "Gegevensbeheer" heet, krijgt de naam "Standaardinhoud". 

### 7.2 Bevestigingsvenster "Gedane habits opruimen"

Het venster schuift van onderaf over het scherm, met het scherm erachter lichtjes verduisterd.

- Titel: "Gedane habits opruimen"
- Tekst: "Kies welke registraties je wilt verwijderen."
- Drie keuzes, elk met een rondje en het aantal rechts:
  - "Ouder dan 30 dagen" (88)
  - "Ouder dan 90 dagen" (34), standaard geselecteerd
  - "Alles" (142)
- Waarschuwing: "34 registraties worden verwijderd. Dit kan niet ongedaan worden gemaakt." Het getal past zich aan de keuze aan.
- Twee knoppen naast elkaar: "Annuleer" (wit) en "Verwijder 34" (rood).

### 7.3 Bevestigingsvenster "Alles wissen en opnieuw beginnen?"

- Titel in rood: "Alles wissen en opnieuw beginnen?"
- Tekst: "De app wordt teruggezet zoals bij de eerste keer. Dit wordt gewist:"
- Lijst:
  - "Alle habits, to-do's en personen die je hebt gemaakt"
  - "Alle afvinkregistraties, ook in de tab Maand"
  - "Je aanpassingen aan de standaardinhoud"
- Invoerveld met label "Typ RESET om te bevestigen" en placeholder "RESET"
- Waarschuwing: "Dit kan niet ongedaan worden gemaakt."
- Twee knoppen: "Annuleer" en "Reset app" (rood). Zolang "RESET" niet exact is ingetypt, is "Reset app" grijs en niet te gebruiken.

## 7a. Instellingen-scherm: vormgeving en teksten volgens de mockup

De mockup `Instellingen: voorstel` is leidend voor vormgeving, volgorde en schrijfstijl. Neem de teksten hieronder letterlijk over. Pas geen tekst aan, ook niet met een verbeterde formulering.

**Volgorde op het scherm (van boven naar beneden)**

1. Titel "Instellingen" (30 px, vet)
2. Kaart Categorieën
3. Kaart Weergave
4. Kaart Dagplanning
5. Kaart Lettertype dagplanning
6. Kaart Taal
7. Kaart Herinneringen in je agenda
8. Kaart Personen (zie 7b), boven Standaardinhoud

Standaardinhoud, Opruimen en Opnieuw beginnen (sectie 7) komen onder deze kaarten, in dezelfde vormgeving.

**Kaart Categorieën**

- Titel: "Categorieën"
- Geen uitlegtekst. De tekst "Tik op het icoon om het te wijzigen, op ⋯ voor meer opties." wordt niet opgenomen.
- Per categorie een rij met: een rond icoonknopje (aria-label "Icoon kiezen voor {naam}"), de naam, het aantal habits rechts ("74 habits"), en een ⋯-knop (aria-label "Opties voor {naam}").
- Onder de rijen: een invoerveld met placeholder "Nieuwe categorie", en naast het veld een knop "Toevoegen".
- De knop "Toevoegen" is uitgeschakeld zolang het veld leeg is. Enter voegt de categorie toe als er tekst staat.
- Geen microfoon in dit veld.

**Kaart Weergave**

- Titel: "Weergave"
- Uitleg: "Volgt je apparaat: donker als de donkere modus aan staat, anders licht."
- Keuzeknoppen: "Licht", "Donker", "Auto"

**Kaart Dagplanning**

- Titel: "Dagplanning"
- Keuzeknoppen: "Compact", "Groot"
- Uitleg: "Geldt alleen voor het tabblad Dag."

**Kaart Lettertype dagplanning**

- Titel: "Lettertype dagplanning"
- Keuzeknoppen: "Handgeschreven", "Standaard"
- Voorbeeld onder de knoppen: het woord "Wandelen", in het gekozen lettertype (Handgeschreven: Caveat, SemiBold).

**Kaart Taal**

- Titel: "Taal"
- Een rij die eruitziet als een keuzeveld: de taalnaam links ("Nederlands"), een chevron naar beneden rechts. Opent de bestaande taalkeuze.

**Kaart Herinneringen in je agenda**

- Titel: "Herinneringen in je agenda"
- Uitleg: "Een website kan geen meldingen sturen als hij dicht is. Met een agendabestand krijg je ze wel: elke habit in je dagplanning met een tijd wordt een terugkerende afspraak."
- Statusbox (amber, `#F6E3B4`), met de kop "Bestand verouderd" en de tekst "Je planning is gewijzigd sinds het bestand is gemaakt op {datum en tijd}. Er staan {aantal} herinneringen in."
  - De statusbox verschijnt alleen als het bestand verouderd is. Is er geen bestand, dan toon je "Er is nog geen agendabestand." met dezelfde knop.
  - De datum en het aantal komen uit de app, niet uit de mockup (die toont vaste voorbeeldwaarden).
- Knop over de volle breedte, blauw `#55738A`, tekst `#FFFFFF`: "Opnieuw maken en downloaden (.ics)"
- Uitklapper "Hoe werkt dit?" met de tekst: "Afvinken of pauzeren verandert het bestand niet. Maak een nieuw bestand na elke wijziging in je planning."
- **Er is geen aparte pagina** voor herinneringen en **geen lijst met herinneringen**.

**Kaart Categorie: opties (onderblad)**

- Onderblad vanaf onderen, met een grijze achtergrond erachter.
- Kop: de naam van de categorie, daaronder "{aantal} habits".
- Rijen: "Hernoemen", "Icoon kiezen", "Verwijderen" (rood). Verwijderen staat op een eigen scheidingslijn.
- Onderaan de knop "Annuleer" met een rand.

**Vormgeving**

- Achtergrond `#F1EADF`, kaarten `#FFFCF5` met rand `#DDD3C0` en afronding 18 px. Dit zijn de kleuren van de tab Habits, gemeten in de screenshot.
- Tekst `#25211B`, secundaire tekst `#5F564A`.
- Blauw voor knoppen en gekozen opties: `#55738A` (`--acc-btn`), de standaardknop van de app.
- Geselecteerde keuzeknop: achtergrond `#55738A`, tekst `#FFFFFF`. Niet-geselecteerd: transparant, tekst `#25211B`. Alle keuzeknoppen zijn pillen in één groep met een lichte achtergrond `#F8F3EA`.
- Tekst op de blauwe knop is wit (`#FFFFFF`, contrast 5,0:1 op `#55738A`).
- Focusrand van velden: `#7895AC` (`--acc`), de kleur van de tabstreep.
- Groen (`#386F43`) hoort bij de plusknoppen, niet bij deze kaarten.
- Schrijfstijl: zinnen beginnen met een hoofdletter, eindigen met een punt, en spreken de gebruiker aan met "je". Geen uitroeptekens.

**Acceptatie voor dit scherm**

- Geen uitlegtekst onder "Categorieën".
- De blauwe knoppen en gekozen opties zijn `#55738A` met witte tekst, op elke tab die dezelfde knop heeft.
- Het agendadeel staat op het instellingenscherm zelf: geen aparte pagina en geen lijst met herinneringen.
- Het onderblad van een categorie heeft de drie rijen en de annuleerknop, in deze volgorde.

## 7b. Kaart Personen: eigen personen delen met één bestand

Doel: je deelt de personen die je zelf hebt toegevoegd, met hun tijden en dagen, in één bestand. Iemand anders importeert dat, en bij hem verandert er niets wat hij al heeft. Standaardpersonen gaan niet mee, want die heeft iedereen al.

**Plek:** de kaart "Personen" staat op het instellingenscherm, direct boven "Standaardinhoud".

**Kaart Personen**

- Titel: "Personen"
- Uitleg: "Deel je eigen personen met hun tijden en dagen als één bestand. Bij importeren worden personen die er al zijn overgeslagen. Je eigen personen en habits blijven zoals ze zijn."
- Rij met de telling: "{aantal} eigen personen · {aantal} habits" (bijvoorbeeld "4 eigen personen · 11 habits")
- Knop over de volle breedte: "Eigen personen exporteren". Uitgeschakeld als je nog geen eigen personen hebt, met de tekst "Je hebt nog geen eigen personen."
- Knop over de volle breedte: "Personen importeren"

**Exporteren**

- Alleen personen zonder standaardsleutel. Standaardpersonen, ook als je ze hebt aangepast, gaan niet mee.
- Per persoon: naam, emoji, toelichting, de tijden die aan de persoon zijn gekoppeld (`lines`), en de habits van de persoon.
- Per habit alleen: naam, tijd en dagen. Geen map, geen id, geen kleur, geen instellingen.
- **Afvinkingen en archief gaan nooit mee.** Ook geen categorieën, mappen of instellingen.
- Het bestand is gewone JSON, zonder versleuteling.

Bestandsformaat (vaste velden):

```json
{
  "app": "habit-tracker",
  "soort": "personen",
  "versie": 1,
  "geexporteerd": "2026-12-10T21:45:00Z",
  "persons": [
    {
      "name": "Mijn coach",
      "emoji": "🏃",
      "about": "Trainer, sinds 2026",
      "lines": [{ "time": "07:00", "text": "Ochtendrun" }],
      "habits": [
        { "name": "Hardlopen", "time": "07:00", "days": [1, 3, 5] }
      ]
    }
  ]
}
```

- `days` gebruikt de dagnummers van de app (1 = maandag). Een lege lijst betekent "geen dagen gekozen", zoals nu.
- `time` is `null` als de habit geen tijd heeft.

**Importeren**

1. Het bestand wordt herkend aan `app`, `soort` en `versie`. Een ander bestand, zoals een volledige back-up, geeft de melding: "Dit is geen personenbestand." Een beschadigd bestand geeft: "Dit bestand kan niet worden geïmporteerd." Bij een fout verandert er niets.
2. Een persoon wordt **overgeslagen** als er al een persoon is met dezelfde naam (zonder hoofdletters en spaties, na NFC-normalisatie). Ook als die persoon een standaardpersoon is.
3. Voor de overige personen wordt het overzicht getoond: "{n} nieuwe personen, {m} overgeslagen omdat ze al bestaan." Met een lijst van de namen, gesplitst in "Nieuw" en "Overgeslagen".
4. Knoppen: "Annuleer" en "Importeer {n}". Is {n} nul, dan staat er "Niets nieuw om te importeren." en is de knop uitgeschakeld.
5. Na bevestiging:
   - Een nieuwe persoon krijgt naam, emoji, toelichting en tijden uit het bestand, en wordt achteraan toegevoegd.
   - Een habit uit het bestand die al in je bibliotheek staat (zelfde naam) wordt **aan de nieuwe persoon gekoppeld, niet aangepast**. Tijd, dagen, kleur en map van de bestaande habit blijven zoals ze zijn.
   - Een habit die nog niet bestaat, wordt aangemaakt als habit van die persoon, met de tijd en dagen uit het bestand. Hij komt niet in de tab Habits te staan tot de gebruiker hem zelf inplant. Dat is hoe persoonshabits nu ook werken.
6. Melding na afloop: "{n} personen toegevoegd."

**Harde regels voor import (tests verplicht)**

- Bestaande personen, habits, afvinkingen, categorieën, mappen, instellingen en de bibliotheek blijven **ongewijzigd** na een import: elk bestaand item heeft na de import dezelfde velden met dezelfde waarden. Nieuwe items komen erbij, maar er verandert niets aan bestaande items. Test dat met een momentopname van de data vóór en na: bestaande items vergelijken veld voor veld, en alleen nieuwe items mogen erbij komen.
- Er wordt niets verwijderd en niets herordend.
- Een import die niets nieuws toevoegt, verandert helemaal niets en slaat niet op.
- Het importeren van een persoonsbestand kan de volledige database niet overschrijven. Dat is een ander pad.

**Plek in de code (web, verwijzing)**

- Export: een aparte functie naast de bestaande personen-regel in `src/core/store.ts` (regel 99). Die filtert op personen zonder sleutel en schrijft alleen de velden hierboven.
- Import: een aparte functie die alleen toevoegt. Niet `Json.parseImport` of `AppStore.importText` gebruiken, want die vervangen de database.
- Interface: in `src/screens/settings.tsx`, in de kaart "Personen" boven de kaart "Standaardinhoud".

Android volgt later, met exact hetzelfde bestandsformaat en dezelfde regels.

## 8. Voorstellen die verder gaan dan de wensen

Dit zijn verbeteringen die ik voorstel. Neem ze over, of laat ze weg, met een korte reden in het verslag.

1. **Exporteren vóór resetten.** In het resetvenster komt een knop "Eerst exporteren" boven de knoppen. Dat sluit aan op de handmatige exportkeuze van de app: je kunt niet per ongeluk alles kwijtraken zonder kans om te bewaren. Reset blijft onderaan.
2. **Exact typen.** Het RESET-veld is hoofdlettergevoelig. Enter bevestigt alleen als de tekst klopt. Het invoerveld krijgt de focus bij openen.
3. **Opruimen met nul items.** Als er niets op te ruimen is, toont de knop "Opruimen" de tekst "Niets om op te ruimen" en is hij niet te tikken. Het aantal in de waarschuwing wordt live bijgewerkt bij het kiezen van een andere keuze.
4. **Datums lokaal.** "oudste van maart" wordt in de taal van de app gevormd, met de maandnamen uit de vertalingen.
5. **Rolaanduiding.** De drie keuzes van het opruimvenster zijn een radiogroep (toegankelijk voor schermlezers).
6. **Eén gedeeld bevestigingscomponent.** Gebruik voor alle drie de vensters hetzelfde bottom-sheet-component, zodat de animatie en de verduistering overal gelijk zijn.
7. **Scroll-stabiliteit in de lijst.** Opruimen verwijdert registraties zonder dat de lijst erboven verspringt.
8. **Export beveiligen op Android.** Dat venster bestaat in de Android-app nog niet. Bouw het volgens `crosshabit-export-sheet-instructie-definitief.md`, sectie 4. De knoppen en de blauwe kleur `#55738A` gelden daar ook.

## 9. Besluiten en openstaande punten

**Besluiten (uitvoeren zoals beschreven)**

- De kaart "Gegevensbeheer" heet "Standaardinhoud" (zie 7.1). Het scherm blijft "Gegevensbeheer" in Instellingen.
- De streepjes van de plusknop animeren op hun normale manier naar buiten toe (zie 1.4).
- Het woord "dagplanning" blijft in de teksten staan (ook in de agenda-uitleg). Het tabblad heet nog "Dag".
- De map-chip toont de map uit de bibliotheek (zie 3.1).
- Voorstel 1, exporteren vóór resetten, wordt uitgevoerd: "Eerst exporteren" in het resetvenster, reset onderaan (zie 8.1).
- Personen delen (zie 7b): alleen eigen personen exporteren, met hun tijden en dagen, en importeren via Instellingen met een overzicht vooraf.
- Bij importeren worden personen met dezelfde naam of sleutel overgeslagen. Bestaande personen en habits worden nooit gewijzigd.
- Afvinkingen worden nooit meegeëxporteerd.

**Open**

- Geen openstaande vragen. Stel nieuwe vragen aan de eigenaar voordat je een punt onder "Open" uitwerkt.

## 10. Acceptatiecriteria

Vink elk punt af in het verslag.

- [ ] Afvinken: schaalpuls, fade ongeveer 260 ms, veer bij omhoog schuivende rijen, geen verspringing van niet-bewegende rijen.
- [ ] Terugzetten van gedaan naar gepland: omgekeerde animatie, web toont de habit direct op de juiste plek.
- [ ] Personen en Habits klappen net zo vloeiend in en uit als in de Maand-tab.
- [ ] Plusknop animeert terug naar een plus; de streepjes animeren op hun normale manier naar buiten toe.
- [ ] Vaste beige balk is weg in alle schermen.
- [ ] Zoekvelden komen niet onder statusbalk of cameragat, zelfde hoogte op elk scherm, zichtbaar bij toetsenbord (Pixel 9, Chrome, Firefox voor Android, Vanadium).
- [ ] Placeholder van het zoekveld in Habits is "Habits zoeken".
- [ ] Zoekresultaten bij habit toevoegen tonen een map-chip.
- [ ] Categoriebalk duurt even lang als de mapkiezer, lange tekst eindigt op "..".
- [ ] Vinkje in de groene knop en in het bibliotheekicoon zijn even groot en gecentreerd.
- [ ] Plus- en mincoon zijn even groot en gecentreerd.
- [ ] Knop "persoon toevoegen" is groen in lichte én donkere modus.
- [ ] Taken met een tijd zijn eenmalig, op Android en web.
- [ ] Instellingen: drie kaarten zoals in 7.1, de resetknop onderaan en rood.
- [ ] Opruimvenster en resetvenster werken zoals in 7.2 en 7.3.
- [ ] Teksten staan in alle vijf talen, `I18nTest` slaagt, web-tests slagen.
- [ ] Reduced motion: geen veer of schaal, wel dezelfde eindtoestand.
- [ ] Instellingen volgt de mockup en de teksten uit sectie 7a, woord voor woord.
- [ ] Geen uitlegtekst onder "Categorieën".
- [ ] Knoppen en gekozen opties zijn `#55738A` met tekst `#FFFFFF`.
- [ ] Het agendadeel staat op het instellingenscherm zelf, zonder aparte pagina en zonder lijst met herinneringen.
- [ ] Export beveiligen (web) volgt `crosshabit-export-sheet-instructie.md`, met de knop `#55738A`.
- [ ] Kaart "Personen" staat boven "Standaardinhoud" op het instellingenscherm.
- [ ] Exporteren bevat alleen eigen personen (geen standaardsleutel) met hun habits, alleen naam, tijd en dagen. Nooit afvinkingen, archief, mappen of instellingen (zie 7b).
- [ ] Importeren toont vooraf het overzicht Nieuw en Overgeslagen, en verandert niets vóór de bevestiging.
- [ ] Na importeren zijn bestaande personen, habits, afvinkingen en instellingen ongewijzigd, veld voor veld. Alleen nieuwe items zijn toegevoegd (momentopname-test).
- [ ] Personen met dezelfde naam of sleutel worden overgeslagen.
- [ ] Een ander bestand (zoals een volledige back-up) geeft "Dit is geen personenbestand."
- [ ] CHANGELOG, README en versienummers zijn bijgewerkt naar 5.9.
